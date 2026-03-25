from flask import Blueprint, request, jsonify
import jwt
from config import Config
from database import get_db

admin_bp = Blueprint('admin', __name__)

def require_admin():
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    try:
        data = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
        if data.get('role') != 'admin':
            return None, jsonify({'error': 'Admin access required'}), 403
        return data['user_id'], None, None
    except:
        return None, jsonify({'error': 'Invalid token'}), 401

@admin_bp.route('/dashboard', methods=['GET'])
def dashboard():
    uid, err, code = require_admin()
    if err:
        return err, code

    conn = get_db()
    cur = conn.cursor()

    cur.execute("SELECT COUNT(*) as count FROM users WHERE role = 'user'")
    total_users = cur.fetchone()['count']

    cur.execute("SELECT COUNT(*) as count FROM orders")
    total_orders = cur.fetchone()['count']

    cur.execute("SELECT COALESCE(SUM(total), 0) as revenue FROM orders WHERE status != 'cancelled'")
    total_revenue = float(cur.fetchone()['revenue'])

    cur.execute("SELECT COUNT(*) as count FROM products WHERE is_active = TRUE")
    total_products = cur.fetchone()['count']

    cur.execute("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'")
    pending_orders = cur.fetchone()['count']

    cur.execute("""
        SELECT status, COUNT(*) as count FROM orders GROUP BY status
    """)
    status_counts = {r['status']: r['count'] for r in cur.fetchall()}

    cur.execute("""
        SELECT o.id, o.order_number, o.status, o.total, o.created_at,
               u.name as user_name, u.email as user_email
        FROM orders o JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC LIMIT 10
    """)
    recent_orders = [dict(r) for r in cur.fetchall()]

    cur.close()
    conn.close()

    return jsonify({
        'total_users': total_users,
        'total_orders': total_orders,
        'total_revenue': total_revenue,
        'total_products': total_products,
        'pending_orders': pending_orders,
        'status_counts': status_counts,
        'recent_orders': recent_orders
    })

@admin_bp.route('/orders', methods=['GET'])
def get_all_orders():
    uid, err, code = require_admin()
    if err:
        return err, code

    status = request.args.get('status')
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 20))
    offset = (page - 1) * limit

    conn = get_db()
    cur = conn.cursor()

    query = """
        SELECT o.*, u.name as user_name, u.email as user_email, u.phone as user_phone,
            json_agg(json_build_object(
                'id', oi.id, 'product_name', oi.product_name, 'product_image', oi.product_image,
                'quantity', oi.quantity, 'price', oi.price, 'subtotal', oi.subtotal
            )) as items
        FROM orders o
        JOIN users u ON o.user_id = u.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
    """
    params = []
    if status:
        query += " WHERE o.status = %s"
        params.append(status)

    query += " GROUP BY o.id, u.name, u.email, u.phone ORDER BY o.created_at DESC LIMIT %s OFFSET %s"
    params.extend([limit, offset])

    cur.execute(query, params)
    orders = [dict(r) for r in cur.fetchall()]

    # Count
    count_query = "SELECT COUNT(*) as count FROM orders"
    if status:
        count_query += " WHERE status = %s"
        cur.execute(count_query, [status])
    else:
        cur.execute(count_query)
    total = cur.fetchone()['count']

    cur.close()
    conn.close()
    return jsonify({'orders': orders, 'total': total})

@admin_bp.route('/orders/<int:order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    uid, err, code = require_admin()
    if err:
        return err, code

    data = request.get_json()
    new_status = data.get('status')
    valid_statuses = ['pending', 'accepted', 'packing', 'shipping', 'delivered', 'cancelled']

    if new_status not in valid_statuses:
        return jsonify({'error': 'Invalid status'}), 400

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        UPDATE orders SET status = %s, updated_at = CURRENT_TIMESTAMP
        WHERE id = %s RETURNING *
    """, (new_status, order_id))
    order = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()

    if not order:
        return jsonify({'error': 'Order not found'}), 404
    return jsonify(dict(order))

@admin_bp.route('/users', methods=['GET'])
def get_users():
    uid, err, code = require_admin()
    if err:
        return err, code

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
               COUNT(o.id) as order_count
        FROM users u
        LEFT JOIN orders o ON u.id = o.user_id
        WHERE u.role = 'user'
        GROUP BY u.id
        ORDER BY u.created_at DESC
    """)
    users = [dict(r) for r in cur.fetchall()]
    cur.close()
    conn.close()
    return jsonify(users)

@admin_bp.route('/products', methods=['GET'])
def get_admin_products():
    uid, err, code = require_admin()
    if err:
        return err, code

    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT p.*, c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ORDER BY p.created_at DESC
    """)
    products = [dict(r) for r in cur.fetchall()]
    cur.close()
    conn.close()
    return jsonify(products)
