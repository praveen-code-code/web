import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiTrash2, FiMinus, FiPlus, FiArrowRight, FiShoppingCart,
  FiChevronRight, FiTruck, FiLock, FiCheck, FiShield,
} from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import StripePayment from '../components/StripePayment';
import PaymentSelector from '../components/PaymentSelector';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Cart.css';

const STEPS = ['Cart', 'Shipping', 'Payment', 'Done'];

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep]               = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [placing, setPlacing]         = useState(false);

  const [shipping, setShipping] = useState({
    name:    user?.name    || '',
    email:   user?.email   || '',
    phone:   user?.phone   || '',
    address: user?.address || '',
    city:    user?.city    || '',
    state:   user?.state   || '',
    zipcode: user?.zipcode || '',
    notes:   '',
  });

  const shippingCost = total >= 100 ? 0 : 9.99;
  const grandTotal   = total + shippingCost;

  /* ── helpers ────────────────────────────────────────────────────────── */
  const cartItems = () =>
    cart.map(i => ({
      product_id: i.product_id, name: i.name,
      price: i.price, quantity: i.quantity, image_url: i.image_url,
    }));

  const requireLogin = () => {
    if (!user) { toast.error('Please login to checkout'); navigate('/login'); return false; }
    return true;
  };

  /* ── COD ─────────────────────────────────────────────────────────────── */
  const handleCOD = async () => {
    if (!requireLogin()) return;
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        items: cartItems(), payment_method: 'cod', shipping,
      });
      setPlacedOrder(data);
      setStep(3);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Order failed');
    } finally {
      setPlacing(false);
    }
  };

  /* ── Stripe success callback ─────────────────────────────────────────── */
  const handleStripeSuccess = async ({ paymentIntentId, paymentMethod: pm }) => {
    try {
      const { data } = await api.post('/orders', {
        items: cartItems(),
        payment_method: pm || 'stripe',
        payment_status: 'paid',
        stripe_payment_intent: paymentIntentId,
        shipping,
      });
      setPlacedOrder(data);
      setStep(3);
      toast.success('Payment successful! Order placed. 🎉');
    } catch {
      toast.error('Payment received but order creation failed. Contact support.');
    }
  };

  /* ── Stripe hosted checkout (redirect) ───────────────────────────────── */
  const handleStripeCheckout = async () => {
    try {
      const { data } = await api.post('/stripe/create-checkout-session', {
        items: cartItems(), shipping,
      });
      window.location.href = data.session_url;
    } catch (e) {
      toast.error(e.response?.data?.error || 'Could not start checkout');
    }
  };

  /* ═══════════════════════════════════════════════════════════════════════
     EMPTY CART
  ═══════════════════════════════════════════════════════════════════════ */
  if (cart.length === 0 && step === 0) return (
    <div className="cart-page">
      <div className="page-hero"><div className="container">
        <h1>Shopping Cart</h1>
        <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><span>Cart</span></div>
      </div></div>
      <div className="container empty-cart">
        <div className="empty-icon"><FiShoppingCart size={64}/></div>
        <h2>Your cart is empty</h2>
        <p>Discover our beautiful furniture collection!</p>
        <Link to="/shop" className="btn btn-primary btn-lg">Start Shopping</Link>
      </div>
    </div>
  );

  /* ═══════════════════════════════════════════════════════════════════════
     CONFIRMATION
  ═══════════════════════════════════════════════════════════════════════ */
  if (step === 3 && placedOrder) return (
    <div className="cart-page">
      <div className="page-hero"><div className="container">
        <h1>Order Confirmed!</h1>
        <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><span>Confirmation</span></div>
      </div></div>
      <div className="container confirmation-wrap">
        <motion.div className="confirmation-card" initial={{scale:0.88,opacity:0}} animate={{scale:1,opacity:1}} transition={{type:'spring',stiffness:200}}>
          <div className="confirm-icon"><FiCheck size={40}/></div>
          <h2>Thank you, {shipping.name || user?.name}!</h2>
          <p>Order <strong>#{placedOrder.order_number}</strong> placed successfully.</p>
          <div className="confirm-details">
            {[
              ['Payment',         placedOrder.payment_method?.toUpperCase()],
              ['Payment Status',  placedOrder.payment_status === 'paid' ? '✅ Paid' : '⏳ Pending'],
              ['Order Total',     `USD ${Number(placedOrder.total_amount).toFixed(2)}`],
              ['Est. Delivery',   '5–7 business days'],
            ].map(([k,v]) => (
              <div key={k}><span>{k}</span><strong>{v}</strong></div>
            ))}
          </div>
          <div className="confirm-actions">
            <Link to={`/orders/${placedOrder.id}`} className="btn btn-primary btn-lg"><FiTruck/> Track My Order</Link>
            <Link to="/shop" className="btn btn-outline">Continue Shopping</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );

  /* ═══════════════════════════════════════════════════════════════════════
     MAIN LAYOUT
  ═══════════════════════════════════════════════════════════════════════ */
  return (
    <div className="cart-page">
      <div className="page-hero"><div className="container">
        <h1>{STEPS[step]}</h1>
        <div className="breadcrumb">
          <Link to="/">Home</Link><FiChevronRight size={14}/>
          <span>Cart</span>
          {step > 0 && <><FiChevronRight size={14}/><span>{STEPS[step]}</span></>}
        </div>
      </div></div>

      {/* ── Progress bar ── */}
      <div className="checkout-progress">
        <div className="container">
          <div className="progress-steps">
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`prog-step ${i <= step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
                  <div className="prog-dot">{i < step ? <FiCheck size={12}/> : i + 1}</div>
                  <span>{s}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`prog-line ${i < step ? 'done' : ''}`}/>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="container cart-layout">

        {/* ══ STEP 0 – Cart items ══════════════════════════════════════════ */}
        {step === 0 && (
          <div className="cart-items">
            <div className="cart-header">
              <span>Product</span><span>Price</span><span>Qty</span><span>Total</span><span/>
            </div>
            <AnimatePresence>
              {cart.map(item => (
                <motion.div key={item.id} className="cart-item"
                  layout exit={{opacity:0,height:0,marginBottom:0}} transition={{duration:0.22}}>
                  <div className="cart-product-info">
                    <Link to={`/product/${item.product_id}`}>
                      <img src={item.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'}
                        alt={item.name} onError={e=>e.target.src='https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'}/>
                    </Link>
                    <div>
                      <Link to={`/product/${item.product_id}`}><strong>{item.name}</strong></Link>
                      <span>USD {Number(item.price).toFixed(2)}</span>
                    </div>
                  </div>
                  <span className="cart-price hide-mobile">USD {Number(item.price).toFixed(2)}</span>
                  <div className="cart-qty">
                    <button onClick={()=>updateQuantity(item.id,item.quantity-1)} disabled={item.quantity<=1}><FiMinus/></button>
                    <span>{item.quantity}</span>
                    <button onClick={()=>updateQuantity(item.id,item.quantity+1)}><FiPlus/></button>
                  </div>
                  <span className="cart-total">USD {(item.price*item.quantity).toFixed(2)}</span>
                  <button className="remove-btn" onClick={()=>removeFromCart(item.id)}><FiTrash2/></button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* ══ STEP 1 – Shipping ════════════════════════════════════════════ */}
        {step === 1 && (
          <div className="checkout-form">
            <h2>Shipping Information</h2>
            <form onSubmit={e=>{e.preventDefault();if(!shipping.name||!shipping.email||!shipping.address){toast.error('Fill required fields');return;}setStep(2);}}>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Full Name *</label>
                  <input className="form-input" value={shipping.name} onChange={e=>setShipping({...shipping,name:e.target.value})} required/></div>
                <div className="form-group"><label className="form-label">Email *</label>
                  <input className="form-input" type="email" value={shipping.email} onChange={e=>setShipping({...shipping,email:e.target.value})} required/></div>
              </div>
              <div className="form-group"><label className="form-label">Phone</label>
                <input className="form-input" value={shipping.phone} onChange={e=>setShipping({...shipping,phone:e.target.value})}/></div>
              <div className="form-group"><label className="form-label">Street Address *</label>
                <input className="form-input" value={shipping.address} onChange={e=>setShipping({...shipping,address:e.target.value})} required/></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">City</label><input className="form-input" value={shipping.city} onChange={e=>setShipping({...shipping,city:e.target.value})}/></div>
                <div className="form-group"><label className="form-label">State</label><input className="form-input" value={shipping.state} onChange={e=>setShipping({...shipping,state:e.target.value})}/></div>
                <div className="form-group"><label className="form-label">ZIP</label><input className="form-input" value={shipping.zipcode} onChange={e=>setShipping({...shipping,zipcode:e.target.value})}/></div>
              </div>
              <div className="form-group"><label className="form-label">Order Notes</label>
                <textarea className="form-input" rows={2} value={shipping.notes} onChange={e=>setShipping({...shipping,notes:e.target.value})}/></div>
              <div className="checkout-actions">
                <button type="button" className="btn btn-outline" onClick={()=>setStep(0)}>← Back</button>
                <button type="submit" className="btn btn-primary btn-lg">Continue to Payment <FiArrowRight/></button>
              </div>
            </form>
          </div>
        )}

        {/* ══ STEP 2 – Payment ═════════════════════════════════════════════ */}
        {step === 2 && (
          <div className="checkout-form">

            {/* Payment method selector */}
            <PaymentSelector selected={paymentMethod} onChange={setPaymentMethod}/>

            <div className="payment-panel">

              {/* ── Card, Google Pay, Apple Pay, PayPal, PhonePe, UPI → Stripe ── */}
              {['card','gpay','applepay','paypal','phonepe','upi'].includes(paymentMethod) && (
                <div className="stripe-wrap">
                  <div className="stripe-header">
                    <FiLock size={13}/> <span>Payments processed securely by Stripe</span>
                    <div className="stripe-logos">
                      <span className="sl">VISA</span><span className="sl">MC</span>
                      <span className="sl">AMEX</span><span className="sl" style={{background:'#003087',color:'#fff'}}>PP</span>
                    </div>
                  </div>

                  <StripePayment
                    key={paymentMethod}       /* re-mount when method changes */
                    cart={cart}
                    shipping={shipping}
                    total={grandTotal}
                    method={paymentMethod}
                    onSuccess={handleStripeSuccess}
                    onError={msg=>toast.error(msg)}
                  />

                  <div className="stripe-alt-row">
                    <span>Need a hosted checkout page?</span>
                    <button className="btn btn-outline btn-sm" onClick={handleStripeCheckout}>
                      Open Stripe Checkout
                    </button>
                  </div>
                </div>
              )}

              {/* ── Cash on Delivery ── */}
              {paymentMethod === 'cod' && (
                <div className="cod-wrap">
                  <div className="cod-info">
                    <FiTruck size={36}/>
                    <div>
                      <h3>Cash on Delivery</h3>
                      <p>Pay with cash when your parcel arrives at your door. No online payment required.</p>
                      <ul>
                        <li><FiCheck size={13}/> No card needed</li>
                        <li><FiCheck size={13}/> Pay at your doorstep</li>
                        <li><FiCheck size={13}/> Exact change appreciated</li>
                      </ul>
                    </div>
                  </div>
                  <div className="checkout-actions">
                    <button className="btn btn-outline" onClick={()=>setStep(1)}>← Back</button>
                    <button className="btn btn-primary btn-lg" onClick={handleCOD} disabled={placing}>
                      <FiTruck/> {placing ? 'Placing Order…' : 'Place COD Order'}
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ══ Order Summary sidebar ════════════════════════════════════════ */}
        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-rows">
            {cart.map(item=>(
              <div key={item.id} className="summary-row">
                <span>{item.name} <strong>×{item.quantity}</strong></span>
                <span>USD {(item.price*item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="summary-divider"/>
          <div className="summary-total-row"><span>Subtotal</span><span>USD {total.toFixed(2)}</span></div>
          <div className="summary-total-row">
            <span>Shipping</span>
            <span className={shippingCost===0?'free-shipping':''}>
              {shippingCost===0 ? 'FREE' : `USD ${shippingCost.toFixed(2)}`}
            </span>
          </div>
          {shippingCost>0 && <p className="free-ship-hint">Add USD {(100-total).toFixed(2)} more for free shipping</p>}
          <div className="summary-divider"/>
          <div className="summary-grand"><strong>Total</strong><strong>USD {grandTotal.toFixed(2)}</strong></div>

          {step===0 && (
            <>
              <button className="btn btn-primary" style={{width:'100%',marginTop:'22px'}}
                onClick={()=>{if(!requireLogin())return;setStep(1);}}>
                Checkout <FiArrowRight/>
              </button>
              <Link to="/shop" className="btn btn-outline" style={{width:'100%',marginTop:'10px',textAlign:'center',display:'block'}}>
                Continue Shopping
              </Link>
            </>
          )}

          {/* Trust badges */}
          <div className="trust-badges">
            <div className="trust-item"><FiLock size={13}/> Secure Checkout</div>
            <div className="trust-item"><FiShield size={13}/> Buyer Protection</div>
            <div className="trust-item"><FiTruck size={13}/> Fast Shipping</div>
            <div className="trust-item"><FiCheck size={13}/> Easy Returns</div>
          </div>

          {/* Accepted payment icons */}
          <div className="accepted-payments">
            <span>Accepted:</span>
            <div className="ap-icons">
              {['VISA','MC','AMEX','GPay','Apple Pay','PayPal','UPI','COD'].map(p=>(
                <span key={p} className="ap-chip">{p}</span>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
