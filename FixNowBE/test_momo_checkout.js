const axios = require('axios');
async function run() {
    try {
        const res = await axios.post('http://localhost:3000/api/orders/pos', {
            // Wait, I need a token to hit auth endpoints!
        });
    } catch(e) {}
}
