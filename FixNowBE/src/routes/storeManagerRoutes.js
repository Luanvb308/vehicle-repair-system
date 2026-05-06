const express = require('express');
const router = express.Router();
const { getStoreManagerStats, getStoreAppointments } = require('../controllers/storeManagerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, ROLES } = require('../middleware/roleMiddleware');

const allowStoreManager = authorize(ROLES.STORE_MANAGER, ROLES.ADMIN);

router.get('/stats', protect, allowStoreManager, getStoreManagerStats);
router.get('/appointments', protect, allowStoreManager, getStoreAppointments);

module.exports = router;
