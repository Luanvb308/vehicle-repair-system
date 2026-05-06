"use client";

import { useState, useEffect } from 'react';
import api from '@/services/api';
import {
    Search,
    Plus,
    Minus,
    Trash2,
    ShoppingCart,
    User as UserIcon,
    Phone,
    CreditCard,
    CheckCircle2,
    Loader2,
    Package,
    ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StoreManagerPOSPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [customer, setCustomer] = useState({ name: '', phone: '' });
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [receivedAmount, setReceivedAmount] = useState('');
    const [note, setNote] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [showSuccess, setShowSuccess] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [editingOrderId, setEditingOrderId] = useState(null);
    const [lastCreatedOrder, setLastCreatedOrder] = useState(null);
    const [store, setStore] = useState(null);
    const [momoOrder, setMomoOrder] = useState(null); // { payUrl, orderId, orderCode }
    const [momoLoading, setMomoLoading] = useState(false);
    const [momoPolling, setMomoPolling] = useState(false);

    useEffect(() => {
        const userData = JSON.parse(sessionStorage.getItem('user') || '{}');
        if (userData.store) {
            setStore(userData.store);
        }

        fetchProducts();
        const urlParams = new URLSearchParams(window.location.search);
        const editId = urlParams.get('edit');
        if (editId) {
            loadOrderForEdit(editId);
        }
    }, []);

    // Tự động tạo đơn MoMo khi chọn phương thức wallet
    // Đã gỡ bỏ tự động tạo đơn MoMo để chờ người dùng nhấn nút thanh toán

    // Polling trạng thái MoMo khi đang hiện QR
    useEffect(() => {
        let interval;
        if (momoOrder && paymentMethod === 'wallet' && !showSuccess) {
            setMomoPolling(true);
            interval = setInterval(() => {
                checkMomoStatusSilent();
            }, 5000); // Mỗi 5s check 1 lần
        } else {
            setMomoPolling(false);
        }
        return () => clearInterval(interval);
    }, [momoOrder, paymentMethod, showSuccess]);

    const generateQRCode = () => {
        if (paymentMethod === 'wallet' && momoOrder) {
            // Ưu tiên qrCodeUrl (chuỗi dữ liệu chuyên dụng cho App MoMo)
            const qrData = momoOrder.qrCodeUrl || momoOrder.payUrl;
            if (qrData) {
                return `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(qrData)}`;
            }
        }

        if (!store?.bank_info?.bank_id || !store?.bank_info?.bank_account) {
            return "https://placehold.co/400x400/f8fafc/020617?text=Chưa+cấu+hình+ngân+hàng";
        }

        // VietQR Format
        const bankId = store.bank_info.bank_id;
        const accountNo = store.bank_info.bank_account;
        const amount = totalPrice;
        const info = `FixNow POS Order ${new Date().getTime()}`;
        const name = encodeURIComponent(store.bank_info.bank_owner || '');

        return `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${name}`;
    };


    const loadOrderForEdit = async (id) => {
        try {
            setLoading(true);
            const response = await api.get(`/orders/${id}`);
            const order = response.data;
            if (order) {
                setEditingOrderId(id);
                setCustomer({
                    name: JSON.parse(order.customer_info)?.name || '',
                    phone: JSON.parse(order.customer_info)?.phone || ''
                });
                setPaymentMethod(order.payment_method);
                setNote(order.note || '');

                const cartItems = order.items.map(item => ({
                    id: item.product_id,
                    name: item.product_name,
                    price: item.price,
                    image: item.product_image,
                    cartQty: item.quantity,
                    quantity: item.quantity + 100
                }));
                setCart(cartItems);
            }
        } catch (error) {
            console.error("Error loading order:", error);
            alert("Không thể tải thông tin hóa đơn để sửa.");
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await api.get('/products');
            setProducts(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (product) => {
        if (!product.is_service && product.quantity <= 0) return alert("Hết hàng!");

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
                if (!item.is_service && newQty > item.quantity) {
                    alert("Không đủ hàng trong kho!");
                    return item;
                }
                return { ...item, cartQty: newQty };
            }
            return item;
        }));
    };

    const handleTabChange = (method) => {
        if (method !== paymentMethod) {
            setPaymentMethod(method);
            setMomoOrder(null); // Reset MoMo order khi đổi tab để tạo mới nếu cần
        }
    };

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.cartQty), 0);
    const changeAmount = (Number(receivedAmount) || 0) - totalPrice;

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        if (paymentMethod === 'wallet') {
            return handleMomoCheckout();
        }
        try {
            setProcessing(true);
            const payload = {
                items: cart.map(i => ({ product_id: i.id, quantity: i.cartQty, price: i.price })),
                total_price: totalPrice,
                customer_name: customer.name,
                customer_phone: customer.phone,
                payment_method: paymentMethod,
                paid_amount: totalPrice,
                note: note
            };
            let res;
            if (editingOrderId) {
                res = await api.put(`/orders/${editingOrderId}`, payload);
            } else {
                res = await api.post('/orders/pos', payload);
            }
            setLastCreatedOrder(res.data);
            setShowSuccess(true);
            setCart([]);
            setCustomer({ name: '', phone: '' });
            setReceivedAmount('');
            setNote('');
            setEditingOrderId(null);
            fetchProducts();
        } catch (error) {
            alert(error.response?.data?.message || "Lỗi xử lý hóa đơn");
        } finally {
            setProcessing(false);
        }
    };

    const handleMomoCheckout = async () => {
        if (cart.length === 0) return;
        try {
            setMomoLoading(true);
            const payload = {
                items: cart.map(i => ({ product_id: i.id, quantity: i.cartQty, price: i.price })),
                total_price: totalPrice,
                customer_name: customer.name,
                customer_phone: customer.phone,
                note: note
            };
            const res = await api.post('/momo/payment/pos', payload);
            setMomoOrder(res.data); // { payUrl, orderId, orderCode }
        } catch (error) {
            console.error("MoMo Error:", error);
        } finally {
            setMomoLoading(false);
        }
    };

    const checkMomoStatusSilent = async () => {
        if (!momoOrder?.orderId || showSuccess) return;
        try {
            // Gọi API kiểm tra trạng thái từ Backend (để Backend tự query MoMo và update DB)
            const res = await api.post('/momo/check-status', {
                orderId: momoOrder.orderId,
                requestId: momoOrder.requestId
            });

            if (res.data?.resultCode === 0) {
                // Nếu MoMo báo thành công, lấy thông tin đơn hàng đã update từ DB
                const dbRes = await api.get(`/orders/${momoOrder.orderIdDb}`);
                setLastCreatedOrder(dbRes.data);
                setMomoOrder(null);
                setShowSuccess(true);
                setCart([]);
                setCustomer({ name: '', phone: '' });
                setReceivedAmount('');
                setNote('');
                setEditingOrderId(null);
                fetchProducts();
            }
        } catch (error) {
            // Thất bại trong im lặng khi polling
        }
    }

    const handleCheckMomoStatus = async () => {
        if (!momoOrder?.orderId) return;
        try {
            setProcessing(true);
            // 1. Gọi MoMo Status API để update DB
            const res = await api.post('/momo/check-status', {
                orderId: momoOrder.orderId,
                requestId: momoOrder.requestId
            });

            if (res.data?.resultCode === 0) {
                // 2. Lấy dữ liệu đơn hàng đã hoàn tất
                const dbRes = await api.get(`/orders/${momoOrder.orderIdDb}`);
                setLastCreatedOrder(dbRes.data);
                setMomoOrder(null);
                setShowSuccess(true);
                setCart([]);
                setCustomer({ name: '', phone: '' });
                setReceivedAmount('');
                setNote('');
                setEditingOrderId(null);
                fetchProducts();
            } else {
                alert(`⏳ ${res.data?.message || 'Chưa nhận được thanh toán.'}`);
            }
        } catch (error) {
            alert('Lỗi kiểm tra trạng thái: ' + (error.response?.data?.message || error.message));
        } finally {
            setProcessing(false);
        }
    };

    const handlePrint = () => {
        // Simple print command, we'll implement the template later
        window.print();
    };

    const filtered = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.product_code.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' ||
            (filterType === 'part' && !p.is_service) ||
            (filterType === 'service' && p.is_service);
        return matchesSearch && matchesType;
    });

    return (
        <>
            <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[600px]">
                {/* Left Column: Catalog */}
                <div className="flex-[3] flex flex-col gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col gap-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-fit">
                            <button
                                onClick={() => setFilterType('all')}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${filterType === 'all' ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Tất cả
                            </button>
                            <button
                                onClick={() => setFilterType('part')}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${filterType === 'part' ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Phụ tùng
                            </button>
                            <button
                                onClick={() => setFilterType('service')}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${filterType === 'service' ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Dịch vụ
                            </button>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Quét mã hoặc tìm linh kiện/dịch vụ..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-auto pb-4 max-h-[70vh]">
                        {loading ? (
                            <div className="col-span-full text-center py-20 text-slate-500">
                                <Loader2 size={32} className="animate-spin mx-auto text-primary-600 mb-2" />
                                <p className="font-bold">Đang tải danh mục...</p>
                            </div>
                        ) : (
                            filtered.map(p => (
                                <motion.div
                                    key={p.id}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => addToCart(p)}
                                    className={`bg-white dark:bg-slate-900 p-3 rounded-2xl border transition-all cursor-pointer relative group ${!p.is_service && p.quantity === 0 ? 'opacity-50 border-slate-200 grayscale' : 'border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:shadow-lg'
                                        }`}
                                >
                                    <div className="aspect-square bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden relative">
                                        {p.is_service ? (
                                            <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50 dark:bg-emerald-900/10 text-primary-600 p-4 text-center">
                                                <ArrowRight size={24} className="mb-2 opacity-50" />
                                                <span className="text-[10px] font-black uppercase leading-tight">Dịch vụ sửa chữa</span>
                                            </div>
                                        ) : p.image ? (
                                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                <Package size={32} />
                                            </div>
                                        )}
                                        <div className="absolute top-1 right-1 px-2 py-0.5 bg-white/90 dark:bg-slate-900/90 rounded-md text-[8px] font-black text-slate-500 uppercase tracking-widest">
                                            {p.product_code}
                                        </div>
                                        {!p.is_service && (
                                            <div className="absolute bottom-1 left-1 px-2 py-0.5 bg-primary-600 rounded-md text-[8px] font-black text-white uppercase">
                                                Kho: {p.quantity}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-2">
                                        <h3 className="text-xs font-bold text-slate-800 dark:text-white line-clamp-2 h-8 leading-tight">{p.name}</h3>
                                        <p className="text-primary-600 font-black text-sm mt-1">{Number(p.price).toLocaleString()}đ</p>
                                    </div>
                                    <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center scale-0 group-hover:scale-100 transition-transform shadow-lg border-2 border-white dark:border-slate-800">
                                        <Plus size={14} />
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right Column: Checkout */}
                <div className="flex-[2] flex flex-col gap-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col flex-grow shadow-2xl overflow-hidden min-h-[500px]">
                        <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-primary-50/50 dark:bg-primary-900/10 flex items-center justify-between">
                            <div className="flex items-center gap-2 font-black text-slate-800 dark:text-white uppercase text-xs tracking-widest">
                                <ShoppingCart size={18} className="text-primary-600" />
                                Giỏ hàng chi nhánh
                            </div>
                            <span className="bg-primary-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">
                                {cart.length} món
                            </span>
                        </div>

                        <div className="flex-grow overflow-auto p-4 space-y-3">
                            {cart.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-slate-300 py-20 italic">
                                    <ShoppingCart size={48} className="mb-4 opacity-20" />
                                    <p>Chưa có sản phẩm được chọn</p>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 group relative">
                                        <div className="w-12 h-12 rounded-xl bg-white overflow-hidden border border-slate-200 shrink-0">
                                            <img src={item.image} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-grow min-w-0">
                                            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate pr-6 uppercase">{item.name}</h4>
                                            <p className="text-[10px] text-primary-600 font-black tracking-tight">{Number(item.price).toLocaleString()}đ</p>
                                        </div>
                                        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-xl p-1 border border-slate-100 dark:border-slate-800 shadow-sm">
                                            <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors text-slate-400 font-bold">
                                                <Minus size={12} />
                                            </button>
                                            <span className="w-6 text-center text-xs font-black">{item.cartQty}</span>
                                            <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors text-primary-600 font-bold">
                                                <Plus size={12} />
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

                        <div className="p-5 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 space-y-4">
                            <div className="space-y-4">
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                    <input
                                        type="text"
                                        placeholder="Tên khách"
                                        value={customer.name}
                                        onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                                        className="w-full pl-8 pr-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-emerald-500 shadow-sm"
                                    />
                                </div>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                    <input
                                        type="text"
                                        placeholder="Số ĐT"
                                        value={customer.phone}
                                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                                        className="w-full pl-8 pr-3 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-emerald-500 shadow-sm"
                                    />
                                </div>
                            </div>

                            {/* Payment Method & Paid Amount */}
                            {/* Payment Method & Paid Amount */}
                            <div className="space-y-4 pt-2">
                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Phương thức thanh toán & Mã QR</p>
                                <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
                                    {[
                                        { id: 'cash', label: 'Tiền mặt' },
                                        { id: 'wallet', label: 'MoMo/Zalo' }
                                    ].map(m => (
                                        <button 
                                            key={m.id}
                                            onClick={() => handleTabChange(m.id)}
                                            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
                                                paymentMethod === m.id 
                                                    ? (m.id === 'wallet' ? 'bg-[#D82D8B] text-white shadow-lg' : 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm')
                                                    : 'text-slate-400 hover:text-slate-500'
                                            }`}
                                        >
                                            {m.id === 'wallet' && <span className="mr-1">💗</span>}
                                            {m.label}
                                        </button>
                                    ))}
                                </div>

                                <AnimatePresence mode="wait">
                                    {paymentMethod === 'cash' ? (
                                        <motion.div
                                            key="cash-ui"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="space-y-3"
                                        >
                                            <div className="grid grid-cols-1 gap-3">
                                                <div>
                                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 mb-1 block">Tiền khách đưa (tính thối):</label>
                                                    <input
                                                        type="number"
                                                        placeholder="Nhập số tiền khách đưa..."
                                                        value={receivedAmount}
                                                        onChange={(e) => setReceivedAmount(e.target.value)}
                                                        className="w-full px-4 py-3 text-sm border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm font-black text-slate-800"
                                                    />
                                                </div>
                                            </div>
                                            {Number(receivedAmount) > 0 && (
                                                <div className="px-5 py-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl flex items-center justify-between border border-emerald-100 dark:border-emerald-900/30">
                                                    <span className="text-xs font-bold text-primary-600 uppercase">Tiền thừa trả khách:</span>
                                                    <span className="text-lg font-black text-primary-600">
                                                        {changeAmount > 0 ? changeAmount.toLocaleString() : 0}đ
                                                    </span>
                                                </div>
                                            )}
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="empty-qr"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="bg-slate-50 dark:bg-slate-900/50 p-8 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-2 text-center"
                                        >
                                            <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm text-[#D82D8B]">
                                                💗
                                            </div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                Nhấn "TẠO ĐƠN MOMO" để lấy mã QR
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <textarea
                                    placeholder="Ghi chú thêm cho đơn hàng này..."
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    className="w-full px-4 py-3 text-xs border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm h-16"
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex justify-between items-center bg-slate-900 dark:bg-slate-800 p-5 rounded-3xl text-white shadow-2xl">
                                    <span className="text-xs font-black uppercase tracking-widest text-slate-400">Tổng thanh toán:</span>
                                    <span className="text-3xl font-black">{totalPrice.toLocaleString()}đ</span>
                                </div>
                            </div>

                            <button 
                                onClick={handleCheckout}
                                disabled={cart.length === 0 || processing || momoLoading}
                                className={`w-full py-6 rounded-[32px] flex items-center justify-center gap-3 font-black text-xl transition-all shadow-xl ${
                                    cart.length > 0 && !processing && !momoLoading
                                    ? paymentMethod === 'wallet'
                                        ? 'bg-[#D82D8B] text-white hover:bg-[#A50064] active:scale-95 shadow-[#D82D8B]/20'
                                        : 'bg-primary-600 text-white hover:bg-emerald-700 active:scale-95 shadow-emerald-500/20'
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                }`}
                            >
                                {processing || momoLoading ? (
                                    <Loader2 size={28} className="animate-spin" />
                                ) : paymentMethod === 'wallet' ? (
                                    <>
                                        <div className="bg-white text-[#D82D8B] w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm">M</div>
                                        TẠO ĐƠN & QUÉT MÃ
                                        <ArrowRight size={28} className="opacity-50" />
                                    </>
                                ) : (
                                    <>
                                        <CreditCard size={28} />
                                        THANH TOÁN & XUẤT BILL
                                        <ArrowRight size={28} className="opacity-50" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* MoMo Payment Modal (Full Screen) */}
                <AnimatePresence>
                    {momoOrder && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[110] flex items-center justify-center bg-[#D82D8B] p-4 sm:p-6"
                        >
                            <motion.div
                                initial={{ scale: 0.9, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.9, y: 20 }}
                                className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col md:flex-row"
                            >
                                {/* Left Side: MoMo Brand & Info */}
                                <div className="bg-[#D82D8B] p-8 md:p-12 text-white flex flex-col justify-between md:w-5/12">
                                    <div>
                                        <div className="flex items-center gap-3 mb-8">
                                            <div className="bg-white text-[#D82D8B] w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">M</div>
                                            <span className="font-black text-xl uppercase tracking-widest leading-none">MoMo Payment</span>
                                        </div>
                                        <h2 className="text-3xl md:text-4xl font-black mb-4 leading-tight uppercase">QUÉT MÃ ĐỂ<br />THANH TOÁN</h2>
                                        <p className="text-pink-100 text-sm font-medium opacity-80 mb-8 italic">
                                            Vui lòng sử dụng ứng dụng MoMo trên điện thoại để quét mã QR đối diện.
                                        </p>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                                            <p className="text-[10px] font-black uppercase text-pink-200 tracking-widest mb-1">Số tiền cần thanh toán</p>
                                            <p className="text-3xl font-black">{totalPrice.toLocaleString()} <span className="text-xs">VNĐ</span></p>
                                        </div>
                                        <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                                            <p className="text-[10px] font-black uppercase text-pink-200 tracking-widest mb-1">Mã đơn hàng</p>
                                            <p className="text-lg font-black">{momoOrder.orderCode}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: QR Code & Status */}
                                <div className="flex-grow p-8 md:p-12 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800">
                                    <div className="relative mb-8 group">
                                        <div className="absolute -inset-4 bg-[#D82D8B]/5 rounded-[40px] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <div className="relative bg-white p-6 rounded-[32px] shadow-2xl border-4 border-[#D82D8B]/10">
                                            <img
                                                src={generateQRCode()}
                                                alt="MoMo QR Header"
                                                className="w-48 h-48 sm:w-64 sm:h-64 object-contain"
                                            />
                                        </div>
                                    </div>

                                    <div className="w-full max-w-xs space-y-4 text-center">
                                        <div className="flex items-center justify-center gap-3 py-3 px-6 bg-white dark:bg-slate-900 rounded-full shadow-sm border border-slate-100 dark:border-slate-800">
                                            <div className="w-2.5 h-2.5 bg-[#D82D8B] rounded-full animate-ping" />
                                            <span className="text-xs font-black text-[#D82D8B] uppercase tracking-widest">Đang chờ thanh toán...</span>
                                        </div>

                                        <button
                                            onClick={handleCheckMomoStatus}
                                            disabled={processing}
                                            className="w-full py-4 bg-[#D82D8B] text-white rounded-2xl text-xs font-black uppercase shadow-xl shadow-[#D82D8B]/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                                        >
                                            {processing ? <Loader2 size={18} className="animate-spin" /> : '✅ Tôi đã thanh toán (Kiểm tra)'}
                                        </button>

                                        <button
                                            onClick={() => setMomoOrder(null)}
                                            className="w-full py-3 text-slate-400 hover:text-red-500 text-[10px] font-black uppercase transition-all"
                                        >
                                            Hủy giao dịch & Quay lại
                                        </button>
                                    </div>

                                    {/* Small guide */}
                                    <div className="mt-8 flex gap-4 text-slate-400">
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-[10px] font-black">1</div>
                                            <span className="text-[8px] uppercase font-black">Mở MoMo</span>
                                        </div>
                                        <div className="w-8 border-t border-dashed border-slate-300 mt-4 h-0" />
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-[10px] font-black">2</div>
                                            <span className="text-[8px] uppercase font-black">Quét mã</span>
                                        </div>
                                        <div className="w-8 border-t border-dashed border-slate-300 mt-4 h-0" />
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-[10px] font-black">3</div>
                                            <span className="text-[8px] uppercase font-black">Xác nhận</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {showSuccess && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-6"
                        >
                            <motion.div
                                initial={{ scale: 0.9, y: 20 }}
                                animate={{ scale: 1, y: 0 }}
                                className="bg-white dark:bg-slate-900 p-8 rounded-[40px] text-center shadow-2xl flex flex-col items-center gap-4 max-w-sm w-full border border-emerald-100 dark:border-emerald-900"
                            >
                                <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-primary-600 shadow-inner">
                                    <CheckCircle2 size={48} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Thanh toán xong!</h2>
                                    <p className="text-[10px] bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full font-bold text-slate-500 mt-2">
                                        Mã HĐ: {lastCreatedOrder?.order_code || 'N/A'}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 w-full">
                                    <button onClick={handlePrint} className="py-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white rounded-2xl font-black text-sm active:scale-95 transition-all">
                                        IN HÓA ĐƠN
                                    </button>
                                    <button className="py-4 bg-primary-600 text-white rounded-2xl font-black text-sm shadow-lg shadow-emerald-500/20 active:scale-95 transition-all">
                                        ZALO/EMAIL
                                    </button>
                                </div>

                                <button onClick={() => setShowSuccess(false)} className="w-full py-4 border border-slate-200 dark:border-slate-800 text-slate-500 rounded-2xl font-bold text-sm hover:bg-slate-50 active:scale-95 transition-all">
                                    ĐÓNG
                                </button>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* MoMo Payment Modal removed as it's now inline */}
            </div>

            {/* ================= INVOICE PRINT TEMPLATE (Hidden by default) ================= */}
            <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-10 font-sans text-slate-900 border-none">
                <div className="max-w-3xl mx-auto border p-8 bg-white min-h-screen relative overflow-hidden shadow-none border-slate-200">
                    {/* Header */}
                    <div className="flex justify-between items-start border-b-2 border-slate-950 pb-6 mb-8">
                        <div>
                            <h1 className="text-4xl font-black tracking-tighter text-slate-950">FIXNOW</h1>
                            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mt-1">Motorcycle Services & Parts</p>
                        </div>
                        <div className="text-right">
                            <div className="inline-block px-3 py-1 bg-slate-950 text-white text-[10px] font-black uppercase mb-1">
                                Hóa đơn bán hàng
                            </div>
                            <p className="text-xl font-bold text-slate-950">{lastCreatedOrder?.order_code || 'N/A'}</p>
                            <p className="text-[10px] text-slate-400 font-medium">Thời gian: {new Date().toLocaleString('vi-VN')}</p>
                        </div>
                    </div>

                    {/* Info Sections */}
                    <div className="grid grid-cols-2 gap-12 mb-8">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Đơn vị cung cấp:</p>
                            <p className="text-sm font-black text-slate-900">Chi nhánh FixNow Hệ Thống</p>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Địa chỉ: 123 Đường Láng, Đống Đa, Hà Nội</p>
                            <p className="text-xs text-slate-500">Hotline: 1900 6789</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Khách hàng:</p>
                            <p className="text-sm font-black text-slate-900">{customer.name || 'Khách lẻ'}</p>
                            <p className="text-xs text-slate-500 mt-1">{customer.phone || 'SĐT: N/A'}</p>
                            <p className="text-[10px] text-slate-400 mt-1">NV Thực hiện: {Object.keys(JSON.parse(sessionStorage.getItem('user') || '{}')).length > 0 ? JSON.parse(sessionStorage.getItem('user')).name : 'Hệ thống'}</p>
                        </div>
                    </div>

                    {/* Table */}
                    <table className="w-full text-left mb-8">
                        <thead className="bg-slate-100 border-y border-slate-200">
                            <tr>
                                <th className="px-3 py-3 text-[10px] font-black uppercase text-slate-600">STT</th>
                                <th className="px-3 py-3 text-[10px] font-black uppercase text-slate-600">Nội dung (Linh kiện / Dịch vụ)</th>
                                <th className="px-3 py-3 text-[10px] font-black uppercase text-slate-600 text-center">SL</th>
                                <th className="px-3 py-3 text-[10px] font-black uppercase text-slate-600 text-right">Đơn giá</th>
                                <th className="px-3 py-3 text-[10px] font-black uppercase text-slate-600 text-right">Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 italic">
                            {cart.length > 0 ? cart.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="px-3 py-4 text-xs font-medium text-slate-500">{idx + 1}</td>
                                    <td className="px-3 py-4">
                                        <p className="text-xs font-bold text-slate-900">{item.name}</p>
                                        <p className="text-[8px] text-slate-400 font-medium uppercase mt-0.5">{item.is_service ? 'Dịch vụ' : 'Phụ tùng'}</p>
                                    </td>
                                    <td className="px-3 py-4 text-xs font-bold text-slate-900 text-center">{item.cartQty}</td>
                                    <td className="px-3 py-4 text-xs font-bold text-slate-900 text-right">{item.price.toLocaleString()}đ</td>
                                    <td className="px-3 py-4 text-xs font-black text-slate-900 text-right">{(item.price * item.cartQty).toLocaleString()}đ</td>
                                </tr>
                            )) : (
                                // Fallback if cart was cleared before print (though we try to print before clearing usually, 
                                // but in our current logic we clear then show modal. So we should clear AFTER modal close or use last order)
                                <tr><td colSpan="5" className="text-center py-4 text-[10px]">Vui lòng kiểm tra lại đơn hàng</td></tr>
                            )}
                        </tbody>
                    </table>

                    {/* Totals */}
                    <div className="flex justify-end pt-4">
                        <div className="w-64 space-y-2">
                            <div className="flex justify-between items-center text-xs text-slate-500">
                                <span>Tạm tính:</span>
                                <span className="font-bold">{totalPrice.toLocaleString()}đ</span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-slate-500">
                                <span>Phương thức:</span>
                                <span className="font-bold uppercase tracking-tight">{paymentMethod === 'cash' ? 'Tiền mặt' : 'Ví MoMo'}</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-950 p-3 text-white">
                                <span className="text-[10px] font-black uppercase">Tổng thanh toán:</span>
                                <span className="text-lg font-black">{totalPrice.toLocaleString()}đ</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-16 text-center border-t border-dashed border-slate-200 pt-8">
                        <p className="text-xs font-black text-slate-900 uppercase mb-1">Cảm ơn quý khách đã tin tưởng FixNow!</p>
                        <p className="text-[10px] text-slate-400 font-medium italic">Hóa đơn điện tử có giá trị như hóa đơn giấy. Vui lòng quét mã QR để tra cứu bảo hành.</p>
                    </div>

                    {/* Watermark/Stamp Mockup */}
                    <div className="absolute bottom-20 left-10 opacity-10 rotate-12">
                        <div className="border-4 border-primary-600 rounded-full w-24 h-24 flex items-center justify-center text-primary-600 font-black text-[10px] text-center uppercase tracking-tighter">
                            Đã thanh toán<br />FixNow
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

