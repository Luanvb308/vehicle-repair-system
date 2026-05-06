const db = require('./src/config/db');

async function checkTables() {
    try {
        const [rows] = await db.query('SHOW TABLES');
        console.log('Tables:', rows);
        const [users] = await db.query('DESCRIBE users');
        console.log('DESCRIBE users:', users);
        const [techs] = await db.query('DESCRIBE technicians');
        console.log('DESCRIBE technicians:', techs);
    } catch (err) {
        console.error('Error checking tables:', err);
    } finally {
        process.exit();
    }
}

checkTables();
