"use client";

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { 
    History, 
    Search, 
    Calendar, 
    CreditCard, 
    User, 
    MoreHorizontal,
    FileText,
    TrendingUp,
    Download,
    Loader2
} from 'lucide-react';

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await api.get('/orders');
            setOrders(response.data);
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setLoading(false);
        }
    };

    const filtered = orders.filter(o => 
        o.id.toString().includes(searchTerm) || 
        (o.staff_name && o.staff_name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const todayRevenue = orders
        .filter(o => new Date(o.created_at).toDateString() === new Date().toDateString())
        .reduce((sum, o) => sum + Number(o.total_price), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Lịch sử giao dịch</h1>
                    <p className="text-slate-500">Xem lại các hóa đơn đã thanh toán tại cửa hàng.</p>
                </div>
                <div className="bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900 p-4 rounded-2xl flex items-center gap-4">
                    <div className="p-3 bg-primary-600 rounded-xl text-white">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Doanh thu hôm nay</p>
                        <p className="text-xl font-black text-primary-600">{todayRevenue.toLocaleString()}đ</p>
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Tìm theo Mã đơn hoặc Nhân viên..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-300">
                    <Download size={18} />
                    <span>Xuất báo cáo</span>
                </button>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 text-sm uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Mã đơn</th>
                                <th className="px-6 py-4">Thời gian</th>
                                <th className="px-6 py-4">Tổng tiền</th>
                                <th className="px-6 py-4">Nhân viên lập</th>
                                <th className="px-6 py-4">Payment</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <Loader2 className="animate-spin mx-auto text-primary-600 mb-2" size={32} />
                                        <p className="text-slate-500">Đang tải lịch sử...</p>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                        Chưa có giao dịch nào được tìm thấy.
                                    </td>
                                </tr>
                            ) : filtered.map((o) => (
                                <tr key={o.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className="font-mono font-bold text-slate-400">#ORD-{o.id}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col text-sm">
                                            <span className="font-medium text-slate-900 dark:text-white">
                                                {new Date(o.created_at).toLocaleDateString('vi-VN')}
                                            </span>
                                            <span className="text-slate-500 text-xs">
                                                {new Date(o.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="font-black text-primary-600">
                                            {Number(o.total_price).toLocaleString()}đ
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                                                {o.staff_name?.[0] || 'S'}
                                            </div>
                                            <span className="text-sm text-slate-600 dark:text-slate-400">{o.staff_name || 'Hệ thống'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs font-medium uppercase text-slate-500 flex items-center gap-1">
                                            <CreditCard size={12} /> {o.payment_method}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                                            <FileText size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
