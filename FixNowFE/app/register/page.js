"use client";

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, Phone, AlertCircle, CheckCircle, Send, RefreshCw } from 'lucide-react';
import api from '@/services/api';

export default function Register() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '', role: 'customer'
  });
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const otpRefs = useRef([]);
  const timerRef = useRef(null);

  // Countdown timer cho nút gửi lại
  useEffect(() => {
    if (countdown > 0) {
      timerRef.current = setTimeout(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearTimeout(timerRef.current);
  }, [countdown]);

  const handleChange = (e) => {
    setFormData(p => ({ ...p, [e.target.name]: e.target.value }));
    // Nếu người dùng thay đổi email/tên sau khi đã gửi OTP, reset lại trạng thái OTP
    if (otpSent && (e.target.name === 'email' || e.target.name === 'name')) {
      setOtpSent(false);
      setOtp(['', '', '', '', '', '']);
      setError('');
    }
  };

  // Gửi OTP
  const handleSendOTP = async () => {
    if (!formData.email || !formData.name || !formData.password) {
      setError('Vui lòng nhập đầy đủ họ tên, email và mật khẩu.');
      return false;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/send-otp', { email: formData.email, name: formData.name });
      setOtpSent(true);
      setOtp(['', '', '', '', '', '']);
      setCountdown(60);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi mã xác nhận. Vui lòng thử lại.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Xử lý nhập OTP từng ô
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError('');
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (paste.length === 6) {
      setOtp(paste.split(''));
      otpRefs.current[5]?.focus();
    }
  };

  const otpValue = otp.join('');

  // Xử lý khi nhấn nút Đăng ký
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Bước 1: Nếu chưa gửi OTP, gửi OTP
    if (!otpSent) {
      await handleSendOTP();
      return;
    }

    // Bước 2: Nếu đã gửi OTP, xác thực và đăng ký
    if (otpValue.length < 6) {
      setError('Vui lòng nhập đủ 6 số mã xác nhận đã gửi đến email.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', { ...formData, otp: otpValue });
      setSuccess('Đăng ký thành công! Đang chuyển đến trang đăng nhập...');
      setTimeout(() => router.push('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại. Vui lòng kiểm tra lại mã OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 -ml-20 -mt-20 w-72 h-72 rounded-full bg-primary-500/10 blur-3xl" />
      <div className="absolute bottom-0 right-0 -mr-20 -mb-20 w-72 h-72 rounded-full bg-accent-500/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <h2 className="mt-6 text-center text-3xl font-extrabold text-foreground">Tạo tài khoản</h2>
        <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
          Đã có tài khoản?{' '}
          <Link href="/login" className="text-primary-500 hover:text-primary-600 font-semibold">Đăng nhập</Link>
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <div className="glass-panel py-8 px-6 sm:px-10 rounded-2xl border border-white/20 shadow-2xl">

          {/* Thông báo lỗi / thành công */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="mb-4 bg-red-100/50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="text-sm">{error}</span>
              </motion.div>
            )}
            {success && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="mb-4 bg-green-100/50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-xl flex items-center gap-3"
              >
                <CheckCircle className="w-5 h-5 shrink-0" />
                <span className="text-sm font-semibold">{success}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Thông tin cá nhân */}
            <div className={`space-y-5 transition-all duration-300 ${otpSent ? 'opacity-50 pointer-events-none' : ''}`}>
              {/* Họ tên */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 font-semibold">Họ và tên</label>
                <div className="relative group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                  <input name="name" type="text" required value={formData.name} onChange={handleChange}
                    placeholder="Nguyễn Văn A"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm transition-all" />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 font-semibold">Email xác thực</label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                  <input name="email" type="email" required value={formData.email} onChange={handleChange}
                    placeholder="example@gmail.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm transition-all" />
                </div>
              </div>

              {/* SĐT */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 font-semibold">
                  Số điện thoại <span className="text-slate-400 font-normal italic">(Không bắt buộc)</span>
                </label>
                <div className="relative group">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                  <input name="phone" type="tel" value={formData.phone} onChange={handleChange}
                    placeholder="0901 234 567"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm transition-all" />
                </div>
              </div>

              {/* Mật khẩu */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 font-semibold">Mật khẩu</label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                  <input name="password" type="password" required value={formData.password}
                    onChange={e => setFormData(p => ({ ...p, password: e.target.value }))}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm transition-all" />
                </div>
              </div>

              {/* Loại tài khoản */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 font-semibold">Tôi là</label>
                <select name="role" value={formData.role}
                  onChange={e => setFormData(p => ({ ...p, role: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary-500 outline-none text-sm transition-all font-medium">
                  <option value="customer">🏍️ Khách hàng</option>
                  <option value="mobile_technician">🔧 Thợ sửa lưu động</option>
                </select>
              </div>
            </div>

            {/* Bước 2: Nhập OTP (Chỉ hiện sau khi nhấn Đăng ký lần đầu) */}
            <AnimatePresence>
              {otpSent && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                  className="pt-4 border-t border-slate-200 dark:border-slate-700"
                >
                  <div className="bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800 rounded-2xl p-6">
                    <p className="text-[15px] text-primary-800 dark:text-primary-300 font-semibold mb-4 text-center">
                      🔐 Nhập mã xác nhận vừa được gửi đến<br/>
                      <span className="text-primary-600 dark:text-primary-400 font-bold">{formData.email}</span>
                    </p>
                    <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                      {otp.map((digit, i) => (
                        <input
                          key={i}
                          ref={el => otpRefs.current[i] = el}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={e => handleOtpChange(i, e.target.value)}
                          onKeyDown={e => handleOtpKeyDown(i, e)}
                          className={`w-11 h-12 text-center text-xl font-bold rounded-xl border-2 outline-none transition-all
                            ${digit
                              ? 'border-primary-500 bg-white dark:bg-slate-800 text-primary-700 dark:text-primary-300 shadow-[0_0_15px_rgba(59,130,246,0.3)]'
                              : 'border-slate-300 dark:border-slate-600 bg-white/50 dark:bg-slate-900/30'
                            }
                            focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10`}
                        />
                      ))}
                    </div>

                    <div className="mt-6 text-center">
                      <button type="button" onClick={handleSendOTP}
                        disabled={loading || countdown > 0}
                        className="text-sm font-semibold text-primary-600 hover:text-primary-700 disabled:text-slate-400 flex items-center justify-center gap-2 mx-auto transition-colors">
                        {countdown > 0
                          ? <><RefreshCw className="w-4 h-4 animate-spin-slow" /> Gửi lại mã sau {countdown}s</>
                          : <><Send className="w-4 h-4" /> Gửi lại mã xác nhận</>}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Nút Submit duy nhất */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-3 active:scale-[0.98]
                ${otpSent
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-emerald-500/25'
                  : 'bg-gradient-to-r from-primary-500 to-indigo-600 hover:from-primary-600 hover:to-indigo-700 shadow-primary-500/25'
                }
                ${loading ? 'opacity-80 cursor-wait' : ''}
              `}
            >
              {loading ? (
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              ) : otpSent ? (
                <>Xác nhận & Hoàn tất</>
              ) : (
                <>Tiếp tục đăng ký</>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
