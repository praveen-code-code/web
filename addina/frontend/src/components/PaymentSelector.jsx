import React from 'react';
import { FiCreditCard, FiDollarSign, FiTruck, FiCheck } from 'react-icons/fi';
import './PaymentSelector.css';

const PAYMENT_METHODS = [
  {
    id: 'card',
    label: 'Credit / Debit Card',
    description: 'Visa, Mastercard, Amex, Discover',
    icon: '💳',
    badge: null,
    brands: ['VISA', 'MC', 'AMEX'],
  },
  {
    id: 'gpay',
    label: 'Google Pay',
    description: 'Pay with your Google account',
    icon: null,
    svgIcon: 'gpay',
    badge: 'Fast',
    brands: [],
  },
  {
    id: 'applepay',
    label: 'Apple Pay',
    description: 'Pay with Face ID / Touch ID',
    icon: null,
    svgIcon: 'applepay',
    badge: 'Fast',
    brands: [],
  },
  {
    id: 'paypal',
    label: 'PayPal',
    description: 'Pay with your PayPal balance or cards',
    icon: null,
    svgIcon: 'paypal',
    badge: null,
    brands: [],
  },
  {
    id: 'phonepe',
    label: 'PhonePe / UPI',
    description: 'Pay instantly via UPI ID',
    icon: '📱',
    badge: 'India',
    brands: ['PhonePe', 'BHIM', 'GPay'],
  },
  {
    id: 'upi',
    label: 'Other UPI Apps',
    description: 'Paytm, BHIM, any UPI app',
    icon: '🏦',
    badge: 'India',
    brands: ['Paytm', 'BHIM'],
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    description: 'Pay when your order arrives',
    icon: '💵',
    badge: null,
    brands: [],
  },
];

/* Inline SVG brand logos */
function BrandSVG({ name }) {
  if (name === 'gpay') return (
    <svg viewBox="0 0 80 32" className="brand-svg">
      <text y="24" fontSize="20" fontWeight="700" fontFamily="sans-serif">
        <tspan fill="#4285F4">G</tspan>
        <tspan fill="#34A853">o</tspan>
        <tspan fill="#FBBC05">o</tspan>
        <tspan fill="#EA4335">g</tspan>
        <tspan fill="#4285F4">l</tspan>
        <tspan fill="#34A853">e</tspan>
        <tspan fill="#3C4043" fontSize="14" dy="-1"> Pay</tspan>
      </text>
    </svg>
  );
  if (name === 'applepay') return (
    <svg viewBox="0 0 60 26" className="brand-svg">
      <rect width="60" height="26" rx="5" fill="#000"/>
      <text x="6" y="19" fontSize="13" fontWeight="600" fontFamily="sans-serif" fill="white"> Pay</text>
      <text x="4" y="15" fontSize="16" fontFamily="sans-serif" fill="white"></text>
    </svg>
  );
  if (name === 'paypal') return (
    <svg viewBox="0 0 80 28" className="brand-svg">
      <text y="22" fontSize="20" fontWeight="800" fontFamily="sans-serif">
        <tspan fill="#003087">Pay</tspan><tspan fill="#009CDE">Pal</tspan>
      </text>
    </svg>
  );
  return null;
}

export default function PaymentSelector({ selected, onChange }) {
  return (
    <div className="payment-selector">
      <h3 className="selector-title">Select Payment Method</h3>
      <div className="methods-grid">
        {PAYMENT_METHODS.map(method => (
          <button
            key={method.id}
            className={`method-tile ${selected === method.id ? 'active' : ''}`}
            onClick={() => onChange(method.id)}
            type="button"
          >
            {/* Checkmark when selected */}
            {selected === method.id && (
              <div className="tile-check"><FiCheck size={10}/></div>
            )}

            {/* Badge */}
            {method.badge && <span className={`tile-badge ${method.badge === 'India' ? 'india' : 'fast'}`}>{method.badge}</span>}

            {/* Icon */}
            <div className="tile-icon">
              {method.svgIcon ? <BrandSVG name={method.svgIcon}/> : <span>{method.icon}</span>}
            </div>

            {/* Label */}
            <div className="tile-info">
              <strong>{method.label}</strong>
              <span>{method.description}</span>
            </div>

            {/* Mini brand chips */}
            {method.brands.length > 0 && (
              <div className="tile-brands">
                {method.brands.map(b => <span key={b} className="mini-brand">{b}</span>)}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
