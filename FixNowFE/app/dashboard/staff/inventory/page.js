"use client";

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { 
    Search, 
    Plus, 
    Edit, 
    Trash2, 
    AlertTriangle,
    CheckCircle2,
    Loader2,
    Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function InventoryPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');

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
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Quản lý kho hàng</h1>
                    <p className="text-slate-500">Xem và cập nhật số lượng linh kiện trong kho.</p>
                </div>
                <button 
                    disabled
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl transition-all shadow-lg shadow-primary-500/20 opacity-50 cursor-not-allowed"
                >
                    <Plus size={20} />
                    <span>Thêm linh kiện</span>
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 text-sm">Tổng mặt hàng</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{products.length}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 text-sm">Hết hàng / Sắp hết</p>
                    <p className="text-2xl font-bold text-red-600">{products.filter(p => p.quantity <= 5).length}</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500 text-sm">Tổng số lượng</p>
                    <p className="text-2xl font-bold text-primary-600">{products.reduce((acc, p) => acc + p.quantity, 0)}</p>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Tìm kiếm theo tên hoặc mã sản phẩm..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                        <Filter size={18} />
                        <span>Bộ lọc</span>
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 text-sm uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Sản phẩm</th>
                                <th className="px-6 py-4">Mã</th>
                                <th className="px-6 py-4">Giá</th>
                                <th className="px-6 py-4">Tồn kho</th>
                                <th className="px-6 py-4">Trạng thái</th>
                                <th className="px-6 py-4 text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <Loader2 className="animate-spin mx-auto text-primary-600 mb-2" size={32} />
                                        <p className="text-slate-500">Đang tải danh sách...</p>
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <AlertTriangle className="mx-auto text-slate-400 mb-2" size={32} />
                                        <p className="text-slate-500">Không tìm thấy sản phẩm nào.</p>
                                    </td>
                                </tr>
                            ) : filteredProducts.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            {p.image ? (
                                                <img src={p.image} className="w-10 h-10 rounded-lg object-cover" alt={p.name} />
                                            ) : (
                                                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600 font-bold">
                                                    {p.name[0]}
                                                </div>
                                            )}
                                            <div className="flex flex-col">
                                                <span className="font-medium text-slate-900 dark:text-white line-clamp-1">{p.name}</span>
                                                <span className="text-xs text-slate-500">Category ID: {p.category_id}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-mono text-slate-600 dark:text-slate-400">
                                        {p.product_code}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                                        {Number(p.price).toLocaleString()}đ
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`font-bold ${p.quantity <= 5 ? 'text-red-600' : 'text-slate-900 dark:text-white'}`}>
                                            {p.quantity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {p.quantity === 0 ? (
                                            <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">Hết hàng</span>
                                        ) : p.quantity <= 10 ? (
                                            <span className="px-2 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">Sắp hết</span>
                                        ) : (
                                            <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">Sẵn sàng</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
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
