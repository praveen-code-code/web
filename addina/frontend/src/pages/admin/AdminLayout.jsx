import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Package, Users, LogOut, Menu, X, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { path: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
    { path: '/admin/products', icon: Package, label: 'Products' },
    { path: '/admin/users', icon: Users, label: 'Users' },
  ];

  const isActive = (path, exact) => exact ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F0EDE6' }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 72 : 248,
        background: '#1A1A1A',
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.3s ease',
        position: 'sticky', top: 0, height: '100vh', flexShrink: 0
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px',
          display: 'flex', alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          borderBottom: '1px solid #2D2D2D'
        }}>
          {!collapsed && (
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: 'linear-gradient(135deg, #8B6914, #C4952A)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontFamily: 'Playfair Display', fontSize: 16, fontWeight: 700
              }}>A</div>
              <span style={{ color: 'white', fontFamily: 'Playfair Display', fontSize: 18, fontWeight: 700 }}>ADDINA</span>
            </Link>
          )}
          {collapsed && (
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'linear-gradient(135deg, #8B6914, #C4952A)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontSize: 16, fontWeight: 700
            }}>A</div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: 4 }}
          >
            {collapsed ? <ChevronRight size={18} /> : <X size={18} />}
          </button>
        </div>

        {/* Admin label */}
        {!collapsed && (
          <div style={{ padding: '16px 20px 8px' }}>
            <span style={{ fontSize: 10, color: '#666', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>Admin Panel</span>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ flex: 1, padding: '8px 12px' }}>
          {navItems.map(({ path, icon: Icon, label, exact }) => {
            const active = isActive(path, exact);
            return (
              <Link key={path} to={path} style={{
                display: 'flex', alignItems: 'center',
                gap: collapsed ? 0 : 12,
                padding: collapsed ? '12px' : '12px 14px',
                borderRadius: 10, marginBottom: 4,
                justifyContent: collapsed ? 'center' : 'flex-start',
                background: active ? 'rgba(139,105,20,0.2)' : 'transparent',
                color: active ? '#C4952A' : '#A0A0A0',
                transition: 'all 0.2s', textDecoration: 'none',
                borderLeft: active ? '3px solid #C4952A' : '3px solid transparent'
              }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#E0E0E0'; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#A0A0A0'; } }}
                title={collapsed ? label : ''}
              >
                <Icon size={18} />
                {!collapsed && <span style={{ fontSize: 14, fontWeight: active ? 600 : 400 }}>{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User + logout */}
        <div style={{ padding: '16px 12px', borderTop: '1px solid #2D2D2D' }}>
          {!collapsed && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '12px 14px', marginBottom: 8,
              background: '#252525', borderRadius: 10
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: '#8B6914', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, flexShrink: 0
              }}>{user?.name?.[0]}</div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</p>
                <p style={{ fontSize: 11, color: '#666' }}>Administrator</p>
              </div>
            </div>
          )}
          <button
            onClick={() => { logout(); navigate('/'); }}
            style={{
              display: 'flex', alignItems: 'center',
              gap: collapsed ? 0 : 10,
              justifyContent: collapsed ? 'center' : 'flex-start',
              width: '100%', padding: collapsed ? '12px' : '10px 14px',
              background: 'transparent', border: 'none',
              color: '#666', cursor: 'pointer', borderRadius: 8,
              fontSize: 14, transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#E53935'; e.currentTarget.style.background = 'rgba(229,57,53,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#666'; e.currentTarget.style.background = 'transparent'; }}
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
        {/* Top bar */}
        <div style={{
          background: 'white', padding: '16px 28px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid #E8E4DC', position: 'sticky', top: 0, zIndex: 100
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#888' }}>
            <Link to="/" style={{ color: '#8B6914', fontWeight: 600 }}>Store</Link>
            <ChevronRight size={14} />
            <span>Admin</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: '#8B6914', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700
            }}>{user?.name?.[0]}</div>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{user?.name}</span>
          </div>
        </div>
        <div style={{ padding: '28px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
