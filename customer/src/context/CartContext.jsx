import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import { customerApi } from '../services/api';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchCart = async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }
    setLoading(true);
    try {
      const data = await customerApi.getCart();
      setCartItems(data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity) => {
    if (!isAuthenticated) {
      throw new Error('Please login to add items to your cart.');
    }
    try {
      await customerApi.addToCart(productId, quantity);
      await fetchCart(); // Refresh cart items
    } catch (error) {
      throw new Error(error.message || 'Failed to add item to cart');
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      await customerApi.updateCart(cartItemId, quantity);
      setCartItems(prev =>
        prev.map(item =>
          item.id === cartItemId ? { ...item, quantity } : item
        )
      );
    } catch (error) {
      throw new Error(error.message || 'Failed to update quantity');
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      await customerApi.deleteCart(cartItemId);
      setCartItems(prev => prev.filter(item => item.id !== cartItemId));
    } catch (error) {
      throw new Error(error.message || 'Failed to remove item from cart');
    }
  };

  const clearCartLocally = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      loading,
      addToCart,
      updateQuantity,
      removeFromCart,
      fetchCart,
      clearCartLocally,
      cartCount,
      cartSubtotal
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
