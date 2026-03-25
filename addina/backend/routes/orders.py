from flask import Blueprint, request, jsonify
import jwt
import random
import string
from datetime import datetime
from config import Config
from database import get_db

orders_bp = Blueprint('orders', __name__)

def get_user_id():
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    try:
        data = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
        return data['user_id']
    except:
        return None

def generate_order_number():
    return 'ORD-' + ''.join(random.choices(string.digits, k=8))

@orders_bp.route('/', methods=['POST'])
def create_order():
    user_id = get_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    data = request.get_json()
    conn = get_db()
    cur = conn.cursor()

    # Get cart items
    cur.execute("""
        SELECT c.quantity, p.id as product_id, p.name, p.price, p.image_url
        FROM cart c JOIN products p ON c.product_id = p.id
        WHERE c.user_id = %s
    """, (user_id,))
    cart_items = [dict(r) for r in cur.fetchall()]

    if not cart_items:
        cur.close()
        conn.close()
        return jsonify({'error': 'Cart is empty'}), 400

    subtotal = sum(item['price'] * item['quantity'] for item in cart_items)
    shipping_fee = 0 if subtotal > 100 else 10
    total = subtotal + shipping_fee
    order_number = generate_order_number()

    # Create order
    cur.execute("""
        INSERT INTO orders (user_id, order_number, status, payment_method, payment_status,
            subtotal, shipping_fee, total, shipping_name, shipping_phone, shipping_address,
            shipping_city, shipping_state, shipping_zip, shipping_country, notes)
        VALUES (%s,%s,'pending',%s,'pending',%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        RETURNING *
    """, (
        user_id, order_number, data.get('payment_method', 'cod'),
        subtotal, shipping_fee, total,
        data.get('name'), data.get('phone'), data.get('address'),
        data.get('city'), data.get('state'), data.get('zip'),
        data.get('country', 'US'), data.get('notes')
    ))
    order = dict(cur.fetchone())

    # Insert order items
    for item in cart_items:
        cur.execute("""
            INSERT INTO order_items (order_id, product_id, product_name, product_image, quantity, price, subtotal)
            VALUES (%s,%s,%s,%s,%s,%s,%s)
        """, (order['id'], item['product_id'], item['name'], item['image_url'],
              item['quantity'], item['price'], item['price'] * item['quantity']))

    # Clear cart
    cur.execute("DELETE FROM cart WHERE user_id = %s", (user_id,))
    conn.commit()
    cur.close()
    conn.close()

    return jsonify(order), 201

@orders_bp.route('/', methods=['GET'])
def get_orders():
    user_id = get_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT o.*, 
            json_agg(json_build_object(
                'id', oi.id, 'product_name', oi.product_name, 'product_image', oi.product_image,
                'quantity', oi.quantity, 'price', oi.price, 'subtotal', oi.subtotal
            )) as items
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.user_id = %s
        GROUP BY o.id
        ORDER BY o.created_at DESC
    """, (user_id,))
    orders = [dict(r) for r in cur.fetchall()]
    cur.close()
    conn.close()
    return jsonify(orders)

@orders_bp.route('/<int:order_id>', methods=['GET'])
def get_order(order_id):
    user_id = get_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT o.*,
            json_agg(json_build_object(
                'id', oi.id, 'product_name', oi.product_name, 'product_image', oi.product_image,
                'quantity', oi.quantity, 'price', oi.price, 'subtotal', oi.subtotal
            )) as items
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.id = %s AND o.user_id = %s
        GROUP BY o.id
    """, (order_id, user_id))
    order = cur.fetchone()
    cur.close()
    conn.close()
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    return jsonify(dict(order))
