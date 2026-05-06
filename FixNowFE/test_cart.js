const axios = require('axios');
async function test() {
  try {
    // First login to get token
    const loginRes = await axios.post('http://localhost:5002/api/auth/login', {
      email: 'admin@gmail.com', // wait, the cart is for non-admins. Let me use customer? Or test with a customer account if available.
      password: '123'
    });
    console.log("Logged in");
  } catch(e) { console.log(e.response?.data); }
}
test();
