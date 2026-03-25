import stripe
import os
import json
import psycopg2.extras
from flask import Blueprint, request, jsonify
from auth import token_required
from database import get_db

stripe.api_key = os.getenv('STRIPE_SECRET_KEY', 'sk_test_placeholder')
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:3000')
WEBHOOK_SECRET = os.getenv('STRIPE_WEBHOOK_SECRET', '')

stripe_bp = Blueprint('stripe', __name__)


@stripe_bp.route('/api/stripe/config', methods=['GET'])
def stripe_config():
    """Return the Stripe publishable key to the frontend."""
    return jsonify({
        'publishable_key': os.getenv('STRIPE_PUBLISHABLE_KEY', 'pk_test_placeholder')
    })


@stripe_bp.route('/api/stripe/create-payment-intent', methods=['POST'])
@token_required
def create_payment_intent():
    """
    Create a Stripe PaymentIntent.
    Body: { items, shipping }
    Returns: { client_secret, payment_intent_id, amount }
    """
    data = request.get_json()
    items = data.get('items', [])
    shipping = data.get('shipping', {})

    if not items:
        return jsonify({'error': 'No items provided'}), 400

    # Calculate total in cents
    subtotal = sum(float(item['price']) * int(item['quantity']) for item in items)
    shipping_cost = 0 if subtotal >= 100 else 9.99
    total_cents = int((subtotal + shipping_cost) * 100)

    try:
        intent = stripe.PaymentIntent.create(
            amount=total_cents,
            currency='usd',
            automatic_payment_methods={'enabled': True},
            metadata={
                'user_id': str(request.user_id),
                'items_count': str(len(items)),
                'shipping_name': shipping.get('name', ''),
                'shipping_address': shipping.get('address', ''),
            }
        )

        return jsonify({
            'client_secret': intent.client_secret,
            'payment_intent_id': intent.id,
            'amount': total_cents,
            'amount_display': f"${(total_cents / 100):.2f}"
        })

    except stripe.error.StripeError as e:
        return jsonify({'error': str(e.user_message)}), 400
    except Exception as e:
        return jsonify({'error': 'Payment setup failed'}), 500


@stripe_bp.route('/api/stripe/create-checkout-session', methods=['POST'])
@token_required
def create_checkout_session():
    """
    Create a Stripe Checkout Session (hosted payment page).
    Body: { items, shipping }
    Returns: { session_url, session_id }
    """
    data = request.get_json()
    items = data.get('items', [])
    shipping = data.get('shipping', {})

    if not items:
        return jsonify({'error': 'No items provided'}), 400

    subtotal = sum(float(item['price']) * int(item['quantity']) for item in items)
    shipping_cost = 0 if subtotal >= 100 else 9.99

    line_items = []
    for item in items:
        line_items.append({
            'price_data': {
                'currency': 'usd',
                'product_data': {
                    'name': item['name'],
                    'images': [item['image_url']] if item.get('image_url') else [],
                },
                'unit_amount': int(float(item['price']) * 100),
            },
            'quantity': item['quantity'],
        })

    # Add shipping as a line item if applicable
    if shipping_cost > 0:
        line_items.append({
            'price_data': {
                'currency': 'usd',
                'product_data': {'name': 'Shipping'},
                'unit_amount': int(shipping_cost * 100),
            },
            'quantity': 1,
        })

    try:
        session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=line_items,
            mode='payment',
            success_url=f"{FRONTEND_URL}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{FRONTEND_URL}/cart",
            customer_email=shipping.get('email'),
            shipping_address_collection={'allowed_countries': ['US', 'CA', 'GB', 'AU', 'DE', 'FR']},
            metadata={
                'user_id': str(request.user_id),
                'shipping_json': json.dumps(shipping),
                'items_json': json.dumps([
                    {'product_id': i['product_id'], 'name': i['name'],
                     'price': i['price'], 'quantity': i['quantity'],
                     'image_url': i.get('image_url', '')}
                    for i in items
                ])
            }
        )
        return jsonify({'session_url': session.url, 'session_id': session.id})

    except stripe.error.StripeError as e:
        return jsonify({'error': str(e.user_message)}), 400
    except Exception as e:
        return jsonify({'error': 'Checkout session creation failed'}), 500


@stripe_bp.route('/api/stripe/verify-session', methods=['POST'])
@token_required
def verify_session():
    """
    After Stripe Checkout redirect, verify payment and create order.
    Body: { session_id }
    Returns: { order }
    """
    data = request.get_json()
    session_id = data.get('session_id')

    if not session_id:
        return jsonify({'error': 'Session ID required'}), 400

    try:
        session = stripe.checkout.Session.retrieve(session_id)

        if session.payment_status != 'paid':
            return jsonify({'error': 'Payment not completed'}), 400

        # Check if order already created for this session
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("SELECT * FROM orders WHERE stripe_session_id = %s", (session_id,))
        existing = cur.fetchone()
        if existing:
            cur.close()
            conn.close()
            return jsonify({'order': dict(existing), 'already_exists': True})

        # Parse metadata
        import uuid
        shipping = json.loads(session.metadata.get('shipping_json', '{}'))
        items = json.loads(session.metadata.get('items_json', '[]'))

        order_number = f"ORD-{uuid.uuid4().hex[:8].upper()}"
        total = session.amount_total / 100

        cur.execute("""
            INSERT INTO orders (
                user_id, order_number, total_amount, status,
                payment_method, payment_status,
                stripe_session_id, stripe_payment_intent,
                shipping_name, shipping_email, shipping_phone,
                shipping_address, shipping_city, shipping_state, shipping_zipcode
            ) VALUES (%s,%s,%s,'pending','stripe','paid',%s,%s,%s,%s,%s,%s,%s,%s,%s)
            RETURNING *
        """, (
            request.user_id, order_number, total,
            session_id, session.payment_intent,
            shipping.get('name'), shipping.get('email'), shipping.get('phone'),
            shipping.get('address'), shipping.get('city'),
            shipping.get('state'), shipping.get('zipcode')
        ))
        order = cur.fetchone()

        for item in items:
            cur.execute("""
                INSERT INTO order_items
                (order_id, product_id, product_name, product_image, quantity, unit_price, total_price)
                VALUES (%s,%s,%s,%s,%s,%s,%s)
            """, (
                order['id'], item['product_id'], item['name'],
                item.get('image_url'), item['quantity'],
                item['price'], float(item['price']) * int(item['quantity'])
            ))

        # Clear cart
        cur.execute("DELETE FROM cart WHERE user_id=%s", (request.user_id,))
        conn.commit()
        cur.close()
        conn.close()

        return jsonify({'order': dict(order)})

    except stripe.error.StripeError as e:
        return jsonify({'error': str(e.user_message)}), 400
    except Exception as e:
        return jsonify({'error': f'Verification failed: {str(e)}'}), 500


@stripe_bp.route('/api/stripe/webhook', methods=['POST'])
def stripe_webhook():
    """
    Handle Stripe webhook events.
    Configure this endpoint in your Stripe dashboard.
    """
    payload = request.get_data()
    sig_header = request.headers.get('Stripe-Signature')

    try:
        if WEBHOOK_SECRET:
            event = stripe.Webhook.construct_event(payload, sig_header, WEBHOOK_SECRET)
        else:
            event = json.loads(payload)
    except (ValueError, stripe.error.SignatureVerificationError) as e:
        return jsonify({'error': 'Invalid payload'}), 400

    event_type = event['type']

    if event_type == 'payment_intent.succeeded':
        intent = event['data']['object']
        conn = get_db()
        cur = conn.cursor()
        cur.execute("""
            UPDATE orders SET payment_status='paid', updated_at=CURRENT_TIMESTAMP
            WHERE stripe_payment_intent = %s
        """, (intent['id'],))
        conn.commit()
        cur.close()
        conn.close()

    elif event_type == 'payment_intent.payment_failed':
        intent = event['data']['object']
        conn = get_db()
        cur = conn.cursor()
        cur.execute("""
            UPDATE orders SET payment_status='failed', updated_at=CURRENT_TIMESTAMP
            WHERE stripe_payment_intent = %s
        """, (intent['id'],))
        conn.commit()
        cur.close()
        conn.close()

    elif event_type == 'checkout.session.completed':
        session = event['data']['object']
        # Order creation handled by verify-session endpoint
        print(f"Checkout session completed: {session['id']}")

    return jsonify({'status': 'ok'})


@stripe_bp.route('/api/stripe/refund', methods=['POST'])
@token_required
def create_refund():
    """Admin: issue a refund for an order."""
    data = request.get_json()
    order_id = data.get('order_id')

    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT * FROM orders WHERE id=%s AND user_id=%s", (order_id, request.user_id))
    order = cur.fetchone()
    cur.close()
    conn.close()

    if not order:
        return jsonify({'error': 'Order not found'}), 404

    if not order.get('stripe_payment_intent'):
        return jsonify({'error': 'No Stripe payment found for this order'}), 400

    try:
        refund = stripe.Refund.create(payment_intent=order['stripe_payment_intent'])

        conn = get_db()
        cur = conn.cursor()
        cur.execute("""
            UPDATE orders SET payment_status='refunded', status='rejected', updated_at=CURRENT_TIMESTAMP
            WHERE id=%s
        """, (order_id,))
        conn.commit()
        cur.close()
        conn.close()

        return jsonify({'refund_id': refund.id, 'status': refund.status})

    except stripe.error.StripeError as e:
        return jsonify({'error': str(e.user_message)}), 400
