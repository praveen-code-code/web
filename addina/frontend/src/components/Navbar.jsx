import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { FiSearch, FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiLogOut, FiPackage, FiSettings } from 'react-icons/fi';
import './Navbar.css';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setUserMenuOpen(false); }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <>
      <div className="top-bar">
        <span>📞 +380961381876</span>
        <span>TAKE CARE OF YOUR HOME – 25% OFF USE CODE <strong>"ADDINA25"</strong></span>
        <span>Free Shipping on Orders Over $100</span>
      </div>

      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner container">
          <Link to="/" className="navbar-logo">
            <span className="logo-icon">🪑</span>
            <span className="logo-text">ADDINA</span>
          </Link>

          <ul className={`navbar-links ${menuOpen ? 'open' : ''}`}>
            {[['/', 'Home'], ['/about', 'About'], ['/shop', 'Shop'], ['/blog', 'Blog'], ['/contact', 'Contact']].map(([path, label]) => (
              <li key={path}>
                <Link to={path} className={location.pathname === path ? 'active' : ''}>{label}</Link>
              </li>
            ))}
          </ul>

          <div className="navbar-actions">
            <button className="nav-icon-btn" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search">
              <FiSearch size={20} />
            </button>

            {user ? (
              <div className="user-menu-wrap">
                <button className="nav-icon-btn" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                  <FiUser size={20} />
                </button>
                {userMenuOpen && (
                  <div className="user-dropdown animate-fade">
                    <div className="user-info">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                    <Link to="/account"><FiUser size={14} /> My Account</Link>
                    <Link to="/orders"><FiPackage size={14} /> My Orders</Link>
                    {user.role === 'admin' && <Link to="/admin"><FiSettings size={14} /> Admin Panel</Link>}
                    <button onClick={handleLogout}><FiLogOut size={14} /> Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="nav-icon-btn"><FiUser size={20} /></Link>
            )}

            <Link to="/wishlist" className="nav-icon-btn" aria-label="Wishlist">
              <FiHeart size={20} />
            </Link>

            <Link to="/cart" className="nav-icon-btn cart-btn" aria-label="Cart">
              <FiShoppingCart size={20} />
              {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            </Link>

            <button className="nav-icon-btn mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="search-bar animate-fade">
            <div className="container">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  autoFocus
                  type="text"
                  placeholder="Search for furniture..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-primary"><FiSearch /> Search</button>
                <button type="button" className="btn btn-outline" onClick={() => setSearchOpen(false)}>Cancel</button>
              </form>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
