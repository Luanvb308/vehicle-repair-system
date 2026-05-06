const mysql = require('mysql2/promise');
require('dotenv').config();

const seed = async () => {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Nvl12346@',
        database: process.env.DB_NAME || 'motorcycle_shop'
    });

    try {
        console.log('--- Seeding Data ---');

        // Helper to get or create
        const getOrCreate = async (table, name) => {
            const [rows] = await connection.query(`SELECT id FROM ${table} WHERE name = ?`, [name]);
            if (rows.length > 0) return rows[0].id;
            const [result] = await connection.query(`INSERT INTO ${table} (name) VALUES (?)`, [name]);
            return result.insertId;
        };

        const catIds = {
            tire: await getOrCreate('categories', 'Lốp xe'),
            oil: await getOrCreate('categories', 'Nhớt & Phụ gia'),
            brake: await getOrCreate('categories', 'Hệ thống phanh'),
            electric: await getOrCreate('categories', 'Hệ thống điện'),
            drive: await getOrCreate('categories', 'Bộ truyền động'),
            filter: await getOrCreate('categories', 'Lọc gió & Lọc nhớt')
        };

        const brandIds = {
            michelin: await getOrCreate('brands', 'Michelin'),
            motul: await getOrCreate('brands', 'Motul'),
            honda: await getOrCreate('brands', 'Honda'),
            yamaha: await getOrCreate('brands', 'Yamaha'),
            bando: await getOrCreate('brands', 'Bando'),
            denso: await getOrCreate('brands', 'Denso'),
            ngk: await getOrCreate('brands', 'NGK')
        };

        const vTypeIds = {
            scooter: await getOrCreate('vehicle_types', 'Xe tay ga'),
            manual: await getOrCreate('vehicle_types', 'Xe số'),
            clutch: await getOrCreate('vehicle_types', 'Xe côn tay')
        };

        // Seed Products
        const products = [
            ['Lốp Michelin Pilot Street 2 80/90-14', 'MIC-001', 580000, 20, 'Độ bám đường cao, bền bỉ', catIds.tire, brandIds.michelin, vTypeIds.scooter],
            ['Nhớt Motul Scooter Power LE 5W40', 'MOT-002', 185000, 50, 'Nhớt tổng hợp toàn phần cho xe ga', catIds.oil, brandIds.motul, vTypeIds.scooter],
            ['Nhớt Motul 3100 Silver 10W40', 'MOT-003', 115000, 80, 'Nhớt gốc khoáng chất lượng', catIds.oil, brandIds.motul, vTypeIds.manual],
            ['Bugi Denso Iridium IU22', 'DEN-002', 210000, 30, 'Độ bền cao, tiết kiệm xăng', catIds.electric, brandIds.denso, vTypeIds.scooter],
            ['Bugi NGK Iridium CPR8EAIX-9', 'NGK-001', 230000, 25, 'Đỉnh cao công nghệ đánh lửa', catIds.electric, brandIds.ngk, vTypeIds.manual],
            ['Dây Curoa Bando V-Belt', 'BAN-001', 420000, 15, 'Dây curoa chính hãng Nhật Bản', catIds.drive, brandIds.bando, vTypeIds.scooter],
            ['Má phanh trước Honda Winner X', 'HON-002', 155000, 40, 'Hàng chính hãng Honda Việt Nam', catIds.brake, brandIds.honda, vTypeIds.clutch],
            ['Lọc gió Yamaha Exciter 150', 'YAM-001', 65000, 100, 'Ngăn bụi bẩn hiệu quả', catIds.filter, brandIds.yamaha, vTypeIds.clutch]
        ];

        for (const p of products) {
            const [exists] = await connection.query('SELECT id FROM products WHERE product_code = ?', [p[1]]);
            if (exists.length === 0) {
                await connection.query(
                    'INSERT INTO products (name, product_code, price, quantity, description, category_id, brand_id, vehicle_type_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    p
                );
                console.log(`Added: ${p[0]}`);
            }
        }

        console.log('--- Seeding Done ---');
    } catch (err) {
        console.error('Seed Error:', err);
    } finally {
        await connection.end();
    }
};

seed();
