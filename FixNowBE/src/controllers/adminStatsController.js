const db = require('../config/db');

const getAdminStats = async (req, res) => {
    try {
        // Run all queries in parallel
        const [
            [totalUsersRes],
            [totalOrdersRes],
            [orderRevenueRes],
            [mobileCompletedRes],
            [mobileRevenueRes],
            [activeRepairsRes],
            [monthlySalesRes],
            [recentRequestsRes],
        ] = await Promise.all([
            // Total users (excluding admin)
            db.query(`SELECT COUNT(*) as total FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name != 'admin'`),
            
            // Total completed orders
            db.query(`SELECT COUNT(*) as total FROM orders WHERE status = 'completed'`),
            
            // Revenue from orders (completed)
            db.query(`SELECT COALESCE(SUM(total_price), 0) as total FROM orders WHERE status = 'completed'`),
            
            // Completed mobile repair jobs
            db.query(`SELECT COUNT(*) as total FROM mobile_repair_requests WHERE status = 'completed'`),
            
            // Revenue from mobile repair (completed)
            db.query(`SELECT COALESCE(SUM(total_cost), 0) as total FROM mobile_repair_requests WHERE status = 'completed'`),
            
            // Current active repair requests (pending/accepted/arrived/quoted/repairing)
            db.query(`SELECT COUNT(*) as total FROM mobile_repair_requests WHERE status IN ('pending','accepted','arrived','quoted','repairing')`),
            
            // Monthly sales for chart (last 12 months)
            db.query(`
                SELECT 
                    DATE_FORMAT(created_at, '%Y-%m') as month,
                    COUNT(*) as orders,
                    COALESCE(SUM(total_price), 0) as revenue
                FROM orders
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                    AND status = 'completed'
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY month ASC
            `),
            
            // Recent mobile repair requests (limit 5)
            db.query(`
                SELECT m.id, u.name as user, m.vehicle_condition as issue, m.status, m.created_at as time
                FROM mobile_repair_requests m
                JOIN users u ON m.customer_id = u.id
                ORDER BY m.created_at DESC
                LIMIT 5
            `),
        ]);

        const totalRevenue = Number(orderRevenueRes[0].total) + Number(mobileRevenueRes[0].total);
        const completedJobs = Number(totalOrdersRes[0].total) + Number(mobileCompletedRes[0].total);

        // Build 12 months chart (fill missing months with 0)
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
            totalUsers: Number(totalUsersRes[0].total),
            completedJobs,
            activeRepairs: Number(activeRepairsRes[0].total),
            totalRevenue,
            monthlySales: monthlyChart,
            recentRequests: recentRequestsRes || [],
        });
    } catch (error) {
        console.error('Stats Error:', error);
        require('fs').writeFileSync('/Users/nguyenluan/Documents/FixNowBE/sql_error_last.log', String(error) + '\n' + error.stack);
        res.status(500).json({ message: 'Lỗi lấy thống kê', error: error.message });
    }
};

module.exports = { getAdminStats };
