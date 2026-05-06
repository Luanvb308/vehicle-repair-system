const express = require('express');
const router = express.Router();
const { 
    getProducts, 
    getProductById,
    createProduct, 
    updateProduct, 
    deleteProduct,
    getProductMetaData
} = require('../controllers/productController');

const { protect } = require('../middleware/authMiddleware');
const { authorize, ROLES } = require('../middleware/roleMiddleware');

router.route('/')
    .get(getProducts)
    .post(protect, authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STORE_MANAGER), createProduct);

router.get('/metadata', getProductMetaData);

router.route('/:id')
    .get(getProductById)
    .put(protect, authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STORE_MANAGER), updateProduct)
    .delete(protect, authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STORE_MANAGER), deleteProduct);

module.exports = router;
