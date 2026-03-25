from flask import Flask, request, jsonify
from flask_cors import CORS
import bcrypt
import psycopg2.extras
import uuid
from database import get_db, init_db, add_stripe_columns
from auth import generate_token, token_required, admin_required
from stripe_routes import stripe_bp
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"], supports_credentials=True)

# Register Stripe blueprint
app.register_blueprint(stripe_bp)

# ─── AUTH ROUTES ────────────────────────────────────────────────────────────

@app.route('/api/auth/signup', methods=['POST'])
def signup():
    data = request.get_json()
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    phone = data.get('phone', '')
    if not name or not email or not password:
        return jsonify({'error': 'Name, email and password required'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400
    hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    try:
        cur.execute("INSERT INTO users (name, email, password, phone) VALUES (%s,%s,%s,%s) RETURNING id, name, email, role",
                    (name, email, hashed, phone))
        user = cur.fetchone()
        conn.commit()
        token = generate_token(user['id'], user['role'])
        return jsonify({'token': token, 'user': dict(user)}), 201
    except psycopg2.errors.UniqueViolation:
        conn.rollback()
        return jsonify({'error': 'Email already registered'}), 409
    finally:
        cur.close()
        conn.close()

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT * FROM users WHERE email = %s", (email,))
    user = cur.fetchone()
    cur.close()
    conn.close()
    if not user or not bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
        return jsonify({'error': 'Invalid email or password'}), 401
    token = generate_token(user['id'], user['role'])
    return jsonify({'token': token, 'user': {'id': user['id'], 'name': user['name'], 'email': user['email'], 'role': user['role']}})

@app.route('/api/auth/me', methods=['GET'])
@token_required
def me():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, name, email, phone, address, city, state, zipcode, role FROM users WHERE id = %s", (request.user_id,))
    user = cur.fetchone()
    cur.close()
    conn.close()
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify(dict(user))

@app.route('/api/auth/profile', methods=['PUT'])
@token_required
def update_profile():
    data = request.get_json()
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        UPDATE users SET name=%s, phone=%s, address=%s, city=%s, state=%s, zipcode=%s
        WHERE id=%s RETURNING id, name, email, phone, address, city, state, zipcode, role
    """, (data.get('name'), data.get('phone'), data.get('address'),
          data.get('city'), data.get('state'), data.get('zipcode'), request.user_id))
    user = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(dict(user))

# ─── PRODUCTS ────────────────────────────────────────────────────────────────

@app.route('/api/products', methods=['GET'])
def get_products():
    category = request.args.get('category')
    featured = request.args.get('featured')
    search = request.args.get('search')
    sort = request.args.get('sort', 'created_at')
    limit = int(request.args.get('limit', 20))
    page = int(request.args.get('page', 1))
    offset = (page - 1) * limit
    conditions = ["p.is_active = TRUE"]
    params = []
    if category:
        conditions.append("c.slug = %s")
        params.append(category)
    if featured:
        conditions.append("p.is_featured = TRUE")
    if search:
        conditions.append("p.name ILIKE %s")
        params.append(f'%{search}%')
    where = " AND ".join(conditions)
    sort_map = {'price_asc': 'p.price ASC', 'price_desc': 'p.price DESC', 'name': 'p.name ASC', 'created_at': 'p.created_at DESC'}
    order = sort_map.get(sort, 'p.created_at DESC')
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(f"""
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p LEFT JOIN categories c ON p.category_id = c.id
        WHERE {where} ORDER BY {order} LIMIT %s OFFSET %s
    """, params + [limit, offset])
    products = cur.fetchall()
    cur.execute(f"SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE {where}", params)
    total = cur.fetchone()['count']
    cur.close()
    conn.close()
    return jsonify({'products': [dict(p) for p in products], 'total': total, 'page': page, 'limit': limit})

@app.route('/api/products/<slug>', methods=['GET'])
def get_product(slug):
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.slug = %s AND p.is_active = TRUE
    """, (slug,))
    product = cur.fetchone()
    cur.close()
    conn.close()
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    return jsonify(dict(product))

@app.route('/api/categories', methods=['GET'])
def get_categories():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT * FROM categories ORDER BY name")
    cats = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify([dict(c) for c in cats])

# ─── CART ────────────────────────────────────────────────────────────────────

@app.route('/api/cart', methods=['GET'])
@token_required
def get_cart():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT c.id, c.quantity, p.id as product_id, p.name, p.price, p.original_price, p.image_url, p.stock
        FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = %s
    """, (request.user_id,))
    items = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify([dict(i) for i in items])

@app.route('/api/cart', methods=['POST'])
@token_required
def add_to_cart():
    data = request.get_json()
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        INSERT INTO cart (user_id, product_id, quantity) VALUES (%s, %s, %s)
        ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = cart.quantity + EXCLUDED.quantity RETURNING *
    """, (request.user_id, data.get('product_id'), data.get('quantity', 1)))
    item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(dict(item)), 201

@app.route('/api/cart/<int:item_id>', methods=['PUT'])
@token_required
def update_cart(item_id):
    data = request.get_json()
    quantity = data.get('quantity', 1)
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("UPDATE cart SET quantity=%s WHERE id=%s AND user_id=%s RETURNING *", (quantity, item_id, request.user_id))
    item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(dict(item)) if item else (jsonify({'error': 'Not found'}), 404)

@app.route('/api/cart/<int:item_id>', methods=['DELETE'])
@token_required
def remove_from_cart(item_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM cart WHERE id=%s AND user_id=%s", (item_id, request.user_id))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({'message': 'Removed'})

@app.route('/api/cart/clear', methods=['DELETE'])
@token_required
def clear_cart():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM cart WHERE user_id=%s", (request.user_id,))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({'message': 'Cart cleared'})

# ─── ORDERS ──────────────────────────────────────────────────────────────────

@app.route('/api/orders', methods=['POST'])
@token_required
def create_order():
    data = request.get_json()
    items = data.get('items', [])
    payment_method = data.get('payment_method', 'cod')
    shipping = data.get('shipping', {})
    if not items:
        return jsonify({'error': 'No items'}), 400
    order_number = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    total = sum(float(item['price']) * int(item['quantity']) for item in items)
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    try:
        cur.execute("""
            INSERT INTO orders (user_id, order_number, total_amount, payment_method,
                shipping_name, shipping_email, shipping_phone, shipping_address,
                shipping_city, shipping_state, shipping_zipcode, notes)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING *
        """, (request.user_id, order_number, total, payment_method,
              shipping.get('name'), shipping.get('email'), shipping.get('phone'),
              shipping.get('address'), shipping.get('city'), shipping.get('state'),
              shipping.get('zipcode'), shipping.get('notes')))
        order = cur.fetchone()
        for item in items:
            cur.execute("""
                INSERT INTO order_items (order_id, product_id, product_name, product_image, quantity, unit_price, total_price)
                VALUES (%s,%s,%s,%s,%s,%s,%s)
            """, (order['id'], item['product_id'], item['name'], item.get('image_url'),
                  item['quantity'], item['price'], float(item['price']) * int(item['quantity'])))
        cur.execute("DELETE FROM cart WHERE user_id=%s", (request.user_id,))
        conn.commit()
        return jsonify(dict(order)), 201
    except Exception as e:
        conn.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        cur.close()
        conn.close()

@app.route('/api/orders', methods=['GET'])
@token_required
def get_user_orders():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT o.*, json_agg(json_build_object('id', oi.id, 'product_name', oi.product_name,
            'product_image', oi.product_image, 'quantity', oi.quantity,
            'unit_price', oi.unit_price, 'total_price', oi.total_price)) as items
        FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.user_id = %s GROUP BY o.id ORDER BY o.created_at DESC
    """, (request.user_id,))
    orders = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify([dict(o) for o in orders])

@app.route('/api/orders/<int:order_id>', methods=['GET'])
@token_required
def get_order(order_id):
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT o.*, json_agg(json_build_object('id', oi.id, 'product_name', oi.product_name,
            'product_image', oi.product_image, 'quantity', oi.quantity,
            'unit_price', oi.unit_price, 'total_price', oi.total_price)) as items
        FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.id = %s AND o.user_id = %s GROUP BY o.id
    """, (order_id, request.user_id))
    order = cur.fetchone()
    cur.close()
    conn.close()
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    return jsonify(dict(order))

# ─── WISHLIST ────────────────────────────────────────────────────────────────

@app.route('/api/wishlist', methods=['GET'])
@token_required
def get_wishlist():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT w.id, p.id as product_id, p.name, p.price, p.original_price, p.image_url, p.badge
        FROM wishlists w JOIN products p ON w.product_id = p.id WHERE w.user_id = %s
    """, (request.user_id,))
    items = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify([dict(i) for i in items])

@app.route('/api/wishlist', methods=['POST'])
@token_required
def add_wishlist():
    data = request.get_json()
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("INSERT INTO wishlists (user_id, product_id) VALUES (%s,%s)", (request.user_id, data['product_id']))
        conn.commit()
        return jsonify({'message': 'Added'}), 201
    except:
        conn.rollback()
        return jsonify({'message': 'Already in wishlist'}), 200
    finally:
        cur.close()
        conn.close()

@app.route('/api/wishlist/<int:product_id>', methods=['DELETE'])
@token_required
def remove_wishlist(product_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM wishlists WHERE user_id=%s AND product_id=%s", (request.user_id, product_id))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({'message': 'Removed'})

# ─── ADMIN ───────────────────────────────────────────────────────────────────

@app.route('/api/admin/dashboard', methods=['GET'])
@admin_required
def admin_dashboard():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT COUNT(*) as count FROM orders")
    total_orders = cur.fetchone()['count']
    cur.execute("SELECT COUNT(*) as count FROM users WHERE role='user'")
    total_users = cur.fetchone()['count']
    cur.execute("SELECT COALESCE(SUM(total_amount),0) as revenue FROM orders WHERE status='delivered'")
    revenue = cur.fetchone()['revenue']
    cur.execute("SELECT COUNT(*) as count FROM products WHERE is_active=TRUE")
    total_products = cur.fetchone()['count']
    cur.execute("SELECT status, COUNT(*) as count FROM orders GROUP BY status")
    status_counts = {row['status']: row['count'] for row in cur.fetchall()}
    cur.execute("""
        SELECT o.*, u.name as user_name, u.email as user_email
        FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 10
    """)
    recent_orders = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify({'total_orders': total_orders, 'total_users': total_users, 'revenue': float(revenue),
                    'total_products': total_products, 'status_counts': status_counts,
                    'recent_orders': [dict(o) for o in recent_orders]})

@app.route('/api/admin/orders', methods=['GET'])
@admin_required
def admin_get_orders():
    status = request.args.get('status')
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 20))
    offset = (page - 1) * limit
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    where = "WHERE o.status = %s" if status else ""
    params = [status] if status else []
    cur.execute(f"""
        SELECT o.*, u.name as user_name, u.email as user_email,
        json_agg(json_build_object('product_name', oi.product_name, 'quantity', oi.quantity,
            'unit_price', oi.unit_price, 'product_image', oi.product_image)) as items
        FROM orders o JOIN users u ON o.user_id = u.id LEFT JOIN order_items oi ON o.id = oi.order_id
        {where} GROUP BY o.id, u.name, u.email ORDER BY o.created_at DESC LIMIT %s OFFSET %s
    """, params + [limit, offset])
    orders = cur.fetchall()
    cur.execute(f"SELECT COUNT(*) FROM orders o {where}", params)
    total = cur.fetchone()['count']
    cur.close()
    conn.close()
    return jsonify({'orders': [dict(o) for o in orders], 'total': total})

@app.route('/api/admin/orders/<int:order_id>/status', methods=['PUT'])
@admin_required
def update_order_status(order_id):
    data = request.get_json()
    new_status = data.get('status')
    if new_status not in ['pending', 'accepted', 'packing', 'shipping', 'delivered', 'rejected']:
        return jsonify({'error': 'Invalid status'}), 400
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("UPDATE orders SET status=%s, updated_at=CURRENT_TIMESTAMP WHERE id=%s RETURNING *", (new_status, order_id))
    order = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(dict(order)) if order else (jsonify({'error': 'Not found'}), 404)

@app.route('/api/admin/users', methods=['GET'])
@admin_required
def admin_get_users():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at, COUNT(o.id) as order_count
        FROM users u LEFT JOIN orders o ON u.id = o.user_id
        WHERE u.role = 'user' GROUP BY u.id ORDER BY u.created_at DESC
    """)
    users = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify([dict(u) for u in users])

@app.route('/api/admin/orders/<int:order_id>/refund', methods=['POST'])
@admin_required
def admin_refund_order(order_id):
    """Admin can issue Stripe refund for any order."""
    import stripe as stripe_lib
    stripe_lib.api_key = os.getenv('STRIPE_SECRET_KEY', '')
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT * FROM orders WHERE id=%s", (order_id,))
    order = cur.fetchone()
    if not order:
        cur.close()
        conn.close()
        return jsonify({'error': 'Order not found'}), 404
    if not order.get('stripe_payment_intent'):
        # Non-Stripe order, just update status
        cur.execute("UPDATE orders SET status='rejected', updated_at=CURRENT_TIMESTAMP WHERE id=%s RETURNING *", (order_id,))
        updated = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({'order': dict(updated), 'message': 'Order rejected (no Stripe payment)'})
    try:
        refund = stripe_lib.Refund.create(payment_intent=order['stripe_payment_intent'])
        cur.execute("""
            UPDATE orders SET status='rejected', payment_status='refunded', updated_at=CURRENT_TIMESTAMP
            WHERE id=%s RETURNING *
        """, (order_id,))
        updated = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({'order': dict(updated), 'refund_id': refund.id, 'message': 'Refund issued successfully'})
    except Exception as e:
        conn.rollback()
        cur.close()
        conn.close()
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    init_db()
    add_stripe_columns()
    app.run(debug=True, port=5000)
