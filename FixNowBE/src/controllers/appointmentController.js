const db = require('../config/db');

// Đặt lịch mới
const createAppointment = async (req, res) => {
    try {
        const { service_id, appointment_date, appointment_time, plate_number, note, store_id, customer_name, customer_phone, customer_email } = req.body;
        const user_id = req.user.id;

        if (!service_id || !appointment_date || !appointment_time) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đủ thông tin dịch vụ, ngày và giờ.' });
        }

        // Kiểm tra khập khợp giờ tại cùng cửa hàng
        const storeFilter = store_id ? 'AND store_id = ?' : '';
        const storeParams = store_id ? [appointment_date, appointment_time, store_id] : [appointment_date, appointment_time];
        const [existing] = await db.query(
            `SELECT id FROM appointments 
             WHERE appointment_date = ? AND appointment_time = ? ${storeFilter}
             AND status NOT IN ('cancelled')`,
            storeParams
        );
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Khập giờ này tại cửa hàng đã có người đặt. Vui lòng chọn khập giờ khác.' });
        }

        const query = `
            INSERT INTO appointments (user_id, customer_name, customer_phone, customer_email, service_id, appointment_date, appointment_time, plate_number, note, store_id, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        `;
        const [result] = await db.query(query, [user_id, customer_name || null, customer_phone || null, customer_email || null, service_id, appointment_date, appointment_time, plate_number || null, note || null, store_id || null]);

        res.status(201).json({ message: 'Đặt lịch thành công!', appointment_id: result.insertId });
    } catch (error) {
        console.error("Lỗi đặt lịch:", error);
        res.status(500).json({ message: 'Lỗi server khi đặt lịch', error: error.message });
    }
};

// Lấy khập giờ đã được đặt tại cửa hàng theo ngày
const getBookedSlots = async (req, res) => {
    try {
        const { store_id, date } = req.query;
        if (!date) return res.status(400).json({ message: 'Thiếu tham số date' });

        const storeFilter = store_id ? 'AND store_id = ?' : '';
        const params = store_id ? [date, store_id] : [date];
        const [rows] = await db.query(
            `SELECT appointment_time FROM appointments 
             WHERE appointment_date = ? ${storeFilter}
             AND status NOT IN ('cancelled')`,
            params
        );
        const bookedTimes = rows.map(r => r.appointment_time.substring(0, 5));
        res.json({ bookedSlots: bookedTimes });
    } catch (error) {
        console.error('Lỗi lấy slot:', error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// Lấy lịch sử đặt lịch của user hiện tại
const getUserAppointments = async (req, res) => {
    try {
        const user_id = req.user.id;
        const query = `
            SELECT * FROM appointments 
            WHERE user_id = ? 
            ORDER BY appointment_date DESC, appointment_time DESC
        `;
        const [appointments] = await db.query(query, [user_id]);
        
        res.status(200).json(appointments);
    } catch (error) {
        console.error("Lỗi lấy lịch sử:", error);
        res.status(500).json({ message: 'Lỗi server khi lấy lịch sử đặt lịch', error: error.message });
    }
};

// Khách hàng tự hủy lịch
const cancelAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        // Verify ownership
        const [existing] = await db.query('SELECT status FROM appointments WHERE id = ? AND user_id = ?', [id, user_id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy lịch đặt này.' });
        }

        if (existing[0].status === 'cancelled' || existing[0].status === 'completed') {
            return res.status(400).json({ message: 'Không thể hủy lịch đã hoàn thành hoặc đã tự động hủy.' });
        }

        await db.query(`UPDATE appointments SET status = 'cancelled' WHERE id = ?`, [id]);
        
        res.status(200).json({ message: 'Đã hủy lịch đặt thành công!' });
    } catch (error) {
        console.error("Lỗi hủy lịch:", error);
        res.status(500).json({ message: 'Lỗi server khi hủy lịch', error: error.message });
    }
};

// Admin xem tất cả lịch
const getAllAppointments = async (req, res) => {
    try {
        const query = `
            SELECT a.*, COALESCE(a.customer_name, u.name) as user_name, COALESCE(a.customer_phone, u.phone) as phone 
            FROM appointments a 
            JOIN users u ON a.user_id = u.id
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        `;
        const [appointments] = await db.query(query);
        res.status(200).json(appointments);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

// Cập nhật trạng thái lịch hẹn (Admin/Staff)
const updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
        }

        const [result] = await db.query(
            'UPDATE appointments SET status = ? WHERE id = ?',
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Không tìm thấy lịch hẹn' });
        }

        res.json({ message: 'Cập nhật trạng thái thành công' });
    } catch (error) {
        console.error("Lỗi cập nhật trạng thái:", error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

module.exports = {
    createAppointment,
    getBookedSlots,
    getUserAppointments,
    cancelAppointment,
    getAllAppointments,
    updateAppointmentStatus
};
