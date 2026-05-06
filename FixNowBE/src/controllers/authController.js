const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { sendOTPEmail } = require('../utils/emailService');

const ALLOWED_REGISTER_ROLES = ['customer', 'mobile_technician'];

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// POST /api/auth/send-otp  — Gửi mã OTP về email trước khi đăng ký
const sendOTP = async (req, res) => {
    try {
        const { email, name } = req.body;
        if (!email || !name) return res.status(400).json({ message: 'Vui lòng cung cấp email và tên' });

        // Kiểm tra email đã tồn tại chưa
        const [[existingUser]] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser) return res.status(400).json({ message: 'Email này đã được đăng ký' });

        const otp = String(Math.floor(100000 + Math.random() * 900000));

        // Xóa OTP cũ của email này (nếu có), lưu OTP mới (hiệu lực 30 phút)
        await db.execute('DELETE FROM otp_verifications WHERE email = ?', [email]);
        await db.execute(
            'INSERT INTO otp_verifications (email, otp, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))',
            [email, otp]
        );

        // Gửi email
        await sendOTPEmail(email, name, otp);

        res.json({ message: 'Mã xác nhận đã được gửi về email của bạn' });
    } catch (error) {
        console.error('sendOTP error:', error.message);
        res.status(500).json({ message: 'Không thể gửi email. Vui lòng thử lại.' });
    }
};

// POST /api/auth/register — Xác minh OTP rồi tạo tài khoản
const register = async (req, res) => {
    try {
        const { name, email, password, phone, role, otp } = req.body;

        if (!name || !email || !password || !otp) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin và mã xác nhận' });
        }

        // Xác minh OTP — check luôn cả thời gian hết hạn bằng SQL NOW()
        const [[otpRow]] = await db.execute(
            'SELECT * FROM otp_verifications WHERE email = ? AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
            [email]
        );

        if (!otpRow) {
            return res.status(400).json({ message: 'Mã xác nhận không đúng hoặc đã hết hạn. Vui lòng thử lại.' });
        }

        if (otpRow.otp !== otp.trim()) {
            return res.status(400).json({ message: 'Mã xác nhận không đúng. Vui lòng kiểm tra lại.' });
        }

        // OTP hợp lệ — xóa OTP khỏi bảng tạm
        await db.execute('DELETE FROM otp_verifications WHERE email = ?', [email]);

        // Kiểm tra email chưa bị đăng ký (double-check)
        const [[existingUser]] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser) return res.status(400).json({ message: 'Email này đã được đăng ký' });

        const roleName = ALLOWED_REGISTER_ROLES.includes(role) ? role : 'customer';
        const [[roleRow]] = await db.execute('SELECT id FROM roles WHERE name = ?', [roleName]);
        const role_id = roleRow?.id;
        if (!role_id) return res.status(500).json({ message: 'Role không tồn tại trong hệ thống' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await db.execute(
            `INSERT INTO users (name, email, password, phone, role_id, email_verified)
             VALUES (?, ?, ?, ?, ?, 1)`,
            [name, email, hashedPassword, phone || null, role_id]
        );

        // Nếu là thợ lưu động, thêm vào bảng technicians
        if (roleName === 'mobile_technician') {
            const { experience_years, start_date, bio, specialization, store_id } = req.body;
            await db.execute(
                `INSERT INTO technicians (user_id, store_id, experience_years, start_date, bio, specialization)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [result.insertId, store_id || null, experience_years || 0, start_date || null, bio || null, specialization || null]
            );
        }

        res.status(201).json({
            message: 'Đăng ký thành công! Bạn có thể đăng nhập ngay.',
            user: { id: result.insertId, name, email, role: roleName }
        });
    } catch (error) {
        console.error('register error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email đã tồn tại' });
        }
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu' });
        }

        const [rows] = await db.execute(
            `SELECT u.id, u.name, u.email, u.password, u.phone, u.role_id, r.name AS role, r.description AS role_description,
                    t.experience_years, t.start_date, t.bio, t.status AS tech_status, t.specialization,
                    s.id AS store_id, s.name AS store_name, s.address AS store_address,
                    s.bank_id, s.bank_account, s.bank_owner
             FROM users u
             INNER JOIN roles r ON u.role_id = r.id
             LEFT JOIN technicians t ON u.id = t.user_id
             LEFT JOIN stores s ON COALESCE(u.store_id, t.store_id) = s.id
             WHERE u.email = ?`,
            [email]
        );
        const user = rows[0];

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
        }

        const token = generateToken(user.id, user.role);

        res.json({
            message: 'Đăng nhập thành công',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role_id: user.role_id,
                role: user.role,
                role_description: user.role_description,
                store: user.store_id ? {
                    id: user.store_id,
                    name: user.store_name,
                    address: user.store_address,
                    bank_info: {
                        bank_id: user.bank_id,
                        bank_account: user.bank_account,
                        bank_owner: user.bank_owner
                    }
                } : null,
                technician_info: user.role === 'mobile_technician' ? {
                    experience_years: user.experience_years,
                    start_date: user.start_date,
                    bio: user.bio,
                    status: user.tech_status,
                    specialization: user.specialization
                } : null
            },
            token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

// POST /api/auth/logout
const logout = (req, res) => {
    res.json({ message: 'Đăng xuất thành công. Vui lòng xoá token ở phía client.' });
};

module.exports = { register, login, logout, sendOTP };
