"use client";

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RefreshCw, MapPin, Phone, Wrench, CreditCard, CheckCircle,
  AlertTriangle, MessageCircle, Send, X, ChevronRight, ChevronDown
} from 'lucide-react';
import api from '@/services/api';

const STATUS_TEXT = {
  pending:              { text: 'Đang tìm thợ gần bạn...', color: 'text-amber-600',  bg: 'bg-amber-50',   border: 'border-amber-200' },
  accepted:             { text: 'Thợ đang trên đường đến', color: 'text-blue-600',   bg: 'bg-blue-50',    border: 'border-blue-200' },
  arrived:              { text: 'Thợ đã đến, đang kiểm tra xe', color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
  quoted:               { text: 'Thợ đã gửi báo giá, cần xác nhận', color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' },
  repairing:            { text: 'Đang tiến hành sửa chữa...', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  payment_pending:      { text: 'Vui lòng thanh toán cho thợ', color: 'text-slate-700', bg: 'bg-slate-50', border: 'border-slate-200' },
  payment_transferred:  { text: 'Đợi thợ xác nhận đã nhận tiền', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  completed:            { text: 'Hoàn tất! Cảm ơn bạn đã dùng FixNow', color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200' },
  cancelled:            { text: 'Yêu cầu đã bị huỷ', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
};

const PROGRESS = { pending: 10, accepted: 30, arrived: 50, quoted: 60, repairing: 75, payment_pending: 90, payment_transferred: 95, completed: 100, cancelled: 0 };

// ── Chat section (embedded in page) ──────────────────────────────────────────
function ChatSection({ requestId, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [prevCount, setPrevCount] = useState(0);
  const bottomRef = useRef(null);

  const fetchChats = async () => {
    try {
      const res = await api.get(`/mobile-repair/${requestId}/chats`);
      const data = res.data;
      setMessages(data);
      if (!open && data.length > prevCount) {
        setUnread(u => u + (data.length - prevCount));
      }
      setPrevCount(data.length);
    } catch {}
  };

  useEffect(() => {
    fetchChats();
    const iv = setInterval(fetchChats, 4000);
    return () => clearInterval(iv);
  }, [requestId, open]);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [open, messages]);

  const send = async () => {
    if (!text.trim()) return;
    try {
      await api.post(`/mobile-repair/${requestId}/chats`, { message: text });
      setText('');
      fetchChats();
    } catch {}
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      {/* Toggle header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <MessageCircle size={18} className="text-blue-600" />
          </div>
          <div className="text-left">
            <p className="font-bold text-slate-800 dark:text-white text-sm">Chat với thợ sửa xe</p>
            <p className="text-xs text-slate-400">{messages.length} tin nhắn</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unread > 0 && (
            <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center">{unread}</span>
          )}
          {open ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-slate-100 dark:border-slate-700">
            {/* Messages */}
            <div className="h-64 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-900/50">
              {messages.length === 0 && (
                <div className="text-center py-10">
                  <MessageCircle size={32} className="mx-auto text-slate-200 dark:text-slate-700 mb-2" />
                  <p className="text-sm text-slate-400">Chưa có tin nhắn. Hỏi thợ bất cứ điều gì!</p>
                </div>
              )}
              {messages.map(m => {
                const isMe = m.sender_id === currentUserId;
                return (
                  <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${isMe ? 'bg-[#0B2447] text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-tl-none border border-slate-100 dark:border-slate-700'}`}>
                      {!isMe && <p className="text-[10px] font-bold text-blue-500 mb-1">{m.sender_name}</p>}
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
            <div className="p-3 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
              <div className="flex gap-2">
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && send()}
                  placeholder="Nhắn gì đó cho thợ..."
                  className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0B2447]"
                />
                <button
                  onClick={send}
                  disabled={!text.trim()}
                  className="w-10 h-10 rounded-xl bg-[#0B2447] text-yellow-400 flex items-center justify-center disabled:opacity-30 active:scale-95 transition-transform shadow-md"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Tracking Page ────────────────────────────────────────────────────────
function FixNowTracking() {
  const router = useRouter();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [dialog, setDialog] = useState({ isOpen: false, type: 'alert', message: '', onConfirm: null, onCancel: null });

  const confirmAction = (message) => new Promise(resolve => setDialog({ isOpen: true, type: 'confirm', message, onConfirm: () => { setDialog(d => ({...d, isOpen: false})); resolve(true); }, onCancel: () => { setDialog(d => ({...d, isOpen: false})); resolve(false); } }));
  const alertAction = (message) => new Promise(resolve => setDialog({ isOpen: true, type: 'alert', message, onConfirm: () => { setDialog(d => ({...d, isOpen: false})); resolve(true); }, onCancel: () => { setDialog(d => ({...d, isOpen: false})); resolve(true); } }));

  const searchParams = useSearchParams();
  const requestId = searchParams.get('id');

  useEffect(() => {
    const stored = sessionStorage.getItem('user');
    if (stored) {
      try { setCurrentUser(JSON.parse(stored)); } catch {}
    }
  }, []);

  const fetchRequest = async () => {
    try {
      const res = await api.get('/mobile-repair/my-requests');
      if (res.data && res.data.length > 0) {
        if (requestId) {
          const found = res.data.find(r => r.id == requestId);
          setRequest(found || res.data[0]);
        } else {
          setRequest(res.data[0]);
        }
      } else {
        setRequest(null);
      }
    } catch (err) {
      if (err.response?.status === 401) router.push('/login?redirect=/fixnow/tracking');
      else if (err.response?.status === 403) { await alertAction("Vui lòng đăng nhập đúng tài khoản."); router.push('/'); }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequest();
    const interval = setInterval(fetchRequest, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleApproveQuote = async () => {
    if (!(await confirmAction('Bạn đồng ý với chi phí báo giá này?'))) return;
    setActionLoading(true);
    try { await api.put(`/mobile-repair/${request.id}/approve-quote`); fetchRequest(); }
    catch (err) { await alertAction('Có lỗi: ' + err.response?.data?.message); }
    finally { setActionLoading(false); }
  };

  const handleTransferPayment = async () => {
    if (!(await confirmAction('Bạn xác nhận đã chuyển khoản cho thợ?'))) return;
    setActionLoading(true);
    try { await api.put(`/mobile-repair/${request.id}/transfer-payment`); fetchRequest(); }
    catch (err) { await alertAction('Có lỗi: ' + err.response?.data?.message); }
    finally { setActionLoading(false); }
  };

  const handleCancel = async () => {
    if (!(await confirmAction('Bạn chắc chắn muốn huỷ yêu cầu này?'))) return;
    setActionLoading(true);
    try { await api.put(`/mobile-repair/${request.id}/cancel`); fetchRequest(); }
    catch (err) { await alertAction('Có lỗi: ' + err.response?.data?.message); }
    finally { setActionLoading(false); }
  };

  if (loading && !request) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-[#0B2447] mx-auto mb-2" />
          <p className="text-sm text-slate-400 font-medium">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-10 text-center max-w-sm w-full">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Wrench size={28} className="text-slate-400" />
          </div>
          <h2 className="text-xl font-black text-slate-800 mb-2">Chưa có yêu cầu nào</h2>
          <p className="text-sm text-slate-400 mb-6">Bạn chưa có yêu cầu sửa xe đang hoạt động.</p>
          <button onClick={() => router.push('/fixnow')}
            className="w-full py-3 bg-[#0B2447] text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all">
            Gọi thợ ngay
          </button>
        </div>
      </div>
    );
  }

  const { status, tech_name, tech_phone, total_cost, staff_labor_cost, parts_details } = request;
  const statusCfg = STATUS_TEXT[status] || STATUS_TEXT.pending;
  const progressPercent = PROGRESS[status] ?? 0;

  let parsedParts = [];
  try {
    if (parts_details) parsedParts = typeof parts_details === 'string' ? JSON.parse(parts_details) : parts_details;
  } catch {}

  const showChat = ['accepted', 'arrived', 'quoted', 'repairing', 'payment_pending', 'payment_transferred'].includes(status);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 px-4">
      <div className="max-w-lg mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Theo dõi Đơn sửa xe</h1>
            <p className="text-xs text-slate-400 mt-0.5">Mã đơn #{request.id} · Tự động cập nhật</p>
          </div>
          <button onClick={fetchRequest} className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shadow-sm hover:bg-slate-50 active:scale-90 transition-all">
            <RefreshCw size={16} className="text-slate-500" />
          </button>
        </div>

        {/* Status Card */}
        <div className={`rounded-2xl border p-5 ${statusCfg.bg} ${statusCfg.border}`}>
          <div className="flex items-center gap-3 mb-4">
            <span className={`w-3 h-3 rounded-full ${status === 'completed' ? 'bg-green-500' : status === 'cancelled' ? 'bg-red-500' : 'bg-current animate-pulse'} ${statusCfg.color}`}></span>
            <p className={`font-black text-base ${statusCfg.color}`}>{statusCfg.text}</p>
          </div>
          {/* Progress */}
          <div className="space-y-1">
            <div className="w-full bg-white/60 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${progressPercent}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
                className={`h-full rounded-full ${status === 'cancelled' ? 'bg-red-400' : 'bg-[#0B2447]'}`} />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-bold px-0.5">
              <span>Đặt lịch</span><span>Đang sửa</span><span>Hoàn thành</span>
            </div>
          </div>
        </div>

        {/* Technician Info */}
        {tech_name && status !== 'cancelled' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-5">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Thợ sửa xe của bạn</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#0B2447] flex items-center justify-center text-yellow-400 font-black text-lg shadow">
                  {tech_name.charAt(0)}
                </div>
                <div>
                  <p className="font-black text-slate-900 dark:text-white">{tech_name}</p>
                  <p className="text-sm text-slate-500">{tech_phone}</p>
                </div>
              </div>
              {tech_phone && (
                <a href={`tel:${tech_phone}`}
                  className="w-11 h-11 bg-green-100 dark:bg-green-900/30 text-green-700 rounded-xl flex items-center justify-center shadow-sm active:scale-90 transition-all">
                  <Phone size={18} />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Quote Details */}
        {['quoted', 'repairing', 'payment_pending', 'payment_transferred', 'completed'].includes(status) && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-5">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Chi tiết Báo giá</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Công thợ</span>
                <span className="font-bold">{Number(staff_labor_cost).toLocaleString()}đ</span>
              </div>
              {parsedParts.length > 0 && (
                <>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pt-1">Linh kiện:</div>
                  {parsedParts.map((p, i) => (
                    <div key={i} className="flex justify-between text-slate-500 pl-2 text-xs">
                      <span>{p.name} x{p.quantity}</span>
                      <span>{(p.price * p.quantity).toLocaleString()}đ</span>
                    </div>
                  ))}
                </>
              )}
            </div>
            <div className="mt-4 flex justify-between items-center bg-[#0B2447] text-white p-4 rounded-xl">
              <span className="font-bold">Tổng cộng</span>
              <span className="text-xl font-black text-yellow-400">{Number(total_cost).toLocaleString()}đ</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {status === 'pending' && (
            <button onClick={handleCancel} disabled={actionLoading}
              className="w-full py-3.5 bg-red-50 text-red-600 font-bold rounded-2xl border border-red-200 active:scale-95 transition-all">
              Huỷ yêu cầu
            </button>
          )}

          {status === 'quoted' && (
            <div className="space-y-3">
              <div className="flex gap-2.5 items-start bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/50 p-4 rounded-2xl text-sm">
                <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                <p className="text-orange-700 dark:text-orange-300 font-medium">Thợ đã gửi báo giá. Vui lòng xem rồi xác nhận để thợ tiến hành sửa.</p>
              </div>
              <button onClick={handleApproveQuote} disabled={actionLoading}
                className="w-full py-4 bg-[#0B2447] text-white font-black text-base rounded-2xl shadow-lg active:scale-95 transition-all">
                {actionLoading ? 'Đang xử lý...' : '✅ Đồng ý — Bắt đầu sửa chữa'}
              </button>
              <button onClick={handleCancel} disabled={actionLoading}
                className="w-full py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl active:scale-95 transition-all">
                Từ chối & Huỷ đơn
              </button>
            </div>
          )}

          {status === 'payment_pending' && (
            <div className="space-y-3">
              <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4 flex items-center gap-3">
                <CreditCard size={22} className="text-slate-400 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-white text-sm">Thanh toán chuyển khoản</p>
                  <p className="text-xs text-slate-400 mt-0.5">Số tiền: <strong className="text-[#0B2447]">{Number(total_cost).toLocaleString()}đ</strong></p>
                </div>
              </div>
              <button onClick={handleTransferPayment} disabled={actionLoading}
                className="w-full py-4 bg-green-600 text-white font-black text-base rounded-2xl shadow-lg shadow-green-500/20 flex items-center justify-center gap-2 active:scale-95 transition-all">
                <CheckCircle size={20} />
                {actionLoading ? 'Đang xử lý...' : 'Tôi đã chuyển khoản'}
              </button>
            </div>
          )}

          {status === 'completed' && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center">
              <CheckCircle size={32} className="mx-auto text-green-600 mb-2" />
              <p className="font-black text-green-700 text-lg">Dịch vụ hoàn tất!</p>
              <p className="text-sm text-green-600/80 mt-1">Cảm ơn bạn đã sử dụng FixNow</p>
              <button onClick={() => router.push('/fixnow')} className="mt-4 px-6 py-2.5 bg-[#0B2447] text-white font-bold rounded-xl text-sm active:scale-95 transition-all">
                Gọi thợ lần khác
              </button>
            </div>
          )}
        </div>

        {/* Chat Section — only visible when tech is assigned */}
        {showChat && (
          <ChatSection requestId={request.id} currentUserId={currentUser?.id} />
        )}

        {/* Custom Dialog */}
        <AnimatePresence>
          {dialog.isOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={dialog.onCancel} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl">
                <div className="mx-auto w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle className={`w-8 h-8 ${dialog.type === 'confirm' ? 'text-blue-500' : 'text-amber-500'}`} />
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

      </div>
    </div>
  );
}

export default function FixNowTrackingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-24 text-center text-slate-400">Đang tải...</div>}>
      <FixNowTracking />
    </Suspense>
  );
}
