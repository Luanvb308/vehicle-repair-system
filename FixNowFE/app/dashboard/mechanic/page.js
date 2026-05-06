"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, MapPin, Phone, CheckCircle2, Clock, Wrench, Filter, Search, ChevronDown } from 'lucide-react';

const MECHANICS = [
  { id: 1, name: 'Trần Văn Bình', rating: 4.9, jobs: 512, distance: '0.8 km', area: 'Q.1, TP.HCM', specialty: 'Động cơ, Lốp xe', status: 'available', phone: '0901234567', experience: '8 năm' },
  { id: 2, name: 'Phạm Minh Tuấn', rating: 4.7, jobs: 380, distance: '1.2 km', area: 'Q.3, TP.HCM', specialty: 'Điện xe, Phanh', status: 'available', phone: '0912345678', experience: '5 năm' },
  { id: 3, name: 'Lê Hoàng Nam', rating: 4.8, jobs: 290, distance: '2.1 km', area: 'Bình Thạnh', specialty: 'Tổng quát', status: 'busy', phone: '0923456789', experience: '6 năm' },
  { id: 4, name: 'Nguyễn Thành Long', rating: 4.6, jobs: 210, distance: '2.9 km', area: 'Q.7, TP.HCM', specialty: 'Nhớt, Lọc gió', status: 'available', phone: '0934567890', experience: '4 năm' },
  { id: 5, name: 'Võ Đức Tài', rating: 4.5, jobs: 175, distance: '3.4 km', area: 'Q.5, TP.HCM', specialty: 'Hệ thống làm mát', status: 'available', phone: '0945678901', experience: '3 năm' },
];

export default function MechanicAreaPage() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected, setSelected] = useState(null);

  const filtered = MECHANICS.filter(m =>
    (filterStatus === 'all' || m.status === filterStatus) &&
    (m.name.toLowerCase().includes(search.toLowerCase()) || m.area.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-transparent">
      {/* Hero */}
      <div className="relative py-16 overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1493238792000-8113da705763?q=80&w=2070&auto=format&fit=crop')" }}
        />
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-primary-900/80 z-0" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-md">🔧 Khu vực thợ sửa xe</h1>
          <p className="text-white/90 text-lg md:text-xl drop-shadow">Tìm thợ sửa xe gần bạn nhất — uy tín, chuyên nghiệp</p>
          <div className="mt-6 relative max-w-xl">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên hoặc khu vực..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-accent-400 shadow-md"
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Filter */}
        <div className="flex space-x-3 mb-8">
          {[['all', 'Tất cả'], ['available', '🟢 Sẵn sàng'], ['busy', '🔴 Đang bận']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilterStatus(val)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                filterStatus === val
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((mech, i) => (
            <motion.div
              key={mech.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-md border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 font-bold text-xl">
                      {mech.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">{mech.name}</h3>
                      <div className="flex items-center space-x-1 mt-0.5">
                        <Star size={13} className="text-accent-500 fill-accent-500" />
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{mech.rating}</span>
                        <span className="text-xs text-slate-400">· {mech.jobs} việc</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    mech.status === 'available'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {mech.status === 'available' ? '🟢 Sẵn sàng' : '🔴 Đang bận'}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <div className="flex items-center space-x-2">
                    <MapPin size={14} className="text-primary-500 shrink-0" />
                    <span>{mech.area} · <strong>{mech.distance}</strong> từ bạn</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Wrench size={14} className="text-primary-500 shrink-0" />
                    <span>Chuyên: {mech.specialty}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock size={14} className="text-primary-500 shrink-0" />
                    <span>Kinh nghiệm: {mech.experience}</span>
                  </div>
                </div>

                {mech.status === 'available' && (
                  <button
                    onClick={() => setSelected(mech)}
                    className="mt-5 w-full py-2.5 bg-accent-500 hover:bg-accent-400 text-slate-900 font-bold rounded-xl transition-colors shadow-sm"
                  >
                    📞 Liên hệ thợ này
                  </button>
                )}
                {mech.status === 'busy' && (
                  <button
                    disabled
                    className="mt-5 w-full py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-400 font-semibold rounded-xl cursor-not-allowed"
                  >
                    Đang bận — thử lại sau
                  </button>
                )}
              </div>
            </motion.div>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-2 text-center py-16 text-slate-400">
              <Wrench size={48} className="mx-auto mb-3 opacity-40" />
              <p>Không tìm thấy thợ phù hợp</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 max-w-sm w-full"
          >
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 font-bold text-2xl mx-auto mb-4">
                {selected.name.charAt(0)}
              </div>
              <h3 className="text-xl font-bold text-foreground">{selected.name}</h3>
              <div className="flex items-center justify-center space-x-1 mt-1">
                <Star size={16} className="text-accent-500 fill-accent-500" />
                <span className="font-semibold">{selected.rating}</span>
              </div>
              <p className="mt-3 text-slate-500 text-sm">{selected.area} · {selected.distance}</p>
              <div className="mt-6 p-4 bg-transparent dark:bg-slate-800 rounded-xl">
                <p className="text-lg font-bold text-primary-600">📞 {selected.phone}</p>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setSelected(null)} className="flex-1 py-3 border border-slate-300 dark:border-slate-600 rounded-xl font-semibold text-slate-600 dark:text-slate-300">
                  Đóng
                </button>
                <a href={`tel:${selected.phone}`} className="flex-1 py-3 bg-accent-500 text-slate-900 rounded-xl font-bold text-center hover:bg-accent-400 transition-colors">
                  Gọi ngay
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
