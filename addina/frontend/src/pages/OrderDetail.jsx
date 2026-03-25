import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Package, MapPin, Phone, CreditCard } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ordersAPI } from '../utils/api';

const statusConfig = {
  pending: { color: '#E65100', bg: '#FFF3E0', label: 'Pending' },
  accepted: { color: '#1B5E20', bg: '#E8F5E9', label: 'Accepted' },
  packing: { color: '#0D47A1', bg: '#E3F2FD', label: 'Packing' },
  shipping: { color: '#4A148C', bg: '#F3E5F5', label: 'Shipping' },
  delivered: { color: '#2E7D32', bg: '#E8F5E9', label: 'Delivered' },
  cancelled: { color: '#B71C1C', bg: '#FFEBEE', label: 'Cancelled' },
};

const steps = ['pending', 'accepted', 'packing', 'shipping', 'delivered'];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersAPI.getOrder(id).then(r => setOrder(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div><Navbar /><div style={{ padding: '80px 0', textAlign: 'center' }}>Loading...</div></div>
  );

  if (!order) return (
    <div><Navbar /><div style={{ padding: '80px 0', textAlign: 'center' }}>Order not found</div></div>
  );

  const config = statusConfig[order.status] || statusConfig.pending;
  const currentIdx = steps.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div>
      <Navbar />
      <div style={{ background: '#FAF8F4', padding: '24px 0', borderBottom: '1px solid #E8E4DC' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#888', marginBottom: 12 }}>
            <Link to="/" style={{ color: '#8B6914' }}>Home</Link>
            <ChevronRight size={14} />
            <Link to="/orders" style={{ color: '#8B6914' }}>My Orders</Link>
            <ChevronRight size={14} />
            <span>{order.order_number}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 32, fontFamily: 'Playfair Display' }}>{order.order_number}</h1>
              <p style={{ color: '#888', marginTop: 4 }}>
                Placed on {new Date(order.created_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <span style={{
              display: 'inline-block', padding: '8px 20px', borderRadius: 20,
              background: config.bg, color: config.color,
              fontSize: 14, fontWeight: 700
            }}>{config.label}</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '36px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Progress */}
            {!isCancelled && (
              <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E8E4DC', padding: '24px 28px' }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20, fontFamily: 'DM Sans' }}>Order Progress</h3>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
                  {steps.map((step, idx) => (
                    <React.Fragment key={step}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: '50%',
                          background: idx <= currentIdx ? '#8B6914' : '#E8E4DC',
                          color: idx <= currentIdx ? 'white' : '#888',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 14, fontWeight: 700,
                          boxShadow: idx === currentIdx ? '0 0 0 4px rgba(139,105,20,0.2)' : 'none'
                        }}>
                          {idx < currentIdx ? '✓' : idx + 1}
                        </div>
                        <span style={{ fontSize: 10, color: idx <= currentIdx ? '#8B6914' : '#AAA', marginTop: 6, textTransform: 'uppercase', fontWeight: 600, textAlign: 'center' }}>
                          {statusConfig[step].label}
                        </span>
                      </div>
                      {idx < steps.length - 1 && (
                        <div style={{ height: 3, flex: 1, marginBottom: 20, marginTop: 16, background: idx < currentIdx ? '#8B6914' : '#E8E4DC', transition: 'all 0.5s' }} />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {/* Items */}
            <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E8E4DC', padding: '24px 28px' }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20, fontFamily: 'DM Sans' }}>
                Order Items ({order.items?.filter(i => i).length || 0})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {order.items?.filter(i => i).map((item, idx) => (
                  <div key={idx} style={{
                    display: 'flex', alignItems: 'center', gap: 16,
                    padding: '16px 0', borderBottom: '1px solid #F5F0E8'
                  }}>
                    <img src={item.product_image} alt={item.product_name}
                      style={{ width: 64, height: 64, objectFit: 'contain', background: '#F5F0E8', borderRadius: 10, padding: 6 }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, color: '#1A1A1A', marginBottom: 4 }}>{item.product_name}</p>
                      <p style={{ fontSize: 13, color: '#888' }}>Qty: {item.quantity} × USD {Number(item.price).toFixed(2)}</p>
                    </div>
                    <p style={{ fontWeight: 700, color: '#8B6914', fontSize: 16 }}>
                      USD {Number(item.subtotal).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Summary */}
            <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E8E4DC', padding: '24px' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, fontFamily: 'DM Sans' }}>Payment Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  ['Subtotal', `USD ${Number(order.subtotal).toFixed(2)}`],
                  ['Shipping', order.shipping_fee > 0 ? `USD ${Number(order.shipping_fee).toFixed(2)}` : 'FREE'],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#6B6B6B' }}>
                    <span>{label}</span>
                    <span style={{ fontWeight: 600, color: value === 'FREE' ? '#4CAF50' : '#1A1A1A' }}>{value}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800, paddingTop: 12, borderTop: '2px solid #E8E4DC' }}>
                  <span>Total</span>
                  <span style={{ color: '#8B6914' }}>USD {Number(order.total).toFixed(2)}</span>
                </div>
              </div>
              <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CreditCard size={16} color="#8B6914" />
                <span style={{ fontSize: 13, color: '#666' }}>
                  {order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method?.toUpperCase()}
                </span>
                <span style={{
                  marginLeft: 'auto', fontSize: 11, fontWeight: 700,
                  padding: '3px 8px', borderRadius: 10,
                  background: order.payment_status === 'paid' ? '#E8F5E9' : '#FFF3E0',
                  color: order.payment_status === 'paid' ? '#2E7D32' : '#E65100'
                }}>
                  {order.payment_status?.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Shipping address */}
            <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E8E4DC', padding: '24px' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, fontFamily: 'DM Sans' }}>Shipping Address</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div style={{ width: 32, height: 32, background: '#F5F0E8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Package size={15} color="#8B6914" />
                  </div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#1A1A1A', margin: 0, paddingTop: 6 }}>{order.shipping_name}</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div style={{ width: 32, height: 32, background: '#F5F0E8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Phone size={15} color="#8B6914" />
                  </div>
                  <p style={{ fontSize: 14, color: '#666', margin: 0, paddingTop: 6 }}>{order.shipping_phone}</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div style={{ width: 32, height: 32, background: '#F5F0E8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <MapPin size={15} color="#8B6914" />
                  </div>
                  <p style={{ fontSize: 14, color: '#666', margin: 0, paddingTop: 6, lineHeight: 1.7 }}>
                    {order.shipping_address}<br />
                    {order.shipping_city}, {order.shipping_state} {order.shipping_zip}<br />
                    {order.shipping_country}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default OrderDetail;
