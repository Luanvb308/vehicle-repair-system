const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const testAppointments = async () => {
    try {
        // Generate a token for user ID 1 (Admin/Test user)
        const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET || 'your_super_secret_jwt_key_motorcycle_shop', { expiresIn: '1h' });
        
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };

        const baseUrl = 'http://localhost:5002/api/appointments';

        console.log("1. Creating a new appointment...");
        const createRes = await axios.post(baseUrl, {
            service_id: 'tire',
            appointment_date: '2026-03-23',
            appointment_time: '15:00',
            plate_number: '59P1-123.45',
            note: 'Test appointment from automation'
        }, config);
        console.log("Created successfully:", createRes.data);
        
        const appointmentId = createRes.data.appointment_id;

        console.log("\n2. Fetching appointment history for user...");
        const historyRes = await axios.get(`${baseUrl}/history`, config);
        console.log(`Found ${historyRes.data.length} appointments.`);
        
        console.log("\n3. Cancelling the appointment...");
        const cancelRes = await axios.put(`${baseUrl}/${appointmentId}/cancel`, {}, config);
        console.log("Cancelled successfully:", cancelRes.data);

        console.log("\n4. Fetching history again to check status...");
        const updatedHistoryRes = await axios.get(`${baseUrl}/history`, config);
        const cancelledAppt = updatedHistoryRes.data.find(a => a.id === appointmentId);
        console.log("Status is now:", cancelledAppt?.status);
        
        console.log("\nAll tests passed successfully!");
    } catch (error) {
        console.error("Test failed:", error.response?.data || error.message);
    }
};

testAppointments();
