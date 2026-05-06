const express = require('express');
const router = express.Router();
const { createPayment, ipnCallback, createPOSMomoPayment, checkTransactionStatus } = require('../controllers/momoController');
const { protect } = require('../middleware/authMiddleware');

// Endpoint để tạo thanh toán MoMo cho khách lẻ (cần đăng nhập)
router.post('/payment', protect, createPayment);

// Endpoint cho POS (Thanh toán tại quầy)
router.post('/payment/pos', protect, createPOSMomoPayment);

// Endpoint kiểm tra trạng thái giao dịch
router.post('/check-status', protect, checkTransactionStatus);

// Webhook/IPN để MoMo gọi về server khi thanh toán thành công (không cần đăng nhập)
router.post('/callback', ipnCallback);

module.exports = router;
