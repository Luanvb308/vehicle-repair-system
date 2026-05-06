const express = require('express');
const router = express.Router();
const { getBrands } = require('../controllers/brandController');

router.route('/')
    .get(getBrands);

module.exports = router;
