const db = require('../config/db');
const bcrypt = require('bcrypt');

// GET /api/stores
const getAllStores = async (req, res) => {
    try {
        const [stores] = await db.query(`
            SELECT s.*, u.name AS manager_name, u.email AS manager_email
            FROM stores s
            LEFT JOIN users u ON u.store_id = s.id AND u.role_id = (SELECT id FROM roles WHERE name = 'store_manager')
            ORDER BY s.name ASC
        `);
        res.json(stores);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// GET /api/stores/:id
const getStoreById = async (req, res) => {
    try {
        const { id } = req.params;
        const [[store]] = await db.query('SELECT * FROM stores WHERE id = ?', [id]);
        if (!store) return res.status(404).json({ message: 'Không tìm thấy cửa hàng' });
        res.json(store);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// POST /api/stores (Admin only)
// Body: { name, address, phone, latitude, longitude, managerName, managerEmail, managerPassword }
const createStore = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { name, address, phone, latitude, longitude, managerName, managerEmail, managerPassword } = req.body;
        if (!name) return res.status(400).json({ message: 'Tên cửa hàng là bắt buộc' });
        if (!managerName || !managerEmail || !managerPassword) {
            return res.status(400).json({ message: 'Vui lòng cung cấp thông tin tài khoản quản lý cửa hàng (tên, email, mật khẩu)' });
        }

        // 1. Kiểm tra email quản lý đã tồn tại chưa
        const [[existingUser]] = await connection.query('SELECT id FROM users WHERE email = ?', [managerEmail]);
        if (existingUser) {
            return res.status(400).json({ message: 'Email quản lý này đã được sử dụng' });
        }

        // 2. Tạo cửa hàng
        const [storeResult] = await connection.query(
            'INSERT INTO stores (name, address, phone, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
            [name, address || null, phone || null, latitude || null, longitude || null]
        );
        const storeId = storeResult.insertId;

        // 3. Tìm role_id cho store_manager
        const [[roleRow]] = await connection.query("SELECT id FROM roles WHERE name = 'store_manager'");
        if (!roleRow) throw new Error('Role store_manager không tồn tại trong DB');

        // 4. Hash mật khẩu và tạo tài khoản quản lý
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(managerPassword, salt);
        const [userResult] = await connection.query(
            'INSERT INTO users (name, email, password, role_id, store_id) VALUES (?, ?, ?, ?, ?)',
            [managerName, managerEmail, hashedPassword, roleRow.id, storeId]
        );

        await connection.commit();
        res.status(201).json({ 
            message: 'Tạo cửa hàng và tài khoản quản lý thành công', 
            storeId,
            managerId: userResult.insertId 
        });
    } catch (error) {
        await connection.rollback();
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email quản lý đã được sử dụng' });
        }
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    } finally {
        connection.release();
    }
};

// PUT /api/stores/:id (Admin only)
const updateStore = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address, phone, latitude, longitude } = req.body;
        
        await db.execute(
            'UPDATE stores SET name = ?, address = ?, phone = ?, latitude = ?, longitude = ? WHERE id = ?',
            [name, address, phone, latitude, longitude, id]
        );
        res.json({ message: 'Cập nhật cửa hàng thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// DELETE /api/stores/:id (Admin only)
const deleteStore = async (req, res) => {
    try {
        const { id } = req.params;
        // Xóa cửa hàng - users sẽ có store_id = NULL (ON DELETE SET NULL)
        await db.execute('DELETE FROM stores WHERE id = ?', [id]);
        res.json({ message: 'Xóa cửa hàng thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

module.exports = { getAllStores, getStoreById, createStore, updateStore, deleteStore };
