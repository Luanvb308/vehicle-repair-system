const express = require('express');
const { getAdminStats } = require('../controllers/adminStatsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/stats', protect, authorize('admin'), getAdminStats);

module.exports = router;
