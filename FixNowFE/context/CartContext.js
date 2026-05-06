"use client";

import { createContext, useContext, useState, useEffect } from 'react';
import api from '@/services/api';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Computed values
  const cart = { items: cartItems };
  const cartCount = cartItems.reduce((total, item) => total + (item.quantity || 1), 0);
  const cartTotal = cartItems.reduce((total, item) => total + (Number(item.price) * (item.quantity || 1)), 0);

  // Fetch cart on mount if user is logged in
  useEffect(() => {
    const fetchCart = async () => {
      const token = sessionStorage.getItem('token');
      const storedUser = sessionStorage.getItem('user');
      if (!token) return;

      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user.role === 'admin' || user.role === 'mobile_technician') return;
      }

      try {
        setLoading(true);
        const res = await api.get('/cart');
        setCartItems(res.data.items || []);
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Error fetching cart:", error.message || error);
        }
        // 401 = not logged in - silent skip
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, []);

  const addToCart = async (productId, quantity = 1) => {
    const token = sessionStorage.getItem('token');
    const storedUser = sessionStorage.getItem('user');
    
    if (!token) {
      alert("Vui lòng đăng nhập để thêm vào giỏ hàng!");
      window.location.href = '/login';
      return;
    }

    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.role === 'admin' || user.role === 'mobile_technician') {
        alert("Tài khoản này không thể thực hiện chức năng mua hàng.");
        return;
      }
    }

    try {
      setLoading(true);
      await api.post('/cart/add', { product_id: productId, quantity });
      // Refresh cart
      const res = await api.get('/cart');
      setCartItems(res.data.items || []);
    } catch (error) {
      console.error("Error adding to cart:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      await api.put(`/cart/item/${itemId}`, { quantity });
      setCartItems(prev => prev.map(item => 
        item.id === itemId ? { ...item, quantity } : item
      ));
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  const removeItem = async (itemId) => {
    try {
      await api.delete(`/cart/item/${itemId}`);
      setCartItems(prev => prev.filter(item => item.id !== itemId));
    } catch (error) {
      console.error("Error removing from cart:", error);
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart/clear');
      setCartItems([]);
    } catch (error) {
      console.error("Error clearing cart:", error);
    }
  };

  return (
    <CartContext.Provider value={{ 
      cart,
      cartCount,
      cartTotal, 
      loading, 
      addToCart, 
      updateQuantity, 
      removeItem, 
      clearCart 
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
