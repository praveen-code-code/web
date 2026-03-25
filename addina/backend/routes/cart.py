from flask import Blueprint, request, jsonify
import jwt
from config import Config
from database import get_db

cart_bp = Blueprint('cart', __name__)

def get_user_id():
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    try:
        data = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
        return data['user_id']
    except:
        return None

@cart_bp.route('/', methods=['GET'])
def get_cart():
    user_id = get_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT c.id, c.quantity, c.product_id,
               p.name, p.price, p.original_price, p.image_url, p.stock, p.badge
        FROM cart c
        JOIN products p ON c.product_id = p.id
        WHERE c.user_id = %s
    """, (user_id,))
    items = [dict(r) for r in cur.fetchall()]
    cur.close()
    conn.close()
    return jsonify(items)

@cart_bp.route('/', methods=['POST'])
def add_to_cart():
    user_id = get_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    data = request.get_json()
    product_id = data.get('product_id')
    quantity = data.get('quantity', 1)

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO cart (user_id, product_id, quantity)
        VALUES (%s, %s, %s)
        ON CONFLICT (user_id, product_id)
        DO UPDATE SET quantity = cart.quantity + %s
        RETURNING *
    """, (user_id, product_id, quantity, quantity))
    item = dict(cur.fetchone())
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(item), 201

@cart_bp.route('/<int:item_id>', methods=['PUT'])
def update_cart_item(item_id):
    user_id = get_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    data = request.get_json()
    quantity = data.get('quantity', 1)

    conn = get_db()
    cur = conn.cursor()
    if quantity <= 0:
        cur.execute("DELETE FROM cart WHERE id = %s AND user_id = %s", (item_id, user_id))
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({'message': 'Item removed'})

    cur.execute("""
        UPDATE cart SET quantity = %s WHERE id = %s AND user_id = %s RETURNING *
    """, (quantity, item_id, user_id))
    item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(dict(item))

@cart_bp.route('/<int:item_id>', methods=['DELETE'])
def remove_from_cart(item_id):
    user_id = get_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM cart WHERE id = %s AND user_id = %s", (item_id, user_id))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({'message': 'Item removed'})

@cart_bp.route('/clear', methods=['DELETE'])
def clear_cart():
    user_id = get_user_id()
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM cart WHERE user_id = %s", (user_id,))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({'message': 'Cart cleared'})

@cart_bp.route('/count', methods=['GET'])
def get_cart_count():
    user_id = get_user_id()
    if not user_id:
        return jsonify({'count': 0})

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT COALESCE(SUM(quantity), 0) as count FROM cart WHERE user_id = %s", (user_id,))
    result = cur.fetchone()
    cur.close()
    conn.close()
    return jsonify({'count': int(result['count'])})
