const nodemailer = require('nodemailer');

let cachedTransporter = null;

// Tạo transporter — thử Gmail trước, nếu lỗi auth thì dùng Ethereal test
const getTransporter = async () => {
    if (cachedTransporter) return cachedTransporter;

    // Thử Gmail nếu có cấu hình
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        const gmailTransport = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });
        try {
            await gmailTransport.verify();
            console.log('✅ [Email] Gmail kết nối thành công');
            cachedTransporter = gmailTransport;
            return cachedTransporter;
        } catch (e) {
            console.warn('⚠️  [Email] Gmail lỗi, chuyển sang Ethereal:', e.message.substring(0, 80));
        }
    }

    // Fallback: Ethereal (fake email để test, xem email qua URL trong console)
    const testAccount = await nodemailer.createTestAccount();
    cachedTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: testAccount.user, pass: testAccount.pass }
    });
    console.log('📧 [Email] Dùng Ethereal test:', testAccount.user);
    return cachedTransporter;
};

// Gửi email OTP
const sendOTPEmail = async (toEmail, toName, otp) => {
    const transporter = await getTransporter();

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,sans-serif;">
  <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e40af,#3b82f6);padding:32px 40px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:28px;font-weight:800;">🔧 FixNow</h1>
      <p style="color:#bfdbfe;margin:8px 0 0;font-size:14px;">Hệ thống sửa chữa xe máy</p>
    </div>
    <div style="padding:40px;">
      <h2 style="color:#1e293b;font-size:20px;margin:0 0 8px;">Xin chào <strong>${toName}</strong>! 👋</h2>
      <p style="color:#475569;font-size:14px;margin:0 0 28px;">
        Đây là mã xác nhận đăng ký tài khoản <strong>FixNow</strong> của bạn:
      </p>
      <div style="background:#f1f5f9;border:2px dashed #3b82f6;border-radius:16px;padding:24px;text-align:center;margin-bottom:28px;">
        <p style="margin:0 0 6px;color:#64748b;font-size:13px;">Mã xác nhận OTP</p>
        <div style="letter-spacing:12px;font-size:42px;font-weight:900;color:#1e40af;font-family:monospace;">${otp}</div>
      </div>
      <p style="color:#94a3b8;font-size:13px;text-align:center;margin:0;">
        ⏱ Mã có hiệu lực trong <strong>30 phút</strong>.<br>
        Nếu bạn không yêu cầu mã này, hãy bỏ qua email này.
      </p>
    </div>
    <div style="background:#f1f5f9;padding:16px 40px;text-align:center;">
      <p style="color:#94a3b8;font-size:12px;margin:0;">© 2026 FixNow · Sửa xe tận nơi</p>
    </div>
  </div>
</body>
</html>`;

    const info = await transporter.sendMail({
        from: `"FixNow" <${process.env.EMAIL_USER || 'noreply@fixnow.vn'}>`,
        to: toEmail,
        subject: `${otp} là mã xác nhận FixNow của bạn`,
        html
    });

    // Nếu dùng Ethereal — log URL để xem email test
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
        console.log('📧 [Email Test] Xem email OTP tại:', previewUrl);
    }
};

module.exports = { sendOTPEmail };
