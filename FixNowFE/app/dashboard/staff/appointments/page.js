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
    ChevronDown,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_LABELS = {
    'pending': { label: 'Chờ xác nhận', color: 'bg-amber-100 text-amber-700 border-amber-200' },
    'confirmed': { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    'completed': { label: 'Hoàn thành', color: 'bg-green-100 text-green-700 border-green-200' },
    'cancelled': { label: 'Đã hủy', color: 'bg-red-100 text-red-700 border-red-200' },
};

export default function AppointmentsPage() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const response = await api.get('/appointments/admin');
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
            // Refresh list
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.message || "Lỗi cập nhật trạng thái");
        }
    };

    const filtered = appointments.filter(a => 
        a.plate_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.user_id.toString().includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Lịch đặt sửa xe</h1>
                <p className="text-slate-500">Xem danh sách khách hàng đã đặt lịch hẹn trực tuyến.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Tìm kiếm theo biển số xe..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    />
                </div>
                <button onClick={fetchAppointments} className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                    Làm mới
                </button>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 text-sm uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Thời gian</th>
                                <th className="px-6 py-4">Khách hàng / Biển số</th>
                                <th className="px-6 py-4">Dịch vụ</th>
                                <th className="px-6 py-4">Trạng thái</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center">
                                        <Loader2 className="animate-spin mx-auto text-primary-600 mb-2" size={32} />
                                        <p className="text-slate-500">Đang tải lịch hẹn...</p>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                        Không có lịch hẹn nào.
                                    </td>
                                </tr>
                            ) : filtered.map((a) => (
                                <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-900 dark:text-white">
                                                {new Date(a.appointment_date).toLocaleDateString('vi-VN')}
                                            </span>
                                            <span className="text-sm text-slate-500 flex items-center gap-1">
                                                <Clock size={12} /> {a.appointment_time.substring(0, 5)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                                                <User size={14} className="text-slate-400" /> User #{a.user_id}
                                            </span>
                                            <span className="text-sm text-primary-600 font-mono font-bold">
                                                {a.plate_number || 'Chưa rõ BS'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                                            {a.service_id}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${STATUS_LABELS[a.status]?.color}`}>
                                            {STATUS_LABELS[a.status]?.label}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {a.status === 'pending' && (
                                                <button 
                                                    onClick={() => updateStatus(a.id, 'confirmed')}
                                                    className="px-3 py-1 bg-primary-600 text-white text-xs rounded-lg hover:bg-primary-700 transition-colors"
                                                >
                                                    Xác nhận
                                                </button>
                                            )}
                                            <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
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
        </div>
    );
}
