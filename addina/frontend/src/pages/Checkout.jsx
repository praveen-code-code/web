import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Truck, CheckCircle, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
    notes: ''
  });
  const [step, setStep] = useState(1);

  const shipping = cartTotal > 100 ? 0 : 10;
  const total = cartTotal + shipping;

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.address || !form.city) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const res = await ordersAPI.createOrder({ ...form, payment_method: paymentMethod });
      toast.success('Order placed successfully!');
      navigate(`/orders/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, name, type = 'text', required, placeholder, half }) => (
    <div style={{ gridColumn: half ? 'span 1' : 'span 2' }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A4A', marginBottom: 6 }}>
        {label} {required && <span style={{ color: '#E53935' }}>*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        required={required}
        placeholder={placeholder}
        className="input"
      />
    </div>
  );

  return (
    <div>
      <Navbar />

      <div style={{ background: '#FAF8F4', padding: '24px 0', borderBottom: '1px solid #E8E4DC' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#888', marginBottom: 12 }}>
            <Link to="/" style={{ color: '#8B6914' }}>Home</Link>
            <ChevronRight size={14} />
            <Link to="/cart" style={{ color: '#8B6914' }}>Cart</Link>
            <ChevronRight size={14} />
            <span>Checkout</span>
          </div>
          <h1 style={{ fontSize: 36, fontFamily: 'Playfair Display' }}>Checkout</h1>
        </div>
      </div>

      <div className="container" style={{ padding: '40px 24px' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 32, alignItems: 'start' }}>
            {/* Left: shipping + payment */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Shipping details */}
              <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E8E4DC', padding: 28 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: '#8B6914', color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, fontWeight: 700
                  }}>1</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'DM Sans' }}>Shipping Details</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Field label="Full Name" name="name" required placeholder="John Doe" />
                  <Field label="Phone Number" name="phone" type="tel" required placeholder="+1 234 567 8900" half />
                  <Field label="Street Address" name="address" required placeholder="123 Main Street" />
                  <Field label="City" name="city" required placeholder="New York" half />
                  <Field label="State / Province" name="state" placeholder="NY" half />
                  <Field label="ZIP / Postal Code" name="zip" placeholder="10001" half />
                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A4A', marginBottom: 6 }}>Country</label>
                    <select name="country" value={form.country} onChange={handleChange} className="input">
                      <option value="US">United States</option>
                      <option value="UK">United Kingdom</option>
                      <option value="CA">Canada</option>
                      <option value="AU">Australia</option>
                      <option value="IN">India</option>
                    </select>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A4A', marginBottom: 6 }}>Order Notes (optional)</label>
                    <textarea name="notes" value={form.notes} onChange={handleChange}
                      placeholder="Any special instructions for your order?"
                      className="input" rows={3} style={{ resize: 'vertical' }}
                    />
                  </div>
                </div>
              </div>

              {/* Payment method */}
              <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E8E4DC', padding: 28 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: '#8B6914', color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, fontWeight: 700
                  }}>2</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, fontFamily: 'DM Sans' }}>Payment Method</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
                    { id: 'card', label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, AmEx' },
                    { id: 'paypal', label: 'PayPal', icon: '🅿️', desc: 'Safe & instant payment' },
                  ].map(method => (
                    <label key={method.id} style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: 16, borderRadius: 12, cursor: 'pointer',
                      border: '2px solid',
                      borderColor: paymentMethod === method.id ? '#8B6914' : '#E8E4DC',
                      background: paymentMethod === method.id ? 'rgba(139,105,20,0.04)' : 'white',
                      transition: 'all 0.2s'
                    }}>
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={() => setPaymentMethod(method.id)}
                        style={{ accentColor: '#8B6914', width: 18, height: 18 }}
                      />
                      <span style={{ fontSize: 22 }}>{method.icon}</span>
                      <div>
                        <p style={{ fontSize: 15, fontWeight: 600, color: '#1A1A1A' }}>{method.label}</p>
                        <p style={{ fontSize: 12, color: '#888' }}>{method.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Order summary */}
            <div style={{
              background: 'white', borderRadius: 20,
              border: '1px solid #E8E4DC', padding: 28,
              position: 'sticky', top: 100
            }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20, fontFamily: 'Playfair Display' }}>Order Summary</h3>

              <div style={{ maxHeight: 280, overflowY: 'auto', marginBottom: 20 }}>
                {cart.map(item => (
                  <div key={item.id} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 0', borderBottom: '1px solid #F5F0E8'
                  }}>
                    <img src={item.image_url} alt={item.name} style={{ width: 52, height: 52, objectFit: 'contain', background: '#F5F0E8', borderRadius: 8, padding: 4 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#1A1A1A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                      <p style={{ fontSize: 12, color: '#888' }}>Qty: {item.quantity}</p>
                    </div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: '#8B6914', flexShrink: 0 }}>
                      USD {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#6B6B6B' }}>
                  <span>Subtotal</span>
                  <span style={{ fontWeight: 600, color: '#1A1A1A' }}>USD {cartTotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#6B6B6B' }}>
                  <span>Shipping</span>
                  <span style={{ fontWeight: 600, color: shipping === 0 ? '#4CAF50' : '#1A1A1A' }}>
                    {shipping === 0 ? 'FREE' : `USD ${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, paddingTop: 12, borderTop: '2px solid #E8E4DC' }}>
                  <span>Total</span>
                  <span style={{ color: '#8B6914' }}>USD {total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || cart.length === 0}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: 20, padding: '14px', opacity: loading ? 0.7 : 1 }}
              >
                {loading ? 'Placing Order...' : `PLACE ORDER — USD ${total.toFixed(2)}`}
              </button>

              <p style={{ fontSize: 12, color: '#888', textAlign: 'center', marginTop: 12 }}>
                🔒 Secure & encrypted checkout
              </p>
            </div>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default Checkout;
