"use client";

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { 
    Search, 
    UserPlus, 
    Edit, 
    Trash2, 
    CheckCircle2,
    XCircle,
    Loader2,
    Mail,
    Phone,
    Shield
} from 'lucide-react';
import { motion } from 'framer-motion';

function StatusBadge({ status }) {
    const map = {
        active: { text: 'Hoạt động', cls: 'bg-green-100 text-green-700' },
        suspended: { text: 'Tạm khóa', cls: 'bg-red-100 text-red-700' },
    };
    const { text, cls } = map[status] || { text: status, cls: 'bg-slate-100 text-slate-700' };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cls}`}>{text}</span>;
}

export default function StaffManagementPage() {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchStaff();
    }, []);

    const fetchStaff = async () => {
        try {
            setLoading(true);
            // Backend getAllUsers now filters by store_id for store_manager
            const response = await api.get('/users');
            // We only want staff and mobile_technicians
            const filtered = response.data.filter(u => ['staff', 'mobile_technician'].includes(u.role));
            setStaff(filtered);
        } catch (error) {
            console.error("Error fetching staff:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (user) => {
        const newStatus = user.status === 'active' ? 'suspended' : 'active';
        try {
            await api.put(`/users/${user.id}/status`, { status: newStatus });
            setStaff(staff.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
        } catch (error) {
            alert("Lỗi khi cập nhật trạng thái");
        }
    };

    const filteredStaff = staff.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Quản lý nhân sự chi nhánh</h1>
                    <p className="text-slate-500 font-medium text-sm">Danh sách nhân viên & thợ sửa xe thuộc cửa hàng của bạn.</p>
                </div>
                <button 
                    onClick={() => alert("Chức năng thêm nhân viên mới đang được phát triển. Vui lòng liên hệ Admin.")}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl transition-all shadow-lg shadow-primary-500/20 active:scale-95"
                >
                    <UserPlus size={20} />
                    <span className="font-bold text-sm">Thêm nhân sự</span>
                </button>
            </div>

            {/* Controls */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Tìm theo tên hoặc email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm"
                />
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full py-20 text-center">
                        <Loader2 className="animate-spin mx-auto text-primary-600 mb-2" size={32} />
                        <p className="text-slate-500 font-bold">Đang tải danh sách nhân sự...</p>
                    </div>
                ) : filteredStaff.length === 0 ? (
                    <div className="col-span-full py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
                        <p className="text-slate-500">Chưa có nhân viên nào trong danh sách.</p>
                    </div>
                ) : filteredStaff.map((s, idx) => (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        key={s.id}
                        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-black text-xl">
                                    {s.name[0]}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1">{s.name}</h3>
                                    <div className="flex items-center gap-1 text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-slate-500 font-bold uppercase tracking-widest mt-1">
                                        <Shield size={10} />
                                        {s.role === 'mobile_technician' ? 'Thợ lưu động' : 'Nhân viên'}
                                    </div>
                                </div>
                            </div>
                            <StatusBadge status={s.status} />
                        </div>

                        <div className="space-y-2 mb-6">
                            <div className="flex items-center gap-2 text-xs text-slate-500 italic">
                                <Mail size={12} className="shrink-0" />
                                <span className="truncate">{s.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500 italic">
                                <Phone size={12} className="shrink-0" />
                                <span>{s.phone || 'Chưa cập nhật'}</span>
                            </div>
                        </div>

                        <div className="flex gap-2 pt-4 border-t border-slate-50 dark:border-slate-800">
                            <button 
                                onClick={() => handleToggleStatus(s)}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-bold transition-all ${
                                    s.status === 'active' 
                                    ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' 
                                    : 'bg-green-50 text-green-600 hover:bg-green-100'
                                }`}
                            >
                                {s.status === 'active' ? <XCircle size={14} /> : <CheckCircle2 size={14} />}
                                {s.status === 'active' ? 'TẠM KHÓA' : 'MỞ KHÓA'}
                            </button>
                            <button 
                                onClick={() => alert("Vui lòng liên hệ Admin để thay đổi thông tin nhân sự.")}
                                className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-xl hover:text-emerald-600 transition-colors"
                            >
                                <Edit size={18} />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
