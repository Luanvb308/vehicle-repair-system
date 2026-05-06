const db = require('../config/db');

// GET /api/vehicle-types
const getVehicleTypes = async (req, res) => {
    try {
        const [vehicleTypes] = await db.query('SELECT * FROM vehicle_types');
        res.json(vehicleTypes);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving vehicle types', error: error.message });
    }
};

module.exports = { getVehicleTypes };
