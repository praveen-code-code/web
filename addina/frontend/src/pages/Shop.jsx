import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiFilter, FiGrid, FiList, FiChevronRight } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import api from '../utils/api';
import './Shop.css';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [showFilter, setShowFilter] = useState(false);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'created_at';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = 12;

  useEffect(() => { api.get('/categories').then(r => setCategories(r.data)); }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit, page, sort });
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    api.get(`/products?${params}`).then(r => {
      setProducts(r.data.products);
      setTotal(r.data.total);
      setLoading(false);
    });
  }, [category, search, sort, page]);

  const setParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="shop-page">
      <div className="page-hero">
        <div className="container">
          <h1>Our Shop</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <FiChevronRight size={14} /> Shop
            {category && <><FiChevronRight size={14} /><span>{category}</span></>}
          </div>
        </div>
      </div>

      <div className="container shop-layout">
        {/* Sidebar */}
        <aside className={`shop-sidebar ${showFilter ? 'open' : ''}`}>
          <div className="sidebar-section">
            <h3>Categories</h3>
            <ul className="cat-list">
              <li>
                <button className={!category ? 'active' : ''} onClick={() => setParam('category', '')}>
                  All Products <span>{total}</span>
                </button>
              </li>
              {categories.map(c => (
                <li key={c.id}>
                  <button className={category === c.slug ? 'active' : ''} onClick={() => setParam('category', c.slug)}>
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="sidebar-section">
            <h3>Sort By</h3>
            <div className="sort-options">
              {[['created_at', 'Newest'], ['price_asc', 'Price: Low to High'], ['price_desc', 'Price: High to Low'], ['name', 'Name A-Z']].map(([val, label]) => (
                <label key={val} className="radio-label">
                  <input type="radio" name="sort" checked={sort === val} onChange={() => setParam('sort', val)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="shop-main">
          <div className="shop-toolbar">
            <span className="item-count"><strong>{total}</strong> Items On List</span>
            {search && <span className="search-tag">Results for: "{search}" <button onClick={() => setParam('search', '')}>×</button></span>}
            <div className="toolbar-right">
              <button className="filter-toggle-btn" onClick={() => setShowFilter(!showFilter)}>
                <FiFilter /> Filter
              </button>
              <select value={sort} onChange={e => setParam('sort', e.target.value)} className="sort-select">
                <option value="created_at">Show: Newest</option>
                <option value="price_asc">Price: Low-High</option>
                <option value="price_desc">Price: High-Low</option>
              </select>
              <div className="view-toggles">
                <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}><FiGrid /></button>
                <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}><FiList /></button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className={`products-grid-shop ${view}`}>
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: '320px', borderRadius: '16px' }} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <p>No products found.</p>
              <button className="btn btn-primary" onClick={() => setSearchParams({})}>Clear Filters</button>
            </div>
          ) : (
            <motion.div
              className={`products-grid-shop ${view}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </motion.div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`page-btn ${page === p ? 'active' : ''}`}
                  onClick={() => { const params = new URLSearchParams(searchParams); params.set('page', p); setSearchParams(params); }}
                >
                  {p}
                </button>
              ))}
              {page < totalPages && (
                <button className="page-btn" onClick={() => { const params = new URLSearchParams(searchParams); params.set('page', page + 1); setSearchParams(params); }}>›</button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
