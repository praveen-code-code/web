import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheck, FiPackage, FiAlertCircle } from 'react-icons/fi';
import api from '../utils/api';
import { useCart } from '../context/CartContext';

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { fetchCart } = useCart();

  useEffect(() => {
    if (!sessionId) { setError('No session found'); setLoading(false); return; }

    api.post('/stripe/verify-session', { session_id: sessionId })
      .then(r => {
        setOrder(r.data.order);
        fetchCart(); // refresh cart (should be empty now)
      })
      .catch(e => setError(e.response?.data?.error || 'Verification failed'))
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) return (
    <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:'60vh'}}>
      <div>
        <div className="spinner" style={{margin:'0 auto 16px'}} />
        <p style={{color:'var(--muted)',textAlign:'center'}}>Verifying your payment…</p>
      </div>
    </div>
  );

  if (error) return (
    <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:'60vh'}}>
      <div style={{textAlign:'center',padding:'40px'}}>
        <FiAlertCircle size={48} color="var(--error)" style={{marginBottom:'16px'}} />
        <h2>Payment Verification Failed</h2>
        <p style={{color:'var(--muted)',margin:'12px 0 28px'}}>{error}</p>
        <Link to="/shop" className="btn btn-primary">Return to Shop</Link>
      </div>
    </div>
  );

  return (
    <div style={{display:'flex',justifyContent:'center',padding:'80px 24px'}}>
      <motion.div
        initial={{scale:0.9,opacity:0}}
        animate={{scale:1,opacity:1}}
        style={{
          background:'white', border:'1px solid var(--border)',
          borderRadius:'20px', padding:'56px 48px',
          textAlign:'center', maxWidth:'520px', width:'100%',
          boxShadow:'var(--shadow-lg)'
        }}
      >
        <div style={{
          width:'80px',height:'80px',background:'#D1FAE5',color:'var(--success)',
          borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',
          margin:'0 auto 24px'
        }}>
          <FiCheck size={40} />
        </div>
        <h1 style={{fontSize:'2rem',marginBottom:'10px'}}>Payment Successful! 🎉</h1>
        {order && (
          <>
            <p style={{color:'var(--muted)',marginBottom:'28px'}}>
              Thank you! Your order <strong>#{order.order_number}</strong> has been placed.
            </p>
            <div style={{
              background:'var(--cream)',borderRadius:'12px',padding:'20px',
              marginBottom:'32px',textAlign:'left',display:'flex',flexDirection:'column',gap:'10px'
            }}>
              {[
                ['Order Number', `#${order.order_number}`],
                ['Total Amount', `USD ${Number(order.total_amount).toFixed(2)}`],
                ['Payment Method', 'Stripe (Card)'],
                ['Payment Status', '✅ Paid'],
              ].map(([k,v]) => (
                <div key={k} style={{display:'flex',justifyContent:'space-between',fontSize:'14px'}}>
                  <span style={{color:'var(--muted)'}}>{k}</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
          </>
        )}
        <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
          {order && <Link to={`/orders/${order.id}`} className="btn btn-primary btn-lg"><FiPackage/> Track My Order</Link>}
          <Link to="/shop" className="btn btn-outline">Continue Shopping</Link>
        </div>
      </motion.div>
    </div>
  );
}
