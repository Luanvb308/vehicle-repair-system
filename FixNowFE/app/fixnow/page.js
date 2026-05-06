"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { AlertCircle, Wrench, Sparkles, MapPin, CheckCircle, Navigation, Search, X } from 'lucide-react';
import api from '@/services/api';

const COMMON_ISSUES = [
  "Không nổ máy",
  "Thủng săm / Xẹp lốp",
  "Hết điện bình ắc quy",
  "Đứt phanh / kẹt phanh",
  "Đứt dây ga",
  "Chết máy giữa đường"
];

export default function FixNow() {
  const router = useRouter();
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(null);    // { lat, lng, address }
  const [locating, setLocating] = useState(false);

  // Address search
  const [addressInput, setAddressInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [mapConfirmed, setMapConfirmed] = useState(false);
  const searchTimeout = useRef(null);

  const [aiData, setAiData] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    if (!token) router.push('/login');
  }, [router]);

  const toggleIssue = (issue) => {
    setSelectedIssues(prev =>
      prev.includes(issue) ? prev.filter(i => i !== issue) : [...prev, issue]
    );
  };

  // Geocode via Nominatim (free, no API key)
  const searchAddress = async (q) => {
    if (!q || q.length < 5) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q + ', Việt Nam')}&limit=5`,
        { headers: { 'Accept-Language': 'vi' } }
      );
      const data = await res.json();
      setSearchResults(data);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleAddressChange = (e) => {
    const val = e.target.value;
    setAddressInput(val);
    setMapConfirmed(false);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => searchAddress(val), 600);
  };

  const selectResult = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setLocation({ lat, lng, address: result.display_name });
    setAddressInput(result.display_name);
    setSearchResults([]);
    setMapConfirmed(true);
    setError('');
  };

  const clearLocation = () => {
    setLocation(null);
    setAddressInput('');
    setSearchResults([]);
    setMapConfirmed(false);
  };

  // GPS locate + reverse geocode
  const getGPSLocation = () => {
    setLocating(true);
    setError('');
    if (!navigator.geolocation) {
      setError('Trình duyệt không hỗ trợ định vị GPS.');
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let address = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            { headers: { 'Accept-Language': 'vi' } }
          );
          const data = await res.json();
          if (data.display_name) address = data.display_name;
        } catch {}
        setLocation({ lat, lng, address });
        setAddressInput(address);
        setMapConfirmed(true);
        setLocating(false);
        setError('');
      },
      () => {
        setError('Không thể lấy GPS. Vui lòng nhập địa chỉ thủ công.');
        setLocating(false);
      }
    );
  };

  const handleEstimate = async () => {
    if (selectedIssues.length === 0 && !description) {
      setError('Vui lòng cung cấp ít nhất một dấu hiệu hoặc mô tả.');
      return;
    }
    setEstimating(true);
    setError('');
    try {
      const res = await api.post('/mobile-repair/estimate', { condition_list: selectedIssues, description });
      setAiData(res.data);
    } catch (err) {
      if (err.response?.status === 401) router.push('/login?redirect=/fixnow');
      else setError('Không thể lấy chẩn đoán AI. Vui lòng thử lại.');
    } finally {
      setEstimating(false);
    }
  };

  const handleSubmit = async () => {
    if (!location) { setError('Vui lòng xác nhận vị trí của bạn.'); return; }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/mobile-repair/request', {
        location_lat: location.lat,
        location_lng: location.lng,
        location_address: location.address || null,
        vehicle_condition: JSON.stringify(selectedIssues),
        description,
        ai_diagnosis: aiData?.diagnosis || null,
        ai_min_cost: aiData?.min_cost || 0,
        ai_max_cost: aiData?.max_cost || 0
      });
      router.push('/fixnow/tracking');
    } catch (err) {
      if (err.response?.status === 401) router.push('/login?redirect=/fixnow');
      else if (err.response?.status === 403) { alert("Vai trò của bạn không thể đặt Cuốc xe."); router.push('/'); }
      else setError('Có lỗi xảy ra khi tạo yêu cầu. Vui lòng thử lại.');
      setSubmitting(false);
    }
  };

  const mapSrc = location
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.005},${location.lat - 0.005},${location.lng + 0.005},${location.lat + 0.005}&layer=mapnik&marker=${location.lat},${location.lng}`
    : null;

  return (
    <div className="min-h-screen bg-transparent pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-accent-500/10 blur-3xl" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-72 h-72 rounded-full bg-primary-500/10 blur-3xl" />

      <div className="max-w-3xl mx-auto space-y-8 relative z-10">
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold text-foreground mb-4"
          >
            Sửa Xe Lưu Động <span className="text-accent-500">FixNow</span>
          </motion.h1>
          <p className="text-slate-600 dark:text-slate-400">
            Chúng tôi sẽ điều phối thợ đến ngay vị trí của bạn.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Step 1: Diagnostics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 sm:p-8 rounded-2xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Tình trạng xe của bạn</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {COMMON_ISSUES.map(issue => (
              <button
                key={issue}
                onClick={() => toggleIssue(issue)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedIssues.includes(issue)
                    ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 shadow-sm'
                    : 'border-slate-200 hover:border-primary-300 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{issue}</span>
                  {selectedIssues.includes(issue) && <CheckCircle className="w-4 h-4" />}
                </div>
              </button>
            ))}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Mô tả thêm (Không bắt buộc)
            </label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary-500 outline-none transition-all resize-none"
              rows={3}
              placeholder="VD: Xe có mùi khét, đang đi thì lốp xì hơi..."
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          {!aiData && (
            <button
              onClick={handleEstimate}
              disabled={estimating || (selectedIssues.length === 0 && !description)}
              className="w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {estimating
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><Sparkles className="w-5 h-5 text-yellow-400" /> AI Dự Đoán &amp; Báo Giá</>}
            </button>
          )}

          {aiData && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 p-6 rounded-xl bg-gradient-to-r from-primary-50 to-accent-50 border border-primary-100 dark:from-slate-800 dark:to-slate-800 dark:border-slate-700"
            >
              <div className="flex items-start gap-3">
                <Sparkles className="w-6 h-6 text-accent-500 shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-foreground mb-2">Chẩn đoán từ AI FixNow</h3>
                  <p className="text-slate-700 dark:text-slate-300 mb-4">{aiData.diagnosis}</p>
                  <div className="bg-white/60 dark:bg-slate-900/60 rounded-lg p-3 inline-block">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Dự kiến chi phí (Công &amp; Linh kiện)</p>
                    <p className="font-bold text-lg text-primary-600">
                      ~ {aiData.min_cost.toLocaleString()}đ - {aiData.max_cost.toLocaleString()}đ
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Step 2: Location + Map */}
        {aiData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-6 sm:p-8 rounded-2xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-accent-100 text-accent-600 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Vị trí của bạn</h2>
            </div>

            {/* Address input with search */}
            <div className="mb-4 relative">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                📍 Nhập địa chỉ hiện tại
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="VD: 123 Nguyễn Huệ, Quận 1, TP.HCM..."
                  value={addressInput}
                  onChange={handleAddressChange}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-primary-500 outline-none text-sm transition-all"
                />
                {addressInput && (
                  <button
                    onClick={clearLocation}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {searching && (
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1 pl-1">
                  <span className="inline-block w-3 h-3 border border-slate-400 border-t-transparent rounded-full animate-spin" />
                  Đang tìm kiếm địa chỉ...
                </p>
              )}

              {/* Dropdown results */}
              {searchResults.length > 0 && (
                <div className="absolute z-50 mt-1 w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden">
                  {searchResults.map((r, i) => (
                    <button
                      key={i}
                      onClick={() => selectResult(r)}
                      className="w-full text-left px-4 py-3 text-sm hover:bg-primary-50 dark:hover:bg-slate-700 transition-colors border-b border-slate-100 dark:border-slate-700 last:border-0"
                    >
                      <p className="font-medium text-foreground line-clamp-2">{r.display_name}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* GPS auto-detect */}
            <button
              onClick={getGPSLocation}
              disabled={locating}
              className="w-full mb-5 py-2.5 border border-dashed border-slate-300 dark:border-slate-600 rounded-xl text-sm text-slate-500 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 flex items-center justify-center gap-2 transition-all"
            >
              {locating
                ? <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                : <Navigation className="w-4 h-4" />}
              {locating ? 'Đang lấy vị trí GPS...' : 'Hoặc tự động định vị bằng GPS'}
            </button>

            {/* Map preview */}
            {location && mapConfirmed && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md mb-5"
              >
                {/* Confirmed bar */}
                <div className="bg-green-50 dark:bg-green-900/20 px-4 py-3 flex items-center gap-3 border-b border-green-100 dark:border-green-800">
                  <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-green-700 dark:text-green-400 text-sm">Đã xác nhận vị trí</p>
                    <p className="text-xs text-green-600/80 dark:text-green-500 truncate">{location.address}</p>
                  </div>
                  <button
                    onClick={clearLocation}
                    className="text-green-500 hover:text-green-700 shrink-0 ml-2"
                    title="Đổi địa chỉ"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* OpenStreetMap embed */}
                <iframe
                  src={mapSrc}
                  width="100%"
                  height="300"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                  title="Bản đồ vị trí"
                />

                <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs text-slate-400">
                  <span>📌 {location.lat.toFixed(6)}, {location.lng.toFixed(6)}</span>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=17/${location.lat}/${location.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-primary-600"
                  >
                    Mở bản đồ lớn ↗
                  </a>
                </div>
              </motion.div>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting || !location}
              className="w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-accent-500/30 flex items-center justify-center gap-2 bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <>✅ Xác Nhận &amp; Gọi Thợ</>}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
