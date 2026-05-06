"use client";

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { 
    Search, 
    Plus, 
    Edit, 
    Trash2, 
    AlertTriangle,
    Loader2,
    Filter
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function StoreManagerInventoryPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await api.get('/products');
            setProducts(response.data);
        } catch (error) {
            console.error("Error fetching products:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.product_code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Quản lý kho hàng</h1>
                    <p className="text-slate-500 font-medium text-sm">Xem và kiểm soát số lượng linh kiện tại chi nhánh.</p>
                </div>
                <button 
                    onClick={() => alert("Chức năng cập nhật kho dành cho quản lý đang được đồng bộ. Vui lòng sử dụng POS để cập nhật.")}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl transition-all shadow-lg shadow-primary-500/20 active:scale-95"
                >
                    <Plus size={20} />
                    <span className="font-bold text-sm">Cập nhật kho</span>
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Tổng mặt hàng</p>
                    <p className="text-3xl font-black text-slate-900 dark:text-white">{products.length}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Cần nhập thêm</p>
                    <p className="text-3xl font-black text-red-600">{products.filter(p => p.quantity <= 5).length}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Giá trị tồn kho</p>
                    <p className="text-3xl font-black text-primary-600">
                        {(products.reduce((acc, p) => acc + (p.price * p.quantity), 0) / 1000000).toFixed(1)}M
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Tìm mã hoặc tên linh kiện..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm"
                />
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                            <tr>
                                <th className="px-6 py-5">Sản phẩm</th>
                                <th className="px-6 py-5">Mã code</th>
                                <th className="px-6 py-5">Đơn giá</th>
                                <th className="px-6 py-5">Tồn thực tế</th>
                                <th className="px-6 py-5">Trạng thái</th>
                                <th className="px-6 py-5 text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center">
                                        <Loader2 className="animate-spin mx-auto text-primary-600 mb-2" size={32} />
                                        <p className="text-slate-500 font-bold italic">Đang đồng bộ dữ liệu kho...</p>
                                    </td>
                                </tr>
                            ) : filteredProducts.map((p, idx) => (
                                <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                                                {p.image ? (
                                                    <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-slate-300 font-bold">
                                                        {p.name[0]}
                                                    </div>
                                                )}
                                            </div>
                                            <span className="font-bold text-slate-800 dark:text-white line-clamp-1">{p.name || '-'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-xs font-mono font-bold text-slate-500 uppercase">
                                        {p.product_code || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 font-black text-primary-600">
                                        {Number(p.price).toLocaleString()}đ
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-sm font-black ${p.quantity <= 5 ? 'text-red-600 animate-pulse' : 'text-slate-900 dark:text-white'}`}>
                                            {p.quantity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {p.quantity === 0 ? (
                                            <span className="px-2 py-0.5 rounded-lg bg-red-100 text-red-700 text-[10px] font-black uppercase">Ngừng bán</span>
                                        ) : p.quantity <= 10 ? (
                                            <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-700 text-[10px] font-black uppercase">Sắp hết</span>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded-lg bg-primary-50 text-primary-700 text-[10px] font-black uppercase">Ổn định</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 text-slate-400 hover:text-primary-600 transition-colors">
                                                <Edit size={18} />
                                            </button>
                                            <button className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                                                <Trash2 size={18} />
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
