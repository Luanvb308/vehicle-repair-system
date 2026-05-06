require('dotenv').config();
const app = require('./src/app');
const initDatabase = require('./src/config/initDb');
const { startCronJobs } = require('./src/utils/cronJobs');

const PORT = process.env.PORT || 5002;

// Khởi tạo database rồi mới chạy server
initDatabase().then(() => {
    startCronJobs();
    app.listen(PORT, () => {
        console.log(`Motorcycle Shop API is running on port ${PORT}`);
    });
});
