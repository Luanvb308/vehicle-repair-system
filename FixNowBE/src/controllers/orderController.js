const db = require('../config/db');

// Staff tạo hóa đơn trực tiếp tại cửa hàng (POS)
const createPOSOrder = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { items, total_price, customer_name, customer_phone, payment_method, paid_amount, note } = req.body;
        const staff_id = req.user.id;
        const store_id = req.user.store_id || null;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Giỏ hàng trống.' });
        }

        // Tự động tính trạng thái dựa trên số tiền đã trả
        let status = 'completed';
        if (Number(paid_amount) < Number(total_price)) {
            status = 'partially_paid';
        }

        const customerInfo = JSON.stringify({ name: customer_name, phone: customer_phone });

        // 0. Tạo mã hóa đơn (INV-YYMMDD-XXXX)
        const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
        const [lastOrder] = await connection.query('SELECT order_code FROM orders WHERE order_code LIKE ? ORDER BY id DESC LIMIT 1', [`INV-${dateStr}-%`]);
        let nextNum = 1;
        if (lastOrder.length > 0) {
            nextNum = parseInt(lastOrder[0].order_code.split('-')[2]) + 1;
        }
        const orderCode = `INV-${dateStr}-${nextNum.toString().padStart(4, '0')}`;

        // 1. Tạo bản ghi order
        const [orderResult] = await connection.query(
            `INSERT INTO orders (order_code, user_id, store_id, total_price, status, payment_method, paid_amount, customer_info, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [orderCode, staff_id, store_id, total_price, status, payment_method || 'cash', paid_amount || 0, customerInfo, note || '']
        );
        const orderId = orderResult.insertId;

        // 2. Thêm order items và trừ kho
        for (const item of items) {
            const [products] = await connection.query('SELECT quantity, is_service FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
            const product = products[0];

            if (!product) throw new Error(`Sản phẩm ID ${item.product_id} không tồn tại.`);

            // Chỉ check kho và trừ kho nếu KHÔNG PHẢI là dịch vụ
            if (!product.is_service) {
                if (product.quantity < item.quantity) {
                    throw new Error(`Sản phẩm ${item.product_id} không đủ hàng.`);
                }
                await connection.query(
                    `UPDATE products SET quantity = quantity - ? WHERE id = ?`,
                    [item.quantity, item.product_id]
                );
            }

            await connection.query(
                `INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`,
                [orderId, item.product_id, item.quantity, item.price]
            );
        }

        await connection.commit();
        res.status(201).json({ 
            message: 'Tạo hóa đơn thành công!', 
            order_id: orderId,
            order_code: orderCode
        });
    } catch (error) {
        await connection.rollback();
        console.error("Lỗi POS Order:", error);
        res.status(500).json({ message: error.message || 'Lỗi hệ thống khi tạo hóa đơn.' });
    } finally {
        connection.release();
    }
};

// Cập nhật hóa đơn
const updateOrder = async (req, res) => {
    const { id } = req.params;
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { items, total_price, customer_name, customer_phone, payment_method, paid_amount, note, status } = req.body;
        
        // 1. Kiểm tra đơn hàng cũ và hoàn lại kho (chỉ cho sản phẩm, không cho dịch vụ)
        const [oldItems] = await connection.query(`
            SELECT oi.*, p.is_service 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            WHERE oi.order_id = ?
        `, [id]);

        for (const oldItem of oldItems) {
            if (!oldItem.is_service) {
                await connection.query('UPDATE products SET quantity = quantity + ? WHERE id = ?', [oldItem.quantity, oldItem.product_id]);
            }
        }
        await connection.query('DELETE FROM order_items WHERE order_id = ?', [id]);

        // 2. Check stock và trừ kho cho items mới
        for (const item of items) {
            const [products] = await connection.query('SELECT quantity, is_service FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
            const product = products[0];

            if (!product.is_service) {
                if (product.quantity < item.quantity) {
                    throw new Error(`Sản phẩm ID ${item.product_id} không đủ hàng.`);
                }
                await connection.query('UPDATE products SET quantity = quantity - ? WHERE id = ?', [item.quantity, item.product_id]);
            }

            await connection.query(
                `INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`,
                [id, item.product_id, item.quantity, item.price]
            );
        }

        // 3. Cập nhật thông tin order
        const customerInfo = JSON.stringify({ name: customer_name, phone: customer_phone });
        let finalStatus = status;
        if (!status) {
             finalStatus = Number(paid_amount) < Number(total_price) ? 'partially_paid' : 'completed';
        }

        await connection.query(
            `UPDATE orders SET total_price = ?, status = ?, payment_method = ?, paid_amount = ?, customer_info = ?, note = ? WHERE id = ?`,
            [total_price, finalStatus, payment_method, paid_amount, customerInfo, note, id]
        );

        await connection.commit();
        res.status(200).json({ message: 'Cập nhật hóa đơn thành công!' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

// Xóa hóa đơn (Hủy đơn)
const deleteOrder = async (req, res) => {
    const { id } = req.params;
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Hoàn lại kho (chỉ cho sản phẩm)
        const [items] = await connection.query(`
            SELECT oi.*, p.is_service 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            WHERE oi.order_id = ?
        `, [id]);

        for (const item of items) {
            if (!item.is_service) {
                await connection.query('UPDATE products SET quantity = quantity + ? WHERE id = ?', [item.quantity, item.product_id]);
            }
        }

        // 2. Xóa đơn
        await connection.query('DELETE FROM order_items WHERE order_id = ?', [id]);
        await connection.query('DELETE FROM orders WHERE id = ?', [id]);

        await connection.commit();
        res.status(200).json({ message: 'Đã xóa hóa đơn và hoàn lại kho thành công.' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: error.message });
    } finally {
        connection.release();
    }
};

// Lấy danh sách tất cả đơn hàng (cho Staff/Admin)
const getAllOrders = async (req, res) => {
    try {
        let query = `
            SELECT o.*, u.name as staff_name, s.name as store_name
            FROM orders o 
            LEFT JOIN users u ON o.user_id = u.id 
            LEFT JOIN stores s ON o.store_id = s.id
        `;
        let params = [];

        if (req.user.role === 'store_manager') {
            query += ` WHERE o.store_id = ?`;
            params.push(req.user.store_id);
        }

        query += ` ORDER BY o.created_at DESC`;

        const [orders] = await db.query(query, params);
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// Lấy chi tiết 1 đơn hàng (kèm items)
const getOrderById = async (req, res) => {
    const { id } = req.params;
    try {
        const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
        if (orders.length === 0) return res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
        
        const [items] = await db.query(`
            SELECT oi.*, p.name as product_name, p.image as product_image, p.price as current_price
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        `, [id]);

        res.status(200).json({ ...orders[0], items });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

module.exports = {
    createPOSOrder,
    updateOrder,
    deleteOrder,
    getAllOrders,
    getOrderById
};
