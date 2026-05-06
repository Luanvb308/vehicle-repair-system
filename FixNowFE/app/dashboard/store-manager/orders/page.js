"use client";

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { useRouter } from 'next/navigation';
import { 
    History, 
    Search, 
    Filter, 
    Calendar, 
    ChevronDown, 
    MoreHorizontal,
    ShoppingCart,
    CreditCard,
    Loader2,
    Eye,
    Edit,
    Trash2
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function StoreManagerOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const router = useRouter();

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

    const handleDeleteOrder = async (id) => {
        if (!confirm("Bạn có chắc chắn muốn xóa hóa đơn này? Thao tác này sẽ hoàn lại kho hàng.")) return;
        try {
            await api.delete(`/orders/${id}`);
            setOrders(orders.filter(o => o.id !== id));
            alert("Đã xóa hóa đơn thành công!");
        } catch (error) {
            alert(error.response?.data?.message || "Lỗi khi xóa hóa đơn");
        }
    };

    const filtered = orders.filter(o => 
        o.id.toString().includes(searchTerm) ||
        o.staff_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Lịch sử giao dịch</h1>
                    <p className="text-slate-500 font-medium text-sm">Danh sách các hóa đơn đã xuất tại chi nhánh.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4 px-4 shadow-sm">
                         <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-tighter leading-none">Doanh thu hôm nay</span>
                            <span className="text-sm font-black text-primary-600">
                                {orders
                                    .filter(o => new Date(o.created_at).toDateString() === new Date().toDateString())
                                    .reduce((acc, o) => acc + Number(o.total_price), 0)
                                    .toLocaleString()}đ
                            </span>
                         </div>
                    </div>
                    <button onClick={fetchOrders} className="bg-primary-600 text-white p-2.5 rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/20 active:scale-95">
                        <History size={20} />
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="relative flex-grow w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Tìm theo mã hóa đơn hoặc tên nhân viên..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm text-sm"
                    />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 text-slate-600 font-bold text-xs uppercase tracking-widest">
                        <Calendar size={16} />
                        Ngày
                    </button>
                    <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 text-slate-600 font-bold text-xs uppercase tracking-widest">
                        <Filter size={16} />
                        Lọc
                    </button>
                </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                            <tr>
                                <th className="px-6 py-5">Đơn hàng / Khách</th>
                                <th className="px-6 py-5">Nhân viên</th>
                                <th className="px-6 py-5">Thanh toán</th>
                                <th className="px-6 py-5">Tổng tiền</th>
                                <th className="px-6 py-5">Trạng thái</th>
                                <th className="px-6 py-5 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                             {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center">
                                        <Loader2 className="animate-spin mx-auto text-primary-600 mb-2" size={32} />
                                        <p className="text-slate-500 font-bold italic text-sm">Đang truy xuất lịch sử giao dịch...</p>
                                    </td>
                                </tr>
                             ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center text-slate-400 font-medium italic text-sm">
                                        Không tìm thấy giao dịch nào.
                                    </td>
                                </tr>
                             ) : filtered.map((o, idx) => {
                                let customerName = 'Khách lẻ';
                                try {
                                    if (o.customer_info) {
                                        const parsed = JSON.parse(o.customer_info);
                                        customerName = parsed.name || 'Khách lẻ';
                                    }
                                } catch (e) {}

                                return (
                                    <tr key={o.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-900 dark:text-white uppercase text-sm flex items-center gap-2">
                                                    <ShoppingCart size={14} className="text-primary-500" /> {o.order_code || `#${o.id}`}
                                                </span>
                                                <span className="text-[10px] text-slate-600 font-bold mt-1">
                                                    {customerName} - {new Date(o.created_at).toLocaleString('vi-VN')}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-800 flex items-center justify-center text-[10px] font-black text-primary-600">
                                                    {o.staff_name?.charAt(0) || 'S'}
                                                </div>
                                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{o.staff_name || 'Nhân viên'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-500">
                                                <CreditCard size={12} className="text-slate-400" />
                                                {o.payment_method === 'cash' ? 'Tiền mặt' : 'Ví MoMo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-black text-primary-600">
                                                {Number(o.total_price).toLocaleString()}đ
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-[10px] font-black uppercase tracking-tighter border border-primary-200">
                                                Đã thanh toán
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => router.push(`/dashboard/store-manager/pos?edit=${o.id}`)}
                                                    className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl hover:text-primary-600 transition-all"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteOrder(o.id)}
                                                    className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl hover:text-red-600 transition-all"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                             })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
