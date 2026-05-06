const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'motorcycle_shop'
    });

    try {
        console.log('--- Starting Migration: Add Bank Info to Stores ---');
        
        const [cols] = await connection.query('DESCRIBE stores');
        const colNames = cols.map(c => c.Field);

        if (!colNames.includes('bank_id')) {
            await connection.query('ALTER TABLE stores ADD COLUMN bank_id VARCHAR(50) DEFAULT "mbbank"');
            console.log('Added bank_id');
        }
        if (!colNames.includes('bank_account')) {
            await connection.query('ALTER TABLE stores ADD COLUMN bank_account VARCHAR(50) DEFAULT "0123456789"');
            console.log('Added bank_account');
        }
        if (!colNames.includes('bank_owner')) {
            await connection.query('ALTER TABLE stores ADD COLUMN bank_owner VARCHAR(255) DEFAULT "FIXNOW SYSTEM"');
            console.log('Added bank_owner');
        }

        console.log('Migration completed successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await connection.end();
    }
}

migrate();
