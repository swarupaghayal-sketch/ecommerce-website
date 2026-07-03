import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { WishlistContext } from '../context/WishlistContext';

const FALLBACK_IMG = 'https://placehold.co/500x500/EDEFF5/667085?text=No+Image';

const StarRating = ({ value, onChange }) => (
  <div style={{ display: 'flex', gap: 4 }}>
    {[1, 2, 3, 4, 5].map((n) => (
      <span
        key={n}
        onClick={() => onChange && onChange(n)}
        style={{
          cursor: onChange ? 'pointer' : 'default',
          fontSize: 20,
          color: n <= value ? '#E0A030' : '#D9DEE8',
        }}
      >
        ★
      </span>
    ))}
  </div>
);

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const { isWishlisted, addToWishlist, removeFromWishlist, refreshWishlist } = useContext(WishlistContext);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data)).catch(() => {});
    fetchReviews();
    refreshWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchReviews = () => {
    api.get(`/reviews/product/${id}`).then((res) => {
      setReviews(res.data.reviews);
      setAvgRating(res.data.avgRating);
    }).catch(() => {});
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (isWishlisted(Number(id))) {
      await removeFromWishlist(id);
    } else {
      await addToWishlist(id);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setReviewError('');
    try {
      await api.post('/reviews', { productId: id, rating: newRating, comment: newComment });
      setNewComment('');
      setNewRating(5);
      fetchReviews();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Could not submit review');
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, qty);
      setMessage('Added to cart!');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage('Could not add to cart.');
    } finally {
      setAdding(false);
    }
  };

  if (!product) return <div className="spinner">Loading...</div>;

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>
        <img
          src={product.imageUrl || FALLBACK_IMG}
          alt={product.name}
          style={{ width: '100%', borderRadius: 12, background: '#EDEFF5' }}
          onError={(e) => { e.target.src = FALLBACK_IMG; }}
        />
        <div>
          {product.Category && <span className="product-cat">{product.Category.name}</span>}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <h1 style={{ fontSize: 26, margin: '8px 0' }}>{product.name}</h1>
            <button
              onClick={handleWishlistToggle}
              title={isWishlisted(Number(id)) ? 'Remove from wishlist' : 'Add to wishlist'}
              style={{
                background: 'none', border: '1.5px solid var(--border)', borderRadius: 8,
                width: 40, height: 40, fontSize: 18, marginTop: 8,
                color: isWishlisted(Number(id)) ? 'var(--danger)' : 'var(--text-muted)',
              }}
            >
              {isWishlisted(Number(id)) ? '♥' : '♡'}
            </button>
          </div>
          {reviews.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <StarRating value={Math.round(avgRating)} />
              <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                {avgRating.toFixed(1)} ({reviews.length} review{reviews.length > 1 ? 's' : ''})
              </span>
            </div>
          )}
          <div className="product-price" style={{ fontSize: 22, marginBottom: 16 }}>
            ₹{Number(product.price).toFixed(2)}
          </div>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 20 }}>
            {product.description || 'No description available.'}
          </p>
          <p style={{ fontSize: 13.5, color: product.stock > 0 ? 'var(--success)' : 'var(--danger)', marginBottom: 20 }}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="qty-controls">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)}>+</button>
            </div>
            <button
              className="btn btn-primary"
              onClick={handleAddToCart}
              disabled={adding || product.stock === 0}
            >
              {adding ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
          {message && <p style={{ marginTop: 12, color: 'var(--success)', fontSize: 14 }}>{message}</p>}
        </div>
      </div>

      <div style={{ marginTop: 50, maxWidth: 700 }}>
        <h2 style={{ fontSize: 20, marginBottom: 20 }}>Customer Reviews</h2>

        <div className="card" style={{ padding: 20, marginBottom: 24 }}>
          <h3 style={{ fontSize: 15, marginBottom: 12 }}>Write a review</h3>
          <form onSubmit={handleReviewSubmit}>
            <div style={{ marginBottom: 12 }}>
              <StarRating value={newRating} onChange={setNewRating} />
            </div>
            <div className="form-group">
              <textarea
                rows={3}
                placeholder="Share your thoughts about this product..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
            </div>
            {reviewError && <p className="error-text">{reviewError}</p>}
            <button type="submit" className="btn btn-primary">Submit Review</button>
          </form>
        </div>

        {reviews.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="card" style={{ padding: 16, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <strong style={{ fontSize: 14 }}>{r.User?.name}</strong>
                <StarRating value={r.rating} />
              </div>
              {r.comment && <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>{r.comment}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
