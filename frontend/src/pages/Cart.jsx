import React, { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const FALLBACK_IMG = 'https://placehold.co/100x100/EDEFF5/667085?text=No+Image';

const Cart = () => {
  const { items, total, loading, refreshCart, updateQuantity, removeItem } = useContext(CartContext);
  const navigate = useNavigate();

  useEffect(() => {
    refreshCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <div className="spinner">Loading cart...</div>;

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add some products to get started.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-block' }}>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '30px 20px' }}>
      <h2 style={{ marginBottom: 20 }}>Your Cart</h2>
      <div className="cart-layout">
        <div>
          {items.map((item) => (
            <div key={item.id} className="card cart-item">
              <img
                src={item.Product?.imageUrl || FALLBACK_IMG}
                alt={item.Product?.name}
                onError={(e) => { e.target.src = FALLBACK_IMG; }}
              />
              <div className="cart-item-info">
                <h3 style={{ fontSize: 15, marginBottom: 4 }}>{item.Product?.name}</h3>
                <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                  ₹{Number(item.Product?.price).toFixed(2)}
                </div>
              </div>
              <div className="qty-controls">
                <button onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              <button className="btn btn-danger" onClick={() => removeItem(item.id)}>Remove</button>
            </div>
          ))}
        </div>

        <div className="card cart-summary">
          <h3 style={{ marginBottom: 16 }}>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          <button className="btn btn-primary btn-block" style={{ marginTop: 18 }} onClick={() => navigate('/checkout')}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
