"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, CheckCircle, ShieldCheck, CreditCard,
  Trash2, ChevronDown, ChevronUp, Wrench, Package, User, Phone,
  X, LogOut, History, Zap, Navigation, Star, Timer,
  Bell, DollarSign, MessageCircle, Send, Wifi, WifiOff, ChevronRight,
  AlertCircle, ThumbsUp, BarChart2, Calendar
} from 'lucide-react';
import api from '@/services/api';

// ── Dịch vụ cố định ─────────────────────────────────────────────────────────
const FIXED_SERVICES = [
  { id: 'tire',    label: 'Vá / Thay lốp',        labor: 40000, icon: '🛞', keywords: ['lốp', 'tire', 'vỏ', 'ruột'] },
  { id: 'oil',     label: 'Thay nhớt',             labor: 25000, icon: '🛢️', keywords: ['nhớt', 'oil', 'dầu'] },
  { id: 'brake',   label: 'Sửa / Thay phanh',      labor: 60000, icon: '🔴', keywords: ['phanh', 'brake', 'má phanh'] },
  { id: 'battery', label: 'Thay ắc quy / bình',    labor: 40000, icon: '🔋', keywords: ['ắc quy', 'battery', 'bình điện', 'bugi'] },
  { id: 'chain',   label: 'Sửa xích & nhông',      labor: 70000, icon: '⛓️', keywords: ['xích', 'nhông', 'dây curoa'] },
  { id: 'electric',label: 'Sửa điện / đèn',        labor: 50000, icon: '💡', keywords: ['điện', 'electric', 'đèn', 'còi'] },
  { id: 'general', label: 'Bảo dưỡng tổng quát',  labor: 60000, icon: '🔧', keywords: [] },
];

function filterProductsByService(products, serviceId) {
  const service = FIXED_SERVICES.find(s => s.id === serviceId);
  if (!service || service.keywords.length === 0) return products;
  return products.filter(p => {
    const text = `${p.name} ${p.category_name || ''}`.toLowerCase();
    return service.keywords.some(kw => text.includes(kw));
  });
}

// ── Status config ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  pending:            { label: 'Đơn mới',       dot: 'bg-amber-400',   text: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200' },
  accepted:           { label: 'Đã nhận',       dot: 'bg-blue-400',    text: 'text-blue-600',    bg: 'bg-blue-50 border-blue-200' },
  arrived:            { label: 'Đã đến nơi',    dot: 'bg-indigo-400',  text: 'text-indigo-600',  bg: 'bg-indigo-50 border-indigo-200' },
  quoted:             { label: 'Chờ duyệt giá', dot: 'bg-orange-400',  text: 'text-orange-600',  bg: 'bg-orange-50 border-orange-200' },
  repairing:          { label: 'Đang sửa',      dot: 'bg-emerald-400', text: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  payment_pending:    { label: 'Chờ thanh toán',dot: 'bg-slate-400',   text: 'text-slate-600',   bg: 'bg-slate-50 border-slate-200' },
  payment_transferred:{ label: 'Đã chuyển tiền', dot: 'bg-purple-400', text: 'text-purple-600',  bg: 'bg-purple-50 border-purple-200' },
  completed:          { label: 'Hoàn thành',    dot: 'bg-green-400',   text: 'text-green-600',   bg: 'bg-green-50 border-green-200' },
  cancelled:          { label: 'Đã hủy',        dot: 'bg-red-400',     text: 'text-red-600',     bg: 'bg-red-50 border-red-200' },
};

const StatusPill = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || { label: status, dot: 'bg-slate-400', text: 'text-slate-600', bg: 'bg-slate-50 border-slate-200' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${cfg.bg} ${cfg.text}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot} animate-pulse`}></span>
      {cfg.label}
    </span>
  );
};

// ── Chat Modal ───────────────────────────────────────────────────────────────
function ChatModal({ requestId, currentUserId, onClose }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  const fetchChats = async () => {
    try {
      const res = await api.get(`/mobile-repair/${requestId}/chats`);
      setMessages(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchChats();
    const iv = setInterval(fetchChats, 4000);
    return () => clearInterval(iv);
  }, [requestId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    try {
      await api.post(`/mobile-repair/${requestId}/chats`, { message: text });
      setText('');
      fetchChats();
    } catch {}
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 80, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.95 }}
      transition={{ type: 'spring', damping: 24, stiffness: 260 }}
      className="fixed bottom-4 right-4 z-[80] w-[370px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-6rem)] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-slate-900/20 flex flex-col overflow-hidden border border-slate-200 dark:border-slate-700"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b dark:border-slate-800 flex items-center justify-between bg-[#0B2447]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
            <MessageCircle size={16} className="text-yellow-400" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-white text-sm truncate">Chat · Đơn #{requestId}</p>
            <p className="text-[10px] text-white/50">Tự động cập nhật</p>
          </div>
        </div>
        <button onClick={onClose} className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
          <X size={14} className="text-white/70" />
        </button>
      </div>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-950">
        {messages.length === 0 && (
          <div className="text-center py-16">
            <MessageCircle size={32} className="mx-auto text-slate-200 dark:text-slate-700 mb-2" />
            <p className="text-xs text-slate-400">Bắt đầu nhắn với khách!</p>
          </div>
        )}
        {messages.map(m => {
          const isMe = m.sender_id === currentUserId;
          return (
            <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${isMe ? 'bg-[#0B2447] text-white rounded-tr-sm' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-tl-sm shadow-sm border border-slate-100 dark:border-slate-700'}`}>
                {!isMe && <p className="text-[10px] font-bold text-blue-500 mb-0.5">{m.sender_name}</p>}
                <p className="font-medium leading-relaxed">{m.message}</p>
                <p className={`text-[9px] mt-1 text-right ${isMe ? 'text-white/40' : 'text-slate-300'}`}>
                  {new Date(m.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      {/* Input */}
      <div className="p-3 border-t dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex gap-2">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && send()}
            placeholder="Nhập tin nhắn..."
            className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0B2447] transition-all"
          />
          <button onClick={send} disabled={!text.trim()} className="w-10 h-10 rounded-xl bg-[#0B2447] text-yellow-400 flex items-center justify-center disabled:opacity-30 active:scale-90 transition-transform shadow-md">
            <Send size={15} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Quotation Panel ──────────────────────────────────────────────────────────
function QuotationPanel({ req, form, setForm, products, onSubmit }) {
  const totalLabor = form.selectedServices.reduce((s, sv) => s + sv.labor, 0);
  const totalParts = form.parts.reduce((s, p) => s + p.price * p.quantity, 0);
  const grandTotal = totalLabor + totalParts;

  const suggestedProducts = form.selectedServices.length > 0
    ? [...new Set(form.selectedServices.flatMap(sv => filterProductsByService(products, sv.id).map(p => p.id)))]
        .map(id => products.find(p => p.id === id)).filter(Boolean)
    : products;

  const handleAddPart = (productId) => {
    const p = products.find(i => i.id == productId);
    if (!p) return;
    setForm(f => {
      const exists = f.parts.find(i => i.id == p.id);
      return {
        ...f,
        parts: exists
          ? f.parts.map(x => x.id === p.id ? { ...x, quantity: x.quantity + 1 } : x)
          : [...f.parts, { id: p.id, name: p.name, price: Number(p.price), quantity: 1 }],
      };
    });
  };

  return (
    <div className="space-y-5">
      {/* Step 1 - Dịch vụ */}
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
          <span className="w-5 h-5 bg-[#0B2447] text-white rounded-full flex items-center justify-center text-[10px] font-black">1</span>
          Chọn dịch vụ sửa chữa
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {FIXED_SERVICES.map(sv => {
            const isActive = form.selectedServices.find(s => s.id === sv.id);
            return (
              <button
                key={sv.id}
                onClick={() => setForm(f => {
                  const already = f.selectedServices.find(s => s.id === sv.id);
                  return { ...f, selectedServices: already ? f.selectedServices.filter(s => s.id !== sv.id) : [...f.selectedServices, sv] };
                })}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all active:scale-95 ${isActive ? 'border-[#0B2447] bg-[#0B2447]/5 shadow-sm' : 'border-slate-100 bg-white dark:bg-slate-800 dark:border-slate-700'}`}
              >
                <p className="text-lg mb-1">{sv.icon}</p>
                <p className={`font-bold text-xs leading-tight ${isActive ? 'text-[#0B2447]' : 'text-slate-700 dark:text-slate-200'}`}>{sv.label}</p>
                <p className={`text-xs font-black mt-1 ${isActive ? 'text-[#0B2447]' : 'text-slate-400'}`}>{sv.labor.toLocaleString()}đ</p>
              </button>
            );
          })}
        </div>
        {form.selectedServices.length > 0 && (
          <div className="mt-3 bg-[#0B2447]/5 border border-[#0B2447]/20 rounded-xl p-3">
            <p className="text-xs font-bold text-[#0B2447] mb-1">Đã chọn: {form.selectedServices.length} dịch vụ</p>
            <p className="font-black text-[#0B2447]">Tiền công: {totalLabor.toLocaleString()}đ</p>
          </div>
        )}
      </div>

      {/* Step 2 - Linh kiện */}
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
          <span className="w-5 h-5 bg-slate-400 text-white rounded-full flex items-center justify-center text-[10px] font-black">2</span>
          Thêm linh kiện (tuỳ chọn)
        </p>
        <select
          className="w-full p-3.5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-sm font-bold focus:border-[#0B2447] outline-none transition-all"
          onChange={(e) => { if (e.target.value) handleAddPart(e.target.value); e.target.value = ''; }}
          defaultValue=""
        >
          <option value="" disabled>+ Chọn linh kiện để thêm</option>
          {suggestedProducts.map(p => (
            <option key={p.id} value={p.id}>{p.name} — {Number(p.price).toLocaleString()}đ</option>
          ))}
        </select>

        {form.parts.length > 0 && (
          <div className="mt-3 space-y-2">
            {form.parts.map(p => (
              <div key={p.id} className="flex items-center justify-between bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                <div>
                  <p className="font-bold text-sm text-slate-800 dark:text-white">{p.name}</p>
                  <p className="text-xs text-slate-400 font-medium">{p.price.toLocaleString()}đ × {p.quantity} = <strong className="text-slate-600">{(p.price * p.quantity).toLocaleString()}đ</strong></p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setForm(f => ({ ...f, parts: f.parts.map(x => x.id === p.id && x.quantity > 1 ? { ...x, quantity: x.quantity - 1 } : x) }))} className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-black text-sm">−</button>
                  <span className="w-4 text-center font-black text-sm">{p.quantity}</span>
                  <button onClick={() => handleAddPart(p.id)} className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-black text-sm">+</button>
                  <button onClick={() => setForm(f => ({ ...f, parts: f.parts.filter(x => x.id !== p.id) }))} className="ml-1 text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary & Submit */}
      {(form.selectedServices.length > 0 || form.parts.length > 0) && (
        <div className="bg-[#0B2447] text-white rounded-2xl p-5 space-y-3">
          <div className="flex justify-between text-sm text-white/70">
            <span>Tiền công</span>
            <span className="font-bold">{totalLabor.toLocaleString()}đ</span>
          </div>
          {form.parts.length > 0 && (
            <div className="flex justify-between text-sm text-white/70">
              <span>Linh kiện</span>
              <span className="font-bold">{totalParts.toLocaleString()}đ</span>
            </div>
          )}
          <div className="border-t border-white/10 pt-3 flex justify-between">
            <span className="font-black text-lg">TỔNG BÁO GIÁ</span>
            <span className="font-black text-xl text-yellow-400">{grandTotal.toLocaleString()}đ</span>
          </div>
          <button
            disabled={form.selectedServices.length === 0}
            onClick={onSubmit}
            className="w-full py-4 bg-yellow-400 text-[#0B2447] font-black text-base rounded-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-30"
          >
            GỬI BÁO GIÁ CHO KHÁCH
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function MobileDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [history, setHistory] = useState([]);
  const [products, setProducts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [reportForms, setReportForms] = useState({});
  const [openReport, setOpenReport] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showChat, setShowChat] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [techStats, setTechStats] = useState({ avgRating: '0.0', totalReviews: 0, totalEarnings: 0 });
  const [dailyEarnings, setDailyEarnings] = useState({ date: '', laborEarnings: 0, totalRevenue: 0, completedCount: 0 });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dialog, setDialog] = useState({ isOpen: false, type: 'alert', message: '', onConfirm: null, onCancel: null });

  const confirmAction = (message) => new Promise(resolve => setDialog({ isOpen: true, type: 'confirm', message, onConfirm: () => { setDialog(d => ({...d, isOpen: false})); resolve(true); }, onCancel: () => { setDialog(d => ({...d, isOpen: false})); resolve(false); } }));
  const alertAction = (message) => new Promise(resolve => setDialog({ isOpen: true, type: 'alert', message, onConfirm: () => { setDialog(d => ({...d, isOpen: false})); resolve(true); }, onCancel: () => { setDialog(d => ({...d, isOpen: false})); resolve(true); } }));

  const getForm = (taskId) => reportForms[taskId] || { selectedServices: [], parts: [] };
  const setForm = (taskId, updater) => {
    setReportForms(prev => {
      const current = prev[taskId] || { selectedServices: [], parts: [] };
      const updated = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [taskId]: updated };
    });
  };

  const fetchDailyEarnings = async (date) => {
    try {
      const res = await api.get(`/mobile-repair/tech/daily-earnings?date=${date}`);
      setDailyEarnings(res.data);
    } catch {}
  };

  const fetchData = async () => {
    try {
      const [pendingRes, tasksRes, historyRes, prodRes, statsRes] = await Promise.all([
        api.get('/mobile-repair/pending'),
        api.get('/mobile-repair/my-tech-requests'),
        api.get('/mobile-repair/tech-history'),
        api.get('/products'),
        api.get('/mobile-repair/tech/stats'),
      ]);
      setPendingRequests(pendingRes.data);
      setMyTasks(tasksRes.data);
      setHistory(historyRes.data);
      setProducts(prodRes.data?.data || prodRes.data || []);
      setTechStats(statsRes.data);
      fetchDailyEarnings(selectedDate);
    } catch (err) {
      if (err.response?.status === 401) router.push('/login?redirect=/mobile-dashboard');
      else if (err.response?.status === 403) { await alertAction('Dành riêng cho Thợ Sửa Lưu Động.'); router.push('/'); }
    } finally { setLoading(false); }
  };

  useEffect(() => {
    const role = sessionStorage.getItem('role');
    const userStr = sessionStorage.getItem('user');
    if (!role || (role !== 'mobile_technician' && role !== 'admin')) {
      router.push('/'); return;
    }
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        setCurrentUser(u);
        setIsOnline(u.is_online || false);
      } catch {}
    }
    fetchData();
    const iv = setInterval(fetchData, 12000);
    return () => clearInterval(iv);
  }, []);

  const toggleOnline = async () => {
    try {
      const next = !isOnline;
      await api.put('/mobile-repair/tech/status', { is_online: next });
      setIsOnline(next);
      const u = JSON.parse(sessionStorage.getItem('user') || '{}');
      sessionStorage.setItem('user', JSON.stringify({ ...u, is_online: next }));
      // Khi tắt offline → tự chuyển sang tab my_tasks, khi bật online → fetch lại pending
      if (!next) {
        setTab('my_tasks');
        setPendingRequests([]);
      } else {
        fetchData();
      }
    } catch { await alertAction('Không thể cập nhật trạng thái'); }
  };

  // GPS — dùng console.warn tránh Next.js overlay bắt lỗi
  useEffect(() => {
    let watchId;
    if (isOnline && typeof navigator !== 'undefined' && navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => api.put('/mobile-repair/tech/location', { lat: pos.coords.latitude, lng: pos.coords.longitude }).catch(() => {}),
        (err) => console.warn('GPS:', err.message),
        { enableHighAccuracy: false, timeout: 10000 }
      );
    }
    return () => { if (watchId != null) navigator.geolocation.clearWatch(watchId); };
  }, [isOnline]);

  const handleAction = async (path, id, payload = {}) => {
    if (!(await confirmAction('Xác nhận thao tác này?'))) return false;
    try {
      await api.put(`/mobile-repair/${id}/${path}`, payload);
      fetchData();
      if (path === 'accept') setTab('my_tasks');
      return true;
    } catch (err) {
      await alertAction('Lỗi: ' + (err.response?.data?.message || 'Có lỗi xảy ra'));
      return false;
    }
  };

  const submitReport = async (taskId) => {
    const form = getForm(taskId);
    if (form.selectedServices.length === 0) { await alertAction('Chọn ít nhất 1 dịch vụ'); return; }
    const totalLabor = form.selectedServices.reduce((s, sv) => s + sv.labor, 0);
    const success = await handleAction('report', taskId, { staff_labor_cost: totalLabor, parts: form.parts });
    if (success) {
      setForm(taskId, { selectedServices: [], parts: [] });
      setOpenReport(null);
    }
  };

  // ── Task Card ──────────────────────────────────────────────────────────────
  const renderTaskCard = (req, isMine) => (
    <motion.div key={req.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
      className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">

      {/* Card Header */}
      <div className="p-5 flex items-start justify-between">
        <div className="flex gap-3 flex-1 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
            <User size={22} className="text-slate-500" />
          </div>
          <div className="min-w-0">
            <h3 className="font-black text-slate-900 dark:text-white text-lg truncate">{req.customer_name}</h3>
            <a href={`tel:${req.customer_phone}`} className="inline-flex items-center gap-1.5 text-blue-600 font-bold text-sm mt-0.5 hover:underline">
              <Phone size={12} /> {req.customer_phone}
            </a>
          </div>
        </div>
        <StatusPill status={req.status} />
      </div>

      {/* Quick Info Bar */}
      <div className="mx-5 mb-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 space-y-2">
        <div className="flex items-start gap-2">
          <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />
          <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-snug">{req.location_address || 'Chưa có địa chỉ'}</p>
        </div>
        <div className="flex items-start gap-2">
          <AlertCircle size={14} className="text-amber-500 mt-0.5 shrink-0" />
          <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{req.vehicle_condition}</p>
        </div>
      </div>

      {/* AI Insight Compact */}
      <div className="mx-5 mb-4 flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-2xl px-4 py-3">
        <span className="text-xl shrink-0">🤖</span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest mb-0.5">AI Phân tích</p>
          <p className="text-sm text-amber-800 dark:text-amber-300 font-medium truncate">{req.ai_diagnosis}</p>
        </div>
        <span className="text-xs font-black text-amber-600 shrink-0">~{Math.round(Number(req.ai_min_cost) / 1000)}K–{Math.round(Number(req.ai_max_cost) / 1000)}K</span>
      </div>

      {/* Actions Area */}
      <div className="px-5 pb-5 space-y-3">
        {/* Maps Button - always visible */}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${req.location_lat},${req.location_lng}`}
          target="_blank"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border-2 border-[#0B2447] text-[#0B2447] dark:text-white dark:border-slate-600 font-bold text-sm hover:bg-[#0B2447] hover:text-white transition-all active:scale-95"
        >
          <Navigation size={16} /> Chỉ đường tới đây
        </a>

        {/* Accept for pending */}
        {!isMine && (
          <button
            onClick={() => handleAction('accept', req.id)}
            className="w-full py-4 bg-[#0B2447] text-white font-black text-lg rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#0B2447]/20 hover:brightness-110 active:scale-95 transition-all"
          >
            <Zap size={20} className="text-yellow-400" /> NHẬN ĐƠN NÀY
          </button>
        )}

        {/* My task actions */}
        {isMine && (
          <div className="space-y-3">
            {/* Chat button for active tasks */}
            {['accepted', 'arrived', 'quoted', 'repairing', 'payment_pending'].includes(req.status) && (
              <button
                onClick={() => setShowChat(req.id)}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 border border-blue-100 dark:border-blue-800 font-bold text-sm hover:bg-blue-100 active:scale-95 transition-all"
              >
                <MessageCircle size={16} /> Chat với Khách
              </button>
            )}

            {/* Arrive */}
            {req.status === 'accepted' && (
              <button
                onClick={() => handleAction('arrive', req.id)}
                className="w-full py-4 bg-blue-600 text-white font-black text-lg rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
              >
                <MapPin size={20} className="animate-bounce" /> TÔI ĐÃ ĐẾN NƠI
              </button>
            )}

            {/* Quotation Panel */}
            {req.status === 'arrived' && (
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenReport(openReport === req.id ? null : req.id)}
                  className="w-full flex items-center justify-between px-5 py-4 font-bold text-slate-800 dark:text-white text-sm bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 transition-colors"
                >
                  <span className="flex items-center gap-2"><Wrench size={16} className="text-[#0B2447]" /> Nhập báo giá dịch vụ</span>
                  {openReport === req.id ? <ChevronUp size={16} /> : <ChevronRight size={16} />}
                </button>
                <AnimatePresence>
                  {openReport === req.id && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="p-5 border-t dark:border-slate-700">
                        <QuotationPanel
                          req={req}
                          form={getForm(req.id)}
                          setForm={(updater) => setForm(req.id, updater)}
                          products={products}
                          onSubmit={() => submitReport(req.id)}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Quoted — Waiting */}
            {req.status === 'quoted' && (
              <div className="flex gap-3 items-center bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/50 rounded-2xl p-4">
                <Timer size={24} className="text-orange-500 shrink-0 animate-pulse" />
                <div>
                  <p className="font-black text-orange-700 dark:text-orange-400 text-sm">Đang chờ khách xác nhận báo giá...</p>
                  <p className="text-xs text-orange-600/70 mt-0.5">Bạn sẽ nhận thông báo khi khách đồng ý</p>
                </div>
              </div>
            )}

            {/* Repairing */}
            {req.status === 'repairing' && (
              <button
                onClick={() => handleAction('finish-repair', req.id)}
                className="w-full py-4 bg-emerald-600 text-white font-black text-lg rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
              >
                <ShieldCheck size={20} /> XONG — BÁO THANH TOÁN
              </button>
            )}

            {/* Payment Pending */}
            {req.status === 'payment_pending' && (
              <div className="flex gap-3 items-center bg-slate-100 dark:bg-slate-800 rounded-2xl p-4 border-2 border-dashed border-slate-300 dark:border-slate-600">
                <CreditCard size={24} className="text-slate-400 shrink-0" />
                <div>
                  <p className="font-black text-slate-600 text-sm">Chờ khách thanh toán...</p>
                  <p className="text-xs text-slate-400 mt-0.5">Tổng: {Number(req.total_cost || 0).toLocaleString()}đ</p>
                </div>
              </div>
            )}

            {/* Payment Transferred */}
            {req.status === 'payment_transferred' && (
              <button
                onClick={() => handleAction('complete', req.id)}
                className="w-full py-4 bg-green-600 text-white font-black text-lg rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 active:scale-95 transition-all"
              >
                <CheckCircle size={20} /> ĐÃ NHẬN TIỀN — HOÀN TẤT
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-[#0B2447] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="font-bold text-slate-500 text-sm">Đang tải dữ liệu...</p>
      </div>
    </div>
  );

  const totalEarnings = history.filter(h => h.status === 'completed').reduce((s, h) => s + Number(h.staff_labor_cost || 0), 0);
  const completedCount = history.filter(h => h.status === 'completed').length;
  const todayCount = history.filter(h => h.status === 'completed' && new Date(h.updated_at).toDateString() === new Date().toDateString()).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
      {/* ── STICKY HEADER ─────────────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0B2447] shadow-lg safe-top">
        <div className="max-w-2xl mx-auto px-5 h-15 py-3 flex items-center justify-between">
          <div>
            <p className="font-black text-white text-lg tracking-tight italic">FixNow <span className="text-yellow-400">Tech</span></p>
            <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest">Thợ Sửa Lưu Động</p>
          </div>

          <div className="flex items-center gap-4">
            {/* Online Toggle */}
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-black uppercase ${isOnline ? 'text-green-400' : 'text-slate-500'}`}>
                {isOnline ? '● Online' : '○ Offline'}
              </span>
              <button
                onClick={toggleOnline}
                className={`w-12 h-6 rounded-full relative transition-colors duration-300 border ${isOnline ? 'bg-green-500 border-green-600' : 'bg-slate-700 border-slate-600'}`}
              >
                <motion.div animate={{ x: isOnline ? 25 : 3 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="absolute top-0.5 left-0 w-5 h-5 bg-white rounded-full shadow-md" />
              </button>
            </div>

            {/* Avatar */}
            <button onClick={() => setShowProfile(true)}
              className="w-9 h-9 rounded-xl bg-yellow-400 text-[#0B2447] font-black text-sm flex items-center justify-center shadow-lg active:scale-90 transition-transform">
              {currentUser?.name?.charAt(0).toUpperCase() || '?'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-20">
        {myTasks.length > 0 ? (
          <div className="pt-2">
            <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 p-4 rounded-2xl mb-6 border border-blue-100 dark:border-blue-800 flex items-center gap-3">
              <span className="w-8 h-8 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center shrink-0">
                <AlertCircle size={18} />
              </span>
              <div>
                <p className="font-bold text-sm">Bạn đang có đơn hàng cần xử lý!</p>
                <p className="text-xs opacity-80">Hoàn thành đơn hiện tại để nhận các đơn mới.</p>
              </div>
            </div>
            {myTasks.map(req => renderTaskCard(req, true))}
          </div>
        ) : (
          <>
            {/* ── STATS STRIP ──────────────────────────────────────────────────── */}
            <div className="flex gap-3 mt-4 mb-6">
              <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Hôm nay</p>
                <p className="text-2xl font-black text-slate-800 dark:text-white">{todayCount} <span className="text-xs font-bold text-slate-400">đơn</span></p>
              </div>
              <button
                onClick={() => setShowDatePicker(true)}
                className="flex-1 bg-[#0B2447] rounded-2xl p-4 shadow-lg relative overflow-hidden text-left hover:brightness-110 active:scale-95 transition-all"
              >
                <div className="absolute -right-3 -bottom-3 w-16 h-16 bg-white/5 rounded-full blur-xl"></div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">Doanh thu ngày</p>
                  <Calendar size={12} className="text-yellow-400" />
                </div>
                <p className="text-2xl font-black text-yellow-400">{Math.round(dailyEarnings.laborEarnings / 1000)}K <span className="text-xs font-bold text-white/40">đ</span></p>
                <p className="text-[9px] text-white/40 font-bold mt-0.5">{dailyEarnings.completedCount} đơn · {selectedDate === new Date().toISOString().split('T')[0] ? 'Hôm nay' : new Date(selectedDate + 'T00:00:00').toLocaleDateString('vi-VN')}</p>
              </button>
              <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Đánh giá</p>
                <p className="text-2xl font-black text-slate-800 dark:text-white">{techStats.avgRating}<span className="text-sm">⭐</span></p>
              </div>
            </div>

            {/* ── TABS ────────────────────────────────────────────────────────── */}
            <div className="flex gap-2 mb-6 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
              {[
                ...(isOnline ? [{ id: 'pending', label: 'Đơn Mới', count: pendingRequests.length }] : []),
                { id: 'my_tasks', label: 'Đang Xử Lý', count: myTasks.length },
              ].map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
              className={`relative flex-1 py-3 text-xs font-black uppercase rounded-xl transition-all duration-300 ${tab === t.id ? 'bg-white dark:bg-slate-800 text-[#0B2447] dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
              {t.label}
              {t.count > 0 && (
                <span className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-black ${tab === t.id ? 'bg-[#0B2447] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>{t.count}</span>
              )}
            </button>
              ))}
            </div>

            {/* ── OFFLINE NOTICE ──────────────────────────────────────────────── */}
            {!isOnline && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 bg-amber-50 dark:bg-amber-900/20 border-2 border-dashed border-amber-300 dark:border-amber-700 rounded-2xl p-5 flex items-center gap-4"
              >
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-800/30 flex items-center justify-center shrink-0">
              <WifiOff size={22} className="text-amber-600" />
            </div>
            <div>
              <p className="font-black text-amber-700 dark:text-amber-400 text-sm">Bạn đang ở chế độ Offline</p>
              <p className="text-xs text-amber-600/70 dark:text-amber-500/70 mt-0.5">Bật trạng thái Online ở trên để nhận đơn mới từ khách hàng</p>
            </div>
          </motion.div>
        )}

        {/* ── CONTENT ─────────────────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {tab === 'pending' && isOnline && (
            <motion.div key="pending" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-4">
              {pendingRequests.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto mb-4">
                    <Bell size={28} className="text-slate-300" />
                  </div>
                  <p className="font-bold text-slate-400 uppercase tracking-widest text-xs">Không có đơn mới</p>
                  <p className="text-xs text-slate-300 mt-1">Hệ thống tự động cập nhật mỗi 12 giây</p>
                </div>
              ) : (
                pendingRequests.map(req => renderTaskCard(req, false))
              )}
            </motion.div>
          )}
          {tab === 'my_tasks' && (
            <motion.div key="tasks" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
              {myTasks.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck size={28} className="text-slate-300" />
                  </div>
                  <p className="font-bold text-slate-400 uppercase tracking-widest text-xs">Chưa nhận đơn nào</p>
                </div>
              ) : (
                myTasks.map(req => renderTaskCard(req, true))
              )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* ── PROFILE MODAL ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showProfile && (
          <div className="fixed inset-0 z-60 flex items-end sm:items-center justify-center p-0 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowProfile(false)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">

              {/* Header */}
              <div className="p-6 border-b dark:border-slate-800 flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">Hồ sơ của tôi</h2>
                  <p className="text-xs text-slate-400 mt-0.5">FixNow Certified Partner</p>
                </div>
                <button onClick={() => setShowProfile(false)} className="w-9 h-9 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center"><X size={18} /></button>
              </div>

              <div className="flex-1 overflow-y-auto">
                {/* ID Card */}
                <div className="bg-[#0B2447] text-white p-6 m-5 rounded-2xl relative overflow-hidden">
                  <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/5 rounded-full"></div>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-yellow-400 flex items-center justify-center text-[#0B2447] text-2xl font-black shrink-0">
                      {currentUser?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-black">{currentUser?.name}</h3>
                      <p className="text-yellow-400 text-xs font-bold uppercase">{currentUser?.role === 'admin' ? 'Admin' : 'Kỹ Thuật Viên'}</p>
                      <p className="text-white/60 text-xs mt-1 flex items-center gap-1"><Phone size={10} /> {currentUser?.phone || 'N/A'}</p>
                    </div>
                    <div className={`ml-auto px-2 py-1 rounded-lg text-xs font-black border ${isOnline ? 'bg-green-500/20 border-green-500/30 text-green-400' : 'bg-slate-700 border-slate-600 text-slate-400'}`}>
                      {isOnline ? '● ONLINE' : '○ OFFLINE'}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-5">
                    {[
                      { label: 'Thu nhập', value: `${Math.round(totalEarnings / 1000)}K đ` },
                      { label: 'Hoàn thành', value: `${completedCount} đơn` },
                      { label: 'Đánh giá', value: `${techStats.avgRating} ⭐` },
                    ].map(s => (
                      <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                        <p className="text-[10px] text-white/40 font-bold uppercase">{s.label}</p>
                        <p className="text-base font-black text-yellow-400 mt-0.5">{s.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent History */}
                <div className="px-5 pb-5 space-y-3">
                  <p className="font-black text-slate-700 dark:text-slate-300 text-sm uppercase tracking-wider flex items-center gap-2">
                    <History size={16} className="text-[#0B2447]" /> Lịch sử gần đây
                  </p>
                  {history.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 dark:bg-slate-800/30 rounded-2xl">
                      <p className="text-sm text-slate-400">Chưa có lịch sử</p>
                    </div>
                  ) : (
                    history.slice(0, 8).map(req => (
                      <div key={req.id} className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${req.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'}`}>
                          {req.status === 'completed' ? <CheckCircle size={16} /> : <X size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm text-slate-800 dark:text-white truncate">{req.customer_name}</p>
                          <p className="text-xs text-slate-400">{new Date(req.updated_at).toLocaleDateString('vi-VN')} · ID #{req.id}</p>
                        </div>
                        <p className="font-black text-sm text-[#0B2447] dark:text-yellow-400 shrink-0">
                          {Number(req.staff_labor_cost || 0).toLocaleString()}đ
                        </p>
                      </div>
                    ))
                  )}

                  <button
                    onClick={() => { sessionStorage.clear(); window.location.href = '/login'; }}
                    className="w-full mt-4 py-4 bg-red-50 dark:bg-red-900/10 text-red-600 font-black rounded-2xl border-2 border-dashed border-red-200 dark:border-red-900/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
                  >
                    <LogOut size={18} /> Đăng xuất
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── CHAT MODAL ────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showChat && (
          <ChatModal requestId={showChat} currentUserId={currentUser?.id} onClose={() => setShowChat(null)} />
        )}
      </AnimatePresence>

      {/* ── CUSTOM DIALOG ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {dialog.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={dialog.onCancel} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl">
              <div className="mx-auto w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className={`w-8 h-8 ${dialog.type === 'confirm' ? 'text-blue-500' : 'text-amber-500'}`} />
              </div>
              <h3 className="text-xl font-black text-center text-slate-800 dark:text-white mb-2">Thông báo</h3>
              <p className="text-center text-slate-500 dark:text-slate-400 mb-6">{dialog.message}</p>
              <div className="flex gap-3">
                {dialog.type === 'confirm' && (
                  <button onClick={dialog.onCancel} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl active:scale-95 transition-all">
                    Huỷ
                  </button>
                )}
                <button onClick={dialog.onConfirm} className="flex-1 py-3 bg-[#0B2447] text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all">
                  Đồng ý
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── DATE PICKER MODAL (Doanh thu theo ngày) ──────────────────────────── */}
      <AnimatePresence>
        {showDatePicker && (
          <div className="fixed inset-0 z-60 flex items-end sm:items-center justify-center p-0 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowDatePicker(false)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden">

              {/* Header */}
              <div className="p-6 border-b dark:border-slate-800 flex justify-between items-center bg-[#0B2447]">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2"><BarChart2 size={20} className="text-yellow-400" /> Doanh thu theo ngày</h2>
                  <p className="text-[10px] text-white/50 font-bold mt-0.5">Chọn ngày để xem chi tiết doanh thu</p>
                </div>
                <button onClick={() => setShowDatePicker(false)} className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                  <X size={18} className="text-white/70" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Date Input */}
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Chọn ngày</label>
                  <input
                    type="date"
                    value={selectedDate}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      fetchDailyEarnings(e.target.value);
                    }}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold text-base focus:border-[#0B2447] outline-none transition-all"
                  />
                </div>

                {/* Quick Buttons */}
                <div className="flex gap-2">
                  {[
                    { label: 'Hôm nay', date: new Date().toISOString().split('T')[0] },
                    { label: 'Hôm qua', date: new Date(Date.now() - 86400000).toISOString().split('T')[0] },
                    { label: '2 ngày trước', date: new Date(Date.now() - 172800000).toISOString().split('T')[0] },
                  ].map(q => (
                    <button
                      key={q.label}
                      onClick={() => { setSelectedDate(q.date); fetchDailyEarnings(q.date); }}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all active:scale-95 ${
                        selectedDate === q.date
                          ? 'bg-[#0B2447] text-yellow-400 shadow-md'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>

                {/* Results Card */}
                <div className="bg-[#0B2447] rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/5 rounded-full"></div>
                  <div className="absolute -left-4 -bottom-4 w-16 h-16 bg-yellow-400/5 rounded-full blur-lg"></div>
                  
                  <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-1">
                    {selectedDate === new Date().toISOString().split('T')[0]
                      ? '📅 Doanh thu hôm nay'
                      : `📅 Ngày ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('vi-VN')}`}
                  </p>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                      <p className="text-[10px] text-white/40 font-bold uppercase">Tiền công</p>
                      <p className="text-xl font-black text-yellow-400 mt-1">{dailyEarnings.laborEarnings.toLocaleString()}<span className="text-xs text-white/40">đ</span></p>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                      <p className="text-[10px] text-white/40 font-bold uppercase">Tổng doanh thu</p>
                      <p className="text-xl font-black text-white mt-1">{dailyEarnings.totalRevenue.toLocaleString()}<span className="text-xs text-white/40">đ</span></p>
                    </div>
                  </div>

                  <div className="mt-4 bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                    <p className="text-[10px] text-white/40 font-bold uppercase">Số đơn hoàn thành</p>
                    <p className="text-2xl font-black text-green-400 mt-1">{dailyEarnings.completedCount} <span className="text-xs text-white/40">đơn</span></p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
