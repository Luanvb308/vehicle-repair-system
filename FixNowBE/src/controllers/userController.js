const db = require('../config/db');
const bcrypt = require('bcrypt');

// GET /api/users — Admin only: xem tất cả users
const getAllUsers = async (req, res) => {
    try {
        let query = `
            SELECT u.id, u.name, u.email, u.phone, u.role_id, u.status, u.created_at,
                    r.name AS role, r.description AS role_description,
                    t.experience_years, t.specialization, t.bio,
                    s.id AS store_id, s.name AS store_name
             FROM users u 
             INNER JOIN roles r ON u.role_id = r.id
             LEFT JOIN technicians t ON u.id = t.user_id
             LEFT JOIN stores s ON COALESCE(t.store_id, u.store_id) = s.id
        `;
        let params = [];

        if (req.user.role === 'store_manager') {
            query += ` WHERE COALESCE(t.store_id, u.store_id) = ?`;
            params.push(req.user.store_id);
        }

        query += ` ORDER BY u.created_at DESC`;

        const [users] = await db.query(query, params);
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// PUT /api/users/:id/status
const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!['active', 'suspended'].includes(status)) {
            return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
        }
        await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
        res.json({ message: 'Cập nhật trạng thái thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi cập nhật trạng thái', error: error.message });
    }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        // Kiểm tra xem có đang xóa chính mình không
        if (req.user.id === parseInt(id)) {
            return res.status(400).json({ message: 'Bạn không thể tự xóa chính mình' });
        }
        await db.query('DELETE FROM users WHERE id = ?', [id]);
        res.json({ message: 'Xóa người dùng thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi xóa người dùng', error: error.message });
    }
};

// GET /api/users/profile — Người dùng đã đăng nhập xem profile của mình
const getProfile = async (req, res) => {
    res.json({
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        technician_info: req.user.technician_info || null
    });
};

// POST /api/users/mechanics — Admin only: Tạo thợ sửa xe mới
const createMechanic = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const { name, email, password, phone, experience_years, specialization, bio, store_id } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Vui lòng điền đủ tên, email và mật khẩu' });
        }

        // 1. Tìm role_id cho mobile_technician
        const [[roleRow]] = await connection.query('SELECT id FROM roles WHERE name = ?', ['mobile_technician']);
        if (!roleRow) throw new Error('Role mobile_technician không tồn tại');

        // 2. Hash mật khẩu
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Tạo user
        const [userResult] = await connection.query(
            'INSERT INTO users (name, email, password, phone, role_id) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone || null, roleRow.id]
        );
        const userId = userResult.insertId;

        // 4. Tạo technician info (FIXED: 5 columns, 5 values)
        await connection.query(
            'INSERT INTO technicians (user_id, store_id, experience_years, specialization, bio) VALUES (?, ?, ?, ?, ?)',
            [userId, store_id || null, experience_years || 0, specialization || null, bio || null]
        );

        await connection.commit();
        res.status(201).json({ message: 'Tạo thợ sửa xe thành công', userId });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error("Error creating mechanic:", error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email đã được sử dụng' });
        }
        res.status(500).json({ 
            message: 'Lỗi khi tạo thợ sửa xe', 
            details: error.message,
            code: error.code 
        });
    } finally {
        if (connection) connection.release();
    }
};

// PUT /api/users/mechanics/:id — Admin only: Cập nhật thông tin thợ sửa xe
const updateMechanic = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        const { id } = req.params;
        const { name, email, password, phone, experience_years, specialization, bio, store_id } = req.body;

        if (!name || !email) {
            return res.status(400).json({ message: 'Tên và email là bắt buộc' });
        }

        // 1. Cập nhật bảng users
        let userUpdateSql = 'UPDATE users SET name = ?, email = ?, phone = ?';
        let userParams = [name, email, phone || null];

        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            userUpdateSql += ', password = ?';
            userParams.push(hashedPassword);
        }

        userUpdateSql += ' WHERE id = ?';
        userParams.push(id);
        
        await connection.query(userUpdateSql, userParams);

        // 2. Cập nhật bảng technicians
        await connection.query(
            `UPDATE technicians 
             SET store_id = ?, experience_years = ?, specialization = ?, bio = ?
             WHERE user_id = ?`,
            [store_id || null, experience_years || 0, specialization || null, bio || null, id]
        );

        await connection.commit();
        res.json({ message: 'Cập nhật thông tin thợ thành công' });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error("Error updating mechanic:", error);
        res.status(500).json({ message: 'Lỗi khi cập nhật thợ sửa xe', details: error.message });
    } finally {
        if (connection) connection.release();
    }
};

module.exports = { getAllUsers, getProfile, updateUserStatus, deleteUser, createMechanic, updateMechanic };
