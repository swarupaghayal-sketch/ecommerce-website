import React, { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { items, refreshCart } = useContext(CartContext);
  const navigate = useNavigate();

  useEffect(() => {
    refreshCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">Shop<span>nest</span></Link>
        <div className="nav-links">
          <Link to="/">Products</Link>
          {user && <Link to="/wishlist">Wishlist</Link>}
          {user && <Link to="/orders">My Orders</Link>}
          {user && user.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user && (
            <Link to="/cart">
              Cart{itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            </Link>
          )}
          {user ? (
            <>
              <Link to="/profile">Hi, {user.name.split(' ')[0]}</Link>
              <button className="link-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">
                <span className="btn btn-primary" style={{ padding: '7px 16px', fontSize: '13.5px' }}>
                  Sign up
                </span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
