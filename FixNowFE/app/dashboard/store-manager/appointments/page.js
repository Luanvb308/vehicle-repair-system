"use client";

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { 
    Calendar as CalendarIcon, 
    Clock, 
    User, 
    CheckCircle2, 
    XCircle, 
    MoreHorizontal,
    Search,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_LABELS = {
    'pending': { label: 'Chờ xác nhận', color: 'bg-amber-100 text-amber-700 border-amber-200' },
    'confirmed': { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    'completed': { label: 'Hoàn thành', color: 'bg-green-100 text-green-700 border-green-200' },
    'cancelled': { label: 'Đã hủy', color: 'bg-red-100 text-red-700 border-red-200' },
};

export default function StoreManagerAppointmentsPage() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            // Use the specific store-manager API which filters by branch
            const response = await api.get('/store-manager/appointments');
            setAppointments(response.data);
        } catch (error) {
            console.error("Error fetching appointments:", error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            await api.put(`/appointments/${id}/status`, { status: newStatus });
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.message || "Lỗi cập nhật trạng thái");
        }
    };

    const filtered = appointments.filter(a => 
        a.plate_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.id.toString().includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Lịch hẹn dịch vụ</h1>
                    <p className="text-slate-500 font-medium text-sm">Danh sách khách hàng đặt lịch sửa xe tại chi nhánh của bạn.</p>
                </div>
                <button onClick={fetchAppointments} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl transition-all shadow-lg shadow-primary-500/20 active:scale-95">
                    <span className="font-bold text-sm">Làm mới dữ liệu</span>
                </button>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Tìm theo biển số, tên khách hoặc mã lịch hẹn..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm"
                />
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                            <tr>
                                <th className="px-6 py-5">Ngày đặt / Giờ</th>
                                <th className="px-6 py-5">Khách hàng / Biển số</th>
                                <th className="px-6 py-5">Dịch vụ yêu cầu</th>
                                <th className="px-6 py-5">Trạng thái</th>
                                <th className="px-6 py-5 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center">
                                        <Loader2 className="animate-spin mx-auto text-primary-600 mb-2" size={32} />
                                        <p className="text-slate-500 font-bold italic">Đang tải lịch hẹn chi nhánh...</p>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center text-slate-400 font-medium italic">
                                        Không tìm thấy lịch hẹn nào tương ứng.
                                    </td>
                                </tr>
                            ) : filtered.map((a, idx) => (
                                <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-black text-slate-900 dark:text-white uppercase text-sm">
                                                {new Date(a.appointment_date).toLocaleDateString('vi-VN')}
                                            </span>
                                            <span className="text-xs text-slate-500 flex items-center gap-1 font-bold">
                                                <Clock size={12} className="text-primary-500" /> {a.appointment_time.substring(0, 5)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                <User size={14} className="text-slate-400" /> {a.customer_name || `Khách #${a.user_id}`}
                                            </span>
                                            <span className="text-[10px] text-primary-600 font-black tracking-widest uppercase">
                                                {a.plate_number || 'CHƯA RÕ BIỂN SỐ'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-xl text-slate-600 dark:text-slate-300">
                                            {a.service_id || 'Sửa chữa chung'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${STATUS_LABELS[a.status]?.color}`}>
                                            {STATUS_LABELS[a.status]?.label}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {a.status === 'pending' && (
                                                <>
                                                    <button 
                                                        onClick={() => updateStatus(a.id, 'confirmed')}
                                                        className="px-4 py-1.5 bg-primary-600 text-white text-[10px] font-black uppercase rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-500/20 shadow-sm"
                                                    >
                                                        Xác nhận
                                                    </button>
                                                    <button 
                                                        onClick={() => {
                                                            if (window.confirm('Bạn có chắc chắn muốn hủy lịch hẹn này?')) {
                                                                updateStatus(a.id, 'cancelled');
                                                            }
                                                        }}
                                                        className="px-4 py-1.5 bg-red-100 text-red-600 border border-red-200 text-[10px] font-black uppercase rounded-xl hover:bg-red-200 transition-all shadow-sm"
                                                    >
                                                        Từ chối
                                                    </button>
                                                </>
                                            )}
                                            <button 
                                                onClick={() => setSelectedAppointment(a)}
                                                className="p-2 text-slate-400 hover:text-primary-600 transition-colors"
                title="Xem chi tiết"
                                            >
                                                <MoreHorizontal size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <AnimatePresence>
                {selectedAppointment && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 w-full max-w-lg shadow-2xl relative overflow-hidden"
                        >
                            <button 
                                onClick={() => setSelectedAppointment(null)}
                                className="absolute top-4 right-4 p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                            >
                                <XCircle size={24} />
                            </button>

                            <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-5">
                                <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 font-bold text-xl uppercase">
                                    {selectedAppointment.customer_name?.charAt(0) || 'U'}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedAppointment.customer_name || 'Khách hàng ẩn'}</h3>
                                    <p className="text-sm font-medium text-slate-500">Người đặt lịch</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Số điện thoại</p>
                                        <p className="font-bold text-slate-900 dark:text-white select-all">{selectedAppointment.customer_phone || 'Không cung cấp'}</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Email</p>
                                        <p className="font-bold text-slate-900 dark:text-white select-all">{selectedAppointment.customer_email || 'Không cung cấp'}</p>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Ngày giờ</p>
                                        <p className="font-bold text-slate-900 dark:text-white">
                                            {new Date(selectedAppointment.appointment_date).toLocaleDateString('vi-VN')} <br/>
                                            {selectedAppointment.appointment_time.substring(0, 5)}
                                        </p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Biển số xe</p>
                                        <p className="font-bold text-slate-900 dark:text-white uppercase tracking-widest">{selectedAppointment.plate_number || 'N/A'}</p>
                                    </div>
                                </div>

                                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Dịch vụ yêu cầu</p>
                                    <p className="font-bold text-slate-900 dark:text-white">{selectedAppointment.service_id}</p>
                                </div>

                                {selectedAppointment.note && (
                                    <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/50 p-4 rounded-2xl">
                                        <p className="text-xs text-amber-600 font-bold uppercase tracking-wider mb-1">Ghi chú từ khách</p>
                                        <p className="text-sm font-medium text-amber-900 dark:text-amber-200">{selectedAppointment.note}</p>
                                    </div>
                                )}
                            </div>

                            <button 
                                onClick={() => setSelectedAppointment(null)}
                                className="mt-8 w-full py-4 bg-slate-900 dark:bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                            >
                                Đóng
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
