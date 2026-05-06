const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateQuantity, removeItem, clearCart, checkoutCart } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getCart);
router.post('/add', addToCart);
router.put('/item/:id', updateQuantity);
router.delete('/item/:id', removeItem);
router.delete('/clear', clearCart);
router.post('/checkout', checkoutCart);

module.exports = router;
