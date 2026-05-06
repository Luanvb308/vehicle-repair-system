const express = require('express');
const router = express.Router();
const { createPOSOrder, getAllOrders, updateOrder, deleteOrder, getOrderById } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, ROLES } = require('../middleware/roleMiddleware');

// Dành cho Staff, Store Manager và Admin
router.use(protect);
router.use(authorize(ROLES.STAFF, ROLES.ADMIN, ROLES.STORE_MANAGER));

router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.post('/pos', createPOSOrder);
router.put('/:id', updateOrder);
router.delete('/:id', deleteOrder);

module.exports = router;
