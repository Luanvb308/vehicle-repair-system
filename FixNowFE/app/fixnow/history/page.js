"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Wrench, Clock, CheckCircle, XCircle, MapPin, ChevronRight, AlertTriangle } from 'lucide-react';
import api from '@/services/api';

const STATUS_MAP = {
  pending: { text: "Đang tìm thợ", color: "text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300", icon: Clock },
  accepted: { text: "Thợ đang đến", color: "text-blue-600 bg-blue-100", icon: Wrench },
  arrived: { text: "Đang kiểm tra", color: "text-blue-600 bg-blue-100", icon: Wrench },
  quoted: { text: "Chờ duyệt phí", color: "text-amber-600 bg-amber-100", icon: AlertTriangle },
  repairing: { text: "Đang sửa chữa", color: "text-primary-600 bg-primary-100", icon: Wrench },
  payment_pending: { text: "Chờ thanh toán", color: "text-amber-600 bg-amber-100", icon: AlertTriangle },
  payment_transferred: { text: "Chờ xác nhận", color: "text-amber-600 bg-amber-100", icon: AlertTriangle },
  completed: { text: "Hoàn thành", color: "text-green-600 bg-green-100", icon: CheckCircle },
  cancelled: { text: "Đã hủy", color: "text-red-600 bg-red-100", icon: XCircle }
};

function FixNowHistoryList() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/mobile-repair/my-requests');
        setRequests(res.data || []);
      } catch (err) {
        if (err.response?.status === 401) {
          router.push('/login?redirect=/fixnow/history');
        } else if (err.response?.status === 403) {
          alert("Tính năng dành riêng cho khách hàng. Vui lòng đăng nhập đúng tài khoản.");
          router.push('/');
        } else {
          console.error("Lỗi lấy lịch sử:", err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 text-center">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-slate-500">Đang tải lịch sử...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pt-24 pb-12 px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-3xl mx-auto space-y-6 relative z-10">
        <h1 className="text-3xl font-extrabold text-foreground mb-8">Lịch Sử Cứu Hộ Lộ Trình</h1>
        
        {requests.length === 0 ? (
          <div className="text-center bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <Wrench className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-bold mb-2">Bạn chưa có yêu cầu sửa xe nào</h2>
            <p className="text-slate-500 mb-6">Bạn có thể gọi thợ bất cứ khi nào xe gặp sự cố trên đường.</p>
            <button 
              onClick={() => router.push('/fixnow')}
              className="px-6 py-3 bg-primary-600 text-white font-bold rounded-lg shadow-lg hover:bg-primary-700 transition"
            >
              Gọi Thợ Ngay
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const statusInfo = STATUS_MAP[req.status] || STATUS_MAP.pending;
              const Icon = statusInfo.icon;
              
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={req.id} 
                  onClick={() => router.push(`/fixnow/tracking?id=${req.id}`)}
                  className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${statusInfo.color} shrink-0`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Mã đơn #{req.id}</h3>
                      <p className="text-sm text-slate-500">{new Date(req.created_at).toLocaleString()}</p>
                      
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded-md font-bold text-white shadow-sm ${statusInfo.color.replace('text-', 'bg-').split(' ')[0]}`}>
                          {statusInfo.text}
                        </span>
                        {req.total_cost > 0 && <span className="text-sm font-semibold text-accent-600">{(req.total_cost).toLocaleString()}đ</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400 font-medium text-sm self-end sm:self-auto ml-auto">
                    Xem chi tiết <ChevronRight className="w-4 h-4" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function FixNowHistoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-24 text-center">Đang tải...</div>}>
      <FixNowHistoryList />
    </Suspense>
  );
}
