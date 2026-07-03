import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import api from '../api/axios';
import { CartContext } from '../context/CartContext';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

const CheckoutForm = ({ clientSecret, total }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError('');

    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: elements.getElement(CardElement) },
    });

    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
      return;
    }

    if (paymentIntent.status === 'succeeded') {
      try {
        await api.post('/orders', { paymentIntentId: paymentIntent.id });
        await clearCart();
        navigate('/orders');
      } catch (err) {
        setError('Payment succeeded but order could not be saved. Contact support.');
      }
    }

    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Card Details</label>
        <div style={{ padding: '12px', border: '1px solid var(--border)', borderRadius: 8 }}>
          <CardElement options={{ style: { base: { fontSize: '15px' } } }} />
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 8 }}>
          Test card: 4242 4242 4242 4242, any future date, any CVC.
        </p>
      </div>

      {error && <p className="error-text">{error}</p>}

      <button type="submit" className="btn btn-primary btn-block" disabled={!stripe || processing}>
        {processing ? 'Processing...' : `Pay ₹${total.toFixed(2)}`}
      </button>
    </form>
  );
};

const Checkout = () => {
  const [clientSecret, setClientSecret] = useState('');
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .post('/orders/create-payment-intent')
      .then((res) => {
        setClientSecret(res.data.clientSecret);
        setTotal(res.data.total);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not start checkout'));
  }, []);

  return (
    <div className="card checkout-box">
      <h2 style={{ marginBottom: 4 }}>Checkout</h2>
      <p className="sub">Secure payment powered by Stripe (test mode).</p>

      {error && <p className="error-text">{error}</p>}

      {clientSecret ? (
        <Elements stripe={stripePromise}>
          <CheckoutForm clientSecret={clientSecret} total={total} />
        </Elements>
      ) : (
        !error && <div className="spinner">Preparing checkout...</div>
      )}
    </div>
  );
};

export default Checkout;
