const express = require('express');
const { 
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
} = require('../controllers/mobileRepairController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// AI Estimation (Có thể yêu cầu đăng nhập)
router.post('/estimate', protect, estimateWithAI);

// Customer Routes
router.post('/request', protect, authorize('customer', 'admin'), createRequest);
router.get('/my-requests', protect, authorize('customer'), getMyRequests);
router.put('/:id/approve-quote', protect, authorize('customer'), approveQuote);
router.put('/:id/transfer-payment', protect, authorize('customer'), transferPayment);
router.put('/:id/cancel', protect, cancelRequest); // cả 2 role đều huỷ được

// Staff Routes
router.get('/pending', protect, authorize('mobile_technician', 'admin'), getPendingRequests);
router.get('/my-tech-requests', protect, authorize('mobile_technician', 'admin'), getMyTechRequests);
router.get('/tech-history', protect, authorize('mobile_technician', 'admin'), getTechHistory);
router.put('/:id/accept', protect, authorize('mobile_technician', 'admin'), acceptRequest);
router.put('/:id/arrive', protect, authorize('mobile_technician', 'admin'), arriveRequest);
router.put('/:id/report', protect, authorize('mobile_technician', 'admin'), reportService);
router.put('/:id/finish-repair', protect, authorize('mobile_technician', 'admin'), finishRepair);
router.put('/:id/complete', protect, authorize('mobile_technician', 'admin'), completeOrder);

// Advanced Technician Features
router.put('/tech/status', protect, authorize('mobile_technician', 'admin'), updateTechStatus);
router.put('/tech/location', protect, authorize('mobile_technician', 'admin'), updateTechLocation);
router.get('/tech/stats', protect, authorize('mobile_technician', 'admin'), getTechStats);
router.get('/tech/daily-earnings', protect, authorize('mobile_technician', 'admin'), getTechDailyEarnings);

// Chat & Reviews
router.get('/:id/chats', protect, getChatMessages);
router.post('/:id/chats', protect, sendChatMessage);
router.post('/:id/review', protect, authorize('customer'), addReview);

module.exports = router;
