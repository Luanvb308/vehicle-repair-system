const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
    const db = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'motorcycle_shop'
    });

    try {
        console.log('Starting migration...');

        // 1. Update orders table
        await db.query(`
            ALTER TABLE orders 
            ADD COLUMN order_code VARCHAR(50) UNIQUE AFTER id,
            MODIFY COLUMN payment_method VARCHAR(50) DEFAULT 'cash'
        `);
        console.log('- Orders table updated (order_code added, payment_method modified)');

        // 2. Update products table
        await db.query(`
            ALTER TABLE products 
            ADD COLUMN is_service BOOLEAN DEFAULT FALSE AFTER price
        `);
        console.log('- Products table updated (is_service added)');

        // 3. Optional: Add a sample service
        await db.query(`
            INSERT INTO products (name, product_code, price, quantity, is_service, description)
            VALUES ('Vá lốp (Xe ga/xe số)', 'SRV-V1', 50000, 999999, TRUE, 'Dịch vụ vá lốp lưu động hoặc tại quầy')
        `);
        console.log('- Sample service added');

        console.log('Migration completed successfully!');
    } catch (err) {
        console.error('Migration failed:', err.message);
    } finally {
        await db.end();
    }
}

migrate();
