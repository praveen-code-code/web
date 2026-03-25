import React, { useState, useEffect } from 'react';
import {
  Elements,
  PaymentElement,
  ExpressCheckoutElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { FiLock, FiAlertCircle, FiCheck } from 'react-icons/fi';
import api from '../utils/api';
import './StripePayment.css';

/* ─── Inner form (lives inside <Elements>) ─────────────────────────────────── */
function CheckoutForm({ onSuccess, onError, total, method }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState('');
  const [expressReady, setExpressReady] = useState(false);

  /* Express Checkout handles: Google Pay, Apple Pay, Link, PayPal (auto-detected) */
  const handleExpressConfirm = async (event) => {
    if (!stripe || !elements) return;
    setProcessing(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/checkout/success` },
      redirect: 'if_required',
    });
    if (error) {
      setMessage(error.message);
      event.paymentFailed?.({ reason: 'fail' });
      onError?.(error.message);
    } else if (paymentIntent?.status === 'succeeded') {
      onSuccess?.(paymentIntent);
    }
    setProcessing(false);
  };

  /* Card / BNPL / NetBanking / UPI via PaymentElement */
  const handleCardSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setMessage('');
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/checkout/success` },
      redirect: 'if_required',
    });
    if (error) {
      setMessage(error.message || 'Payment failed. Please try again.');
      onError?.(error.message);
    } else if (paymentIntent?.status === 'succeeded') {
      onSuccess?.(paymentIntent);
    }
    setProcessing(false);
  };

  /* ── Google Pay / Apple Pay express section ── */
  if (method === 'gpay' || method === 'applepay') {
    return (
      <div className="express-wrapper">
        <p className="express-hint">
          {method === 'gpay' ? '🟢 Google Pay' : '🍎 Apple Pay'} will open automatically below.
          If not visible, your browser/device may not support it.
        </p>
        <ExpressCheckoutElement
          onConfirm={handleExpressConfirm}
          onReady={() => setExpressReady(true)}
          options={{
            buttonType: { googlePay: 'buy', applePay: 'buy' },
            buttonTheme: { googlePay: 'black', applePay: 'black' },
            paymentMethods: {
              googlePay: method === 'gpay' ? 'always' : 'never',
              applePay: method === 'applepay' ? 'always' : 'never',
              amazonPay: 'never',
              link: 'never',
              paypal: 'never',
            },
          }}
        />
        {!expressReady && (
          <div className="express-unavailable">
            <FiAlertCircle size={16} />
            <span>
              {method === 'gpay'
                ? 'Google Pay requires Chrome on Android/desktop with a saved card.'
                : 'Apple Pay requires Safari on Apple devices.'}
            </span>
          </div>
        )}
        {message && <div className="stripe-error"><FiAlertCircle size={14} /><span>{message}</span></div>}
      </div>
    );
  }

  /* ── PayPal via Stripe ── */
  if (method === 'paypal') {
    return (
      <div className="express-wrapper">
        <p className="express-hint">Click below to pay with your PayPal account.</p>
        <ExpressCheckoutElement
          onConfirm={handleExpressConfirm}
          onReady={() => setExpressReady(true)}
          options={{
            buttonType: { paypal: 'buy' },
            paymentMethods: {
              googlePay: 'never', applePay: 'never', amazonPay: 'never', link: 'never',
              paypal: 'always',
            },
          }}
        />
        {!expressReady && (
          <div className="express-unavailable">
            <FiAlertCircle size={16} />
            <span>PayPal requires your Stripe account to have PayPal enabled in the Dashboard.</span>
          </div>
        )}
        {message && <div className="stripe-error"><FiAlertCircle size={14} /><span>{message}</span></div>}
      </div>
    );
  }

  /* ── PhonePe / UPI ── */
  if (method === 'phonepe' || method === 'upi') {
    return (
      <form onSubmit={handleCardSubmit} className="stripe-form">
        <div className="upi-info-box">
          <div className="upi-logo">{method === 'phonepe' ? '📱' : '🏦'}</div>
          <div>
            <strong>{method === 'phonepe' ? 'PhonePe / UPI' : 'UPI Payment'}</strong>
            <p>Stripe will redirect you to complete payment via UPI. Enter your UPI ID below.</p>
          </div>
        </div>
        <div className="stripe-field-wrap">
          <PaymentElement
            options={{
              layout: 'tabs',
              defaultValues: { billingDetails: {} },
              paymentMethodOrder: ['upi'],
            }}
          />
        </div>
        {message && <div className="stripe-error"><FiAlertCircle size={14}/><span>{message}</span></div>}
        <button type="submit" className="stripe-pay-btn" disabled={!stripe || processing}>
          <FiLock size={15} />
          {processing ? 'Redirecting to UPI…' : `Pay ₹ / USD ${total?.toFixed(2)} via UPI`}
        </button>
        <div className="stripe-secure-note"><FiLock size={11}/> Secured by Stripe</div>
      </form>
    );
  }

  /* ── Card (default) ── */
  return (
    <form onSubmit={handleCardSubmit} className="stripe-form">
      <div className="stripe-field-wrap">
        <PaymentElement
          options={{
            layout: 'tabs',
            wallets: { applePay: 'never', googlePay: 'never' }, // handled separately
          }}
        />
      </div>
      {message && <div className="stripe-error"><FiAlertCircle size={14}/><span>{message}</span></div>}
      <button type="submit" className="stripe-pay-btn" disabled={!stripe || processing}>
        <FiLock size={15}/>
        {processing ? 'Processing…' : `Pay USD ${total?.toFixed(2)}`}
      </button>
      <div className="stripe-secure-note"><FiLock size={11}/> Secured by Stripe · 256-bit SSL</div>
    </form>
  );
}

/* ─── Exported wrapper (fetches keys + creates PaymentIntent) ───────────────── */
export default function StripePayment({ cart, shipping, total, method, onSuccess, onError }) {
  const [stripeInstance, setStripeInstance] = useState(null);
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [setupError, setSetupError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/stripe/config');
        setStripeInstance(await loadStripe(data.publishable_key));
      } catch {
        setSetupError('Could not load Stripe. Check your publishable key.');
      }
    })();
  }, []);

  useEffect(() => {
    if (!cart?.length) return;
    (async () => {
      setLoading(true);
      setSetupError('');
      try {
        const items = cart.map(i => ({
          product_id: i.product_id, name: i.name,
          price: i.price, quantity: i.quantity, image_url: i.image_url,
        }));
        const { data } = await api.post('/stripe/create-payment-intent', { items, shipping });
        setClientSecret(data.client_secret);
      } catch (e) {
        setSetupError(e.response?.data?.error || 'Could not initialise payment.');
      } finally {
        setLoading(false);
      }
    })();
  }, [cart, shipping]);

  const appearance = {
    theme: 'stripe',
    variables: {
      colorPrimary: '#8B6914', colorBackground: '#FFFFFF',
      colorText: '#3D3228', colorDanger: '#C0392B',
      fontFamily: '"DM Sans", sans-serif',
      borderRadius: '10px', spacingUnit: '4px',
    },
    rules: {
      '.Input': { border: '1.5px solid #E8DDD0', padding: '12px 14px' },
      '.Input:focus': { border: '1.5px solid #8B6914', boxShadow: '0 0 0 3px rgba(139,105,20,0.12)' },
      '.Tab': { border: '1.5px solid #E8DDD0' },
      '.Tab--selected': { border: '1.5px solid #8B6914', color: '#8B6914' },
      '.Label': { fontWeight: '500', marginBottom: '6px' },
    },
  };

  if (setupError) return (
    <div className="stripe-setup-error">
      <FiAlertCircle size={24}/>
      <p>{setupError}</p>
      <button className="btn btn-outline btn-sm" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  if (loading || !stripeInstance || !clientSecret) return (
    <div className="stripe-loading">
      <div className="stripe-skeleton"/>
      <div className="stripe-skeleton short"/>
      <div className="stripe-skeleton"/>
      <p style={{fontSize:'12px',color:'var(--muted)',textAlign:'center',marginTop:'8px'}}>Preparing secure payment…</p>
    </div>
  );

  return (
    <Elements stripe={stripeInstance} options={{ clientSecret, appearance, locale: 'en' }}>
      <CheckoutForm
        onSuccess={(pi) => onSuccess?.({ paymentIntentId: pi.id, paymentMethod: method })}
        onError={onError}
        total={total}
        method={method}
      />
    </Elements>
  );
}
