import api from './api';

const cartService = {
    getCart: async () => {
        const response = await api.get('/cart');
        return response.data;
    },

    addToCart: async (productId, quantity = 1) => {
        const response = await api.post('/cart/add', { product_id: productId, quantity });
        return response.data;
    },

    updateQuantity: async (itemId, quantity) => {
        const response = await api.put(`/cart/item/${itemId}`, { quantity });
        return response.data;
    },

    removeItem: async (itemId) => {
        const response = await api.delete(`/cart/item/${itemId}`);
        return response.data;
    },

    clearCart: async () => {
        const response = await api.delete('/cart/clear');
        return response.data;
    }
};

export default cartService;
