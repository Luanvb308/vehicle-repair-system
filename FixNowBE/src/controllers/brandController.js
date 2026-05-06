const db = require('../config/db');

// GET /api/brands
const getBrands = async (req, res) => {
    try {
        const [brands] = await db.query('SELECT * FROM brands');
        res.json(brands);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving brands', error: error.message });
    }
};

module.exports = { getBrands };
