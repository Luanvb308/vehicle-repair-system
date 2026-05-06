"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Wrench, TrendingUp, DollarSign, AlertCircle,
  CheckCircle2, Clock, XCircle, ChevronRight, LogOut,
  BarChart3, Shield, Search, Trash2, Edit3, Filter,
  Star, Activity, RefreshCw, Package, Plus, X, Store, MapPin
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/services/api';

// ─── Helper: Trích xuất URL ảnh gốc từ Google Images ────────────────────────
function extractDirectImageUrl(url) {
  if (!url) return '';
  try {
    // Nếu là link Google Images (google.com/imgres?...)
    if (url.includes('google.com/imgres')) {
      const parsed = new URL(url);
      const imgurl = parsed.searchParams.get('imgurl');
      if (imgurl) return decodeURIComponent(imgurl);
    }
    // Nếu là link Google redirect
    if (url.includes('google.com') && url.includes('imgurl=')) {
      const match = url.match(/imgurl=([^&]+)/);
      if (match) return decodeURIComponent(match[1]);
    }
  } catch {}
  return url; // Trả nguyên nếu không phải link Google
}

// ─── Constants & Mock Data ──────────────────────────────────────────────────
const MOCK_REQUESTS = [
  { id: 'RQ2901', user: 'Nguyễn Văn A', issue: 'Thủng xăm xe Vision', location: 'Q.1, TP.HCM', mechanic: 'Trần Bình', time: '10:30', status: 'completed' },
  { id: 'RQ2902', user: 'Lê Thị B', issue: 'Hết bình Honda Lead', location: 'Q.3, TP.HCM', mechanic: 'Lê Hùng', time: '11:15', status: 'in_progress' },
  { id: 'RQ2903', user: 'Phạm Văn C', issue: 'Đứt dây curoa Sh', location: 'Q.7, TP.HCM', mechanic: null, time: '11:45', status: 'pending' },
];

// ─── Sub-components ─────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, change, color }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-[2rem] p-6 shadow-xl border border-white/10 ${color}`}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-black uppercase tracking-widest opacity-70 mb-1">{label}</p>
          <p className="text-3xl font-black mt-1 leading-none">{value}</p>
          {change && <p className="text-[10px] mt-2 font-bold opacity-60 uppercase tracking-tight">{change}</p>}
        </div>
        <div className="p-3.5 rounded-2xl bg-white/20 backdrop-blur-md shadow-inner">
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const map = {
    active:      { text: 'Hoạt động', cls: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
    suspended:   { text: 'Tạm khóa',  cls: 'bg-red-500/10 text-red-500 border-red-500/20' },
    completed:   { text: 'Xong',      cls: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
    in_progress: { text: 'Đang làm',   cls: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
    pending:     { text: 'Chờ thợ',   cls: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  };
  const { text, cls } = map[status] || { text: status, cls: 'bg-slate-100 text-slate-700' };
  return <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${cls}`}>{text}</span>;
}

// ─── Main Admin Page ─────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [admin, setAdmin] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [realStats, setRealStats] = useState(null);
  
  // Parts state
  const [parts, setParts] = useState([]);
  const [metaData, setMetaData] = useState({ categories: [], brands: [], vehicleTypes: [] });
  const [isEditingPart, setIsEditingPart] = useState(null); 
  const [partForm, setPartForm] = useState({
    name: '', product_code: '', price: 0, quantity: 0, description: '',
    category_id: '', brand_id: '', vehicle_type_id: '', image: ''
  });

  const tabs = [
    { id: 'overview', label: 'Tổng quan', icon: BarChart3 },
    { id: 'users', label: 'Người dùng', icon: Users },
    { id: 'mechanics', label: 'Thợ sửa xe', icon: Activity },
    { id: 'shops', label: 'Cửa hàng', icon: Store },
    { id: 'parts', label: 'Linh kiện', icon: Package },
    { id: 'requests', label: 'Yêu cầu sửa xe', icon: Wrench },
  ];

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const stored = sessionStorage.getItem('user');
        if (stored) {
          const user = JSON.parse(stored);
          if (user.role !== 'admin') {
            window.location.href = '/';
            return;
          }
          setAdmin(user);
        } else {
          window.location.href = '/login';
          return;
        }

        const [usersRes, partsRes, metaRes, storesRes, statsRes] = await Promise.all([
          api.get('/users'),
          api.get('/products'),
          api.get('/products/metadata'),
          api.get('/stores'),
          api.get('/admin/stats'),
        ]);
        setUsers(usersRes.data);
        setParts(partsRes.data);
        setMetaData(metaRes.data);
        setStores(storesRes.data);
        setRealStats(statsRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    
    fetchInitialData();
  }, [activeTab]);

  const filteredUsers = users.filter(u => u.role === 'customer' && (
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  ));

  const filteredMechanics = users.filter(u => u.role === 'mobile_technician' && (
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  ));

  const handleToggleUserStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      await api.put(`/users/${user.id}/status`, { status: newStatus });
      setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
    } catch (error) {
      alert("Lỗi khi cập nhật trạng thái người dùng");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn xóa người dùng này?")) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (error) {
      alert(error.response?.data?.message || "Lỗi khi xóa người dùng");
    }
  };

  const handleSavePart = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...partForm,
        price: Number(partForm.price),
        quantity: Number(partForm.quantity)
      };

      if (isEditingPart === 'new') {
        await api.post('/products', payload);
      } else {
        await api.put(`/products/${isEditingPart.id}`, payload);
      }
      setIsEditingPart(null);
      const res = await api.get('/products');
      setParts(res.data);
    } catch (error) {
      alert("Lỗi khi lưu linh kiện: " + (error.response?.data?.message || error.message));
    }
  };

  const handleDeletePart = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn xóa linh kiện này?")) return;
    try {
      await api.delete(`/products/${id}`);
      setParts(parts.filter(p => p.id !== id));
    } catch (error) {
      alert("Lỗi khi xóa linh kiện");
    }
  };

  const openEditPart = (part = null) => {
    if (part) {
      setIsEditingPart(part);
      setPartForm({
        name: part.name, product_code: part.product_code, price: part.price,
        quantity: part.quantity, description: part.description || '',
        category_id: part.category_id || '', brand_id: part.brand_id || '',
        vehicle_type_id: part.vehicle_type_id || '', image: part.image || ''
      });
    } else {
      setIsEditingPart('new');
      setPartForm({
        name: '', product_code: '', price: 0, quantity: 0, description: '',
        category_id: '', brand_id: '', vehicle_type_id: '', image: ''
      });
    }
  };

  const [isEditingMechanic, setIsEditingMechanic] = useState(null);
  const [mechanicForm, setMechanicForm] = useState({
    name: '', email: '', password: '', phone: '',
    experience_years: 0, specialization: '', bio: '', store_id: ''
  });

  const [isEditingStore, setIsEditingStore] = useState(null);
  const [storeForm, setStoreForm] = useState({
    name: '', address: '', phone: '', latitude: '', longitude: '',
    managerName: '', managerEmail: '', managerPassword: ''
  });

  const handleSaveStore = async (e) => {
    e.preventDefault();
    try {
      if (isEditingStore === 'new') {
        await api.post('/stores', storeForm);
      } else {
        await api.put(`/stores/${isEditingStore.id}`, storeForm);
      }
      setIsEditingStore(null);
      const res = await api.get('/stores');
      setStores(res.data);
    } catch (error) {
      alert("Lỗi khi lưu cửa hàng: " + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteStore = async (id) => {
    if (!confirm('Bạn có chắc muốn xóa cửa hàng này?')) return;
    try {
      await api.delete(`/stores/${id}`);
      setStores(stores.filter(s => s.id !== id));
    } catch (error) {
      alert("Lỗi khi xóa cửa hàng: " + (error.response?.data?.message || error.message));
    }
  };

  const handleSaveMechanic = async (e) => {
    e.preventDefault();
    try {
      if (isEditingMechanic === 'new') {
        await api.post('/users/mechanics', mechanicForm);
      } else {
        await api.put(`/users/mechanics/${isEditingMechanic.id}`, mechanicForm);
      }
      setIsEditingMechanic(null);
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (error) {
      alert("Lỗi khi lưu thông tin thợ: " + (error.response?.data?.details || error.response?.data?.message || error.message));
    }
  };

  const openEditMechanic = (mechanic = null) => {
    if (mechanic) {
      setIsEditingMechanic(mechanic);
      setMechanicForm({
        name: mechanic.name, email: mechanic.email, password: '', phone: mechanic.phone || '',
        experience_years: mechanic.experience_years || 0, specialization: mechanic.specialization || '',
        bio: mechanic.bio || '', store_id: mechanic.store_id || ''
      });
    } else {
      setIsEditingMechanic('new');
      setMechanicForm({
        name: '', email: '', password: '', phone: '',
        experience_years: 0, specialization: '', bio: '', store_id: ''
      });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (!admin) return (
    <div className="min-h-screen flex items-center justify-center bg-transparent">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      {/* ── SIDEBAR (NAVY BRAND) ── */}
      <aside className="w-72 bg-[#0B2447] text-white flex flex-col shrink-0 shadow-2xl relative z-40">
        <div className="p-8">
          <Link href="/" className="group flex flex-col items-center gap-4 transition-all hover:scale-105 active:scale-95">
            <div className="relative w-20 h-20 rounded-3xl overflow-hidden bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-xl shadow-2xl group-hover:border-accent-500/50 transition-colors">
              <Image src="/fixnow-logo.png" alt="FixNow" width={64} height={64} className="object-contain" priority />
            </div>
            <div className="text-center leading-none">
              <p className="text-white font-black text-xl tracking-[0.2em] uppercase italic">FixNow</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.4em] mt-1" style={{ color: '#F59E0B' }}>Administrator</p>
            </div>
          </Link>
        </div>

        <div className="px-8 mb-4">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>

        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar pt-2">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full group flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 relative ${
                  isActive ? 'text-slate-900' : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="active-tab-bg"
                    className="absolute inset-0 rounded-2xl shadow-lg bg-accent-500"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <tab.icon size={20} className={`relative z-10 ${isActive ? 'text-slate-900' : 'text-white/40'}`} />
                <span className="relative z-10">{tab.label}</span>
                {isActive && <ChevronRight size={16} className="relative z-10 ml-auto opacity-50" />}
              </button>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-white/5 border border-white/10 rounded-[2rem] p-4 backdrop-blur-md shadow-inner">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center text-slate-900 font-black">
                {admin.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-black uppercase truncate max-w-[120px]">{admin.name}</p>
                <p className="text-[10px] text-accent-400 font-bold uppercase">Online</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all shadow-lg"
            >
              <LogOut size={14} /> Đăng xuất
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-1 overflow-auto flex flex-col relative">
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
             <h1 className="text-xl font-black text-slate-800 uppercase tracking-tight">{tabs.find(t => t.id === activeTab)?.label}</h1>
          </div>
          <button onClick={() => window.location.reload()} className="p-2.5 rounded-xl hover:bg-slate-100 transition-colors">
            <RefreshCw size={18} className="text-slate-400" />
          </button>
        </header>

        <div className="p-8 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                    <StatCard icon={Users} label="Người dùng" value={realStats?.totalUsers || 0} change="Thành viên hệ thống" color="bg-primary-600 text-white" />
                    <StatCard icon={Activity} label="Đang xử lý" value={realStats?.activeRepairs || 0} change="Yêu cầu sửa xe" color="bg-amber-500 text-white" />
                    <StatCard icon={CheckCircle2} label="Hoàn thành" value={realStats?.completedJobs || 0} change="Đơn hàng xong" color="bg-emerald-600 text-white" />
                    <StatCard icon={DollarSign} label="Doanh thu" value={`${((realStats?.totalRevenue || 0) / 1000000).toFixed(1)}M`} change="Triệu VNĐ" color="bg-violet-600 text-white" />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100">
                      <h2 className="font-black text-slate-800 mb-6 uppercase tracking-tight">Doanh thu</h2>
                      <div className="h-64 flex items-end gap-3">
                        {(realStats?.monthlySales || []).map((m, i) => (
                          <div key={i} className="flex-1 bg-slate-100 rounded-t-xl relative group" style={{ height: `${(m.revenue / (realStats?.totalRevenue || 1)) * 100}%` }}>
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full mb-2 opacity-0 group-hover:opacity-100 transition bg-slate-800 text-white text-[10px] px-2 py-1 rounded">
                              {Number(m.revenue).toLocaleString()}đ
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100">
                      <h2 className="font-black text-slate-800 mb-6 uppercase tracking-tight">Gần đây</h2>
                      <div className="space-y-4">
                        {MOCK_REQUESTS.map(req => (
                          <div key={req.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                            <div>
                              <p className="text-sm font-bold text-slate-800">{req.user}</p>
                              <p className="text-[10px] text-slate-400 font-medium">{req.issue}</p>
                            </div>
                            <StatusBadge status={req.status} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'parts' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                    <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Quản lý Linh kiện</h2>
                    <button onClick={() => openEditPart()} className="flex items-center gap-2 bg-[#0B2447] text-accent-500 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl">
                      <Plus size={18} /> Thêm mới
                    </button>
                  </div>
                  <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                    <table className="w-full text-sm text-left">
                       <thead className="bg-slate-50 text-slate-400 font-black text-[10px] uppercase tracking-widest border-b border-slate-100">
                         <tr>
                           <th className="px-8 py-4">Sản phẩm</th>
                           <th className="px-6 py-4">Giá</th>
                           <th className="px-6 py-4">Tồn</th>
                           <th className="px-8 py-4 text-right">Action</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-50">
                         {parts.map(p => (
                           <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                             <td className="px-8 py-5">
                               <p className="font-bold text-slate-800">{p.name}</p>
                               <p className="text-[10px] text-slate-400 uppercase">{p.product_code}</p>
                             </td>
                             <td className="px-6 py-5 font-bold text-primary-600">{Number(p.price).toLocaleString()}đ</td>
                             <td className="px-6 py-5"><span className="bg-slate-100 px-2 py-1 rounded-lg text-[10px] font-bold">{p.quantity} PCS</span></td>
                             <td className="px-8 py-5 text-right flex justify-end gap-2">
                               <button onClick={() => openEditPart(p)} className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all"><Edit3 size={14} /></button>
                               <button onClick={() => handleDeletePart(p.id)} className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all"><Trash2 size={14} /></button>
                             </td>
                           </tr>
                         ))}
                       </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'users' && (
                <div className="space-y-6">
                  <div className="bg-[#0B2447] p-8 rounded-[2.5rem] shadow-xl text-white flex justify-between items-center">
                    <div>
                      <h2 className="text-2xl font-black uppercase italic tracking-tight">Thành viên ({filteredUsers.length})</h2>
                      <p className="text-[10px] uppercase font-bold text-white/40 tracking-widest">FixNow Customers Database</p>
                    </div>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                      <input type="text" placeholder="TÌM KIẾM..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="bg-white/10 border border-white/20 rounded-2xl pl-12 pr-6 py-3.5 text-sm font-bold focus:bg-white/20 outline-none transition-all w-64 placeholder:text-white/20 uppercase" />
                    </div>
                  </div>
                  <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50/50 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                        <tr>
                          <th className="px-8 py-4 text-left">Identity</th>
                          <th className="px-6 py-4 text-left">Contact</th>
                          <th className="px-6 py-4 text-left">Status</th>
                          <th className="px-8 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredUsers.map(user => (
                          <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center font-black">{user.name.charAt(0)}</div>
                                <span className="font-bold text-slate-800">{user.name}</span>
                              </div>
                            </td>
                            <td className="px-6 py-5 text-slate-500 font-medium">{user.email}</td>
                            <td className="px-6 py-5"><StatusBadge status={user.status} /></td>
                            <td className="px-8 py-5 text-right flex justify-end gap-2">
                              <button onClick={() => handleToggleUserStatus(user)} className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white transition-all">{user.status === 'active' ? <XCircle size={14} /> : <CheckCircle2 size={14} />}</button>
                              <button onClick={() => handleDeleteUser(user.id)} className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all"><Trash2 size={14} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ── SHOPS TAB ── */}
              {activeTab === 'shops' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                    <div>
                      <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Quản lý Chi nhánh ({stores.length})</h2>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">FixNow Store Branches</p>
                    </div>
                    <button onClick={() => { setIsEditingStore('new'); setStoreForm({ name: '', address: '', phone: '', latitude: '', longitude: '', managerName: '', managerEmail: '', managerPassword: '' }); }}
                      className="flex items-center gap-2 bg-[#0B2447] text-accent-500 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl">
                      <Plus size={18} /> Thêm chi nhánh
                    </button>
                  </div>

                  <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-400 font-black text-[10px] uppercase tracking-widest border-b border-slate-100">
                        <tr>
                          <th className="px-8 py-4">Chi nhánh</th>
                          <th className="px-6 py-4">Địa chỉ</th>
                          <th className="px-6 py-4">SĐT</th>
                          <th className="px-6 py-4">Quản lý</th>
                          <th className="px-8 py-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {stores.map(s => (
                          <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center font-black">
                                  <Store size={18} />
                                </div>
                                <div>
                                  <p className="font-bold text-slate-800">{s.name}</p>
                                  <p className="text-[10px] text-slate-400">ID #{s.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5">
                              <div className="flex items-start gap-1.5 max-w-[220px]">
                                <MapPin size={12} className="text-slate-300 mt-0.5 shrink-0" />
                                <span className="text-slate-600 font-medium text-xs leading-relaxed">{s.address || '—'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-5 text-slate-500 font-medium">{s.phone || '—'}</td>
                            <td className="px-6 py-5">
                              {s.manager_name ? (
                                <div>
                                  <p className="font-bold text-slate-700 text-xs">{s.manager_name}</p>
                                  <p className="text-[10px] text-slate-400">{s.manager_email}</p>
                                </div>
                              ) : (
                                <span className="text-[10px] text-slate-300 font-bold uppercase">Chưa có</span>
                              )}
                            </td>
                            <td className="px-8 py-5 text-right">
                              <div className="flex justify-end gap-2">
                                <button onClick={() => { setIsEditingStore(s); setStoreForm({ name: s.name, address: s.address || '', phone: s.phone || '', latitude: s.latitude || '', longitude: s.longitude || '', managerName: '', managerEmail: '', managerPassword: '' }); }}
                                  className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all"><Edit3 size={14} /></button>
                                <button onClick={() => handleDeleteStore(s.id)}
                                  className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all"><Trash2 size={14} /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {stores.length === 0 && (
                          <tr><td colSpan={5} className="px-8 py-16 text-center text-slate-300 font-bold">Chưa có chi nhánh nào</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* STUBS FOR OTHER TABS */}
              {['mechanics', 'requests'].includes(activeTab) && (
                <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-[3rem] shadow-inner text-slate-300">
                   <Package size={64} className="mb-4 opacity-10" />
                   <p className="font-black uppercase tracking-[0.3em]">Hệ thống đang được kiện toàn</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: THÊM / SỬA LINH KIỆN
         ══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isEditingPart && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsEditingPart(null)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="px-8 py-6 bg-[#0B2447] text-white flex justify-between items-center shrink-0">
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    {isEditingPart === 'new' ? '➕ Thêm linh kiện mới' : '✏️ Sửa linh kiện'}
                  </h3>
                  <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest mt-0.5">FixNow Parts Management</p>
                </div>
                <button onClick={() => setIsEditingPart(null)} className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                  <X size={18} className="text-white/70" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSavePart} className="p-8 overflow-y-auto space-y-5 flex-1">
                <div className="grid grid-cols-2 gap-5">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tên sản phẩm *</label>
                    <input type="text" required value={partForm.name} onChange={e => setPartForm({ ...partForm, name: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                      placeholder="VD: Lốp xe Michelin 80/90-17" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Mã sản phẩm</label>
                    <input type="text" value={partForm.product_code} onChange={e => setPartForm({ ...partForm, product_code: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                      placeholder="VD: LOP-MICH-001" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Giá bán (VNĐ) *</label>
                    <input type="number" required min="0" value={partForm.price} onChange={e => setPartForm({ ...partForm, price: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Số lượng tồn kho</label>
                    <input type="number" min="0" value={partForm.quantity} onChange={e => setPartForm({ ...partForm, quantity: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Danh mục</label>
                    <select value={partForm.category_id} onChange={e => setPartForm({ ...partForm, category_id: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all">
                      <option value="">-- Chọn --</option>
                      {(metaData.categories || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Thương hiệu</label>
                    <select value={partForm.brand_id} onChange={e => setPartForm({ ...partForm, brand_id: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all">
                      <option value="">-- Chọn --</option>
                      {(metaData.brands || []).map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Loại xe</label>
                    <select value={partForm.vehicle_type_id} onChange={e => setPartForm({ ...partForm, vehicle_type_id: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all">
                      <option value="">-- Chọn --</option>
                      {(metaData.vehicleTypes || []).map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Link ảnh</label>
                    <input type="text" value={partForm.image}
                      onChange={e => setPartForm({ ...partForm, image: e.target.value })}
                      onPaste={e => {
                        setTimeout(() => {
                          const pasted = e.target.value;
                          const extracted = extractDirectImageUrl(pasted);
                          if (extracted !== pasted) {
                            setPartForm(f => ({ ...f, image: extracted }));
                          }
                        }, 50);
                      }}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                      placeholder="Dán link ảnh (hỗ trợ Google Images)" />
                    {partForm.image && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Xem trước</p>
                        <img src={partForm.image} alt="Preview" className="w-full h-32 object-contain rounded-xl bg-white"
                          onError={e => { e.target.style.display = 'none'; }}
                          onLoad={e => { e.target.style.display = 'block'; }} />
                        <p className="text-[9px] text-slate-400 mt-1.5 break-all font-mono">{partForm.image.substring(0, 80)}{partForm.image.length > 80 ? '...' : ''}</p>
                      </div>
                    )}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Mô tả</label>
                    <textarea value={partForm.description} onChange={e => setPartForm({ ...partForm, description: e.target.value })} rows={3}
                      className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all resize-none"
                      placeholder="Mô tả chi tiết sản phẩm..." />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsEditingPart(null)}
                    className="flex-1 py-4 rounded-2xl border-2 border-slate-200 font-black text-sm text-slate-500 hover:bg-slate-50 transition-all">
                    Huỷ
                  </button>
                  <button type="submit"
                    className="flex-1 py-4 rounded-2xl bg-[#0B2447] text-white font-black text-sm hover:brightness-110 transition-all shadow-lg">
                    {isEditingPart === 'new' ? '➕ Tạo linh kiện' : '💾 Lưu thay đổi'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: THÊM / SỬA CỬA HÀNG
         ══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isEditingStore && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsEditingStore(null)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="px-8 py-6 bg-[#0B2447] text-white flex justify-between items-center shrink-0">
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    {isEditingStore === 'new' ? '🏪 Thêm chi nhánh mới' : '✏️ Sửa chi nhánh'}
                  </h3>
                  <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest mt-0.5">Store Branch Management</p>
                </div>
                <button onClick={() => setIsEditingStore(null)} className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                  <X size={18} className="text-white/70" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSaveStore} className="p-8 overflow-y-auto space-y-5 flex-1">
                {/* Store Info */}
                <div>
                  <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="w-5 h-5 bg-[#0B2447] text-white rounded-full flex items-center justify-center text-[10px] font-black">1</span>
                    Thông tin cửa hàng
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tên chi nhánh *</label>
                      <input type="text" required value={storeForm.name} onChange={e => setStoreForm({ ...storeForm, name: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                        placeholder="VD: FixNow Quận 1" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Địa chỉ</label>
                      <input type="text" value={storeForm.address} onChange={e => setStoreForm({ ...storeForm, address: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                        placeholder="VD: 123 Nguyễn Huệ, Q.1, TP.HCM" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Số điện thoại</label>
                      <input type="text" value={storeForm.phone} onChange={e => setStoreForm({ ...storeForm, phone: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                        placeholder="0901234567" />
                    </div>
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Vĩ độ</label>
                        <input type="text" value={storeForm.latitude} onChange={e => setStoreForm({ ...storeForm, latitude: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                          placeholder="10.xxx" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Kinh độ</label>
                        <input type="text" value={storeForm.longitude} onChange={e => setStoreForm({ ...storeForm, longitude: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                          placeholder="106.xxx" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Manager Info - only for new store */}
                {isEditingStore === 'new' && (
                  <div>
                    <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <span className="w-5 h-5 bg-amber-500 text-white rounded-full flex items-center justify-center text-[10px] font-black">2</span>
                      Tài khoản Quản lý cửa hàng
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tên quản lý *</label>
                        <input type="text" required value={storeForm.managerName} onChange={e => setStoreForm({ ...storeForm, managerName: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                          placeholder="Nguyễn Văn A" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Email *</label>
                        <input type="email" required value={storeForm.managerEmail} onChange={e => setStoreForm({ ...storeForm, managerEmail: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                          placeholder="manager@fixnow.vn" />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Mật khẩu *</label>
                        <input type="password" required value={storeForm.managerPassword} onChange={e => setStoreForm({ ...storeForm, managerPassword: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 font-bold text-sm focus:border-[#0B2447] outline-none transition-all"
                          placeholder="Nhập mật khẩu cho quản lý" />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsEditingStore(null)}
                    className="flex-1 py-4 rounded-2xl border-2 border-slate-200 font-black text-sm text-slate-500 hover:bg-slate-50 transition-all">
                    Huỷ
                  </button>
                  <button type="submit"
                    className="flex-1 py-4 rounded-2xl bg-[#0B2447] text-white font-black text-sm hover:brightness-110 transition-all shadow-lg">
                    {isEditingStore === 'new' ? '🏪 Tạo chi nhánh' : '💾 Lưu thay đổi'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
