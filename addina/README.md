# 🪑 ADDINA Furniture E-Commerce – Full Stack

React · Flask · PostgreSQL · **Stripe**

---

## 🚀 Quick Start

### 1. PostgreSQL
```sql
CREATE DATABASE addina_db;
```

### 2. Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# → Edit .env with your values (see Stripe section below)

# Start (auto-inits DB + seeds data + adds Stripe columns)
python app.py
```
Runs on `http://localhost:5000`

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
Runs on `http://localhost:3000`

---

## 💳 Stripe Setup

### Step 1 – Get your keys
1. Create a free account at **stripe.com**
2. Go to **Developers → API Keys**
3. Copy your **Publishable key** (`pk_test_…`) and **Secret key** (`sk_test_…`)

### Step 2 – Add to `.env`
```env
DATABASE_URL=postgresql://user:password@localhost:5432/addina_db
JWT_SECRET=change-this-secret

STRIPE_SECRET_KEY=sk_test_YOUR_KEY_HERE
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET  # optional, for webhooks
FRONTEND_URL=http://localhost:3000
```

### Step 3 – Stripe Webhooks (optional but recommended)
```bash
# Install Stripe CLI
stripe login
stripe listen --forward-to localhost:5000/api/stripe/webhook
# Copy the webhook signing secret → STRIPE_WEBHOOK_SECRET in .env
```

### Test Card Numbers
| Scenario        | Card Number          |
|-----------------|----------------------|
| ✅ Success       | `4242 4242 4242 4242` |
| ❌ Decline       | `4000 0000 0000 0002` |
| 🔐 Auth required | `4000 0025 0000 3155` |

Use any future expiry (e.g., `12/34`) and any 3-digit CVC.

---

## 👤 Demo Credentials
- **Admin:** `admin@addina.com` / `admin123`
- **User:** Register at `/signup`

---

## 📁 Project Structure
```
addina/
├── backend/
│   ├── app.py              ← Flask app, all REST routes
│   ├── stripe_routes.py    ← Stripe: PaymentIntent, Checkout Session, Webhooks, Refunds
│   ├── auth.py             ← JWT middleware
│   ├── database.py         ← Schema, seed data, migrations
│   ├── requirements.txt    ← Flask, stripe, bcrypt, psycopg2…
│   └── .env.example
└── frontend/
    └── src/
        ├── components/
        │   ├── Navbar / Footer / ProductCard
        │   └── StripePayment.jsx  ← Stripe Elements wrapper
        ├── context/
        │   ├── AuthContext.jsx
        │   └── CartContext.jsx
        ├── pages/
        │   ├── Home / Shop / ProductDetail
        │   ├── Cart.jsx           ← Multi-step checkout with Stripe + COD
        │   ├── CheckoutSuccess.jsx← Stripe redirect landing page
        │   ├── Orders.jsx         ← Order history + tracking progress
        │   ├── Admin.jsx          ← Dashboard, order management, refunds
        │   ├── About / Blog / Contact / Wishlist / Account
        │   └── Login / Signup
        └── utils/
            ├── api.js
            └── stripe.js
```

---

## ✨ Features
| Feature | Details |
|---------|---------|
| Auth | JWT + bcrypt signup/login, role-based (user/admin) |
| Products | Catalog, categories, search, sort, filter, pagination |
| Cart | Persistent, quantity management, free shipping threshold |
| Checkout | 3-step: Cart → Shipping → Payment |
| **Stripe Payments** | Card, Apple Pay, Google Pay via Payment Element |
| **Stripe Checkout** | Hosted Stripe-branded checkout page option |
| **COD** | Cash on Delivery option |
| **Webhooks** | `payment_intent.succeeded`, `checkout.session.completed` |
| **Refunds** | Admin can issue Stripe refunds from admin panel |
| Order Tracking | Pending → Accepted → Packing → Shipping → Delivered |
| Admin Panel | Dashboard, order management, user list, status updates |
| Wishlist | Save favourites across sessions |
| Responsive | Mobile-first, smooth Framer Motion animations |

---

## 🌐 API Reference (key endpoints)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/stripe/config` | — | Get publishable key |
| POST | `/api/stripe/create-payment-intent` | 🔑 | Create PaymentIntent |
| POST | `/api/stripe/create-checkout-session` | 🔑 | Hosted checkout redirect |
| POST | `/api/stripe/verify-session` | 🔑 | Verify & create order after redirect |
| POST | `/api/stripe/webhook` | — | Stripe event handler |
| PUT | `/api/admin/orders/:id/status` | 👑 | Update order status |
| POST | `/api/admin/orders/:id/refund` | 👑 | Issue Stripe refund |
