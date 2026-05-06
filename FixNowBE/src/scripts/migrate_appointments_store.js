const mysql = require('mysql2/promise');
require('dotenv').config();

const migrate = async () => {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Nvl12346@',
        database: process.env.DB_NAME || 'motorcycle_shop'
    });

    try {
        console.log('--- Running Migration: add store_id to appointments ---');

        // Check if column already exists
        const [cols] = await connection.query(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'appointments' AND COLUMN_NAME = 'store_id'
        `, [process.env.DB_NAME || 'motorcycle_shop']);

        if (cols.length === 0) {
            await connection.query(`
                ALTER TABLE appointments 
                ADD COLUMN store_id INT NULL DEFAULT NULL,
                ADD CONSTRAINT fk_appointments_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL
            `);
            console.log('✅ Added store_id column to appointments table');
        } else {
            console.log('ℹ️  store_id column already exists, skipping');
        }

        console.log('--- Migration Done ---');
    } catch (err) {
        console.error('Migration Error:', err.message);
    } finally {
        await connection.end();
    }
};

migrate();
