import React from 'react';
import { Link } from 'react-router-dom';

const FALLBACK_IMG = 'https://placehold.co/300x300/EDEFF5/667085?text=No+Image';

const ProductCard = ({ product }) => {
  return (
    <Link to={`/product/${product.id}`} className="card product-card">
      <img
        src={product.imageUrl || FALLBACK_IMG}
        alt={product.name}
        className="product-img"
        onError={(e) => { e.target.src = FALLBACK_IMG; }}
      />
      <div className="product-info">
        {product.Category && <span className="product-cat">{product.Category.name}</span>}
        <h3>{product.name}</h3>
        <div className="product-price">₹{Number(product.price).toFixed(2)}</div>
      </div>
    </Link>
  );
};

export default ProductCard;
