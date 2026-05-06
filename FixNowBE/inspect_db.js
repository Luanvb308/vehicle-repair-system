const mysql = require('mysql2/promise');
require('dotenv').config();
async function run() {
  const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Nvl12346@',
        database: process.env.DB_NAME || 'motorcycle_shop'
  });
  const [rows] = await conn.query("SHOW COLUMNS FROM orders LIKE 'payment_method'");
  console.log(rows[0].Type);
  process.exit();
}
run();
