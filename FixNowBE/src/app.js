const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// Import routes
const authRoutes        = require('./routes/authRoutes');
const userRoutes        = require('./routes/userRoutes');
const productRoutes     = require('./routes/productRoutes');
const categoryRoutes    = require('./routes/categoryRoutes');
const brandRoutes       = require('./routes/brandRoutes');
const vehicleTypeRoutes = require('./routes/vehicleTypeRoutes');
const storeRoutes       = require('./routes/storeRoutes');
const cartRoutes        = require('./routes/cartRoutes');
const momoRoutes        = require('./routes/momoRoutes');
const chatRoutes        = require('./routes/chatRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const orderRoutes       = require('./routes/orderRoutes');
const mobileRepairRoutes = require('./routes/mobileRepairRoutes');
const adminRoutes        = require('./routes/adminRoutes');
const storeManagerRoutes = require('./routes/storeManagerRoutes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Root
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Motorcycle Parts Shop API' });
});

// Routes
app.use('/api/auth',           authRoutes);
app.use('/api/users',          userRoutes);
app.use('/api/products',       productRoutes);
app.use('/api/categories',     categoryRoutes);
app.use('/api/brands',         brandRoutes);
app.use('/api/vehicle-types',  vehicleTypeRoutes);
app.use('/api/stores',         storeRoutes);
app.use('/api/cart',           cartRoutes);
app.use('/api/momo',           momoRoutes);
app.use('/api/chat',           chatRoutes);
app.use('/api/appointments',   appointmentRoutes);
app.use('/api/orders',         orderRoutes);
app.use('/api/mobile-repair',  mobileRepairRoutes);
app.use('/api/admin',          adminRoutes);
app.use('/api/store-manager',  storeManagerRoutes);

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal Server Error' });
});

module.exports = app;
