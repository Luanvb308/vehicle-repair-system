"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Wrench, Clock, CheckCircle, XCircle, ChevronRight, User, CreditCard } from 'lucide-react';
import api from '@/services/api';

const STATUS_MAP = {
  completed: { text: "Hoàn thành", color: "bg-green-100 text-green-700", icon: CheckCircle },
  cancelled: { text: "Đã hủy", color: "bg-red-100 text-red-700", icon: XCircle },
};

function TechHistoryList() {
  const router = useRouter();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const role = sessionStorage.getItem('role');
    if (!role || (role !== 'mobile_technician' && role !== 'admin')) {
      router.push('/');
      return;
    }
    const fetch = async () => {
      try {
        const res = await api.get('/mobile-repair/tech-history');
        setHistory(res.data || []);
      } catch (err) {
        if (err.response?.status === 401) router.push('/login?redirect=/mobile-dashboard/history');
        else if (err.response?.status === 403) { router.push('/'); }
        else console.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [router]);

  const totalRevenue = history
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => sum + Number(r.total_cost || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pt-24 pb-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-foreground">Lịch Sử Sửa Xe</h1>
            <p className="text-slate-500 text-sm mt-1">Tổng hợp các đơn đã hoàn thành và đã huỷ</p>
          </div>
          <button onClick={() => router.push('/mobile-dashboard')} className="text-sm text-primary-600 hover:underline">
            ← Về Dashboard
          </button>
        </div>

        {/* Revenue Summary */}
        {history.length > 0 && (
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-sm text-slate-500 mb-1">Tổng đơn hoàn thành</p>
              <p className="text-2xl font-extrabold text-green-600">
                {history.filter(r => r.status === 'completed').length}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-sm text-slate-500 mb-1">Tổng doanh thu</p>
              <p className="text-2xl font-extrabold text-primary-600">
                {totalRevenue.toLocaleString()}đ
              </p>
            </div>
          </div>
        )}

        {history.length === 0 ? (
          <div className="text-center bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <Clock className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-bold mb-2">Chưa có lịch sử sửa xe</h2>
            <p className="text-slate-500">Các đơn hoàn thành hoặc huỷ sẽ xuất hiện ở đây.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map(req => {
              const statusInfo = STATUS_MAP[req.status] || STATUS_MAP.completed;
              const Icon = statusInfo.icon;
              let parsedParts = [];
              try { parsedParts = req.parts_details ? JSON.parse(req.parts_details) : []; } catch {}

              return (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden"
                >
                  {/* Header */}
                  <div
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
                    onClick={() => setSelected(selected === req.id ? null : req.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${statusInfo.color} shrink-0`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold">Đơn #{req.id} — {req.customer_name}</h3>
                        <p className="text-xs text-slate-500">{new Date(req.created_at).toLocaleString('vi-VN')}</p>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full mt-1 inline-block ${statusInfo.color}`}>
                          {statusInfo.text}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      {req.status === 'completed' && (
                        <p className="font-extrabold text-primary-600 text-lg">{Number(req.total_cost).toLocaleString()}đ</p>
                      )}
                      <ChevronRight className={`w-5 h-5 text-slate-400 mt-1 ml-auto transition-transform ${selected === req.id ? 'rotate-90' : ''}`} />
                    </div>
                  </div>

                  {/* Detail Panel */}
                  {selected === req.id && (
                    <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-700 pt-4 space-y-3 text-sm">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <User className="w-4 h-4 shrink-0" />
                        <span>Khách: <strong>{req.customer_name}</strong> — {req.customer_phone}</span>
                      </div>
                      <div>
                        <p className="text-slate-500 font-medium mb-1">Tình trạng xe:</p>
                        <p className="text-slate-700 dark:text-slate-200">{req.vehicle_condition}</p>
                      </div>
                      {req.ai_diagnosis && (
                        <div className="bg-amber-50 dark:bg-slate-700/50 p-3 rounded-lg text-sm">
                          <span className="font-bold text-amber-700 dark:text-amber-400">AI Chẩn đoán: </span>
                          <span>{req.ai_diagnosis}</span>
                        </div>
                      )}
                      {req.status === 'completed' && (
                        <div className="bg-green-50 dark:bg-slate-700 p-4 rounded-xl space-y-2">
                          <div className="flex justify-between text-slate-600 dark:text-slate-300">
                            <span>Công thợ:</span>
                            <span className="font-semibold">{Number(req.staff_labor_cost).toLocaleString()}đ</span>
                          </div>
                          {parsedParts.length > 0 && (
                            <>
                              <p className="text-slate-500 font-medium">Linh kiện:</p>
                              {parsedParts.map((p, i) => (
                                <div key={i} className="flex justify-between text-slate-500 pl-2 text-xs">
                                  <span>{p.name} x{p.quantity}</span>
                                  <span>{(p.price * p.quantity).toLocaleString()}đ</span>
                                </div>
                              ))}
                            </>
                          )}
                          <div className="flex justify-between items-center mt-2 pt-2 border-t border-green-200 dark:border-slate-600 font-bold text-green-700 dark:text-green-400 text-base">
                            <span>Tổng thu:</span>
                            <span>{Number(req.total_cost).toLocaleString()}đ</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TechHistoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-24 text-center">Đang tải...</div>}>
      <TechHistoryList />
    </Suspense>
  );
}
