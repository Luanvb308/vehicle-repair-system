const db = require('./src/config/db');
(async () => {
    const pool = await db.getConnection();
    try {
        console.log("Adding columns to appointments table...");
        await pool.query('ALTER TABLE appointments ADD COLUMN customer_name VARCHAR(255) NULL AFTER user_id;');
        await pool.query('ALTER TABLE appointments ADD COLUMN customer_phone VARCHAR(20) NULL AFTER customer_name;');
        await pool.query('ALTER TABLE appointments ADD COLUMN customer_email VARCHAR(255) NULL AFTER customer_phone;');
        console.log("Success!");
    } catch(e) {
        if(e.code === 'ER_DUP_FIELDNAME') {
            console.log("Columns already exist.");
        } else {
            console.error(e);
        }
    } finally {
        pool.release();
        process.exit(0);
    }
})();
