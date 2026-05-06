const axios = require('axios');
(async () => {
    try {
        const payload = {
            items: [{ id: 1, cartQty: 1, price: 10000 }],
            total_price: 10000,
            customer_name: 'Khach Hang',
            customer_phone: '0123456789',
            note: ''
        };
        // wait, we don't have token.
        // We can just query the database to get the last error from a custom table? Or just write a small plugin to intercept console.error?
    } catch (e) {
        console.error(e);
    }
})();
