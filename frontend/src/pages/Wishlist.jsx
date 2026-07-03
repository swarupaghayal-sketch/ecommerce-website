import React, { useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { WishlistContext } from '../context/WishlistContext';
import { CartContext } from '../context/CartContext';

const FALLBACK_IMG = 'https://placehold.co/300x300/EDEFF5/667085?text=No+Image';

const Wishlist = () => {
  const { items, refreshWishlist, removeFromWishlist } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    refreshWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <h3>Your wishlist is empty</h3>
          <p>Save products you like to find them here later.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-block' }}>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '30px 20px' }}>
      <h2 style={{ marginBottom: 20 }}>My Wishlist</h2>
      <div className="product-grid">
        {items.map((item) => (
          <div key={item.id} className="card product-card">
            <Link to={`/product/${item.Product.id}`}>
              <img
                src={item.Product.imageUrl || FALLBACK_IMG}
                alt={item.Product.name}
                className="product-img"
                onError={(e) => { e.target.src = FALLBACK_IMG; }}
              />
            </Link>
            <div className="product-info">
              <h3>{item.Product.name}</h3>
              <div className="product-price">₹{Number(item.Product.price).toFixed(2)}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button
                  className="btn btn-primary"
                  style={{ flex: 1, fontSize: 13 }}
                  onClick={() => addToCart(item.Product.id, 1)}
                >
                  Add to Cart
                </button>
                <button
                  className="btn btn-danger"
                  style={{ fontSize: 13 }}
                  onClick={() => removeFromWishlist(item.Product.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
