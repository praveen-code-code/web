import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Orders from './pages/Orders';
import Admin from './pages/Admin';
import About from './pages/About';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import Wishlist from './pages/Wishlist';
import Account from './pages/Account';
import CheckoutSuccess from './pages/CheckoutSuccess';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'80vh'}}><div className="spinner"/></div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main style={{minHeight:'60vh'}}>{children}</main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { borderRadius: '12px', fontFamily: 'DM Sans, sans-serif', fontSize: '14px' },
              success: { style: { background: '#D1FAE5', color: '#065F46', border: '1px solid #6EE7B7' } },
              error:   { style: { background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5' } },
            }}
          />
          <Routes>
            {/* No-navbar pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />

            {/* All other pages get Navbar + Footer */}
            <Route path="*" element={
              <Layout>
                <Routes>
                  <Route path="/"                  element={<Home />} />
                  <Route path="/about"             element={<About />} />
                  <Route path="/shop"              element={<Shop />} />
                  <Route path="/product/:slug"     element={<ProductDetail />} />
                  <Route path="/blog"              element={<Blog />} />
                  <Route path="/contact"           element={<Contact />} />
                  <Route path="/cart"              element={<Cart />} />
                  <Route path="/checkout/success"  element={<ProtectedRoute><CheckoutSuccess /></ProtectedRoute>} />
                  <Route path="/wishlist"          element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
                  <Route path="/orders"            element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                  <Route path="/orders/:orderId"   element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                  <Route path="/account"           element={<ProtectedRoute><Account /></ProtectedRoute>} />
                  <Route path="*" element={
                    <div style={{textAlign:'center',padding:'100px 24px'}}>
                      <h1 style={{fontSize:'4rem',color:'var(--border)',marginBottom:'16px'}}>404</h1>
                      <h2>Page Not Found</h2>
                      <a href="/" className="btn btn-primary" style={{marginTop:'24px',display:'inline-flex'}}>Go Home</a>
                    </div>
                  }/>
                </Routes>
              </Layout>
            }/>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
