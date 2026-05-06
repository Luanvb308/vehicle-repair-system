"use client";

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2, Mail } from 'lucide-react';
import api from '@/services/api';
import Link from 'next/link';

export default function VerifyEmail() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [status, setStatus] = useState('loading'); // loading | success | error | already
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Link xác nhận không hợp lệ.');
      return;
    }
    const verify = async () => {
      try {
        const res = await api.get(`/auth/verify-email?token=${token}`);
        if (res.data.alreadyVerified) setStatus('already');
        else setStatus('success');
        setMessage(res.data.message);
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Xác nhận thất bại. Link có thể đã hết hạn.');
      }
    };
    verify();
  }, [token]);

  const icons = {
    loading: <Loader2 className="w-16 h-16 text-primary-500 animate-spin" />,
    success: <CheckCircle className="w-16 h-16 text-green-500" />,
    already: <CheckCircle className="w-16 h-16 text-blue-500" />,
    error:   <XCircle className="w-16 h-16 text-red-500" />,
  };

  const titles = {
    loading: 'Đang xác nhận email...',
    success: 'Xác nhận thành công! 🎉',
    already: 'Email đã được xác nhận',
    error:   'Xác nhận thất bại',
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-10 rounded-2xl max-w-md w-full text-center"
      >
        <div className="flex justify-center mb-6">{icons[status]}</div>
        <h1 className="text-2xl font-bold text-foreground mb-3">{titles[status]}</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8">{message}</p>

        {status === 'success' && (
          <Link href="/login"
            className="inline-block w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 transition-all">
            Đăng nhập ngay →
          </Link>
        )}
        {(status === 'already') && (
          <Link href="/login"
            className="inline-block w-full py-3 rounded-xl font-semibold text-white bg-primary-500 hover:bg-primary-600 transition-all">
            Đi đến Đăng nhập
          </Link>
        )}
        {status === 'error' && (
          <Link href="/register"
            className="inline-block w-full py-3 rounded-xl font-semibold text-white bg-red-500 hover:bg-red-600 transition-all">
            Đăng ký lại
          </Link>
        )}
      </motion.div>
    </div>
  );
}
