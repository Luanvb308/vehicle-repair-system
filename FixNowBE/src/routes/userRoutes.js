const express = require('express');
const router = express.Router();
const { 
  getAllUsers, 
  getProfile, 
  updateUserStatus, 
  deleteUser,
  createMechanic,
  updateMechanic
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, ROLES } = require('../middleware/roleMiddleware');

// GET /api/users       — Chỉ admin xem được tất cả user
router.get('/', protect, authorize(ROLES.ADMIN, ROLES.STORE_MANAGER), getAllUsers);

// POST /api/users/mechanics — Chỉ admin tạo được thợ mới
router.post('/mechanics', protect, authorize(ROLES.ADMIN), createMechanic);

// PUT /api/users/mechanics/:id — Chỉ admin cập nhật thợ
router.put('/mechanics/:id', protect, authorize(ROLES.ADMIN), updateMechanic);

// PUT /api/users/:id/status — Chỉ admin cập nhật được trạng thái
router.put('/:id/status', protect, authorize(ROLES.ADMIN), updateUserStatus);

// DELETE /api/users/:id — Chỉ admin xóa được user
router.delete('/:id', protect, authorize(ROLES.ADMIN), deleteUser);

// GET /api/users/profile — Tất cả người dùng đã đăng nhập
router.get('/profile', protect, getProfile);

module.exports = router;
