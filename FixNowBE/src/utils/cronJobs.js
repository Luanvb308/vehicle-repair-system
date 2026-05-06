const db = require('../config/db');

const startCronJobs = () => {
    // Chạy ngầm mỗi 10 phút kiểm tra lịch hẹn quá hạn
    setInterval(async () => {
        try {
            // Hủy lịch hẹn ở trạng thái pending/confirmed nếu đã qua 1 tiếng so với giờ đặt
            const query = `
                UPDATE appointments 
                SET status = 'cancelled' 
                WHERE status IN ('pending', 'confirmed') 
                AND TIMESTAMP(appointment_date, appointment_time) < (NOW() - INTERVAL 1 HOUR)
            `;
            const [result] = await db.query(query);
            
            if (result.affectedRows > 0) {
                console.log(`[Cron] Đã tự động hủy ${result.affectedRows} lịch hẹn quá hạn 1 tiếng.`);
            }
        } catch (error) {
            console.error('[Cron] Lỗi khi chạy auto-cancel appointments:', error.message);
        }
    }, 10 * 60 * 1000); // 10 phút

    // Chạy ngầm mỗi 5 phút kiểm tra yêu cầu sửa xe lưu động quá hạn
    setInterval(async () => {
        try {
            // Hủy yêu cầu sửa xe lưu động ở trạng thái pending nếu đã qua 1 tiếng mà không có thợ nhận
            const query = `
                UPDATE mobile_repair_requests 
                SET status = 'cancelled' 
                WHERE status = 'pending' 
                AND created_at < (NOW() - INTERVAL 1 HOUR)
            `;
            const [result] = await db.query(query);
            
            if (result.affectedRows > 0) {
                console.log(`[Cron] Đã tự động hủy ${result.affectedRows} yêu cầu sửa xe lưu động quá 1 tiếng không có thợ nhận.`);
            }
        } catch (error) {
            console.error('[Cron] Lỗi khi chạy auto-cancel mobile repair:', error.message);
        }
    }, 5 * 60 * 1000); // 5 phút

    console.log('[Cron] Khởi chạy System Background Jobs (Auto-cancel appointments + Mobile Repair Requests).');
};

module.exports = { startCronJobs };

