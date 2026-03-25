import React from 'react';
import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiLinkedin, FiInstagram, FiMapPin, FiPhone } from 'react-icons/fi';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span>🪑</span> <span>ADDINA</span>
          </Link>
          <p>Helping you design the space where the content will sit, crafting spaces that inspire and endure.</p>
          <div className="social-links">
            {[FiFacebook, FiTwitter, FiLinkedin, FiInstagram].map((Icon, i) => (
              <a key={i} href="#" className="social-btn"><Icon size={16} /></a>
            ))}
          </div>
        </div>

        <div className="footer-links-col">
          <h4>Services</h4>
          <ul>
            <li><Link to="/login">Log In</Link></li>
            <li><Link to="/wishlist">Wishlist</Link></li>
            <li><Link to="/about">Return Policy</Link></li>
            <li><Link to="/about">Privacy Policy</Link></li>
            <li><Link to="/about">Shopping FAQs</Link></li>
          </ul>
        </div>

        <div className="footer-links-col">
          <h4>Company</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/shop">Shop</Link></li>
            <li><Link to="/blog">Blog</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>

        <div className="footer-contact">
          <h4>Contact</h4>
          <p>4517 Washington Ave.<br />Manchester, Kentucky 39495</p>
          <div className="contact-item">
            <FiMapPin size={14} />
            <span>711-2880 Nulla St.</span>
          </div>
          <div className="contact-item">
            <FiPhone size={14} />
            <div>
              <strong>+964 742 44 763</strong>
              <span>Mon - Sat: 9 AM - 5 PM</span>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom container">
        <span>© All Copyright 2024 by Addina</span>
        <div className="payment-icons">
          {['Payoneer', 'Mastercard', 'PayPal'].map(p => (
            <span key={p} className="payment-badge">{p}</span>
          ))}
        </div>
        <div className="footer-legal">
          <a href="#">Terms & Condition</a>
          <span>|</span>
          <a href="#">Privacy Policy</a>
        </div>
      </div>
    </footer>
  );
}
