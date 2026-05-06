const axios = require('axios');
const crypto = require('crypto');

const testMomo = async () => {
    const partnerCode = 'MOMOBKUN20180529';
    const accessKey = 'klm05TvNCzjOaHU1';
    const secretKey = 'at67qH6mk8w5c1M940PsuPDoEmpJIJ9O';
    const momoApiUrl = 'https://test-payment.momo.vn/v2/gateway/api/create';
    
    const returnUrl = 'http://localhost:3000/payment-result';
    const notifyUrl = 'https://google.com';
    
    // Test data
    let amount = 50000;
    let orderInfo = 'Thanh toan don hang FixNow test';
    const orderId = `FIXNOW_999_${Date.now()}`;
    const requestId = orderId;
    const requestType = "captureWallet";
    const extraData = `orderIdDb=999`;

    const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${notifyUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${returnUrl}&requestId=${requestId}&requestType=${requestType}`;
    
    const signature = crypto.createHmac('sha256', secretKey)
                            .update(rawSignature)
                            .digest('hex');

    const requestBody = {
        partnerCode: partnerCode,
        accessKey: accessKey,
        requestId: requestId,
        amount: amount,
        orderId: orderId,
        orderInfo: orderInfo,
        redirectUrl: returnUrl,
        ipnUrl: notifyUrl,
        extraData: extraData,
        requestType: requestType,
        signature: signature,
        lang: 'vi'
    };

    try {
        console.log("Req:", JSON.stringify(requestBody, null, 2));
        const response = await axios.post(momoApiUrl, requestBody);
        console.log("Success! Response:", response.data);
    } catch (error) {
        console.error("Failed! Status:", error.response?.status);
        console.error("Data:", error.response?.data);
        console.error("Message:", error.message);
    }
};

testMomo();
