const db = require('../config/db');

// GET /api/cart
const getCart = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // 1. Tìm giỏ hàng của user
        const [carts] = await db.query('SELECT id FROM carts WHERE user_id = ?', [userId]);
        
        let cartId;
        if (carts.length === 0) {
            // Nếu chưa có giỏ hàng thì tạo mới
            const [result] = await db.execute('INSERT INTO carts (user_id) VALUES (?)', [userId]);
            cartId = result.insertId;
            return res.json({ items: [] });
        } else {
            cartId = carts[0].id;
        }

        // 2. Lấy danh sách item kèm thông tin sản phẩm
        const [items] = await db.query(
            `SELECT ci.id, ci.product_id, ci.quantity, 
                    p.name, p.price, p.image, p.quantity AS stock
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.id
             WHERE ci.cart_id = ?`,
            [cartId]
        );

        res.json({ cartId, items });
    } catch (error) {
        console.error("Error getting cart:", error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// POST /api/cart/add
const addToCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { product_id, quantity = 1 } = req.body;

        if (!product_id) {
            return res.status(400).json({ message: 'product_id là bắt buộc' });
        }

        // 1. Tìm hoặc tạo giỏ hàng
        let [carts] = await db.query('SELECT id FROM carts WHERE user_id = ?', [userId]);
        let cartId;
        if (carts.length === 0) {
            const [result] = await db.execute('INSERT INTO carts (user_id) VALUES (?)', [userId]);
            cartId = result.insertId;
        } else {
            cartId = carts[0].id;
        }

        // 2. Kiểm tra xem sản phẩm đã có trong giỏ chưa
        const [existingItems] = await db.query(
            'SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?',
            [cartId, product_id]
        );

        if (existingItems.length > 0) {
            // Cập nhật số lượng
            const newQuantity = existingItems[0].quantity + parseInt(quantity);
            await db.execute(
                'UPDATE cart_items SET quantity = ? WHERE id = ?',
                [newQuantity, existingItems[0].id]
            );
        } else {
            // Thêm mới
            await db.execute(
                'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
                [cartId, product_id, quantity]
            );
        }

        res.json({ message: 'Đã thêm vào giỏ hàng' });
    } catch (error) {
        console.error("Error adding to cart:", error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// PUT /api/cart/item/:id
const updateQuantity = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        if (quantity < 1) {
            return res.status(400).json({ message: 'Số lượng phải ít nhất là 1' });
        }

        await db.execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, id]);
        res.json({ message: 'Cập nhật số lượng thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// DELETE /api/cart/item/:id
const removeItem = async (req, res) => {
    try {
        const { id } = req.params;
        await db.execute('DELETE FROM cart_items WHERE id = ?', [id]);
        res.json({ message: 'Đã xóa sản phẩm khỏi giỏ hàng' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// DELETE /api/cart/clear
const clearCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const [[cart]] = await db.query('SELECT id FROM carts WHERE user_id = ?', [userId]);
        
        if (cart) {
            await db.execute('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
        }
        res.json({ message: 'Giỏ hàng đã được làm trống' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// POST /api/cart/checkout
const checkoutCart = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const userId = req.user.id;
        const [[cart]] = await connection.query('SELECT id FROM carts WHERE user_id = ?', [userId]);
        
        if (!cart) {
            await connection.rollback();
            return res.status(404).json({ message: 'Không tìm thấy giỏ hàng' });
        }

        const [cartItems] = await connection.query(
            `SELECT ci.product_id, ci.quantity, p.price, p.quantity AS stock, p.name
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.id
             WHERE ci.cart_id = ?`,
            [cart.id]
        );

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Giỏ hàng trống' });
        }

        let totalPrice = 0;

        // 1. Verify stock and calculate total price
        for (const item of cartItems) {
            if (item.quantity > item.stock) {
                await connection.rollback();
                return res.status(400).json({ 
                    message: `Sản phẩm ${item.name} không đủ số lượng trong kho (còn ${item.stock})` 
                });
            }
            totalPrice += item.price * item.quantity;
        }

        // 2. Create Order
        const [orderResult] = await connection.execute(
            'INSERT INTO orders (user_id, total_price, status) VALUES (?, ?, ?)',
            [userId, totalPrice, 'completed'] // Assuming auto-complete for now
        );
        const orderId = orderResult.insertId;

        // 3. Deduct inventory, increase sold count, and create order items
        for (const item of cartItems) {
            // Deduct stock and increment sold
            await connection.execute(
                'UPDATE products SET quantity = quantity - ?, sold = sold + ? WHERE id = ?',
                [item.quantity, item.quantity, item.product_id]
            );

            // Add to order_items
            await connection.execute(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, item.price]
            );
        }

        // 4. Clear the cart
        await connection.execute('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);

        await connection.commit();
        res.json({ message: 'Thanh toán thành công', orderId });
    } catch (error) {
        await connection.rollback();
        console.error("Checkout Error:", error);
        res.status(500).json({ message: 'Lỗi khi thanh toán', error: error.message });
    } finally {
        connection.release();
    }
};

module.exports = { getCart, addToCart, updateQuantity, removeItem, clearCart, checkoutCart };
