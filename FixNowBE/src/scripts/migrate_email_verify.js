const mysql = require('mysql2/promise');
require('dotenv').config();

const migrate = async () => {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'motorcycle_shop'
    });
    try {
        console.log('--- Migration: add email_verified & email_token to users ---');

        const [cols] = await connection.query(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME IN ('email_verified','email_token','email_token_expires')
        `, [process.env.DB_NAME]);

        const existing = cols.map(c => c.COLUMN_NAME);

        if (!existing.includes('email_verified')) {
            await connection.query(`ALTER TABLE users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 0`);
            console.log('✅ Added: email_verified');
        }
        if (!existing.includes('email_token')) {
            await connection.query(`ALTER TABLE users ADD COLUMN email_token VARCHAR(64) NULL`);
            console.log('✅ Added: email_token');
        }
        if (!existing.includes('email_token_expires')) {
            await connection.query(`ALTER TABLE users ADD COLUMN email_token_expires DATETIME NULL`);
            console.log('✅ Added: email_token_expires');
        }

        // Existing users are auto-verified
        await connection.query(`UPDATE users SET email_verified = 1 WHERE email_verified = 0`);
        console.log('✅ Existing users auto-verified');
        console.log('--- Migration Done ---');
    } catch (err) {
        console.error('Migration Error:', err.message);
    } finally {
        await connection.end();
    }
};

migrate();
