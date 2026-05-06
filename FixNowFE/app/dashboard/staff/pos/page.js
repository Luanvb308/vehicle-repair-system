"use client";

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { 
    Search, 
    Plus, 
    Minus, 
    Trash2, 
    ShoppingCart, 
    User, 
    Phone, 
    CreditCard,
    CheckCircle2,
    Loader2,
    Package,
    ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function POSPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [customer, setCustomer] = useState({ name: '', phone: '' });
    const [showSuccess, setShowSuccess] = useState(false);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products');
            setProducts(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (product) => {
        if (product.quantity <= 0) return alert("Hết hàng!");
        
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => 
                    item.id === product.id ? { ...item, cartQty: item.cartQty + 1 } : item
                );
            }
            return [...prev, { ...product, cartQty: 1 }];
        });
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(item => item.id !== productId));
    };

    const updateQty = (id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.cartQty + delta);
                if (newQty > item.quantity) {
                    alert("Không đủ hàng trong kho!");
                    return item;
                }
                return { ...item, cartQty: newQty };
            }
            return item;
        }));
    };

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.cartQty), 0);

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        
        try {
            setProcessing(true);
            const payload = {
                items: cart.map(i => ({ product_id: i.id, quantity: i.cartQty, price: i.price })),
                total_price: totalPrice,
                customer_name: customer.name,
                customer_phone: customer.phone
            };
            
            await api.post('/orders/pos', payload);
            setShowSuccess(true);
            setCart([]);
            setCustomer({ name: '', phone: '' });
            fetchProducts(); // Refresh stock
            
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (error) {
            alert(error.response?.data?.message || "Lỗi thanh toán");
        } finally {
            setProcessing(false);
        }
    };

    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.product_code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[600px]">
            {/* Cột Trái: Danh mục & Tìm kiếm */}
            <div className="flex-[3] flex flex-col gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col gap-4 shadow-sm">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Quét mã hoặc tìm tên linh kiện..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-auto pb-4 max-h-[70vh]">
                    {loading ? (
                        <p className="col-span-full text-center py-20 text-slate-500">Đang tải hàng hóa...</p>
                    ) : (
                        filtered.map(p => (
                            <motion.div 
                                key={p.id}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => addToCart(p)}
                                className={`bg-white dark:bg-slate-900 p-3 rounded-2xl border ${p.quantity === 0 ? 'opacity-50 border-slate-200 dark:border-slate-800 grayscale' : 'border-slate-200 dark:border-slate-800 hover:border-primary-500 hover:shadow-lg'} cursor-pointer transition-all flex flex-col gap-2 relative group`}
                            >
                                <div className="aspect-square bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden relative">
                                    {p.image ? (
                                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                                            <Package size={32} />
                                        </div>
                                    )}
                                    <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-white/90 dark:bg-slate-900/90 rounded-md text-[10px] font-mono font-bold text-slate-500">
                                        {p.product_code}
                                    </div>
                                    {p.quantity <= 5 && p.quantity > 0 && (
                                        <div className="absolute inset-x-0 bottom-0 bg-amber-500/90 text-white text-[10px] text-center font-bold py-0.5">
                                            SẮP HẾT: {p.quantity}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 dark:text-white line-clamp-2 leading-tight h-8 mb-1">{p.name}</h3>
                                    <p className="text-primary-600 font-bold text-base">{Number(p.price).toLocaleString()}đ</p>
                                </div>
                                <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center scale-0 group-hover:scale-100 transition-transform shadow-lg">
                                    <Plus size={14} />
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>

            {/* Cột Phải: Giỏ hàng & Thanh toán */}
            <div className="flex-[2] flex flex-col gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col flex-grow shadow-xl overflow-hidden min-h-[500px]">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-primary-50/30 dark:bg-primary-900/10">
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                            <ShoppingCart size={20} className="text-primary-600" />
                            Đơn hàng hiện tại
                        </div>
                        <span className="bg-primary-600 text-white text-xs px-2 py-0.5 rounded-full">{cart.length} món</span>
                    </div>

                    {/* Cart Items */}
                    <div className="flex-grow overflow-auto p-4 space-y-3 max-h-[400px]">
                        {cart.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 py-20 opacity-50">
                                <ShoppingCart size={48} className="mb-4" />
                                <p className="font-medium">Chưa có linh kiện nào</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 group relative">
                                    <div className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex-shrink-0">
                                        <img src={item.image} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate pr-6">{item.name}</h4>
                                        <p className="text-xs text-primary-600 font-bold">{Number(item.price).toLocaleString()}đ</p>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-lg p-1 border border-slate-100 dark:border-slate-800 shadow-sm">
                                        <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors">
                                            <Minus size={14} />
                                        </button>
                                        <span className="w-6 text-center text-sm font-bold">{item.cartQty}</span>
                                        <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors text-primary-600">
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                    <button 
                                        onClick={() => removeFromCart(item.id)}
                                        className="absolute -top-1 -right-1 p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full text-red-500 shadow-sm scale-0 group-hover:scale-100 transition-transform"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Customer & Total */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-200 dark:border-slate-800 space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                <input 
                                    type="text" 
                                    placeholder="Tên khách"
                                    value={customer.name}
                                    onChange={(e) => setCustomer({...customer, name: e.target.value})}
                                    className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-primary-500"
                                />
                            </div>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                <input 
                                    type="text" 
                                    placeholder="SĐT"
                                    value={customer.phone}
                                    onChange={(e) => setCustomer({...customer, phone: e.target.value})}
                                    className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-primary-500"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-slate-500 text-sm">
                                <span>Tạm tính:</span>
                                <span>{totalPrice.toLocaleString()}đ</span>
                            </div>
                            <div className="flex justify-between items-end border-t border-slate-200 dark:border-slate-700 pt-2">
                                <span className="font-bold text-slate-900 dark:text-white uppercase">Tổng thanh toán:</span>
                                <span className="text-2xl font-black text-primary-600">{totalPrice.toLocaleString()}đ</span>
                            </div>
                        </div>

                        <button 
                            onClick={handleCheckout}
                            disabled={cart.length === 0 || processing}
                            className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-black text-lg transition-all shadow-lg ${
                                cart.length > 0 
                                ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-primary-500/20 active:scale-[0.98]' 
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                            }`}
                        >
                            {processing ? (
                                <Loader2 size={24} className="animate-spin" />
                            ) : (
                                <>
                                    <CreditCard size={24} />
                                    THANH TOÁN
                                    <ArrowRight size={24} className="ml-1 opacity-50" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Success Animation */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-6"
                    >
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl text-center shadow-2xl flex flex-col items-center gap-4 max-w-sm w-full">
                            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                <CheckCircle2 size={48} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Thanh toán xong!</h2>
                                <p className="text-slate-500">Hóa đơn đã được lưu và kho đã cập nhật.</p>
                            </div>
                            <button onClick={() => setShowSuccess(false)} className="w-full py-3 bg-slate-900 dark:bg-slate-800 text-white rounded-xl font-bold">
                                ĐÓNG
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
