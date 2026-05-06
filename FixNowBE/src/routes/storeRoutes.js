const express = require('express');
const router = express.Router();
const { getAllStores, getStoreById, createStore, updateStore, deleteStore } = require('../controllers/storeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, ROLES } = require('../middleware/roleMiddleware');

// Public or Registered users
router.get('/', protect, getAllStores);
router.get('/:id', protect, getStoreById);

// Admin only
router.post('/', protect, authorize(ROLES.ADMIN), createStore);
router.put('/:id', protect, authorize(ROLES.ADMIN), updateStore);
router.delete('/:id', protect, authorize(ROLES.ADMIN), deleteStore);

module.exports = router;
