const db = require('../config/db');

// GET /api/store-manager/stats  — Chỉ cho store_manager, chỉ thống kê cửa hàng của họ
const getStoreManagerStats = async (req, res) => {
    try {
        const storeId = req.user.store_id;
        if (!storeId) {
            return res.status(403).json({ message: 'Tài khoản này chưa được gắn với cửa hàng nào.' });
        }

        const [
            [storeInfoRes],
            [totalOrdersRes],
            [orderRevenueRes],
            [monthlySalesRes],
            [recentOrdersRes],
            [staffCountRes],
        ] = await Promise.all([
            // Thông tin cửa hàng
            db.query('SELECT * FROM stores WHERE id = ?', [storeId]),

            // Tổng đơn hàng hoàn thành của cửa hàng (qua lịch hẹn)
            db.query(`
                SELECT COUNT(*) as total FROM appointments a
                WHERE a.store_id = ? AND a.status = 'completed'
            `, [storeId]),

            // Doanh thu từ orders (phụ tùng) của cửa hàng
            db.query(`
                SELECT COALESCE(SUM(o.total_price), 0) as total
                FROM orders o
                WHERE o.store_id = ? AND o.status = 'completed'
            `, [storeId]),

            // Doanh thu theo tháng (12 tháng gần đây) từ orders
            db.query(`
                SELECT 
                    DATE_FORMAT(created_at, '%Y-%m') as month,
                    COUNT(*) as orders,
                    COALESCE(SUM(total_price), 0) as revenue
                FROM orders
                WHERE store_id = ? AND status = 'completed'
                    AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY month ASC
            `, [storeId]),

            // Đơn hàng gần đây (10 đơn)
            db.query(`
                SELECT o.id, u.name as customer_name, o.total_price, o.status, o.created_at
                FROM orders o
                JOIN users u ON o.user_id = u.id
                WHERE o.store_id = ?
                ORDER BY o.created_at DESC
                LIMIT 10
            `, [storeId]),

            // Số nhân viên/thợ của cửa hàng
            db.query(`
                SELECT COUNT(*) as total FROM users u
                JOIN roles r ON u.role_id = r.id
                WHERE u.store_id = ? AND r.name IN ('staff', 'mobile_technician')
            `, [storeId]),
        ]);

        // Build 12 months chart
        const monthlyChart = [];
        for (let i = 11; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const found = monthlySalesRes.find(r => r.month === key);
            monthlyChart.push({
                month: key,
                label: `T${d.getMonth() + 1}`,
                orders: found ? Number(found.orders) : 0,
                revenue: found ? Number(found.revenue) : 0,
            });
        }

        res.json({
            store: storeInfoRes[0] || null,
            totalOrders: Number(totalOrdersRes[0]?.total || 0),
            totalRevenue: Number(orderRevenueRes[0]?.total || 0),
            staffCount: Number(staffCountRes[0]?.total || 0),
            monthlySales: monthlyChart,
            recentOrders: recentOrdersRes || [],
        });
    } catch (error) {
        console.error('StoreManagerStats Error:', error);
        res.status(500).json({ message: 'Lỗi lấy thống kê cửa hàng', error: error.message });
    }
};

// GET /api/store-manager/appointments — Lịch hẹn của cửa hàng
const getStoreAppointments = async (req, res) => {
    try {
        const storeId = req.user.store_id;
        if (!storeId) return res.status(403).json({ message: 'Không có cửa hàng được gắn.' });

        const [appointments] = await db.query(`
            SELECT a.*, COALESCE(a.customer_name, u.name) AS customer_name, COALESCE(a.customer_phone, u.phone) AS customer_phone, COALESCE(a.customer_email, u.email) AS customer_email
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            WHERE a.store_id = ?
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        `, [storeId]);

        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

module.exports = { getStoreManagerStats, getStoreAppointments };
