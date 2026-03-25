import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiTruck, FiRefreshCw, FiHeadphones, FiShield, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import api from '../utils/api';
import './Home.css';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [trendy, setTrendy] = useState([]);
  const [activeTab, setActiveTab] = useState('All Collection');
  const [heroSlide, setHeroSlide] = useState(0);
  const sliderRef = useRef(null);

  useEffect(() => {
    api.get('/products?featured=true&limit=6').then(r => setFeatured(r.data.products));
    api.get('/products?limit=8').then(r => setTrendy(r.data.products));
  }, []);

  const heroSlides = [
    {
      tag: 'NEW ARRIVAL...',
      title: 'Elevate Your Home Aesthetics',
      desc: 'A furniture e-commerce company operates in the digital space, offering a wide range of furniture products.',
      img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600',
      bg: '#F5EDD6'
    },
    {
      tag: 'BEST SELLER',
      title: 'Crafted for Modern Living',
      desc: 'Discover our premium collection of handpicked furniture pieces designed for contemporary homes.',
      img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600',
      bg: '#E8F4F4'
    }
  ];

  const services = [
    { icon: FiTruck, title: 'Free Delivery', desc: 'Free shipping on all orders' },
    { icon: FiRefreshCw, title: 'Money Return', desc: 'Back guarantee under 7 days' },
    { icon: FiHeadphones, title: 'Online Support 24/7', desc: 'Support online 24 hours a day' },
    { icon: FiShield, title: 'Reliable', desc: 'Trusted by 1000+ brands' },
  ];

  const tabs = ['All Collection', 'New In', 'Top Rated', 'Trending Items'];

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero" style={{ background: heroSlides[heroSlide].bg }}>
        <div className="container hero-inner">
          <motion.div
            key={heroSlide}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="hero-content"
          >
            <span className="section-label">{heroSlides[heroSlide].tag}</span>
            <h1 className="hero-title">{heroSlides[heroSlide].title}</h1>
            <p className="hero-desc">{heroSlides[heroSlide].desc}</p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary btn-lg">
                BUY NOW <FiArrowRight />
              </Link>
              <Link to="/shop" className="btn btn-outline btn-lg">
                VIEW DETAILS <FiArrowRight />
              </Link>
            </div>
          </motion.div>

          <motion.div
            key={`img-${heroSlide}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="hero-image-wrap"
          >
            <div className="hero-circle"></div>
            <img src={heroSlides[heroSlide].img} alt="Featured Furniture" className="hero-img" />
          </motion.div>
        </div>

        <div className="hero-dots">
          {heroSlides.map((_, i) => (
            <button key={i} className={`dot ${i === heroSlide ? 'active' : ''}`} onClick={() => setHeroSlide(i)} />
          ))}
        </div>

        {/* Dot pattern decoration */}
        <div className="dot-pattern left"></div>
        <div className="dot-pattern right"></div>
      </section>

      {/* Services */}
      <section className="services">
        <div className="container">
          <motion.div className="services-grid" variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            {services.map((s, i) => (
              <motion.div key={i} variants={fadeUp} className="service-item">
                <div className="service-icon"><s.icon size={28} /></div>
                <div>
                  <strong>{s.title}</strong>
                  <p>{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Promo Banners */}
      <section className="promo-banners">
        <div className="container">
          <div className="promo-grid">
            <div className="promo-card teal">
              <div className="promo-text">
                <span className="promo-discount">GET 30% OFF</span>
                <h3>Wicker Hanging Chairs</h3>
                <Link to="/shop" className="btn btn-primary">BUY NOW <FiArrowRight /></Link>
              </div>
              <img src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400" alt="Hanging Chair" />
            </div>
            <div className="promo-card teal">
              <div className="promo-text">
                <span className="promo-discount">GET 15% OFF</span>
                <h3>Brasslegged Armchair</h3>
                <Link to="/shop" className="btn btn-primary">BUY NOW <FiArrowRight /></Link>
              </div>
              <img src="https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400" alt="Armchair" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="container">
          <motion.div className="section-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="section-label">TOP SALE</span>
            <h2 className="section-title">Featured Product</h2>
          </motion.div>

          <div className="products-slider-wrap">
            <button className="slider-btn prev" onClick={() => sliderRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}>
              <FiChevronLeft />
            </button>
            <div className="products-slider" ref={sliderRef}>
              {featured.map(p => <div key={p.id} className="slider-item"><ProductCard product={p} /></div>)}
            </div>
            <button className="slider-btn next" onClick={() => sliderRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}>
              <FiChevronRight />
            </button>
          </div>
        </div>
      </section>

      {/* Hot Deal Banner */}
      <section className="hot-deal">
        <div className="hot-deal-left">
          <div className="hot-deal-box">
            <span>HOT DEAL FURNITURE</span>
            <h2>Live Furniture<br />Your Love</h2>
            <Link to="/shop" className="btn btn-outline-white">BUY NOW <FiArrowRight /></Link>
          </div>
        </div>
        <div className="hot-deal-right">
          <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800" alt="Hot Deal" />
          <div className="price-tag">
            <strong>Dining Table</strong>
            <div className="stars">{'★★★★☆'.split('').map((s,i)=><span key={i} className={`star ${i<4?'filled':''}`}>{s}</span>)}</div>
            <span>USD 190.00</span>
          </div>
        </div>
      </section>

      {/* Trendy Collection */}
      <section className="trendy-section">
        <div className="container">
          <div className="trendy-header">
            <div>
              <span className="section-label">THIS MONTH</span>
              <h2 className="section-title">Trendy Collection</h2>
            </div>
            <div className="trendy-tabs">
              {tabs.map(tab => (
                <button
                  key={tab}
                  className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                  {tab === 'All Collection' && <span className="tab-count">{trendy.length}</span>}
                </button>
              ))}
            </div>
          </div>

          <motion.div className="products-grid" variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            {trendy.slice(0, 8).map(p => (
              <motion.div key={p.id} variants={fadeUp}>
                <ProductCard product={p} />
              </motion.div>
            ))}
          </motion.div>

          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link to="/shop" className="btn btn-outline btn-lg">View All Products</Link>
          </div>
        </div>
      </section>

      {/* Recent Blog */}
      <section className="blog-section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">READ BLOG</span>
            <h2 className="section-title">Recent Blog</h2>
          </div>
          <div className="blog-grid">
            {[
              { cat: 'Chair Design', title: 'Arrangement That\'s Nearly Perfect.', date: '07 Jan, 2024', img: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=400' },
              { cat: 'Sofa Design', title: 'Eworkstation Arrangement That\'s', date: '07 Jan, 2024', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400' },
            ].map((blog, i) => (
              <div key={i} className="blog-card">
                <div className="blog-content">
                  <span className="blog-cat">{blog.cat}</span>
                  <p className="blog-meta">By Alex Manie &nbsp; {blog.date}</p>
                  <h3>{blog.title}</h3>
                  <Link to="/blog" className="blog-arrow"><FiArrowRight /></Link>
                </div>
                <img src={blog.img} alt={blog.title} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-grid">
            <div className="cta-card blue">
              <h3>Exclusive offers for you</h3>
              <p>Get weekly deals, valuable home information and more.</p>
              <Link to="/signup" className="btn btn-outline">SIGN UP <FiArrowRight /></Link>
            </div>
            <div className="cta-card green">
              <h3>Join Our Community</h3>
              <p>Get weekly deals, valuable home information and more.</p>
              <Link to="/signup" className="btn btn-outline">JOIN FREE NOW <FiArrowRight /></Link>
            </div>
            <div className="cta-card pink">
              <h3>Get our FREE app Now!</h3>
              <p>Get weekly deals, valuable home information and more.</p>
              <div className="app-btns">
                <a href="#" className="app-btn">Google Play</a>
                <a href="#" className="app-btn">App Store</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
