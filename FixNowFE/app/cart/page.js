'use client';

import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import api from '@/services/api';

const CartPage = () => {
    const { cart, loading, updateQuantity, removeItem, cartTotal, clearCart } = useCart();
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    const handleMoMoPayment = async () => {
        try {
            setIsCheckingOut(true);
            const res = await api.post('/momo/payment');
            if (res.data && res.data.payUrl) {
                window.location.href = res.data.payUrl;
            }
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Lỗi khi khởi tạo thanh toán MoMo');
        } finally {
            setIsCheckingOut(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!cart || cart.items.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
                <div className="bg-white p-12 rounded-[32px] shadow-xl border border-slate-100 text-center max-w-md w-full">
                    <div className="bg-primary-50 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
                        <ShoppingBag className="text-primary-600 w-12 h-12" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 mb-4 uppercase tracking-tighter">Giỏ hàng trống</h2>
                    <p className="text-slate-500 mb-10 font-medium">Bạn chưa thêm sản phẩm nào vào giỏ hàng. Hãy khám phá các phụ kiện xe máy của chúng tôi!</p>
                    <Link href="/" className="inline-flex items-center justify-center w-full bg-primary-600 text-white font-black py-4 px-8 rounded-full hover:bg-primary-700 transition-all shadow-lg hover:shadow-primary-500/20 gap-2 uppercase tracking-wider">
                        Tiếp tục mua sắm
                        <ArrowRight size={20} />
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-50 pt-44 pb-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-black text-slate-900 mb-10 uppercase tracking-tighter">Giỏ hàng của bạn</h1>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* List Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.items.map((item) => (
                            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.01]">
                                <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                    <img 
                                        src={item.image || 'https://via.placeholder.com/150'} 
                                        alt={item.name} 
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                
                                <div className="flex-grow">
                                    <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{item.name}</h3>
                                    <p className="text-primary-600 font-black mt-1 text-xl">
                                        {item.price.toLocaleString('vi-VN')} đ
                                    </p>
                                    
                                    <div className="flex items-center gap-3 mt-3">
                                        <button 
                                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <span className="font-semibold text-gray-900 w-8 text-center">{item.quantity}</span>
                                        <button 
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => removeItem(item.id)}
                                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Summary Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-2xl shadow-sm sticky top-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 border-bottom pb-4 border-gray-100">Tổng quan đơn hàng</h2>
                            
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Tạm tính ({cart.items.length} mặt hàng)</span>
                                    <span>{cartTotal.toLocaleString('vi-VN')} đ</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Phí vận chuyển</span>
                                    <span className="text-green-500 font-medium">Miễn phí</span>
                                </div>
                                <div className="pt-4 border-t border-gray-100 flex justify-between">
                                    <span className="text-lg font-bold text-gray-900">Tổng cộng</span>
                                    <span className="text-xl font-black text-primary-600">
                                        {cartTotal.toLocaleString('vi-VN')} đ
                                    </span>
                                </div>
                            </div>
                            
                            <div className="flex flex-col gap-3">
                                <button 
                                    onClick={handleMoMoPayment}
                                    disabled={isCheckingOut}
                                    className="w-full flex justify-center items-center gap-2 bg-[#A50064] text-white font-bold py-4 px-6 rounded-xl hover:bg-[#80004c] transition-all hover:shadow-lg active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none"
                                >
                                    {isCheckingOut ? <><Loader2 className="animate-spin" size={20} /> Đang xử lý...</> : 'Thanh toán qua MoMo'}
                                </button>
                            </div>
                            
                            <p className="text-xs text-gray-400 text-center mt-4 uppercase tracking-wider font-medium">
                                Bảo mật & An toàn 100%
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
