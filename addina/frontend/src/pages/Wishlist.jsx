import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiChevronRight, FiTrash2, FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Wishlist.css';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const fetchWishlist = () => {
    api.get('/wishlist').then(r => { setItems(r.data); setLoading(false); });
  };

  useEffect(() => { fetchWishlist(); }, []);

  const remove = async (productId) => {
    await api.delete(`/wishlist/${productId}`);
    setItems(items.filter(i => i.product_id !== productId));
    toast.success('Removed from wishlist');
  };

  if (loading) return <div style={{display:'flex',justifyContent:'center',padding:'80px'}}><div className="spinner"/></div>;

  return (
    <div className="wishlist-page">
      <div className="page-hero">
        <div className="container">
          <h1>My Wishlist</h1>
          <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><span>Wishlist</span></div>
        </div>
      </div>
      <div className="container" style={{padding:'48px 24px 80px'}}>
        {items.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-icon"><FiHeart size={64} /></div>
            <h2>Your wishlist is empty</h2>
            <p>Save items you love to your wishlist!</p>
            <Link to="/shop" className="btn btn-primary btn-lg">Browse Products</Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {items.map(item => (
              <div key={item.id} className="wishlist-card">
                {item.badge && <span className="product-badge">{item.badge}</span>}
                <div className="wishlist-img">
                  <Link to={`/product/${item.product_id}`}>
                    <img src={item.image_url} alt={item.name} onError={e => e.target.src='https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300'} />
                  </Link>
                </div>
                <div className="wishlist-info">
                  <Link to={`/product/${item.product_id}`}><strong>{item.name}</strong></Link>
                  <div className="wishlist-prices">
                    <span className="price-current">USD {Number(item.price).toFixed(2)}</span>
                    {item.original_price && <span className="price-original">USD {Number(item.original_price).toFixed(2)}</span>}
                  </div>
                  <div className="wishlist-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => addToCart(item.product_id)}>
                      <FiShoppingCart /> Add to Cart
                    </button>
                    <button className="btn-icon-del" onClick={() => remove(item.product_id)}>
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
