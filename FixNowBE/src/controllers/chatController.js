const https = require('https');

// Gọi Gemini REST API trực tiếp với x-goog-api-key (hỗ trợ AQ. và AIzaSy. key)
const callGeminiChat = (messages) => {
    return new Promise((resolve, reject) => {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) return reject(new Error('GEMINI_API_KEY chưa cấu hình'));

        const body = JSON.stringify({ contents: messages });

        const options = {
            hostname: 'generativelanguage.googleapis.com',
            path: '/v1beta/models/gemini-2.0-flash:generateContent',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
                'Content-Length': Buffer.byteLength(body)
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed.error) return reject(new Error(parsed.error.message));
                    const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
                    resolve(text);
                } catch (e) {
                    reject(new Error('Không parse được response AI'));
                }
            });
        });

        req.on('error', reject);
        req.setTimeout(10000, () => { req.destroy(); reject(new Error('AI timeout')); });
        req.write(body);
        req.end();
    });
};

const handleChat = async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message) {
            return res.status(400).json({ message: 'Tin nhắn không được bỏ trống' });
        }

        const systemText = `Bạn là trợ lý AI ảo của FixNow, một hệ thống sửa chữa xe máy hàng đầu.
Nhiệm vụ của bạn là tư vấn cho khách hàng về các dịch vụ sửa chữa, linh kiện và hỗ trợ giải đáp thắc mắc liên quan đến xe máy.
YÊU CẦU QUAN TRỌNG: Bạn PHẢI trả lời thật ngắn gọn, súc tích, đi thẳng vào vấn đề chính và dễ hiểu. KHÔNG giải thích dài dòng.`;

        // Build contents array for Gemini REST API
        const contents = [];

        // Add system prompt as first user message if no history
        if (!history || history.length === 0) {
            contents.push({
                role: 'user',
                parts: [{ text: systemText + '\n\n' + message }]
            });
        } else {
            // Map existing history
            for (const h of history) {
                contents.push({
                    role: h.role === 'model' ? 'model' : 'user',
                    parts: [{ text: h.parts?.[0]?.text || h.content || '' }]
                });
            }
            // Add new message
            contents.push({ role: 'user', parts: [{ text: message }] });
        }

        const responseText = await callGeminiChat(contents);
        res.json({ message: responseText });

    } catch (error) {
        console.error('Chat API Error:', error.message?.substring(0, 200));
        res.json({
            message: 'Xin lỗi, trợ lý AI FixNow hiện đang quá tải hoặc gặp bảo trì. Vui lòng thử lại sau!'
        });
    }
};

module.exports = { handleChat };
