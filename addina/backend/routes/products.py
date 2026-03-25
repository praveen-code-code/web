from flask import Blueprint, request, jsonify
from database import get_db

products_bp = Blueprint('products', __name__)

@products_bp.route('/', methods=['GET'])
def get_products():
    category = request.args.get('category')
    featured = request.args.get('featured')
    search = request.args.get('search')
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 20))
    offset = (page - 1) * limit

    conn = get_db()
    cur = conn.cursor()

    query = """
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = TRUE
    """
    params = []

    if category:
        query += " AND c.slug = %s"
        params.append(category)
    if featured == 'true':
        query += " AND p.is_featured = TRUE"
    if search:
        query += " AND (p.name ILIKE %s OR p.description ILIKE %s)"
        params.extend([f'%{search}%', f'%{search}%'])

    # Count
    count_query = f"SELECT COUNT(*) FROM ({query}) sub"
    cur.execute(count_query, params)
    total = cur.fetchone()['count']

    query += " ORDER BY p.created_at DESC LIMIT %s OFFSET %s"
    params.extend([limit, offset])

    cur.execute(query, params)
    products = [dict(r) for r in cur.fetchall()]
    cur.close()
    conn.close()

    return jsonify({'products': products, 'total': total, 'page': page, 'limit': limit})

@products_bp.route('/<slug>', methods=['GET'])
def get_product(slug):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.slug = %s AND p.is_active = TRUE
    """, (slug,))
    product = cur.fetchone()
    cur.close()
    conn.close()
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    return jsonify(dict(product))

@products_bp.route('/categories/all', methods=['GET'])
def get_categories():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM categories ORDER BY name")
    cats = [dict(r) for r in cur.fetchall()]
    cur.close()
    conn.close()
    return jsonify(cats)

# Admin product management
@products_bp.route('/', methods=['POST'])
def create_product():
    from middleware import admin_required
    from flask import request
    import jwt
    from config import Config
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    try:
        d = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
        if d.get('role') != 'admin':
            return jsonify({'error': 'Admin required'}), 403
    except:
        return jsonify({'error': 'Invalid token'}), 401

    data = request.get_json()
    conn = get_db()
    cur = conn.cursor()
    import re
    slug = re.sub(r'[^a-z0-9-]', '-', data['name'].lower()).strip('-')
    cur.execute("""
        INSERT INTO products (name, slug, description, price, original_price, category_id, image_url, stock, badge, is_featured)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING *
    """, (data['name'], slug, data.get('description'), data['price'], data.get('original_price'),
          data.get('category_id'), data.get('image_url'), data.get('stock', 0),
          data.get('badge'), data.get('is_featured', False)))
    product = dict(cur.fetchone())
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(product), 201

@products_bp.route('/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    import jwt
    from config import Config
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    try:
        d = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
        if d.get('role') != 'admin':
            return jsonify({'error': 'Admin required'}), 403
    except:
        return jsonify({'error': 'Invalid token'}), 401

    data = request.get_json()
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        UPDATE products SET name=%s, description=%s, price=%s, original_price=%s,
        category_id=%s, image_url=%s, stock=%s, badge=%s, is_featured=%s, is_active=%s
        WHERE id=%s RETURNING *
    """, (data.get('name'), data.get('description'), data.get('price'), data.get('original_price'),
          data.get('category_id'), data.get('image_url'), data.get('stock'),
          data.get('badge'), data.get('is_featured'), data.get('is_active', True), product_id))
    product = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(dict(product))

@products_bp.route('/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    import jwt
    from config import Config
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    try:
        d = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
        if d.get('role') != 'admin':
            return jsonify({'error': 'Admin required'}), 403
    except:
        return jsonify({'error': 'Invalid token'}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("UPDATE products SET is_active = FALSE WHERE id = %s", (product_id,))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({'message': 'Product deleted'})
