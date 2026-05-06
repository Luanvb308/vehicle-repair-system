"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle2, XCircle, ChevronDown, Wrench, Calendar, FileText, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

const SERVICE_TYPES = [
  { id: 'tire', label: 'Thay lốp / vá xe', icon: '🛞', price: '80,000đ' },
  { id: 'oil', label: 'Thay nhớt', icon: '🛢️', price: '120,000đ' },
  { id: 'brake', label: 'Sửa phanh', icon: '🔧', price: '150,000đ' },
  { id: 'battery', label: 'Thay ắc quy', icon: '🔋', price: '200,000đ' },
  { id: 'engine', label: 'Sửa động cơ', icon: '⚙️', price: 'Theo báo giá' },
  { id: 'full', label: 'Bảo dưỡng tổng quát', icon: '🏍️', price: '350,000đ' },
];

const STATUS_MAP = {
  completed: { label: 'Hoàn thành', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle2 },
  cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', icon: XCircle },
  pending:   { label: 'Chờ xác nhận', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', icon: Clock },
  confirmed: { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: CheckCircle2 },
};

export default function HistoryPage() {
  const router = useRouter();
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState('all');
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
    setMounted(true);
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/appointments/history');
      setHistory(res.data);
    } catch (error) {
      console.error("Lỗi lấy lịch sử:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mounted && !user) {
      router.push('/login');
    } else if (mounted && user) {
      fetchHistory();
    }
  }, [mounted, user, router]);

  const handleCancel = async (id) => {
    if (!confirm('Bạn có chắc muốn hủy lịch hẹn này?')) return;
    try {
      await api.put(`/appointments/${id}/cancel`);
      alert('Đã hủy lịch thành công!');
      fetchHistory(); // reload data
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra khi hủy lịch');
    }
  };

  // Prevent hydration mismatch
  if (!mounted) return null;
  if (!user) return null;

  const filtered = filter === 'all' ? history : history.filter(h => h.status === filter);

  return (
    <div className="min-h-screen bg-transparent">
      {/* Hero */}
      <div className="relative py-16 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1502877338535-766e1452684a?q=80&w=2072&auto=format&fit=crop')" }}
        />
        <div className="absolute inset-0 bg-primary-900/80 z-0" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-md">📋 Lịch sử đặt lịch</h1>
          <p className="text-white/90 text-lg md:text-xl drop-shadow">Quản lý và theo dõi các lịch hẹn sửa chữa xe của bạn</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Tổng số', value: history.length, color: 'text-primary-600' },
            { label: 'Đang chờ', value: history.filter(h => h.status === 'pending' || h.status === 'confirmed').length, color: 'text-amber-500' },
            { label: 'Hoàn thành', value: history.filter(h => h.status === 'completed').length, color: 'text-green-600' },
            { label: 'Đã hủy', value: history.filter(h => h.status === 'cancelled').length, color: 'text-red-500' },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm text-center border border-slate-100 dark:border-slate-800">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[['all', 'Tất cả'], ['pending', 'Chờ xác nhận'], ['confirmed', 'Đã xác nhận'], ['completed', 'Hoàn thành'], ['cancelled', 'Đã hủy']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                filter === val
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-slate-500">Đang tải dữ liệu...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item, i) => {
              const status = STATUS_MAP[item.status] || STATUS_MAP.pending;
              const StatusIcon = status.icon;
              const serviceInfo = SERVICE_TYPES.find(s => s.id === item.service_id);
              const serviceName = serviceInfo ? serviceInfo.label : item.service_id;
              
              // Format date properly from DB (usually ISO string)
              const formattedDate = new Date(item.appointment_date).toLocaleDateString('vi-VN');

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 shrink-0 mt-0.5">
                        <span className="text-xl">{serviceInfo?.icon || '🔧'}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-base">{serviceName}</p>
                        <p className="text-sm text-slate-500 mt-0.5">📅 {formattedDate} · ⏰ {item.appointment_time}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${status.color} flex items-center space-x-1 border border-current/10`}>
                        <StatusIcon size={12} />
                        <span>{status.label}</span>
                      </span>
                      <ChevronDown size={18} className={`text-slate-400 transition-transform ${expanded === item.id ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {expanded === item.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="border-t border-slate-100 dark:border-slate-800 px-5 pb-5"
                    >
                      <div className="pt-4 space-y-3 text-sm">
                        <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-300">
                          <Wrench size={15} className="text-primary-500 shrink-0" />
                          <span>Biển số xe: <strong>{item.plate_number || 'Không cung cấp'}</strong></span>
                        </div>
                        {item.note && (
                          <div className="flex items-start space-x-2 text-slate-600 dark:text-slate-300">
                            <FileText size={15} className="text-primary-500 shrink-0 mt-0.5" />
                            <span className="italic">"{item.note}"</span>
                          </div>
                        )}
                        
                        {(item.status === 'pending' || item.status === 'confirmed') && (
                          <div className="flex justify-start pt-4 mt-2 border-t border-slate-100 dark:border-slate-800">
                            <button 
                              onClick={() => handleCancel(item.id)}
                              className="flex items-center space-x-1 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors"
                            >
                              <X size={16} />
                              <span>Hủy lịch này</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Calendar size={48} className="mx-auto mb-3 opacity-40" />
            <p className="text-lg">Không có lịch sử nào</p>
            {filter !== 'all' && (
              <button onClick={() => setFilter('all')} className="mt-4 text-primary-500 hover:underline">
                Xem tất cả
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
