import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const emptyForm = { name: '', description: '', price: '', stock: '', imageUrl: '', categoryId: '' };

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tab, setTab] = useState('products');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadAll = () => {
    api.get('/admin/stats').then((r) => setStats(r.data)).catch(() => {});
    api.get('/products').then((r) => setProducts(r.data)).catch(() => {});
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => {});
    api.get('/admin/orders').then((r) => setOrders(r.data)).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container">
        <div className="empty-state">
          <h3>Admin access required</h3>
          <p>This page is only visible to admin accounts.</p>
        </div>
      </div>
    );
  }

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
        setMessage('Product updated.');
      } else {
        await api.post('/products', form);
        setMessage('Product created.');
      }
      resetForm();
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleEdit = (p) => {
    setForm({
      name: p.name,
      description: p.description || '',
      price: p.price,
      stock: p.stock,
      imageUrl: p.imageUrl || '',
      categoryId: p.categoryId || '',
    });
    setEditingId(p.id);
    setTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    loadAll();
  };

  const handleStatusChange = async (orderId, status) => {
    await api.put(`/admin/orders/${orderId}/status`, { status });
    loadAll();
  };

  return (
    <div className="container" style={{ padding: '30px 20px' }}>
      <h2 style={{ marginBottom: 20 }}>Admin Dashboard</h2>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 30 }}>
          {[
            { label: 'Total Products', value: stats.totalProducts },
            { label: 'Total Orders', value: stats.totalOrders },
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Revenue', value: `₹${Number(stats.totalRevenue).toFixed(2)}` },
          ].map((s) => (
            <div key={s.label} className="card" style={{ padding: 18 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--navy-dark)' }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <button className={tab === 'products' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setTab('products')}>
          Products
        </button>
        <button className={tab === 'orders' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setTab('orders')}>
          Orders
        </button>
      </div>

      {tab === 'products' && (
        <>
          <div className="card" style={{ padding: 20, marginBottom: 24 }}>
            <h3 style={{ fontSize: 15, marginBottom: 14 }}>{editingId ? 'Edit Product' : 'Add New Product'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label>Name</label>
                  <input name="name" value={form.name} onChange={handleFormChange} required />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select name="categoryId" value={form.categoryId} onChange={handleFormChange}>
                    <option value="">-- none --</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input name="price" type="number" value={form.price} onChange={handleFormChange} required />
                </div>
                <div className="form-group">
                  <label>Stock</label>
                  <input name="stock" type="number" value={form.stock} onChange={handleFormChange} required />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Image URL</label>
                  <input name="imageUrl" value={form.imageUrl} onChange={handleFormChange} />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Description</label>
                  <textarea name="description" rows={2} value={form.description} onChange={handleFormChange} />
                </div>
              </div>
              {message && <p style={{ fontSize: 13.5, color: 'var(--success)', marginBottom: 10 }}>{message}</p>}
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Create'}</button>
                {editingId && <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>}
              </div>
            </form>
          </div>

          <div className="card" style={{ overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: 'var(--bg)', textAlign: 'left' }}>
                  <th style={{ padding: 12 }}>Name</th>
                  <th style={{ padding: 12 }}>Price</th>
                  <th style={{ padding: 12 }}>Stock</th>
                  <th style={{ padding: 12 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: 12 }}>{p.name}</td>
                    <td style={{ padding: 12 }}>₹{Number(p.price).toFixed(2)}</td>
                    <td style={{ padding: 12 }}>{p.stock}</td>
                    <td style={{ padding: 12, display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12.5 }} onClick={() => handleEdit(p)}>Edit</button>
                      <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: 12.5 }} onClick={() => handleDelete(p.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div className="card" style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'var(--bg)', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Order #</th>
                <th style={{ padding: 12 }}>Customer</th>
                <th style={{ padding: 12 }}>Total</th>
                <th style={{ padding: 12 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: 12 }}>#{o.id}</td>
                  <td style={{ padding: 12 }}>{o.User?.name} ({o.User?.email})</td>
                  <td style={{ padding: 12 }}>₹{Number(o.totalAmount).toFixed(2)}</td>
                  <td style={{ padding: 12 }}>
                    <select value={o.status} onChange={(e) => handleStatusChange(o.id, e.target.value)}>
                      {['pending', 'paid', 'shipped', 'delivered', 'cancelled'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
