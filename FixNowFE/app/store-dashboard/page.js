"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Store, TrendingUp, DollarSign, Package, Users,
  CalendarClock, LogOut, BarChart3, CheckCircle2,
  Clock, XCircle, RefreshCw, AlertCircle
} from 'lucide-react';
import api from '@/services/api';

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-6 shadow-lg border ${color}`}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium opacity-80">{label}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
          {sub && <p className="text-xs mt-1 opacity-70">{sub}</p>}
        </div>
        <div className="p-3 rounded-xl bg-white/20">
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const map = {
    pending:    { text: 'Chờ xác nhận', cls: 'bg-amber-100 text-amber-700' },
    confirmed:  { text: 'Đã xác nhận',  cls: 'bg-blue-100 text-blue-700' },
    completed:  { text: 'Hoàn thành',   cls: 'bg-green-100 text-green-700' },
    cancelled:  { text: 'Đã hủy',       cls: 'bg-red-100 text-red-700' },
  };
  const { text, cls } = map[status] || { text: status, cls: 'bg-slate-100 text-slate-700' };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cls}`}>{text}</span>;
}

export default function StoreDashboard() {
  const [manager, setManager] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const stored = sessionStorage.getItem('user');
    if (!stored) { window.location.href = '/login'; return; }
    const user = JSON.parse(stored);
    if (user.role !== 'store_manager') { window.location.href = '/'; return; }
    setManager(user);
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/store-manager/stats');
      setStats(res.data);
    } catch (err) {
      setError('Không thể tải dữ liệu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = '/login';
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
    </div>
  );

  const storeName = stats?.store?.name || manager?.store_name || 'Cửa hàng của bạn';

  return (
    <div className="min-h-screen bg-transparent flex">
      {/* Sidebar */}
      <aside className="w-64 bg-primary-700 text-white flex flex-col shrink-0 shadow-2xl">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center">
              <Store size={20} className="text-slate-900" />
            </div>
            <div>
              <p className="text-xs text-white/60 font-medium uppercase tracking-wide">Quản lý cửa hàng</p>
              <p className="text-sm font-bold text-white truncate max-w-[150px]">{storeName}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 mt-2 bg-white/10 px-3 py-2 rounded-lg">
            <div className="w-7 h-7 rounded-full bg-accent-400 flex items-center justify-center text-slate-900 font-bold text-xs shrink-0">
              {manager?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold">{manager?.name}</p>
              <p className="text-xs text-white/50">Store Manager</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { id: 'overview', label: 'Tổng quan', icon: BarChart3 },
            { id: 'appointments', label: 'Lịch hẹn', icon: CalendarClock },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-accent-500 text-slate-900 shadow-md'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all"
          >
            <LogOut size={18} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-white dark:bg-slate-900 shadow-sm px-8 py-4 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold text-primary-700 dark:text-white">
              {activeTab === 'overview' ? 'Tổng quan' : 'Lịch hẹn'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {storeName} · {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button onClick={fetchStats} className="flex items-center space-x-2 text-sm text-slate-500 hover:text-primary-600 transition-colors">
            <RefreshCw size={16} />
            <span>Làm mới</span>
          </button>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-8">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                <StatCard
                  icon={DollarSign}
                  label="Doanh thu cửa hàng (VNĐ)"
                  value={`${(stats.totalRevenue / 1000000).toFixed(1)}M`}
                  color="bg-violet-600 text-white border-violet-700"
                  sub="Tổng doanh thu"
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Đơn hàng hoàn thành"
                  value={stats.totalOrders.toLocaleString()}
                  color="bg-emerald-600 text-white border-emerald-700"
                  sub="Tổng đơn đã hoàn tất"
                />
                <StatCard
                  icon={Users}
                  label="Nhân viên cửa hàng"
                  value={stats.staffCount}
                  color="bg-primary-600 text-white border-primary-700"
                  sub="Thợ & nhân viên"
                />
              </div>

              {/* Biểu đồ doanh thu */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                <h2 className="font-bold text-foreground mb-6 flex items-center space-x-2">
                  <TrendingUp size={20} className="text-primary-600" />
                  <span>Doanh thu 12 tháng gần đây</span>
                </h2>
                <div className="flex items-end space-x-3 h-48">
                  {(stats.monthlySales || []).map((m, i) => {
                    const maxRevenue = Math.max(...(stats.monthlySales || []).map(x => x.revenue), 1);
                    const heightPct = Math.max((m.revenue / maxRevenue) * 100, m.orders > 0 ? 4 : 0);
                    const isCurrentMonth = i === (stats.monthlySales?.length ?? 0) - 1;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center space-y-1 group relative">
                        <div
                          className="w-full rounded-t-md transition-all duration-500"
                          style={{ height: `${heightPct}%`, background: isCurrentMonth ? '#f5c012' : '#0e2554' }}
                        />
                        <span className="text-xs text-slate-400">{m.label}</span>
                        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition bg-slate-800 text-white text-xs rounded-lg px-2 py-1 whitespace-nowrap z-10 pointer-events-none">
                          {m.orders} đơn · {Number(m.revenue).toLocaleString()}đ
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Đơn hàng gần đây */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                <h2 className="font-bold text-foreground mb-4 flex items-center space-x-2">
                  <Package size={20} className="text-accent-600" />
                  <span>Đơn hàng gần đây</span>
                </h2>
                {(stats.recentOrders || []).length === 0 ? (
                  <p className="text-center text-slate-400 py-8">Chưa có đơn hàng nào</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800">
                          <th className="text-left py-2 text-slate-500 font-medium">Mã</th>
                          <th className="text-left py-2 text-slate-500 font-medium">Khách hàng</th>
                          <th className="text-left py-2 text-slate-500 font-medium">Tổng tiền</th>
                          <th className="text-left py-2 text-slate-500 font-medium">Trạng thái</th>
                          <th className="text-left py-2 text-slate-500 font-medium">Ngày</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentOrders.map(order => (
                          <tr key={order.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                            <td className="py-3 font-mono text-xs text-slate-400">{order.id}</td>
                            <td className="py-3 font-medium">{order.customer_name}</td>
                            <td className="py-3 text-primary-600 font-semibold">{Number(order.total_price).toLocaleString()}đ</td>
                            <td className="py-3"><StatusBadge status={order.status} /></td>
                            <td className="py-3 text-slate-400 text-xs">{new Date(order.created_at).toLocaleDateString('vi-VN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* APPOINTMENTS TAB */}
          {activeTab === 'appointments' && (
            <StoreAppointments />
          )}
        </div>
      </main>
    </div>
  );
}

function StoreAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/store-manager/appointments')
      .then(res => setAppointments(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
      <div className="p-6 border-b border-slate-100 dark:border-slate-800">
        <h2 className="font-bold text-foreground flex items-center gap-2">
          <CalendarClock size={18} className="text-primary-600" />
          Lịch hẹn cửa hàng ({appointments.length})
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/50">
            <tr>
              <th className="text-left px-6 py-3 text-slate-500 font-medium">Khách hàng</th>
              <th className="text-left px-6 py-3 text-slate-500 font-medium">SĐT</th>
              <th className="text-left px-6 py-3 text-slate-500 font-medium">Dịch vụ</th>
              <th className="text-left px-6 py-3 text-slate-500 font-medium">Ngày hẹn</th>
              <th className="text-left px-6 py-3 text-slate-500 font-medium">Giờ</th>
              <th className="text-left px-6 py-3 text-slate-500 font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
            {appointments.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-400">Chưa có lịch hẹn nào</td></tr>
            ) : appointments.map(apt => (
              <tr key={apt.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4 font-medium">{apt.customer_name}</td>
                <td className="px-6 py-4 text-slate-500">{apt.customer_phone || '-'}</td>
                <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{apt.service_id}</td>
                <td className="px-6 py-4 text-slate-600">{new Date(apt.appointment_date).toLocaleDateString('vi-VN')}</td>
                <td className="px-6 py-4 text-slate-600">{apt.appointment_time?.slice(0, 5)}</td>
                <td className="px-6 py-4"><StatusBadge status={apt.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
