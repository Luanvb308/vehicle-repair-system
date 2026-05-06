const db = require('../config/db');
const https = require('https');

// Gọi Gemini REST API trực tiếp (hỗ trợ cả key AIzaSy... và AQ...)
const callGemini = (prompt) => {
    return new Promise((resolve, reject) => {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) return reject(new Error('GEMINI_API_KEY chưa cấu hình'));

        const body = JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
        });

        const options = {
            hostname: 'generativelanguage.googleapis.com',
            path: '/v1beta/models/gemini-2.0-flash:generateContent',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
                'Content-Length': Buffer.byteLength(body)
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed.error) return reject(new Error(parsed.error.message));
                    const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
                    resolve(text);
                } catch (e) {
                    reject(new Error('Không parse được response AI'));
                }
            });
        });

        req.on('error', reject);
        req.setTimeout(8000, () => { req.destroy(); reject(new Error('AI timeout')); });
        req.write(body);
        req.end();
    });
};

// 1. Phân tích lỗi và ước tính với AI
const estimateWithAI = async (req, res) => {
    try {
        const { condition_list, description } = req.body;

        const conditions = condition_list && condition_list.length > 0
            ? condition_list.join(', ')
            : 'Không có lỗi cụ thể';

        const prompt = `Bạn là chuyên gia sửa chữa xe máy. Khách hàng đang gặp sự cố trên đường.
Các dấu hiệu khách chọn: ${conditions}
Mô tả thêm của khách: ${description || 'Không có'}
Nhiệm vụ: Chẩn đoán ngắn gọn nguyên nhân có thể, và dự đoán chi phí sửa chữa (công thợ + linh kiện).
Chỉ trả về định dạng JSON ĐÚNG cấu trúc sau (không có ký tự backtick hay thẻ code bao quanh, chỉ trả về chuỗi JSON):
{
  "diagnosis": "Câu chẩn đoán (ngắn gọn)",
  "min_cost": số_tiền_ước_tính_thấp_nhất (VNĐ, kiểu số),
  "max_cost": số_tiền_ước_tính_cao_nhất (VNĐ, kiểu số)
}`;

        let text = '';
        try {
            text = await callGemini(prompt);
            console.log('Gemini OK:', text.substring(0, 100));
        } catch (apiError) {
            console.error('Gemini API Error:', apiError.message.substring(0, 150));
        }

        // Extract JSON using regex (more robust)
        let jsonStr = text;
        const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (match && match[1]) {
            jsonStr = match[1];
        }

        let data;
        try {
            if (!jsonStr.trim()) throw new Error("Empty response from AI");
            data = JSON.parse(jsonStr.trim());
        } catch (e) {
            console.error("JSON Parse Error or AI unavailable. Returning fallback.");
            // Determine fallback based on conditions
            const condText = conditions.toLowerCase();
            let minCost = 50000, maxCost = 200000;
            let diagnosis = 'Xe gặp sự cố — Thợ sẽ chẩn đoán chi tiết tại chỗ.';
            if (condText.includes('lốp') || condText.includes('săm')) {
                diagnosis = 'Có thể thủng lốp hoặc xẹp hơi. Cần vá hoặc thay ruột/lốp.';
                minCost = 30000; maxCost = 150000;
            } else if (condText.includes('máy') || condText.includes('nổ')) {
                diagnosis = 'Xe không nổ máy, có thể do hết xăng, hỏng bugi, hoặc hết bình điện.';
                minCost = 50000; maxCost = 250000;
            } else if (condText.includes('phanh')) {
                diagnosis = 'Hệ thống phanh có vấn đề. Cần kiểm tra dây phanh hoặc má phanh.';
                minCost = 60000; maxCost = 180000;
            } else if (condText.includes('điện') || condText.includes('ắc quy') || condText.includes('bình')) {
                diagnosis = 'Có thể hết điện hoặc bình ắc quy yếu. Cần sạc hoặc thay mới.';
                minCost = 40000; maxCost = 350000;
            }
            data = { diagnosis, min_cost: minCost, max_cost: maxCost };
        }

        res.json({
            diagnosis: data.diagnosis,
            min_cost: data.min_cost || 0,
            max_cost: data.max_cost || 0
        });
    } catch (error) {
        console.error('AI Estimation Fatal Error:', error);
        res.status(500).json({ message: 'Lỗi hệ thống', error: error.message });
    }
};

// 2. KH tạo yêu cầu sửa
const createRequest = async (req, res) => {
    try {
        const { location_lat, location_lng, location_address, vehicle_condition, description, ai_diagnosis, ai_min_cost, ai_max_cost } = req.body;
        const customer_id = req.user.id;

        const [result] = await db.query(
            `INSERT INTO mobile_repair_requests 
            (customer_id, location_lat, location_lng, location_address, vehicle_condition, description, ai_diagnosis, ai_min_cost, ai_max_cost, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [customer_id, location_lat, location_lng, location_address, vehicle_condition, description, ai_diagnosis, ai_min_cost, ai_max_cost]
        );

        res.status(201).json({ message: 'Tạo yêu cầu thành công', request_id: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// 3. Thợ lấy danh sách pending (chỉ khi đang online)
const getPendingRequests = async (req, res) => {
    try {
        // Kiểm tra trạng thái online của thợ
        const [[techUser]] = await db.query('SELECT is_online FROM users WHERE id = ?', [req.user.id]);
        if (!techUser || !techUser.is_online) {
            // Thợ đang offline → không hiển thị đơn mới
            return res.json([]);
        }

        const [requests] = await db.query(`
            SELECT m.*, u.name as customer_name, u.phone as customer_phone 
            FROM mobile_repair_requests m
            JOIN users u ON m.customer_id = u.id
            WHERE m.status = 'pending'
            ORDER BY m.created_at ASC
        `);
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// 4. KH lấy trạng thái đơn hiện tại (hoặc lịch sử)
const getMyRequests = async (req, res) => {
    try {
        const customer_id = req.user.id;
        const [requests] = await db.query(`
            SELECT m.*, u.name as tech_name, u.phone as tech_phone
            FROM mobile_repair_requests m
            LEFT JOIN users u ON m.technician_id = u.id
            WHERE m.customer_id = ?
            ORDER BY m.created_at DESC
        `, [customer_id]);
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// Helper để update status
const updateStatus = async (id, status, extraFields = {}, conditions = {}) => {
    let query = 'UPDATE mobile_repair_requests SET status = ?';
    let params = [status];

    for (const [key, value] of Object.entries(extraFields)) {
        query += `, ${key} = ?`;
        params.push(typeof value === 'object' ? JSON.stringify(value) : value);
    }

    query += ' WHERE id = ?';
    params.push(id);

    for (const [key, value] of Object.entries(conditions)) {
        query += ` AND ${key} = ?`;
        params.push(value);
    }

    const [result] = await db.query(query, params);
    return result.affectedRows > 0;
};

// 5. Thợ lấy đơn của chính mình chưa hoàn thành
const getMyTechRequests = async (req, res) => {
    try {
        const tech_id = req.user.id;
        const [requests] = await db.query(`
            SELECT m.*, u.name as customer_name, u.phone as customer_phone
            FROM mobile_repair_requests m
            JOIN users u ON m.customer_id = u.id
            WHERE m.technician_id = ? AND m.status != 'completed' AND m.status != 'cancelled'
            ORDER BY m.created_at DESC
        `, [tech_id]);
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// 5b. Thợ lấy lịch sử đã hoàn thành / đã huỷ
const getTechHistory = async (req, res) => {
    try {
        const tech_id = req.user.id;
        const [requests] = await db.query(`
            SELECT m.*, u.name as customer_name, u.phone as customer_phone
            FROM mobile_repair_requests m
            JOIN users u ON m.customer_id = u.id
            WHERE m.technician_id = ? AND (m.status = 'completed' OR m.status = 'cancelled')
            ORDER BY m.created_at DESC
        `, [tech_id]);
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// Các action chuyển state
const acceptRequest = async (req, res) => {
    try {
        const tech_id = req.user.id;
        const { id } = req.params;
        const success = await updateStatus(id, 'accepted', { technician_id: tech_id }, { status: 'pending' });
        if (!success) return res.status(400).json({ message: 'Đơn này đã có người nhận hoặc không tồn tại' });
        res.json({ message: 'Nhận yêu cầu thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const arriveRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const success = await updateStatus(id, 'arrived', {}, { technician_id: req.user.id, status: 'accepted' });
        if (!success) return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
        res.json({ message: 'Đã đến điểm' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const reportService = async (req, res) => {
    try {
        const { id } = req.params;
        const { staff_labor_cost, parts } = req.body; // parts: [{id, name, price, quantity}]
        
        const staff_parts_cost = parts.reduce((sum, p) => sum + (p.price * p.quantity), 0);
        const total_cost = Number(staff_labor_cost) + Number(staff_parts_cost);

        const success = await updateStatus(id, 'quoted', { 
            staff_labor_cost, 
            staff_parts_cost, 
            total_cost, 
            parts_details: parts 
        }, { technician_id: req.user.id, status: 'arrived' });
        
        if (!success) return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
        res.json({ message: 'Báo cáo dịch vụ thành công, chờ khách duyệt' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const approveQuote = async (req, res) => {
    try {
        const { id } = req.params;
        const success = await updateStatus(id, 'repairing', {}, { customer_id: req.user.id, status: 'quoted' });
        if (!success) return res.status(400).json({ message: 'Bạn không thể duyệt yêu cầu này' });
        res.json({ message: 'Đã đồng ý sửa chữa' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const finishRepair = async (req, res) => {
    try {
        const { id } = req.params;
        const success = await updateStatus(id, 'payment_pending', {}, { technician_id: req.user.id, status: 'repairing' });
        if (!success) return res.status(400).json({ message: 'Lỗi trạng thái' });
        res.json({ message: 'Hoàn thành sửa chữa, chờ thanh toán' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const transferPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const success = await updateStatus(id, 'payment_transferred', {}, { customer_id: req.user.id, status: 'payment_pending' });
        if (!success) return res.status(400).json({ message: 'Bạn không thể cập nhật thanh toán này' });
        res.json({ message: 'Xác nhận đã chuyển khoản thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const completeOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const success = await updateStatus(id, 'completed', {}, { technician_id: req.user.id, status: 'payment_transferred' });
        if (!success) return res.status(400).json({ message: 'Thao tác không hợp lệ' });
        res.json({ message: 'Đơn hàng đã hoàn tất!' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const cancelRequest = async (req, res) => {
    try {
        const { id } = req.params;
        // Check current status
        const [rows] = await db.query('SELECT status, customer_id FROM mobile_repair_requests WHERE id = ?', [id]);
        if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
        const request = rows[0];

        if (request.status === 'completed' || request.status === 'payment_transferred' || request.status === 'payment_pending' || request.status === 'repairing') {
             return res.status(400).json({ message: 'Không thể huỷ đơn khi đã bắt đầu sửa hoặc đã thanh toán' });
        }

        let success = false;
        if (req.user.role === 'customer' && request.customer_id === req.user.id) {
             success = await updateStatus(id, 'cancelled', {}, { status: request.status });
        } else if (req.user.role === 'mobile_technician' || req.user.role === 'admin') {
             success = await updateStatus(id, 'cancelled', {}, { status: request.status });
        }

        if (success) res.json({ message: 'Đã hủy đơn thành công' });
        else res.status(400).json({ message: 'Huỷ đơn thất bại' });

    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// ─ Mới: Cập nhật trạng thái Thợ (Online/Offline) ─
const updateTechStatus = async (req, res) => {
    try {
        const { is_online } = req.body;
        await db.query('UPDATE users SET is_online = ? WHERE id = ?', [is_online, req.user.id]);
        res.json({ message: 'Cập nhật trạng thái thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// ─ Mới: Cập nhật vị trí GPS Thợ ─
const updateTechLocation = async (req, res) => {
    try {
        const { lat, lng } = req.body;
        await db.query('UPDATE users SET lat = ?, lng = ? WHERE id = ?', [lat, lng, req.user.id]);
        res.json({ message: 'Cập nhật vị trí thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// ─ Mới: Quản lý Chat ─
const getChatMessages = async (req, res) => {
    try {
        const { id } = req.params; // request_id
        const [rows] = await db.query(`
            SELECT c.*, u.name as sender_name 
            FROM mobile_repair_chats c
            JOIN users u ON c.sender_id = u.id
            WHERE c.request_id = ?
            ORDER BY c.created_at ASC
        `, [id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const sendChatMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const { message } = req.body;
        await db.query('INSERT INTO mobile_repair_chats (request_id, sender_id, message) VALUES (?, ?, ?)', 
            [id, req.user.id, message]);
        res.status(201).json({ message: 'Đã gửi tin nhắn' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// ─ Mới: Đánh giá dịch vụ ─
const addReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;
        
        const [rows] = await db.query('SELECT technician_id FROM mobile_repair_requests WHERE id = ?', [id]);
        if (!rows.length) return res.status(404).json({ message: 'Không tìm thấy' });
        
        await db.query('INSERT INTO mobile_repair_reviews (request_id, technician_id, rating, comment) VALUES (?, ?, ?, ?)', 
            [id, rows[0].technician_id, rating, comment]);
        res.status(201).json({ message: 'Đánh giá thành công' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

const getTechStats = async (req, res) => {
    try {
        const tech_id = req.user.id;
        const [[stats]] = await db.query(`
            SELECT 
                AVG(rating) as avgRating, 
                COUNT(*) as totalReviews,
                (SELECT SUM(staff_labor_cost) FROM mobile_repair_requests WHERE technician_id = ? AND status = 'completed') as totalEarnings
            FROM mobile_repair_reviews 
            WHERE technician_id = ?
        `, [tech_id, tech_id]);
        res.json({
            avgRating: Number(stats.avgRating || 0).toFixed(1),
            totalReviews: stats.totalReviews || 0,
            totalEarnings: stats.totalEarnings || 0
        });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// ─ Mới: Doanh thu thợ theo ngày ─
const getTechDailyEarnings = async (req, res) => {
    try {
        const tech_id = req.user.id;
        // Nếu có query ?date=YYYY-MM-DD thì dùng, không thì mặc định hôm nay
        const dateStr = req.query.date || new Date().toISOString().split('T')[0];

        const [[result]] = await db.query(`
            SELECT 
                COALESCE(SUM(staff_labor_cost), 0) as laborEarnings,
                COALESCE(SUM(total_cost), 0) as totalRevenue,
                COUNT(*) as completedCount
            FROM mobile_repair_requests 
            WHERE technician_id = ? 
              AND status = 'completed'
              AND DATE(updated_at) = ?
        `, [tech_id, dateStr]);

        res.json({
            date: dateStr,
            laborEarnings: Number(result.laborEarnings || 0),
            totalRevenue: Number(result.totalRevenue || 0),
            completedCount: Number(result.completedCount || 0)
        });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

module.exports = {
    estimateWithAI,
    createRequest,
    getPendingRequests,
    getMyRequests,
    getMyTechRequests,
    getTechHistory,
    acceptRequest,
    arriveRequest,
    reportService,
    approveQuote,
    finishRepair,
    transferPayment,
    completeOrder,
    cancelRequest,
    updateTechStatus,
    updateTechLocation,
    getChatMessages,
    sendChatMessage,
    addReview,
    getTechStats,
    getTechDailyEarnings
};
