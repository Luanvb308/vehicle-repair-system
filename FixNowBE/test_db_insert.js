const db = require('./config/db');
(async () => {
    try {
        const pool = await db.getConnection();
        const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
        const orderCode = `INV-${dateStr}-9999`;
        const userId = 1;
        const storeId = 1;
        const amount = 10000;
        const customerInfo = JSON.stringify({ name: "Test", phone: "123" });
        const note = '';
        
        console.log('Testing insert...');
        const [orderResult] = await pool.query(
            'INSERT INTO orders (order_code, user_id, store_id, total_price, status, payment_method, paid_amount, customer_info, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [orderCode, userId, storeId, amount, 'pending', 'transfer', 0, customerInfo, note || '']
        );
        console.log('Insert success', orderResult.insertId);
        await pool.rollback();
        pool.release();
        process.exit(0);
    } catch(e) {
        console.error('Insert error:', e);
        process.exit(1);
    }
})();
