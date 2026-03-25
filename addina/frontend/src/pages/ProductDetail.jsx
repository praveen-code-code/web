import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiShoppingCart, FiHeart, FiMinus, FiPlus, FiChevronRight, FiTruck, FiRefreshCw } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { StarRating } from '../components/ProductCard';
import api from '../utils/api';
import './ProductDetail.css';

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [related, setRelated] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get(`/products/${slug}`).then(r => {
      setProduct(r.data);
      api.get(`/products?category=${r.data.category_slug}&limit=4`).then(rel => {
        setRelated(rel.data.products.filter(p => p.id !== r.data.id).slice(0, 4));
      });
    });
    window.scrollTo(0, 0);
  }, [slug]);

  if (!product) return <div className="loading-full"><div className="spinner" /></div>;

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : null;

  return (
    <div className="product-detail">
      <div className="page-hero">
        <div className="container">
          <h1>{product.name}</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <FiChevronRight size={14} />
            <Link to="/shop">Shop</Link> <FiChevronRight size={14} />
            <span>{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container detail-layout">
        <motion.div className="detail-images" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <div className="main-image-wrap">
            {discount && <span className="detail-badge">{discount}% Off</span>}
            <img
              src={product.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600'}
              alt={product.name}
              className="main-image"
            />
          </div>
        </motion.div>

        <motion.div className="detail-info" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          {product.category_name && <span className="detail-category">{product.category_name}</span>}
          <h1 className="detail-title">{product.name}</h1>
          <StarRating rating={product.rating} count={product.review_count} />

          <div className="detail-prices">
            <span className="detail-price">USD {Number(product.price).toFixed(2)}</span>
            {product.original_price && (
              <span className="detail-original">USD {Number(product.original_price).toFixed(2)}</span>
            )}
          </div>

          {product.description && <p className="detail-desc">{product.description}</p>}

          <div className="detail-stock">
            <span className={product.stock > 0 ? 'in-stock' : 'out-stock'}>
              {product.stock > 0 ? `✓ In Stock (${product.stock} available)` : '✗ Out of Stock'}
            </span>
          </div>

          <div className="qty-row">
            <div className="qty-control">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}><FiMinus /></button>
              <span>{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}><FiPlus /></button>
            </div>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => addToCart(product.id, qty)}
              disabled={product.stock === 0}
            >
              <FiShoppingCart /> Add to Cart
            </button>
            <button className="btn btn-outline btn-lg wishlist-btn">
              <FiHeart />
            </button>
          </div>

          <div className="detail-perks">
            <div className="perk"><FiTruck size={18} /><span>Free shipping on orders over $100</span></div>
            <div className="perk"><FiRefreshCw size={18} /><span>7-day return policy</span></div>
          </div>
        </motion.div>
      </div>

      {related.length > 0 && (
        <div className="container related-section">
          <h2 className="section-title">Related Products</h2>
          <div className="related-grid">
            {related.map(p => (
              <Link key={p.id} to={`/product/${p.slug}`} className="related-card">
                <img src={p.image_url} alt={p.name} />
                <div>
                  <strong>{p.name}</strong>
                  <span>USD {Number(p.price).toFixed(2)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
