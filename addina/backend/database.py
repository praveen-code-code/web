import psycopg2
import psycopg2.extras
import os
from dotenv import load_dotenv

load_dotenv()

def get_db():
    conn = psycopg2.connect(
        
        host = "localhost",
        database = "postgres",
        user = "postgres",
        password = "1616"
    )
    
    return conn

def init_db():
    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            phone VARCHAR(20),
            address TEXT,
            city VARCHAR(100),
            state VARCHAR(100),
            zipcode VARCHAR(20),
            role VARCHAR(20) DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS categories (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            slug VARCHAR(100) UNIQUE NOT NULL,
            image_url TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS products (
            id SERIAL PRIMARY KEY,
            name VARCHAR(200) NOT NULL,
            slug VARCHAR(200) UNIQUE NOT NULL,
            description TEXT,
            price DECIMAL(10,2) NOT NULL,
            original_price DECIMAL(10,2),
            category_id INT REFERENCES categories(id),
            image_url TEXT,
            images TEXT[],
            stock INT DEFAULT 0,
            rating DECIMAL(3,2) DEFAULT 0,
            review_count INT DEFAULT 0,
            badge VARCHAR(50),
            is_featured BOOLEAN DEFAULT FALSE,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS cart (
            id SERIAL PRIMARY KEY,
            user_id INT REFERENCES users(id) ON DELETE CASCADE,
            product_id INT REFERENCES products(id) ON DELETE CASCADE,
            quantity INT DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, product_id)
        );

        CREATE TABLE IF NOT EXISTS orders (
            id SERIAL PRIMARY KEY,
            user_id INT REFERENCES users(id),
            order_number VARCHAR(50) UNIQUE NOT NULL,
            total_amount DECIMAL(10,2) NOT NULL,
            status VARCHAR(50) DEFAULT 'pending',
            payment_method VARCHAR(50) DEFAULT 'cod',
            payment_status VARCHAR(50) DEFAULT 'pending',
            shipping_name VARCHAR(100),
            shipping_email VARCHAR(100),
            shipping_phone VARCHAR(20),
            shipping_address TEXT,
            shipping_city VARCHAR(100),
            shipping_state VARCHAR(100),
            shipping_zipcode VARCHAR(20),
            notes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id SERIAL PRIMARY KEY,
            order_id INT REFERENCES orders(id) ON DELETE CASCADE,
            product_id INT REFERENCES products(id),
            product_name VARCHAR(200),
            product_image TEXT,
            quantity INT NOT NULL,
            unit_price DECIMAL(10,2) NOT NULL,
            total_price DECIMAL(10,2) NOT NULL
        );

        CREATE TABLE IF NOT EXISTS wishlists (
            id SERIAL PRIMARY KEY,
            user_id INT REFERENCES users(id) ON DELETE CASCADE,
            product_id INT REFERENCES products(id) ON DELETE CASCADE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, product_id)
        );

        CREATE TABLE IF NOT EXISTS reviews (
            id SERIAL PRIMARY KEY,
            user_id INT REFERENCES users(id),
            product_id INT REFERENCES products(id),
            rating INT CHECK(rating >= 1 AND rating <= 5),
            comment TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    # Seed categories
    cur.execute("""
        INSERT INTO categories (name, slug, image_url) VALUES
        ('Chairs', 'chairs', 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400'),
        ('Sofas', 'sofas', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400'),
        ('Tables', 'tables', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400'),
        ('Beds', 'beds', 'https://images.unsplash.com/photo-1505693314120-0d443867891c?w=400'),
        ('Lighting', 'lighting', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'),
        ('Decor', 'decor', 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400')
        ON CONFLICT (slug) DO NOTHING;
    """)

    # Seed products
    cur.execute("""
        INSERT INTO products (name, slug, description, price, original_price, category_id, image_url, stock, badge, is_featured) VALUES
        ('Brasslegged Armchair', 'brasslegged-armchair', 'Elegant teal velvet armchair with brass legs, perfect for modern interiors.', 150.00, 180.00, 1, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', 15, NULL, true),
        ('Leather Chair', 'leather-chair', 'Premium burnt orange leather chair with ergonomic design.', 200.00, 220.00, 1, 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500', 10, '10% Off', true),
        ('Chair Pillow', 'chair-pillow', 'Minimalist grey accent chair with matching pillow.', 49.00, NULL, 1, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', 20, NULL, true),
        ('Alexander Roll Arm Sofa', 'alexander-roll-arm-sofa', 'Classic roll arm sofa in cream fabric, timeless elegance.', 150.00, 170.00, 2, 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=500', 8, '10% Off', true),
        ('Stylish Grey Chair', 'stylish-grey-chair', 'Contemporary button-tufted grey chair for living rooms.', 150.00, 170.00, 1, 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500', 12, '10% Off', false),
        ('Seater Gray Sofa', 'seater-gray-sofa', 'Curved modern sofa in burnt orange, statement piece.', 300.00, 350.00, 2, 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=500', 5, '15% Off', false),
        ('Wooden Chair', 'wooden-chair', 'Simple and sturdy wooden accent chair.', 129.00, NULL, 1, 'https://images.unsplash.com/photo-1551298370-9d3d53740c72?w=500', 18, NULL, false),
        ('Alexander Sofa', 'alexander-sofa', 'Dark charcoal swivel armchair, modern and functional.', 150.00, 170.00, 2, 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=500', 7, '10% Off', false),
        ('Stylish Rattan Chair', 'stylish-rattan-chair', 'Handwoven rattan chair with dark cushion.', 150.00, 170.00, 1, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', 9, '10% Off', false),
        ('Chair Nobody Armchair', 'chair-nobody-armchair', 'Mid-century modern armchair in natural wood and black fabric.', 80.00, NULL, 1, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', 14, 'NEW', false),
        ('Realistic Sofa', 'realistic-sofa', 'Plaid pattern accent chair, cozy and stylish.', 49.00, NULL, 2, 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=500', 20, NULL, false),
        ('Dining Table', 'dining-table', 'Minimalist round dining table, perfect for small spaces.', 190.00, 220.00, 3, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', 6, NULL, false),
        ('Wicker Hanging Chair', 'wicker-hanging-chair', 'Cozy wicker hanging chair with cushions.', 280.00, 400.00, 1, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', 4, NULL, false)
        ON CONFLICT (slug) DO NOTHING;
    """)

    # Create admin user
    import bcrypt
    admin_pw = bcrypt.hashpw(b'admin123', bcrypt.gensalt()).decode('utf-8')
    cur.execute("""
        INSERT INTO users (name, email, password, role) VALUES
        ('Admin', 'admin@addina.com', %s, 'admin')
        ON CONFLICT (email) DO NOTHING;
    """, (admin_pw,))

    conn.commit()
    cur.close()
    conn.close()
    print("Database initialized successfully!")

if __name__ == '__main__':
    init_db()

def add_stripe_columns():
    """Add Stripe-specific columns to orders table if not exist."""
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("""
            ALTER TABLE orders
            ADD COLUMN IF NOT EXISTS stripe_session_id VARCHAR(255),
            ADD COLUMN IF NOT EXISTS stripe_payment_intent VARCHAR(255);
        """)
        conn.commit()
        print("Stripe columns added/verified.")
    except Exception as e:
        conn.rollback()
        print(f"Note: {e}")
    finally:
        cur.close()
        conn.close()
