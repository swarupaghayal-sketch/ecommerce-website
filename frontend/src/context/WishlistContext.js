import React, { createContext, useState, useCallback, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from './AuthContext';

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [items, setItems] = useState([]);

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setItems(data);
    } catch (err) {
      console.error('Failed to load wishlist', err);
    }
  }, [user]);

  const addToWishlist = async (productId) => {
    await api.post('/wishlist', { productId });
    await refreshWishlist();
  };

  const removeFromWishlist = async (productId) => {
    await api.delete(`/wishlist/${productId}`);
    await refreshWishlist();
  };

  const isWishlisted = (productId) => items.some((i) => i.productId === productId);

  return (
    <WishlistContext.Provider
      value={{ items, refreshWishlist, addToWishlist, removeFromWishlist, isWishlisted }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
