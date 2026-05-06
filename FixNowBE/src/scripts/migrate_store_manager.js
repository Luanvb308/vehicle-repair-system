const mysql = require('mysql2/promise');
require('dotenv').config();

const migrate = async () => {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME || 'motorcycle_shop'
        });

        console.log('🔄 Bắt đầu migration store_manager...');

        // 1. Thêm role store_manager
        await connection.query(`
            INSERT IGNORE INTO roles (name, description) 
            VALUES ('store_manager', 'Quản lý cửa hàng')
        `);
        console.log('✅ Role store_manager đã được thêm.');

        // 2. Thêm cột store_id vào bảng users (nếu chưa có)
        const [cols] = await connection.query(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'store_id'
        `, [process.env.DB_NAME || 'motorcycle_shop']);

        if (cols.length === 0) {
            await connection.query(`
                ALTER TABLE users 
                ADD COLUMN store_id INT NULL DEFAULT NULL,
                ADD CONSTRAINT fk_users_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL
            `);
            console.log('✅ Cột store_id đã được thêm vào bảng users.');
        } else {
            console.log('ℹ️  Cột store_id đã tồn tại, bỏ qua.');
        }

        console.log('🎉 Migration hoàn thành!');
    } catch (err) {
        console.error('❌ Migration thất bại:', err.message);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
};

migrate();
