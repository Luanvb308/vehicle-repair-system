"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Shield, Edit3, Save, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '0901234567', // Mock initial data
    address: '123 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM', // Mock initial data
  });

  useEffect(() => {
    const stored = sessionStorage.getItem('user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        setFormData(prev => ({ ...prev, name: parsed.name || '', phone: parsed.phone || '' }));
      } catch {}
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.push('/login');
    }
  }, [mounted, user, router]);

  if (!mounted || !user) return null;

  const handleSave = () => {
    // In a real app, you would make an API call here.
    const updatedUser = { ...user, name: formData.name };
    setUser(updatedUser);
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-transparent py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-3">
            <User className="text-primary-600" size={32} />
            <span>Thông tin tài khoản</span>
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Quản lý thông tin cá nhân và chi tiết liên hệ của bạn tại FixNow.
          </p>
        </div>

        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-800"
        >
          {/* Cover Photo Area */}
          <div className="h-32 bg-gradient-to-r from-primary-600 to-accent-500 relative">
            <div className="absolute -bottom-12 left-8">
              <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-800 p-1 shadow-lg">
                <div className="w-full h-full rounded-full bg-accent-500 flex items-center justify-center text-4xl font-bold text-slate-900">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
            {/* Role Badge */}
            <div className="absolute top-4 right-4 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-xs font-semibold flex items-center space-x-1">
              <Shield size={14} />
              <span className="capitalize">{user.role || 'Khách hàng'}</span>
            </div>
          </div>

          <div className="pt-16 pb-8 px-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">{user.name}</h2>
                <p className="text-slate-500 text-sm mt-1">Cập nhật lần cuối: Hôm nay</p>
              </div>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-xl font-medium hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
                >
                  <Edit3 size={16} />
                  <span>Chỉnh sửa</span>
                </button>
              )}
            </div>

            <div className="space-y-6">
              {/* Field: Name */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="text-sm font-medium text-slate-500 flex items-center space-x-2">
                  <User size={16} className="text-slate-400" />
                  <span>Họ và tên</span>
                </div>
                <div className="md:col-span-2 text-foreground font-medium">
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  ) : (
                    user.name
                  )}
                </div>
              </div>

              {/* Field: Email */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="text-sm font-medium text-slate-500 flex items-center space-x-2">
                  <Mail size={16} className="text-slate-400" />
                  <span>Địa chỉ Email</span>
                </div>
                <div className="md:col-span-2 text-foreground font-medium flex items-center justify-between">
                  <span>{user.email}</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-md font-semibold">Đã xác minh</span>
                </div>
              </div>

              {/* Field: Phone */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="text-sm font-medium text-slate-500 flex items-center space-x-2">
                  <Phone size={16} className="text-slate-400" />
                  <span>Số điện thoại</span>
                </div>
                <div className="md:col-span-2 text-foreground font-medium">
                  {isEditing ? (
                    <input 
                      type="tel" 
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  ) : (
                    formData.phone || <span className="text-slate-400 italic">Chưa cập nhật</span>
                  )}
                </div>
              </div>

              {/* Field: Address */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pb-2">
                <div className="text-sm font-medium text-slate-500 flex items-center space-x-2">
                  <MapPin size={16} className="text-slate-400" />
                  <span>Địa chỉ mặc định</span>
                </div>
                <div className="md:col-span-2 text-foreground font-medium">
                  {isEditing ? (
                    <textarea 
                      rows={2}
                      value={formData.address}
                      onChange={e => setFormData({...formData, address: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                    />
                  ) : (
                    formData.address || <span className="text-slate-400 italic">Chưa cập nhật</span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons for Editing */}
            {isEditing && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                className="mt-8 flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800"
              >
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold hover:bg-transparent dark:hover:bg-slate-800 transition-colors flex items-center space-x-2"
                >
                  <X size={16} />
                  <span>Hủy bỏ</span>
                </button>
                <button 
                  onClick={handleSave}
                  className="px-6 py-2.5 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors shadow-md flex items-center space-x-2"
                >
                  <Save size={16} />
                  <span>Lưu thay đổi</span>
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
