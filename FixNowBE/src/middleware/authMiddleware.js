const jwt = require('jsonwebtoken');
const db = require('../config/db');

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Không có token. Vui lòng đăng nhập.' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // Lấy thông tin user mới nhất từ DB (kèm role name)
        const [rows] = await db.execute(
            `SELECT u.id, u.name, u.email, u.role_id, u.store_id AS user_store_id, r.name AS role,
                    t.experience_years, t.start_date, t.bio, t.status AS tech_status, t.specialization,
                    COALESCE(t.store_id, u.store_id) AS store_id,
                    s.name AS store_name, s.address AS store_address
             FROM users u 
             INNER JOIN roles r ON u.role_id = r.id
             LEFT JOIN technicians t ON u.id = t.user_id
             LEFT JOIN stores s ON COALESCE(t.store_id, u.store_id) = s.id
             WHERE u.id = ?`,
            [decoded.id]
        );
        if (rows.length === 0) {
            return res.status(401).json({ message: 'Token không hợp lệ.' });
        }
        
        const user = rows[0];
        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role_id: user.role_id,
            role: user.role,
            store_id: user.store_id || null,
            technician_info: user.role === 'mobile_technician' ? {
                experience_years: user.experience_years,
                start_date: user.start_date,
                bio: user.bio,
                status: user.tech_status,
                specialization: user.specialization,
                store: user.store_id ? {
                    id: user.store_id,
                    name: user.store_name,
                    address: user.store_address
                } : null
            } : null
        };
        console.log(`[AuthMiddleware] User decoded: id=${req.user.id}, email=${req.user.email}, role=${req.user.role}`);
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token đã hết hạn.' });
        }
        return res.status(401).json({ message: 'Token không hợp lệ.' });
    }
};

module.exports = { protect };
