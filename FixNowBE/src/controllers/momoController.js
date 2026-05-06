const axios = require('axios');
const crypto = require('crypto');
const db = require('../config/db');

// Thông tin cấu hình MoMo Sandbox (có thể thay bằng thông tin thật từ .env)
const partnerCode = process.env.MOMO_PARTNER_CODE || 'MOMO';
const accessKey = process.env.MOMO_ACCESS_KEY || 'F8BBA842ECF85';
const secretKey = process.env.MOMO_SECRET_KEY || 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
const momoApiUrl = process.env.MOMO_API_URL || 'https://test-payment.momo.vn/v2/gateway/api/create';
const momoQueryUrl = process.env.MOMO_QUERY_URL || 'https://test-payment.momo.vn/v2/gateway/api/query';

// URL Return và Notify của frontend / backend
// LƯU Ý: notifyUrl phải là Public IP (hoặc ngrok) để MoMo có thể gọi về được
const returnUrl = process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/payment-result` : 'http://localhost:3000/payment-result';
const notifyUrl = process.env.BACKEND_URL ? `${process.env.BACKEND_URL}/api/momo/callback` : 'https://google.com'; // Dummy cho local nếu không có ngrok

// POST /api/momo/payment
const createPayment = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const userId = req.user.id;
        
        // 1. Lấy giỏ hàng
        const [[cart]] = await connection.query('SELECT id FROM carts WHERE user_id = ?', [userId]);
        if (!cart) {
            await connection.rollback();
            return res.status(404).json({ message: 'Không tìm thấy giỏ hàng' });
        }

        const [cartItems] = await connection.query(
            `SELECT ci.product_id, ci.quantity, p.price, p.quantity AS stock, p.name
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.id
             WHERE ci.cart_id = ?`,
            [cart.id]
        );

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Giỏ hàng trống' });
        }

        // 2. Tính tổng tiền & kiểm tra tồn kho
        let amount = 0;
        let orderInfo = 'Thanh toan don hang FixNow: ';
        for (const item of cartItems) {
            if (item.quantity > item.stock) {
                await connection.rollback();
                return res.status(400).json({ message: `Sản phẩm ${item.name} không đủ số lượng` });
            }
            amount += Number(item.price) * item.quantity;
            orderInfo += `${item.name} (x${item.quantity}), `;
        }
        orderInfo = orderInfo.slice(0, -2); // bỏ phẩy cuối

        // 3. Tạo đơn hàng (status = 'pending', payment_method = 'transfer') -- Use transfer to match ENUM & frontend logic
        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, total_price, status, payment_method, paid_amount) VALUES (?, ?, ?, ?, ?)',
            [userId, amount, 'pending', 'transfer', 0]
        );
        const orderIdDb = orderResult.insertId;

        // Lưu Order Items & trừ tạm tồn kho (để giữ hàng)
        for (const item of cartItems) {
            // Trừ stock
            await connection.execute(
                'UPDATE products SET quantity = quantity - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
            // Thêm vào order_items
            await connection.execute(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderIdDb, item.product_id, item.quantity, Number(item.price)]
            );
        }

        // Xóa giỏ hàng
        await connection.execute('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
        
        await connection.commit();

        // 4. Gọi API MoMo tạo giao dịch
        const orderId = `FIXNOW_${orderIdDb}_${Date.now()}`; // Mã đơn hàng độc nhất gửi MoMo
        const requestId = orderId;
        const requestType = "captureWallet";
        const extraData = Buffer.from(`orderIdDb=${orderIdDb}`).toString('base64');

        const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${notifyUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${returnUrl}&requestId=${requestId}&requestType=${requestType}`;
        
        const signature = crypto.createHmac('sha256', secretKey)
                                .update(rawSignature)
                                .digest('hex');

        const requestBody = JSON.stringify({
            partnerCode: partnerCode,
            partnerName: 'FixNow',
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
        });

        const options = {
            method: 'POST',
            url: momoApiUrl,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(requestBody)
            },
            data: requestBody
        };

        const response = await axios(options);
        
        if (response.data && response.data.payUrl) {
            return res.json({ ...response.data, orderIdDb: orderIdDb });
        } else {
            console.error("MoMo response:", response.data);
            return res.status(500).json({ message: 'Lỗi khi tạo link thanh toán MoMo', details: response.data });
        }

    } catch (error) {
        if (connection) await connection.rollback();
        
        // Log the detailed error from MoMo if it exists
        if (error.response && error.response.data) {
            console.error("MoMo Payment API Error:", error.response.data);
            return res.status(500).json({ 
                message: error.response.data.message || 'Lỗi từ cổng thanh toán MoMo', 
                details: error.response.data 
            });
        }

        console.error("MoMo Payment Error:", error);
        res.status(500).json({ message: 'Lỗi hệ thống khi tạo thanh toán MoMo', error: error.message });
    } finally {
        if (connection) connection.release();
    }
};

// POST /api/momo/callback (IPN Webhook)
const ipnCallback = async (req, res) => {
    console.log("MoMo IPN Callback received:", req.body);
    
    try {
        const {
            partnerCode: rPartnerCode,
            orderId,
            requestId,
            amount,
            orderInfo,
            orderType,
            transId,
            resultCode,
            message,
            payType,
            responseTime,
            extraData,
            signature
        } = req.body;

        // Xác thực chữ ký
        const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&message=${message}&orderId=${orderId}&orderInfo=${orderInfo}&orderType=${orderType}&partnerCode=${rPartnerCode}&payType=${payType}&requestId=${requestId}&responseTime=${responseTime}&resultCode=${resultCode}&transId=${transId}`;
        const computedSignature = crypto.createHmac('sha256', secretKey)
                                        .update(rawSignature)
                                        .digest('hex');

        if (computedSignature !== signature) {
            console.error("Sai chữ ký MoMo IPN");
            return res.status(400).json({ message: 'Invalid signature' });
        }

        // Lấy lại Order ID thật từ extraData
        // (Chúng ta truyền: format `orderIdDb=123`)
        let orderIdDb = null;
        if (extraData && extraData.includes('orderIdDb=')) {
            const arr = extraData.split('=');
            orderIdDb = arr[1];
        }

        if (!orderIdDb) {
            return res.status(400).json({ message: 'Missing orderIdDb in extraData' });
        }

        if (resultCode === 0) {
            // Thanh toán THÀNH CÔNG
            // Tăng biến 'sold' cho sản phẩm & Cập nhật status order
            const [orderItems] = await db.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [orderIdDb]);
            
            for (const item of orderItems) {
                await db.execute('UPDATE products SET sold = sold + ? WHERE id = ?', [item.quantity, item.product_id]);
            }
            
            await db.execute('UPDATE orders SET status = ? WHERE id = ?', ['completed', orderIdDb]);
            console.log(`Đã cập nhật đơn hàng ${orderIdDb} thành completed`);
        } else {
            // Thanh toán THẤT BẠI
            // Hủy đơn hàng và phục hồi tồn kho
            await db.execute('UPDATE orders SET status = ? WHERE id = ?', ['failed', orderIdDb]);
            
            const [orderItems] = await db.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [orderIdDb]);
            for (const item of orderItems) {
                 await db.execute('UPDATE products SET quantity = quantity + ? WHERE id = ?', [item.quantity, item.product_id]);
            }
            console.log(`Đã cập nhật đơn hàng ${orderIdDb} thành failed và phục hồi tồn kho`);
        }

        // Response chuẩn của MoMo đòi hỏi status 204 hoặc { status: 200 } nhưng return 204 là tốt nhất
        res.status(204).send();
    } catch (error) {
        console.error("MoMo IPN Error:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

// POST /api/momo/payment/pos
const createPOSMomoPayment = async (req, res) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { items, total_price, customer_name, customer_phone, note } = req.body;
        const userId = req.user.id;
        const amount = Math.round(total_price); // MoMo requires integer (VND)

        if (!items || items.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Đơn hàng trống' });
        }

        // 1. Sinh mã hóa đơn
        const now = new Date();
        const dateStr = now.toISOString().slice(2, 10).replace(/-/g, ''); // YYMMDD
        const [lastOrder] = await connection.query('SELECT id FROM orders ORDER BY id DESC LIMIT 1');
        const nextId = lastOrder.length > 0 ? lastOrder[0].id + 1 : 1;
        const orderCode = `INV-${dateStr}-${String(nextId).padStart(4, '0')}`;

        // 2. Tạo đơn hàng (status = 'pending', payment_method = 'transfer') -- Sử dụng transfer để tương thích hiển thị "Chuyển khoản" / "Ví MoMo" và table ENUM
        const storeId = req.user.store_id || null;
        const customerInfo = JSON.stringify({ name: customer_name, phone: customer_phone });
        const [orderResult] = await connection.query(
            'INSERT INTO orders (order_code, user_id, store_id, total_price, status, payment_method, paid_amount, customer_info, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [orderCode, userId, storeId, amount, 'pending', 'transfer', 0, customerInfo, note || '']
        );
        const orderIdDb = orderResult.insertId;

        // 3. Dự phòng tồn kho & thêm order_items
        let orderInfo = `Thanh toan POS FixNow: ${orderCode}`;
        for (const item of items) {
            // Chỉ trừ kho nếu không phải dịch vụ (cần join để check is_service nếu frontend không gửi)
            // Để an toàn, chúng ta lấy info từ DB
            const [[product]] = await connection.query('SELECT name, quantity, is_service FROM products WHERE id = ?', [item.product_id]);
            
            if (!product) {
                throw new Error(`Sản phẩm (ID: ${item.product_id}) không tồn tại hoặc đã bị xóa`);
            }

            if (!product.is_service && item.quantity > product.quantity) {
                 throw new Error(`Sản phẩm ${product.name} không đủ tồn kho`);
            }

            if (!product.is_service) {
                await connection.query('UPDATE products SET quantity = quantity - ? WHERE id = ?', [item.quantity, item.product_id]);
            }

            await connection.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderIdDb, item.product_id, item.quantity, item.price]
            );
        }

        await connection.commit();

        // 4. Gọi MoMo
        const orderId = `POS_${orderIdDb}_${Date.now()}`;
        const requestId = orderId;
        const requestType = "captureWallet";
        // extraData phải là Base64 theo MoMo v2 API
        const extraData = Buffer.from(`orderIdDb=${orderIdDb}`).toString('base64');

        const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${notifyUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${returnUrl}&requestId=${requestId}&requestType=${requestType}`;
        const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

        const requestBody = JSON.stringify({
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
        });

        const options = {
            method: 'POST',
            url: momoApiUrl,
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(requestBody)
            },
            data: requestBody
        };

        const response = await axios(options);
        
        if (response.data && response.data.payUrl) {
            return res.json({ ...response.data, orderIdDb: orderIdDb, orderCode });
        } else {
            console.error("MoMo POS error:", response.data);
            return res.status(500).json({ message: 'Lỗi từ MoMo', details: response.data });
        }

    } catch (error) {
        if (connection) await connection.rollback();
        
        let errorDetails = '';
        if (error.response && error.response.data) {
            errorDetails = JSON.stringify(error.response.data);
            console.error("MoMo POS API Error:", error.response.data);
        }
        
        require('fs').appendFileSync('momo_error.log', new Date().toISOString() + ': ' + (error.stack || error) + ' | Details: ' + errorDetails + '\n');
        console.error("createPOSMomoPayment error:", error);
        
        if (error.response && error.response.data) {
            return res.status(500).json({ 
                message: error.response.data.message || 'Lỗi từ cổng thanh toán MoMo', 
                details: error.response.data 
            });
        }
        
        res.status(500).json({ message: error.message || 'Lỗi server' });
    } finally {
        if (connection) connection.release();
    }
};

// POST /api/momo/check-status
const checkTransactionStatus = async (req, res) => {
    try {
        const { orderId, requestId } = req.body;

        if (!orderId || !requestId) {
            return res.status(400).json({ message: 'Thiếu orderId hoặc requestId' });
        }

        // 1. Tạo chữ ký theo định dạng MoMo yêu cầu
        // accessKey=$accessKey&orderId=$orderId&partnerCode=$partnerCode&requestId=$requestId
        const rawSignature = `accessKey=${accessKey}&orderId=${orderId}&partnerCode=${partnerCode}&requestId=${requestId}`;
        const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

        // 2. Gửi request kiểm tra trạng thái đến MoMo
        const requestBody = {
            partnerCode,
            requestId,
            orderId,
            signature,
            lang: 'vi'
        };

        const response = await axios.post(momoQueryUrl, requestBody);

        // 3. Xử lý logic cập nhật database nếu cần (ví dụ nếu MoMo báo thành công mà DB vẫn pending)
        if (response.data && response.data.resultCode === 0) {
            // Lấy orderId gốc từ orderId gửi MoMo (FIXNOW_123_... hoặc POS_456_...)
            const orderIdParts = orderId.split('_');
            if (orderIdParts.length >= 2) {
                const orderIdDb = orderIdParts[1];
                
                // Kiểm tra trạng thái hiện tại trong DB
                const [[order]] = await db.query('SELECT status FROM orders WHERE id = ?', [orderIdDb]);
                if (order && order.status === 'pending') {
                    // Cập nhật thành công tương tự IPN callback
                    const [orderItems] = await db.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [orderIdDb]);
                    for (const item of orderItems) {
                        await db.execute('UPDATE products SET sold = sold + ? WHERE id = ?', [item.quantity, item.product_id]);
                    }
                    await db.execute('UPDATE orders SET status = ? WHERE id = ?', ['completed', orderIdDb]);
                    console.log(`Kiểm tra trạng thái: Đã cập nhật đơn hàng ${orderIdDb} thành completed`);
                }
            }
        }

        return res.json(response.data);

    } catch (error) {
        console.error("checkTransactionStatus error:", error);
        if (error.response && error.response.data) {
            return res.status(500).json({ 
                message: error.response.data.message || 'Lỗi từ MoMo', 
                details: error.response.data 
            });
        }
        res.status(500).json({ message: 'Lỗi server khi kiểm tra trạng thái MoMo' });
    }
};

module.exports = { createPayment, ipnCallback, createPOSMomoPayment, checkTransactionStatus };

