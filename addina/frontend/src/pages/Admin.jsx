import React, { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPackage, FiUsers, FiDollarSign, FiGrid, FiTruck, FiCheck, FiX, FiClock, FiEdit2 } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Admin.css';

const STATUS_FLOW = ['pending', 'accepted', 'packing', 'shipping', 'delivered'];
const STATUS_TABS = [
  { key: '', label: 'All Orders', icon: FiGrid },
  { key: 'pending', label: 'Pending', icon: FiClock },
  { key: 'accepted', label: 'Accepted', icon: FiCheck },
  { key: 'packing', label: 'Packing', icon: FiPackage },
  { key: 'shipping', label: 'Shipping', icon: FiTruck },
  { key: 'delivered', label: 'Delivered', icon: FiCheck },
  { key: 'rejected', label: 'Rejected', icon: FiX },
];

export default function Admin() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  if (!user || user.role !== 'admin') return <Navigate to="/" />;

  useEffect(() => {
    api.get('/admin/dashboard').then(r => { setDashboard(r.data); setLoading(false); });
  }, []);

  useEffect(() => {
    if (activeSection === 'orders') {
      const params = activeTab ? `?status=${activeTab}` : '';
      api.get(`/admin/orders${params}`).then(r => setOrders(r.data.orders));
    }
    if (activeSection === 'users') {
      api.get('/admin/users').then(r => setUsers(r.data));
    }
  }, [activeSection, activeTab]);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status });
      toast.success(`Order ${status}`);
      const params = activeTab ? `?status=${activeTab}` : '';
      api.get(`/admin/orders${params}`).then(r => setOrders(r.data.orders));
      api.get('/admin/dashboard').then(r => setDashboard(r.data));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const stats = dashboard ? [
    { label: 'Total Orders', value: dashboard.total_orders, icon: FiPackage, color: '#8B6914' },
    { label: 'Total Users', value: dashboard.total_users, icon: FiUsers, color: '#4A9E9E' },
    { label: 'Revenue', value: `$${Number(dashboard.revenue).toFixed(0)}`, icon: FiDollarSign, color: '#2D7A56' },
    { label: 'Products', value: dashboard.total_products, icon: FiGrid, color: '#7C3AED' },
  ] : [];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>🪑</span> ADDINA Admin
        </div>
        <nav className="admin-nav">
          {[
            { key: 'dashboard', label: 'Dashboard', icon: FiGrid },
            { key: 'orders', label: 'Orders', icon: FiPackage },
            { key: 'users', label: 'Users', icon: FiUsers },
          ].map(item => (
            <button key={item.key} className={`admin-nav-btn ${activeSection === item.key ? 'active' : ''}`}
              onClick={() => setActiveSection(item.key)}>
              <item.icon size={18} /> {item.label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <Link to="/" className="btn btn-outline btn-sm">← Back to Store</Link>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        <div className="admin-header">
          <h1 className="admin-title">
            {activeSection === 'dashboard' && 'Dashboard'}
            {activeSection === 'orders' && 'Order Management'}
            {activeSection === 'users' && 'User Management'}
          </h1>
          <span className="admin-user">Welcome, {user.name}</span>
        </div>

        {/* Dashboard */}
        {activeSection === 'dashboard' && dashboard && (
          <div className="admin-dashboard">
            <div className="stats-grid">
              {stats.map((s, i) => (
                <motion.div key={i} className="stat-card" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.1}}>
                  <div className="stat-icon" style={{background:`${s.color}20`, color: s.color}}>
                    <s.icon size={24} />
                  </div>
                  <div>
                    <div className="stat-value">{s.value}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="status-breakdown">
              <h3>Orders by Status</h3>
              <div className="status-chips">
                {Object.entries(dashboard.status_counts || {}).map(([status, count]) => (
                  <div key={status} className="status-chip">
                    <span className={`status-${status}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="recent-orders-section">
              <h3>Recent Orders</h3>
              <div className="orders-table">
                <div className="table-header">
                  <span>Order #</span><span>Customer</span><span>Amount</span><span>Payment</span><span>Status</span><span>Date</span>
                </div>
                {dashboard.recent_orders?.map(order => (
                  <div key={order.id} className="table-row">
                    <span className="order-num">#{order.order_number}</span>
                    <div><strong>{order.user_name}</strong><small>{order.user_email}</small></div>
                    <span>USD {Number(order.total_amount).toFixed(2)}</span>
                    <span className="badge badge-pale">{order.payment_method?.toUpperCase()}</span>
                    <span className={`status-${order.status}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                    <span>{new Date(order.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Orders */}
        {activeSection === 'orders' && (
          <div>
            <div className="status-tabs">
              {STATUS_TABS.map(tab => (
                <button key={tab.key} className={`status-tab ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}>
                  <tab.icon size={14} /> {tab.label}
                  {dashboard?.status_counts?.[tab.key] && <span>{dashboard.status_counts[tab.key]}</span>}
                </button>
              ))}
            </div>

            <div className="orders-table">
              <div className="table-header">
                <span>Order #</span><span>Customer</span><span>Items</span><span>Address</span><span>Amount</span><span>Status</span><span>Actions</span>
              </div>
              {orders.map(order => (
                <div key={order.id} className="table-row order-row">
                  <span className="order-num">#{order.order_number}</span>
                  <div>
                    <strong>{order.user_name}</strong>
                    <small>{order.user_email}</small>
                    <small>{order.shipping_phone}</small>
                  </div>
                  <div className="order-items-admin">
                    {order.items?.filter(Boolean).slice(0,2).map((item, i) => (
                      <div key={i} className="mini-item">
                        {item.product_image && <img src={item.product_image} alt="" />}
                        <span>{item.product_name} ×{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <small>{order.shipping_address}</small>
                    <small>{order.shipping_city}, {order.shipping_state}</small>
                  </div>
                  <span><strong>USD {Number(order.total_amount).toFixed(2)}</strong></span>
                  <span className={`status-${order.status}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                  <div className="action-btns">
                    {order.status === 'pending' && (
                      <>
                        <button className="action-btn accept" onClick={() => updateStatus(order.id, 'accepted')} title="Accept">✓</button>
                        <button className="action-btn reject" onClick={() => updateStatus(order.id, 'rejected')} title="Reject">✗</button>
                      </>
                    )}
                    {['accepted','packing','shipping'].includes(order.status) && (
                      <select className="status-select" value={order.status} onChange={e => updateStatus(order.id, e.target.value)}>
                        {STATUS_FLOW.slice(STATUS_FLOW.indexOf(order.status)).map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    )}
                    {(order.status === 'delivered' || order.status === 'rejected') && (
                      <span className="final-status">{order.status}</span>
                    )}
                  </div>
                </div>
              ))}
              {orders.length === 0 && <div className="empty-table">No orders found.</div>}
            </div>
          </div>
        )}

        {/* Users */}
        {activeSection === 'users' && (
          <div className="orders-table">
            <div className="table-header">
              <span>Name</span><span>Email</span><span>Phone</span><span>Orders</span><span>Joined</span>
            </div>
            {users.map(u => (
              <div key={u.id} className="table-row">
                <strong>{u.name}</strong>
                <span>{u.email}</span>
                <span>{u.phone || '—'}</span>
                <span className="badge badge-gold">{u.order_count} orders</span>
                <span>{new Date(u.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
