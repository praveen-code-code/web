from flask import Blueprint, request, jsonify
import bcrypt
import jwt
from datetime import datetime, timedelta
from database import get_db
from config import Config

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    phone = data.get('phone', '')

    if not name or not email or not password:
        return jsonify({'error': 'Name, email and password are required'}), 400

    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute(
            "INSERT INTO users (name, email, password, phone) VALUES (%s, %s, %s, %s) RETURNING id, name, email, role",
            (name, email, hashed, phone)
        )
        user = dict(cur.fetchone())
        conn.commit()

        token = jwt.encode({
            'user_id': user['id'],
            'email': user['email'],
            'role': user['role'],
            'exp': datetime.utcnow() + Config.JWT_EXPIRATION_DELTA
        }, Config.JWT_SECRET_KEY, algorithm='HS256')

        return jsonify({'token': token, 'user': user}), 201
    except Exception as e:
        conn.rollback()
        if 'unique' in str(e).lower():
            return jsonify({'error': 'Email already registered'}), 409
        return jsonify({'error': str(e)}), 500
    finally:
        cur.close()
        conn.close()

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE email = %s", (email,))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if not user or not bcrypt.checkpw(password.encode(), user['password'].encode()):
        return jsonify({'error': 'Invalid credentials'}), 401

    token = jwt.encode({
        'user_id': user['id'],
        'email': user['email'],
        'role': user['role'],
        'exp': datetime.utcnow() + Config.JWT_EXPIRATION_DELTA
    }, Config.JWT_SECRET_KEY, algorithm='HS256')

    return jsonify({
        'token': token,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'role': user['role'],
            'phone': user['phone']
        }
    })

@auth_bp.route('/profile', methods=['GET'])
def get_profile():
    from middleware import token_required
    # handled via decorator in actual use
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    try:
        data = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
    except:
        return jsonify({'error': 'Invalid token'}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT id, name, email, phone, address, city, state, zip, country, role, created_at FROM users WHERE id = %s", (data['user_id'],))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify(dict(user))

@auth_bp.route('/profile', methods=['PUT'])
def update_profile():
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    try:
        data_token = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
    except:
        return jsonify({'error': 'Invalid token'}), 401

    data = request.get_json()
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        UPDATE users SET name=%s, phone=%s, address=%s, city=%s, state=%s, zip=%s, country=%s
        WHERE id=%s RETURNING id, name, email, phone, address, city, state, zip, country, role
    """, (
        data.get('name'), data.get('phone'), data.get('address'),
        data.get('city'), data.get('state'), data.get('zip'),
        data.get('country'), data_token['user_id']
    ))
    user = dict(cur.fetchone())
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(user)
