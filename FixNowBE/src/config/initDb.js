const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

const initDatabase = async () => {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'your_password'
        });

        const dbName = process.env.DB_NAME || 'motorcycle_shop';

        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        await connection.changeUser({ database: dbName });
        console.log(`Database '${dbName}' ready.`);

        // ─── Bảng roles ───────────────────────────────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS roles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) NOT NULL UNIQUE,
                description VARCHAR(255)
            )
        `);

        // Seed roles mặc định
        await connection.query(`
            INSERT IGNORE INTO roles (name, description) VALUES
                ('admin',             'Quản trị hệ thống'),
                ('staff',             'Nhân viên cửa hàng'),
                ('customer',          'Khách hàng'),
                ('mobile_technician', 'Thợ sửa lưu động')
        `);
        console.log(`Table 'roles' ready.`);

        // ... (users table creation code is here, no change needed) ...

        // Seed tài khoản admin mặc định nếu chưa có
        const adminEmail    = process.env.ADMIN_EMAIL    || 'admin@motorcycleshop.com';
        const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
        const adminName     = process.env.ADMIN_NAME     || 'Super Admin';

        const [[{ adminRoleId }]] = await connection.query(
            `SELECT id AS adminRoleId FROM roles WHERE name = 'admin'`
        );
        const [existingAdmin] = await connection.query(
            `SELECT id FROM users WHERE email = ?`, [adminEmail]
        );

        if (existingAdmin.length === 0) {
            const salt = await bcrypt.genSalt(10);
            const hashed = await bcrypt.hash(adminPassword, salt);
            await connection.query(
                `INSERT INTO users (name, email, password, role_id) VALUES (?, ?, ?, ?)`,
                [adminName, adminEmail, hashed, adminRoleId]
            );
            console.log(`Admin account created: ${adminEmail}`);
        }

        // Seed tài khoản nhân viên mặc định
        const staffEmail = 'staff@fixnow.com';
        const staffPassword = 'Staff@123456';
        const [[{ staffRoleId }]] = await connection.query(
            `SELECT id AS staffRoleId FROM roles WHERE name = 'staff'`
        );
        const [existingStaff] = await connection.query(
            `SELECT id FROM users WHERE email = ?`, [staffEmail]
        );

        if (existingStaff.length === 0) {
            const salt = await bcrypt.genSalt(10);
            const hashed = await bcrypt.hash(staffPassword, salt);
            await connection.query(
                `INSERT INTO users (name, email, password, role_id) VALUES (?, ?, ?, ?)`,
                ['Cửa Hàng FixNow', staffEmail, hashed, staffRoleId]
            );
            console.log(`Staff account created: ${staffEmail}`);
        } else {
            // Đảm bảo role_id luôn đúng cho nhân viên
            await connection.query(
                `UPDATE users SET role_id = ? WHERE email = ?`,
                [staffRoleId, staffEmail]
            );
            console.log(`Staff account role synced: ${staffEmail}`);
        }

        // ─── Bảng categories ──────────────────────────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL
            )
        `);

        // ─── Bảng brands ──────────────────────────────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS brands (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL
            )
        `);

        // ─── Bảng vehicle_types ───────────────────────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS vehicle_types (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL
            )
        `);

        // ─── Bảng products ────────────────────────────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                product_code VARCHAR(100) UNIQUE NOT NULL,
                price DECIMAL(10, 2) NOT NULL DEFAULT 0,
                image TEXT,
                quantity INT NOT NULL DEFAULT 0,
                description TEXT,
                category_id INT,
                brand_id INT,
                vehicle_type_id INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
                FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL,
                FOREIGN KEY (vehicle_type_id) REFERENCES vehicle_types(id) ON DELETE SET NULL
            )
        `);
        console.log('Product tables ready.');

        // Seed dữ liệu mẫu nếu chưa có
        const [[{ catCount }]] = await connection.query(
            'SELECT COUNT(*) AS catCount FROM categories'
        );
        if (catCount === 0) {
            await connection.query(`
                INSERT INTO categories (name) VALUES ('Engine Parts'), ('Body Parts'), ('Accessories')
            `);
            await connection.query(`
                INSERT INTO brands (name) VALUES ('Honda'), ('Yamaha'), ('Suzuki')
            `);
            await connection.query(`
                INSERT INTO vehicle_types (name) VALUES ('Scooter'), ('Sportbike'), ('Cruiser')
            `);
            await connection.query(`
                INSERT INTO products
                    (name, product_code, price, image, quantity, description, category_id, brand_id, vehicle_type_id)
                VALUES
                    ('Standard Spark Plug', 'SP-001', 15.00, 'spark.jpg', 100, 'High quality spark plug', 1, 1, 1),
                    ('Sport Brake Pads',    'BP-002', 45.50, 'brake.jpg',  50, 'Ceramic brake pads',     1, 2, 2)
            `);
            console.log('Sample data seeded.');
        }

        // Migration: mở rộng cột image từ VARCHAR(255) sang TEXT
        try {
            await connection.query('ALTER TABLE products MODIFY COLUMN image TEXT;');
            console.log('Migrated products.image to TEXT.');
        } catch(e) {}

        // ─── Bảng appointments ──────────────────────────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS appointments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                customer_name VARCHAR(255),
                customer_phone VARCHAR(20),
                customer_email VARCHAR(255),
                service_id VARCHAR(100) NOT NULL,
                appointment_date DATE NOT NULL,
                appointment_time TIME NOT NULL,
                plate_number VARCHAR(20),
                note TEXT,
                status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // Migration an toàn cho bảng appointments cũ
        try {
            await connection.query('ALTER TABLE appointments ADD COLUMN customer_name VARCHAR(255) NULL AFTER user_id;');
            await connection.query('ALTER TABLE appointments ADD COLUMN customer_phone VARCHAR(20) NULL AFTER customer_name;');
            await connection.query('ALTER TABLE appointments ADD COLUMN customer_email VARCHAR(255) NULL AFTER customer_phone;');
            console.log('Migrated custom columns to appointments.');
        } catch(e) {
            // Error Duplicate Column
        }

        // ─── Bảng orders (Hóa đơn) ─────────────────────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                total_price DECIMAL(10, 2) NOT NULL,
                status ENUM('pending', 'completed', 'cancelled') DEFAULT 'completed',
                payment_method VARCHAR(50) DEFAULT 'cash',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // ─── Bảng order_items (Chi tiết hóa đơn) ──────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS order_items (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_id INT NOT NULL,
                product_id INT NOT NULL,
                quantity INT NOT NULL,
                price DECIMAL(10, 2) NOT NULL,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
            )
        `);

        console.log('Appointments and Order tables ready.');

        // ─── Bảng mobile_repair_requests (Sửa lưu động) ──────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS mobile_repair_requests (
                id INT AUTO_INCREMENT PRIMARY KEY,
                customer_id INT NOT NULL,
                technician_id INT DEFAULT NULL,
                location_lat DECIMAL(10, 8),
                location_lng DECIMAL(11, 8),
                location_address VARCHAR(255),
                vehicle_condition TEXT,
                description TEXT,
                ai_diagnosis TEXT,
                ai_min_cost DECIMAL(10, 2) DEFAULT 0,
                ai_max_cost DECIMAL(10, 2) DEFAULT 0,
                staff_labor_cost DECIMAL(10, 2) DEFAULT 0,
                staff_parts_cost DECIMAL(10, 2) DEFAULT 0,
                total_cost DECIMAL(10, 2) DEFAULT 0,
                parts_details JSON,
                status ENUM('pending', 'accepted', 'arrived', 'quoted', 'approved', 'repairing', 'payment_pending', 'payment_transferred', 'completed', 'cancelled') DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (technician_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        
        // Migration an toàn cho bảng mobile_repair_requests cũ
        try {
            await connection.query('ALTER TABLE mobile_repair_requests ADD COLUMN location_address VARCHAR(255) NULL AFTER location_lng;');
            console.log('Migrated location_address to mobile_repair_requests.');
        } catch(e) {
            // Cột đã tồn tại hoặc lỗi khác không nghiêm trọng
        }

        // Migration cho bảng users (Thêm trạng thái thợ & vị trí)
        try {
            await connection.query('ALTER TABLE users ADD COLUMN is_online BOOLEAN DEFAULT FALSE;');
            await connection.query('ALTER TABLE users ADD COLUMN lat DECIMAL(10, 8) NULL;');
            await connection.query('ALTER TABLE users ADD COLUMN lng DECIMAL(11, 8) NULL;');
            console.log('Migrated technician status columns to users.');
        } catch(e) {}

        // ─── Bảng mobile_repair_reviews ──────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS mobile_repair_reviews (
                id INT AUTO_INCREMENT PRIMARY KEY,
                request_id INT NOT NULL,
                technician_id INT NOT NULL,
                rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
                comment TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (request_id) REFERENCES mobile_repair_requests(id) ON DELETE CASCADE,
                FOREIGN KEY (technician_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // ─── Bảng mobile_repair_chats ──────────────────────
        await connection.query(`
            CREATE TABLE IF NOT EXISTS mobile_repair_chats (
                id INT AUTO_INCREMENT PRIMARY KEY,
                request_id INT NOT NULL,
                sender_id INT NOT NULL,
                message TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (request_id) REFERENCES mobile_repair_requests(id) ON DELETE CASCADE,
                FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        console.log('Mobile repair requests, reviews and chat tables ready.');
    } catch (error) {
        console.error('Database initialization failed:', error.message);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
};

module.exports = initDatabase;
