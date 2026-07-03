import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders')
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner">Loading orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <h3>No orders yet</h3>
          <p>Your placed orders will show up here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '30px 20px' }}>
      <h2 style={{ marginBottom: 20 }}>My Orders</h2>
      {orders.map((order) => (
        <div key={order.id} className="card order-card">
          <div className="order-header">
            <div>
              <strong>Order #{order.id}</strong>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                {new Date(order.createdAt).toLocaleDateString()}
              </div>
            </div>
            <span className={`status-badge status-${order.status === 'paid' ? 'paid' : 'pending'}`}>
              {order.status}
            </span>
          </div>
          {order.OrderItems?.map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
              <span>{item.Product?.name} × {item.quantity}</span>
              <span>₹{(item.priceAtPurchase * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <span>Total</span>
            <span>₹{Number(order.totalAmount).toFixed(2)}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Orders;
