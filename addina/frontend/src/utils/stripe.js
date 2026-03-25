import { loadStripe } from '@stripe/stripe-js';
import api from './api';

let stripePromise = null;

export const getStripe = async () => {
  if (!stripePromise) {
    const { data } = await api.get('/stripe/config');
    stripePromise = loadStripe(data.publishable_key);
  }
  return stripePromise;
};
