'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import cartService from '../services/cartService';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const data = await cartService.getCart();
            setCart(data);
        } catch (error) {
            console.error("Failed to fetch cart:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const addToCart = async (productId, quantity = 1) => {
        try {
            await cartService.addToCart(productId, quantity);
            await fetchCart();
        } catch (error) {
            console.error("Failed to add to cart:", error);
            throw error;
        }
    };

    const updateQuantity = async (itemId, quantity) => {
        try {
            await cartService.updateQuantity(itemId, quantity);
            await fetchCart();
        } catch (error) {
            console.error("Failed to update quantity:", error);
        }
    };

    const removeItem = async (itemId) => {
        try {
            await cartService.removeItem(itemId);
            await fetchCart();
        } catch (error) {
            console.error("Failed to remove item:", error);
        }
    };

    const clearCart = async () => {
        try {
            await cartService.clearCart();
            setCart({ items: [] });
        } catch (error) {
            console.error("Failed to clear cart:", error);
        }
    };

    const cartCount = cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0;
    const cartTotal = cart?.items?.reduce((total, item) => total + (item.price * item.quantity), 0) || 0;

    return (
        <CartContext.Provider value={{ 
            cart, 
            loading, 
            addToCart, 
            updateQuantity, 
            removeItem, 
            clearCart, 
            cartCount, 
            cartTotal,
            refreshCart: fetchCart
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
