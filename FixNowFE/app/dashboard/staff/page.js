"use client";

import { motion } from 'framer-motion';
import { 
    Package, 
    ShoppingCart, 
    Calendar, 
    History, 
    TrendingUp, 
    Users, 
    AlertCircle,
    ArrowUpRight,
    Search
} from 'lucide-react';
import Link from 'next/link';

export default function StaffOverview() {
    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">XIN CHÀO, NHÂN VIÊN!</h1>
                    <p className="text-slate-500">Hôm nay cửa hàng của chúng ta thế nào?</p>
                </div>
                <div className="hidden sm:flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <button className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-primary-500/20">Hôm nay</button>
                    <button className="px-4 py-2 text-slate-500 text-sm font-medium">Tuần này</button>
                    <button className="px-4 py-2 text-slate-500 text-sm font-medium">Tháng này</button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Doanh thu', value: '2.450.000đ', icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-100', trend: '+12.5%' },
                    { label: 'Đơn hàng', value: '18', icon: ShoppingCart, color: 'text-primary-600', bg: 'bg-primary-100', trend: '+5' },
                    { label: 'Lịch hẹn mới', value: '7', icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-100', trend: '-2' },
                    { label: 'Khách hàng', value: '42', icon: Users, color: 'text-orange-600', bg: 'bg-orange-100', trend: '+8%' },
                ].map((stat, i) => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
                    >
                        <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} w-fit mb-4 group-hover:scale-110 transition-transform`}>
                            <stat.icon size={24} />
                        </div>
                        <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                        <div className="flex items-end justify-between mt-1">
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{stat.value}</h3>
                            <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.trend.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {stat.trend}
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Actions & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Shortcuts */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        Truy cập nhanh
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Link href="/dashboard/staff/pos" className="bg-gradient-to-br from-primary-600 to-indigo-700 p-6 rounded-3xl text-white shadow-xl shadow-primary-500/20 hover:scale-[1.02] transition-transform group">
                            <ShoppingCart size={32} className="mb-4 opacity-80" />
                            <h4 className="text-xl font-black mb-1">Máy POS / Thu ngân</h4>
                            <p className="text-primary-100 text-sm">Thanh toán linh kiện cho khách tại quầy.</p>
                            <ArrowUpRight size={24} className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                        <Link href="/dashboard/staff/inventory" className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-primary-500 transition-all group">
                            <Package size={32} className="mb-4 text-primary-600" />
                            <h4 className="text-xl font-black text-slate-900 dark:text-white mb-1">Quản lý kho</h4>
                            <p className="text-slate-500 text-sm">Kiểm tra tồn kho và nhập thêm linh kiện mới.</p>
                            <ArrowUpRight size={24} className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity text-primary-600" />
                        </Link>
                    </div>
                </div>

                {/* Notices */}
                <div className="space-y-4">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        Thông báo quan trọng
                    </h3>
                    <div className="space-y-3">
                        <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900 rounded-2xl flex gap-3">
                            <AlertCircle size={20} className="text-red-600 shrink-0" />
                            <div>
                                <p className="text-sm font-bold text-red-800 dark:text-red-400">Sản phẩm sắp hết hàng!</p>
                                <p className="text-xs text-red-600/80">Có 3 mặt hàng trong kho còn dưới 5 đơn vị. Vui lòng kiểm tra và nhập hàng.</p>
                            </div>
                        </div>
                        <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900 rounded-2xl flex gap-3">
                            <Calendar size={20} className="text-amber-600 shrink-0" />
                            <div>
                                <p className="text-sm font-bold text-amber-800 dark:text-amber-400">Lịch hẹn khách sắp đến</p>
                                <p className="text-xs text-amber-600/80">Khách hàng Nguyễn Văn A có lịch hẹn lúc 14:00 hôm nay. Đã chuẩn bị sẵn sàng?</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
