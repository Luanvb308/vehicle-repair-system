"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Wrench, CheckCircle2, MapPin, Store, User, Phone, Mail, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';

const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

const VEHICLE_TYPES = [
  { id: 'manual',  label: 'Xe số',      icon: '🛵' },
  { id: 'scooter', label: 'Xe tay ga',  icon: '🛵' },
  { id: 'clutch',  label: 'Xe côn tay', icon: '🏍️' },
];

const SERVICE_TYPES = [
  { id: 'tire',    label: 'Thay lốp / vá xe',    icon: '🛞', price: '80.000đ - 120.000đ' },
  { id: 'oil',     label: 'Thay nhớt',            icon: '🛢️', price: '100.000đ - 180.000đ' },
  { id: 'brake',   label: 'Sửa phanh',            icon: '🔧', price: '120.000đ - 180.000đ' },
  { id: 'battery', label: 'Thay ắc quy',          icon: '🔋', price: '280.000đ - 350.000đ' },
  { id: 'engine',  label: 'Sửa động cơ',          icon: '⚙️', price: 'Theo thực tế' },
  { id: 'full',    label: 'Bảo dưỡng tổng quát',  icon: '🏍️', price: '250.000đ - 450.000đ' },
];

export default function BookingPage() {
  const router = useRouter();
  const [selected, setSelected] = useState({
    storeId: null, vehicleType: null, service: null,
    date: '', time: '', plate: '', note: '', customer_name: '', customer_phone: '', customer_email: ''
  });
  const [booked, setBooked] = useState(false);
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('user');
    if (stored) {
      try { 
          const parsedUser = JSON.parse(stored);
          setUser(parsedUser); 
          setSelected(prev => ({ ...prev, customer_name: parsedUser.name || '', customer_email: parsedUser.email || '', customer_phone: parsedUser.phone || '' }));
      } catch {}
    }
    setMounted(true);
    api.get('/stores')
      .then(res => setStores(res.data || []))
      .catch(() => setStores([]))
      .finally(() => setLoadingStores(false));
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.push('/login?redirect=/booking');
    }
  }, [mounted, user, router]);

  useEffect(() => {
    if (!selected.date) { setBookedSlots([]); return; }
    const fetchSlots = async () => {
      setLoadingSlots(true);
      try {
        const params = new URLSearchParams({ date: selected.date });
        if (selected.storeId) params.append('store_id', selected.storeId);
        const res = await api.get(`/appointments/booked-slots?${params}`);
        setBookedSlots(res.data.bookedSlots || []);
      } catch { setBookedSlots([]); }
      finally { setLoadingSlots(false); }
    };
    fetchSlots();
  }, [selected.date, selected.storeId]);

  const today = new Date().toISOString().split('T')[0];

  if (!mounted) return null;
  if (!user) return null;

  const handleBook = async (e) => {
    e.preventDefault();
    
    if (!selected.storeId) return alert('Vui lòng chọn cửa hàng');
    if (!selected.vehicleType) return alert('Vui lòng chọn loại xe');
    if (!selected.service) return alert('Vui lòng chọn dịch vụ');
    if (!selected.date || !selected.time) return alert('Vui lòng chọn ngày và giờ hẹn');
    if (!selected.customer_name || !selected.customer_phone) return alert('Vui lòng nhập tên và số điện thoại');

    setIsSubmitting(true);
    const vehicleLabel = VEHICLE_TYPES.find(v => v.id === selected.vehicleType)?.label || '';
    const finalNote = `[Loại xe: ${vehicleLabel}] ${selected.note}`.trim();

    try {
      await api.post('/appointments', {
        service_id: selected.service,
        appointment_date: selected.date,
        appointment_time: selected.time,
        plate_number: selected.plate,
        note: finalNote,
        store_id: selected.storeId || null,
        customer_name: selected.customer_name,
        customer_phone: selected.customer_phone,
        customer_email: selected.customer_email,
      });
      setBooked(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra khi đặt lịch. Vui lòng thử lại!');
      console.error(error);
    } finally {
        setIsSubmitting(false);
    }
  };

  if (booked) {
    const selectedService = SERVICE_TYPES.find(s => s.id === selected.service);
    const selectedStore = stores.find(s => s.id === selected.storeId);
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-12 max-w-md mx-4 mt-20"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Đặt lịch thành công!</h2>
          <p className="text-slate-500 mb-2">Dịch vụ: <strong>{selectedService?.label}</strong></p>
          {selectedStore && <p className="text-slate-500 mb-2">🏪 {selectedStore.name}</p>}
          <p className="text-slate-500 mb-2">📅 {selected.date} · ⏰ {selected.time}</p>
          <p className="text-slate-500 mb-8">🏍️ Biển số: {selected.plate || 'N/A'}</p>
          <button
            onClick={() => { setBooked(false); setSelected({ storeId: null, vehicleType: null, service: null, date: '', time: '', plate: '', note: '', customer_name: user?.name || '', customer_email: user?.email || '', customer_phone: user?.phone || '' }); }}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
          >
            Đặt lịch mới
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      {/* Hero */}
      <div className="relative pt-44 pb-16 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1615906655593-ad0386982a0f?q=80&w=2070&auto=format&fit=crop')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950 via-primary-900/40 to-transparent z-0" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white mt-12">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-md">📅 Đặt lịch sửa xe</h1>
          <p className="text-white/90 text-lg md:text-xl drop-shadow">Điền thông tin và chọn khung giờ phù hợp chỉ trong một bước</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <form onSubmit={handleBook} className="space-y-8">
          
          {/* Section 1: Cửa hàng */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <h2 className="text-xl font-black text-foreground mb-6 flex items-center gap-2">
                <Store className="text-primary-600" /> Chọn cửa hàng <span className="text-red-500 text-sm ml-1">*</span>
            </h2>
            {loadingStores ? (
                <div className="text-slate-500 animate-pulse font-medium">Đang tải danh sách cửa hàng...</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {stores.map(store => (
                    <button
                      key={store.id}
                      type="button"
                      onClick={() => setSelected(prev => ({ ...prev, storeId: store.id }))}
                      className={`flex items-start space-x-4 p-4 rounded-2xl border-2 text-left transition-all ${
                        selected.storeId === store.id
                          ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-slate-100 dark:border-slate-800 hover:border-primary-200'
                      }`}
                    >
                      <div className={`p-2.5 rounded-xl ${selected.storeId === store.id ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                        <Store size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-foreground">{store.name}</p>
                        <p className="text-sm text-slate-500 mt-1 line-clamp-2">{store.address}</p>
                      </div>
                    </button>
                  ))}
                </div>
            )}
          </motion.div>

          {/* Section 2: Dịch vụ & Loại xe */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <h2 className="text-xl font-black text-foreground mb-6 flex items-center gap-2">
                <Wrench className="text-primary-600" /> Loại xe & Dịch vụ
            </h2>
            
            <div className="mb-8">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Loại xe của bạn <span className="text-red-500">*</span></label>
                <div className="grid grid-cols-3 gap-3">
                    {VEHICLE_TYPES.map(v => (
                    <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelected(prev => ({ ...prev, vehicleType: v.id }))}
                        className={`flex flex-col items-center justify-center py-4 rounded-2xl border-2 transition-all ${
                        selected.vehicleType === v.id
                            ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                            : 'border-slate-100 dark:border-slate-800 hover:border-primary-200 text-slate-600 dark:text-slate-400'
                        }`}
                    >
                        <span className="text-3xl mb-2">{v.icon}</span>
                        <span className="font-bold text-sm">{v.label}</span>
                    </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Dịch vụ cần thực hiện <span className="text-red-500">*</span></label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SERVICE_TYPES.map(s => (
                    <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelected(prev => ({ ...prev, service: s.id }))}
                        className={`flex items-center space-x-3 p-3.5 rounded-2xl border-2 text-left transition-all ${
                        selected.service === s.id
                            ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-slate-100 dark:border-slate-800 hover:border-primary-200'
                        }`}
                    >
                        <span className="text-2xl">{s.icon}</span>
                        <div>
                        <p className="font-bold text-foreground text-sm">{s.label}</p>
                        <p className="text-xs font-semibold text-primary-600 mt-0.5">{s.price}</p>
                        </div>
                    </button>
                    ))}
                </div>
            </div>
          </motion.div>

          {/* Section 3: Thời gian */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <h2 className="text-xl font-black text-foreground mb-6 flex items-center gap-2">
                <Clock className="text-primary-600" /> Ngày & Giờ hẹn
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Ngày hẹn <span className="text-red-500">*</span></label>
                    <input
                        type="date"
                        min={today}
                        required
                        value={selected.date}
                        onChange={e => setSelected(prev => ({ ...prev, date: e.target.value, time: '' }))}
                        className="w-full px-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-foreground focus:outline-none focus:border-primary-500 font-medium"
                    />
                </div>
                
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Giờ hẹn <span className="text-red-500">*</span></label>
                        {loadingSlots && <span className="text-xs text-primary-600 font-bold animate-pulse">Đang kiểm tra...</span>}
                    </div>
                    {!selected.date ? (
                        <div className="h-[52px] flex items-center justify-center bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-800 border-dashed rounded-2xl">
                            <p className="text-slate-400 text-sm font-medium">Vui lòng chọn ngày trước</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-3 gap-2">
                        {TIME_SLOTS.map(t => {
                            const isTaken = bookedSlots.includes(t);
                            const isSelected = selected.time === t;
                            return (
                            <button
                                key={t}
                                type="button"
                                disabled={isTaken}
                                onClick={() => setSelected(prev => ({ ...prev, time: t }))}
                                className={`py-2.5 rounded-xl text-sm font-bold border-2 transition-all relative ${
                                isTaken
                                    ? 'border-slate-100 bg-slate-50 dark:bg-slate-800/30 dark:border-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed line-through'
                                    : isSelected
                                    ? 'border-primary-600 bg-primary-600 text-white'
                                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-primary-400 bg-white dark:bg-slate-900'
                                }`}
                            >
                                {t}
                            </button>
                            );
                        })}
                        </div>
                    )}
                </div>
            </div>
          </motion.div>

          {/* Section 4: Thông tin */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <h2 className="text-xl font-black text-foreground mb-6 flex items-center gap-2">
                <User className="text-primary-600" /> Thông tin cá nhân
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Tên người đặt <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        required
                        placeholder="Nguyễn Văn A"
                        value={selected.customer_name}
                        onChange={e => setSelected(prev => ({ ...prev, customer_name: e.target.value }))}
                        className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-foreground focus:outline-none focus:border-primary-500 font-medium"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Số điện thoại <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="tel"
                        required
                        placeholder="0912 345 678"
                        value={selected.customer_phone}
                        onChange={e => setSelected(prev => ({ ...prev, customer_phone: e.target.value }))}
                        className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-foreground focus:outline-none focus:border-primary-500 font-medium"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Biển số xe</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-4 border border-blue-600 bg-white flex flex-col justify-between">
                        <div className="h-[2px] bg-red-600"></div><div className="h-[2px] bg-white"></div><div className="h-[2px] bg-blue-600"></div>
                    </div>
                    <input
                        type="text"
                        placeholder="VD: 51F-123.45"
                        value={selected.plate}
                        onChange={e => setSelected(prev => ({ ...prev, plate: e.target.value }))}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-foreground focus:outline-none focus:border-primary-500 font-medium uppercase"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Ghi chú thêm</label>
                  <div className="relative">
                    <FileText size={18} className="absolute left-4 top-4 text-slate-400" />
                    <textarea
                        rows={3}
                        placeholder="Mô tả tình trạng xe hoặc yêu cầu đặc biệt..."
                        value={selected.note}
                        onChange={e => setSelected(prev => ({ ...prev, note: e.target.value }))}
                        className="w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/50 text-foreground focus:outline-none focus:border-primary-500 font-medium resize-none"
                    />
                  </div>
                </div>
            </div>
          </motion.div>

          <div className="pt-4 pb-12">
            <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full py-5 bg-primary-600 text-white rounded-2xl font-black text-lg hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-600/20 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
                {isSubmitting ? (
                    <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/> Đang xử lý...</>
                ) : (
                    <>XÁC NHẬN ĐẶT LỊCH</>
                )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
