const express = require('express');
const { 
    createAppointment,
    getBookedSlots,
    getUserAppointments, 
    cancelAppointment, 
    getAllAppointments,
    updateAppointmentStatus
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, ROLES } = require('../middleware/roleMiddleware');

const router = express.Router();

console.log(`[AppointmentRoutes] ROLES.STAFF value: '${ROLES.STAFF}'`);

router.get('/booked-slots', getBookedSlots);  // public - khách check giờ
router.post('/', protect, createAppointment);
router.get('/history', protect, getUserAppointments);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/status', protect, authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STORE_MANAGER), updateAppointmentStatus);

// Admin/Staff route
router.get('/admin', protect, authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STORE_MANAGER), getAllAppointments);

module.exports = router;
