"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
    Package, 
    ShoppingCart, 
    Calendar, 
    Users, 
    AlertCircle,
    ArrowUpRight,
    TrendingUp,
    Store,
    RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import api from '@/services/api';

export default function StoreManagerOverview() {
    const [manager, setManager] = useState(null);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = sessionStorage.getItem('user');
        if (stored) {
            setManager(JSON.parse(stored));
        }
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await api.get('/store-manager/stats');
            setStats(res.data);
        } catch (error) {
            console.error("Failed to fetch store manager stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="h-96 flex items-center justify-center">
                <RefreshCw size={32} className="animate-spin text-primary-600" />
            </div>
        );
    }

    const statCards = [
        { label: 'Doanh thu', value: stats ? `${Number(stats.totalRevenue).toLocaleString()}đ` : '0đ', icon: TrendingUp, color: 'text-primary-600', bg: 'bg-primary-50', trend: '+0%' },
        { label: 'Đơn hàng', value: stats ? stats.totalOrders.toString() : '0', icon: ShoppingCart, color: 'text-primary-600', bg: 'bg-primary-50', trend: '+0' },
        { label: 'Nhân viên', value: stats ? stats.staffCount.toString() : '0', icon: Users, color: 'text-primary-600', bg: 'bg-primary-50', trend: '+0' },
        { label: 'Lịch hẹn', value: stats ? (stats.recentOrders?.length || 0).toString() : '0', icon: Calendar, color: 'text-accent-600', bg: 'bg-accent-50', trend: 'Mới' },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
                        XIN CHÀO, {manager?.name?.split(' ')[0] || 'QUẢN LÝ'}!
                    </h1>
                    <p className="text-slate-500 font-medium">Báo cáo hoạt động chi nhánh: <span className="text-primary-600 font-bold">{stats?.store?.name || manager?.store_name}</span></p>
                </div>
                <div className="hidden sm:flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <button className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-primary-500/20">Tổng hợp</button>
                    <button onClick={fetchStats} className="px-4 py-2 text-slate-500 hover:text-primary-600 transition-colors">
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-navy hover:shadow-xl transition-all relative overflow-hidden group hover:-translate-y-1"
                    >
                        <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} w-fit mb-4 group-hover:scale-110 transition-transform`}>
                            <stat.icon size={24} />
                        </div>
                        <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                        <div className="flex items-end justify-between mt-1">
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{stat.value}</h3>
                            <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.trend.startsWith('+') || stat.trend === 'Mới' ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                                {stat.trend}
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Main Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Truy cập nhanh</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Link href="/dashboard/store-manager/pos" className="bg-gradient-to-br from-emerald-600 to-teal-700 p-6 rounded-3xl text-white shadow-xl shadow-emerald-500/20 hover:scale-[1.02] transition-transform group relative">
                                <ShoppingCart size={32} className="mb-4 opacity-80" />
                                <h4 className="text-xl font-black mb-1">Máy POS</h4>
                                <p className="text-emerald-100 text-sm">Quản lý bán hàng trực tiếp tại quầy.</p>
                                <ArrowUpRight size={24} className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Link>
                            <Link href="/dashboard/store-manager/inventory" className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all group relative">
                                <Package size={32} className="mb-4 text-emerald-600" />
                                <h4 className="text-xl font-black text-slate-900 dark:text-white mb-1">Kiểm kho</h4>
                                <p className="text-slate-500 text-sm">Theo dõi tồn kho linh kiện cửa hàng.</p>
                                <ArrowUpRight size={24} className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-600" />
                            </Link>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Biểu đồ doanh thu</h3>
                            <button className="text-xs text-emerald-600 font-bold hover:underline">Xem báo cáo chi tiết</button>
                        </div>
                        <div className="flex items-end space-x-3 h-48">
                            {(stats?.monthlySales || []).map((m, i) => {
                                const maxRevenue = Math.max(...(stats.monthlySales || []).map(x => x.revenue), 1);
                                const heightPct = Math.max((m.revenue / maxRevenue) * 100, m.orders > 0 ? 4 : 0);
                                const isCurrentMonth = i === (stats.monthlySales?.length ?? 0) - 1;
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center space-y-1 group relative">
                                        <div
                                            className="w-full rounded-t-lg transition-all duration-500"
                                            style={{ height: `${heightPct}%`, background: isCurrentMonth ? '#10b981' : '#e2e8f0' }}
                                        />
                                        <span className="text-[10px] text-slate-400 font-bold uppercase">{m.label}</span>
                                        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition bg-slate-800 text-white text-[10px] font-bold rounded-lg px-2 py-1 whitespace-nowrap z-10 pointer-events-none">
                                            {Number(m.revenue).toLocaleString()}đ
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Hoạt động chi nhánh</h3>
                    <div className="space-y-4">
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900 rounded-3xl flex gap-3">
                            <Store size={20} className="text-emerald-600 shrink-0" />
                            <div>
                                <p className="text-sm font-bold text-emerald-800 dark:text-emerald-400">Trạng thái cửa hàng</p>
                                <p className="text-xs text-emerald-600/80">Cửa hàng đang hoạt động bình thường trên hệ thống.</p>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                             <div className="flex items-center gap-3 mb-4">
                                <Users size={20} className="text-indigo-600" />
                                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase">Nhân sự gần đây</h4>
                             </div>
                             <div className="space-y-3">
                                {stats?.recentOrders?.slice(0, 3).map((job, idx) => (
                                    <div key={idx} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                                            {job.customer_name?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-900 dark:text-white">{job.customer_name}</p>
                                            <p className="text-[10px] text-slate-500">Đơn hàng {Number(job.total_price).toLocaleString()}đ</p>
                                        </div>
                                    </div>
                                ))}
                             </div>
                             <Link href="/dashboard/store-manager/staff" className="mt-4 block text-center py-2 border border-slate-100 dark:border-slate-800 rounded-xl text-[10px] font-bold text-slate-400 hover:bg-slate-50 transition-colors uppercase tracking-widest">
                                Quản lý nhân sự
                             </Link>
                        </div>
                        
                        <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900 rounded-3xl flex gap-3">
                            <AlertCircle size={20} className="text-amber-600 shrink-0" />
                            <div>
                                <p className="text-sm font-bold text-amber-800 dark:text-amber-400">Thông báo</p>
                                <p className="text-xs text-amber-600/80">Vui lòng kiểm tra báo cáo doanh thu cuối ngày trước khi đóng cửa.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
