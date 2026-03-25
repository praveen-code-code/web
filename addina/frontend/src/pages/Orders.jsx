import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPackage, FiChevronRight, FiTruck, FiCheck, FiClock, FiXCircle } from 'react-icons/fi';
import api from '../utils/api';
import './Orders.css';

const statusSteps = ['pending', 'accepted', 'packing', 'shipping', 'delivered'];
const statusIcons = { pending: FiClock, accepted: FiCheck, packing: FiPackage, shipping: FiTruck, delivered: FiCheck, rejected: FiXCircle };

function StatusBadge({ status }) {
  return <span className={`status-${status}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
}

function OrderProgress({ status }) {
  if (status === 'rejected') return <div className="order-rejected">Order Rejected</div>;
  const current = statusSteps.indexOf(status);
  return (
    <div className="order-progress">
      {statusSteps.map((step, i) => (
        <React.Fragment key={step}>
          <div className={`progress-step ${i <= current ? 'done' : ''} ${i === current ? 'active' : ''}`}>
            <div className="progress-dot">{i < current ? <FiCheck size={12} /> : i + 1}</div>
            <span>{step.charAt(0).toUpperCase() + step.slice(1)}</span>
          </div>
          {i < statusSteps.length - 1 && <div className={`progress-line ${i < current ? 'done' : ''}`} />}
        </React.Fragment>
      ))}
    </div>
  );
}

export default function Orders() {
  const { orderId } = useParams();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      api.get(`/orders/${orderId}`).then(r => { setSelectedOrder(r.data); setLoading(false); });
    } else {
      api.get('/orders').then(r => { setOrders(r.data); setLoading(false); });
    }
  }, [orderId]);

  if (loading) return <div style={{display:'flex',justifyContent:'center',padding:'80px'}}><div className="spinner"/></div>;

  if (orderId && selectedOrder) {
    return (
      <div className="orders-page">
        <div className="page-hero">
          <div className="container">
            <h1>Order #{selectedOrder.order_number}</h1>
            <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><Link to="/orders">Orders</Link><FiChevronRight size={14}/><span>{selectedOrder.order_number}</span></div>
          </div>
        </div>
        <div className="container order-detail-layout">
          <div className="order-detail-main">
            <div className="detail-card">
              <div className="detail-card-header">
                <h3>Order Status</h3>
                <StatusBadge status={selectedOrder.status} />
              </div>
              <OrderProgress status={selectedOrder.status} />
            </div>

            <div className="detail-card">
              <h3>Order Items</h3>
              {selectedOrder.items?.filter(Boolean).map((item, i) => (
                <div key={i} className="order-item-row">
                  <img src={item.product_image || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=80'} alt={item.product_name} />
                  <div className="order-item-info">
                    <strong>{item.product_name}</strong>
                    <span>Qty: {item.quantity} × USD {Number(item.unit_price).toFixed(2)}</span>
                  </div>
                  <span className="order-item-total">USD {Number(item.total_price).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="order-detail-side">
            <div className="detail-card">
              <h3>Order Summary</h3>
              <div className="summary-total-row"><span>Total Amount</span><strong>USD {Number(selectedOrder.total_amount).toFixed(2)}</strong></div>
              <div className="summary-total-row"><span>Payment Method</span><span>{selectedOrder.payment_method?.toUpperCase()}</span></div>
              <div className="summary-total-row"><span>Payment Status</span><StatusBadge status={selectedOrder.payment_status || 'pending'} /></div>
              <div className="summary-total-row"><span>Placed On</span><span>{new Date(selectedOrder.created_at).toLocaleDateString()}</span></div>
            </div>

            <div className="detail-card">
              <h3>Shipping Address</h3>
              <p style={{lineHeight:'1.8', fontSize:'14px', color:'var(--text)'}}>
                <strong>{selectedOrder.shipping_name}</strong><br/>
                {selectedOrder.shipping_address}<br/>
                {selectedOrder.shipping_city}, {selectedOrder.shipping_state} {selectedOrder.shipping_zipcode}<br/>
                {selectedOrder.shipping_phone}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="page-hero">
        <div className="container">
          <h1>My Orders</h1>
          <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><span>Orders</span></div>
        </div>
      </div>

      <div className="container" style={{paddingTop:'48px', paddingBottom:'80px'}}>
        {orders.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-icon"><FiPackage size={64} /></div>
            <h2>No orders yet</h2>
            <p>Start shopping to see your orders here</p>
            <Link to="/shop" className="btn btn-primary btn-lg">Shop Now</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <motion.div key={order.id} className="order-card" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
                <div className="order-card-header">
                  <div>
                    <span className="order-number">#{order.order_number}</span>
                    <span className="order-date">{new Date(order.created_at).toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'})}</span>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="order-items-preview">
                  {order.items?.filter(Boolean).slice(0, 3).map((item, i) => (
                    <div key={i} className="order-preview-item">
                      <img src={item.product_image || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=60'} alt={item.product_name} />
                      <span>{item.product_name}</span>
                    </div>
                  ))}
                  {(order.items?.filter(Boolean).length || 0) > 3 && <span className="more-items">+{order.items.filter(Boolean).length - 3} more</span>}
                </div>
                <div className="order-card-footer">
                  <strong>Total: USD {Number(order.total_amount).toFixed(2)}</strong>
                  <Link to={`/orders/${order.id}`} className="btn btn-outline btn-sm">View Details <FiChevronRight size={14}/></Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
