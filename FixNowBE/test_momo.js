const axios = require('axios');
const crypto = require('crypto');

const partnerCode = process.env.MOMO_PARTNER_CODE || 'MOMOBKUN20180529';
const accessKey = process.env.MOMO_ACCESS_KEY || 'klm05TvNCzjOaHU1';
const secretKey = process.env.MOMO_SECRET_KEY || 'at67qH6mk8w5c1M940PsuPDoEmpJIJ9O';
const momoApiUrl = process.env.MOMO_API_URL || 'https://test-payment.momo.vn/v2/gateway/api/create';

const returnUrl = 'http://localhost:3000/payment-result';
const notifyUrl = 'https://google.com';

async function test() {
    const amount = 50000;
    const orderIdDb = 999;
    const orderCode = 'INV-260420-0001';
    let orderInfo = `Thanh toán POS FixNow: ${orderCode}`;
    const orderId = `POS_${orderIdDb}_${Date.now()}`;
    const requestId = orderId;
    const requestType = "captureWallet";
    const extraData = Buffer.from(`orderIdDb=${orderIdDb}`).toString('base64');

    const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${notifyUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${returnUrl}&requestId=${requestId}&requestType=${requestType}`;
    
    const signature = crypto.createHmac('sha256', secretKey)
                            .update(rawSignature)
                            .digest('hex');

    const requestBody = {
        partnerCode: partnerCode,
        partnerName: 'FixNow POS',
        storeId: 'FixNowStore',
        requestId: requestId,
        amount: amount.toString(),
        orderId: orderId,
        orderInfo: orderInfo,
        redirectUrl: returnUrl,
        ipnUrl: notifyUrl,
        lang: 'vi',
        requestType: requestType,
        autoCapture: true,
        extraData: extraData,
        signature: signature
    };

    try {
        const response = await axios.post(momoApiUrl, requestBody);
        console.log("Success:", response.data);
    } catch (e) {
        if (e.response) {
            console.log("Error:", e.response.data);
        } else {
            console.log(e);
        }
    }
}
test();
