import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiEye } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './ProductCard.css';

function StarRating({ rating = 0, count = 0 }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} className={`star ${i <= Math.round(rating) ? 'filled' : ''}`}>★</span>
      ))}
      {count > 0 && <span className="review-count">({count})</span>}
    </div>
  );
}

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [wishlisted, setWishlisted] = useState(false);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (wishlisted) {
        await api.delete(`/wishlist/${product.id}`);
        toast.success('Removed from wishlist');
      } else {
        await api.post('/wishlist', { product_id: product.id });
        toast.success('Added to wishlist!');
      }
      setWishlisted(!wishlisted);
    } catch {
      toast.error('Please login first');
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product.id);
  };

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : null;

  return (
    <div className="product-card">
      {product.badge && <span className="product-badge">{product.badge}</span>}
      {!product.badge && discount && <span className="product-badge">{discount}% Off</span>}

      <div className="product-img-wrap">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400'}
            alt={product.name}
            className="product-img"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400'; }}
          />
        </Link>
        <div className="product-overlay">
          <button className="overlay-btn" onClick={handleAddToCart} title="Add to Cart">
            <FiShoppingCart size={16} />
          </button>
          <Link to={`/product/${product.slug}`} className="overlay-btn" title="View Details">
            <FiEye size={16} />
          </Link>
          <button className={`overlay-btn ${wishlisted ? 'wishlisted' : ''}`} onClick={handleWishlist} title="Wishlist">
            <FiHeart size={16} />
          </button>
        </div>
      </div>

      <div className="product-info">
        <Link to={`/product/${product.slug}`} className="product-name">{product.name}</Link>
        <StarRating rating={product.rating} count={product.review_count} />
        <div className="product-prices">
          <span className="price-current">USD {Number(product.price).toFixed(2)}</span>
          {product.original_price && (
            <span className="price-original">USD {Number(product.original_price).toFixed(2)}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export { StarRating };
