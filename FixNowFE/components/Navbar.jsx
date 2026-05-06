"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Wrench, Menu, X, ChevronDown, Clock, User as UserIcon, LogOut, ShoppingCart, LayoutDashboard, Navigation, Store } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith('/admin');
  const { language, changeLanguage, t } = useLanguage();
  const { cartCount } = useCart();

  const [user, setUser] = useState(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const stored = sessionStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { }
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('role');
    setUser(null);
    window.location.href = '/login';
  };

  const navLinks = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.parts'), path: '/parts' },
    { name: t('nav.booking'), path: '/booking' },
  ];

  return (
    <nav
      className={clsx(
        'fixed top-0 w-full z-50 flex flex-col',
        'transition-all duration-300',
        scrolled ? 'opacity-[0.97]' : ''
      )}
      style={{ backgroundColor: '#0B2447' }}
    >
      {/* ─── TOP BAR: Logo (left) + All Actions (right) ─── */}
      <div className="w-full px-6 lg:px-16">
        <div className="flex items-center justify-between py-3">

          {/* LEFT: Logo + Slogan */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white/10 border border-white/10 flex items-center justify-center">
              <Image
                src="/fixnow-logo.png"
                alt="FixNow"
                width={44}
                height={44}
                className="object-contain"
                priority
              />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-white font-black text-base tracking-widest uppercase italic">We Fix,</span>
              <span className="font-black text-base tracking-widest uppercase italic" style={{ color: '#F59E0B' }}>You Ride.</span>
            </div>
          </Link>

          {/* RIGHT: All action buttons — pushed to the far right */}
          <div className="hidden md:flex items-center gap-4 ml-auto">

            {/* Language Toggle */}
            <button
              onClick={() => changeLanguage(language === 'vi' ? 'en' : 'vi')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm font-semibold"
            >
              <span className="text-lg leading-none">{language === 'vi' ? '🇻🇳' : '🇺🇸'}</span>
              <span className="uppercase text-xs tracking-wider">{language}</span>
            </button>

            {/* FixNow CTA */}
            <Link
              href="/fixnow"
              className="flex items-center gap-2 px-7 py-2.5 rounded-full text-sm font-black uppercase tracking-wider transition-all hover:scale-105"
              style={{ backgroundColor: '#F59E0B', color: '#0B2447' }}
            >
              <Wrench size={16} />
              <span>{t('nav.fixnow')}</span>
            </Link>

            {/* Divider */}
            <div className="h-8 w-px bg-white/10" />

            {user ? (
              /* ── LOGGED IN ── */
              <div className="flex items-center gap-3">
                {user.role !== 'admin' && (
                  <Link
                    href="/cart"
                    className="relative p-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  >
                    <ShoppingCart size={20} />
                    {cartCount > 0 && (
                      <span className="absolute top-0 right-0 w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold animate-pulse"
                        style={{ backgroundColor: '#F59E0B', color: '#0B2447' }}>
                        {cartCount}
                      </span>
                    )}
                  </Link>
                )}

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shrink-0"
                      style={{ backgroundColor: '#F59E0B', color: '#0B2447' }}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-bold text-white max-w-[110px] truncate hidden xl:block uppercase">
                      {user.name}
                    </span>
                    <ChevronDown size={14} className={clsx('text-white/60 transition-transform', isUserMenuOpen && 'rotate-180')} />
                  </button>

                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-3 w-60 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden z-50"
                      >
                        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{user.name}</p>
                          <p className="text-xs text-slate-500 truncate">{user.email || 'user@example.com'}</p>
                        </div>
                        <div className="p-2 space-y-0.5">
                          {user.role === 'staff' && (
                            <Link href="/dashboard/staff" onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold text-primary-700 hover:bg-primary-50 transition-colors">
                              <LayoutDashboard size={16} /><span>Khu vực Nhân viên</span>
                            </Link>
                          )}
                          {user.role === 'store_manager' && (
                            <Link href="/dashboard/store-manager" onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold text-emerald-600 hover:bg-emerald-50 transition-colors">
                              <Store size={16} /><span>Quản lý cửa hàng</span>
                            </Link>
                          )}
                          {user.role === 'mobile_technician' && (
                            <Link href="/mobile-dashboard" onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold text-amber-600 hover:bg-amber-50 transition-colors">
                              <LayoutDashboard size={16} /><span>Thợ Sửa Lưu Động</span>
                            </Link>
                          )}
                          {user.role === 'mobile_technician' ? (
                            <Link href="/mobile-dashboard/history" onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                              <Clock size={16} /><span>Lịch sử sửa xe</span>
                            </Link>
                          ) : (
                            <>
                              <Link href="/history" onClick={() => setIsUserMenuOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                                <Clock size={16} /><span>Lịch sử sửa xe</span>
                              </Link>
                              <Link href="/fixnow/history" onClick={() => setIsUserMenuOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                                <Navigation size={16} /><span>Lịch sử FixNow</span>
                              </Link>
                            </>
                          )}
                          <Link href="/account" onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                            <UserIcon size={16} /><span>Thông tin tài khoản</span>
                          </Link>
                        </div>
                        <div className="p-2 border-t border-slate-100 dark:border-slate-700">
                          <button onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors">
                            <LogOut size={16} /><span>{t('nav.logout')}</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              /* ── GUEST ── */
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="px-5 py-2 text-sm font-bold text-white/90 hover:text-white uppercase tracking-widest transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  href="/register"
                  className="px-6 py-2.5 bg-white text-sm font-black rounded-full uppercase tracking-widest transition-all hover:bg-slate-100 active:scale-95 shadow-lg"
                  style={{ color: '#0B2447' }}
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* ─── BOTTOM NAV LINKS (Desktop only, hidden on admin) ─── */}
      {!isAdminPage && (
        <div className="hidden md:block w-full border-t border-white/5" style={{ backgroundColor: 'rgba(11,36,71,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="flex items-center justify-center gap-2 py-2.5 px-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className={clsx(
                  'px-8 py-2 rounded-full text-sm font-bold uppercase tracking-wider transition-all',
                  pathname === link.path
                    ? 'text-slate-900 shadow-lg'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                )}
                style={pathname === link.path ? { backgroundColor: '#F59E0B' } : {}}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ─── MOBILE MENU ─── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10"
            style={{ backgroundColor: '#0B2447' }}
          >
            <div className="px-4 py-4 space-y-1">
              {/* Mobile Language toggle */}
              <div className="flex justify-between items-center mb-4 px-3 py-2 rounded-xl bg-white/5">
                <span className="text-sm text-white/60">{language === 'vi' ? 'Ngôn ngữ' : 'Language'}</span>
                <button
                  onClick={() => changeLanguage(language === 'vi' ? 'en' : 'vi')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-lg text-white text-sm font-medium"
                >
                  <span>{language === 'vi' ? '🇻🇳 Tiếng Việt' : '🇺🇸 English'}</span>
                </button>
              </div>

              {/* FixNow CTA */}
              {!isAdminPage && (
                <Link
                  href="/fixnow"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-black uppercase tracking-wider mb-2"
                  style={{ backgroundColor: '#F59E0B', color: '#0B2447' }}
                >
                  <Wrench size={18} />
                  <span>{t('nav.fixnow')}</span>
                </Link>
              )}

              {/* Nav Links */}
              {!isAdminPage && navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={() => setIsOpen(false)}
                  className={clsx(
                    'block px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wide transition-all',
                    pathname === link.path
                      ? 'text-slate-900'
                      : 'text-white/80 hover:bg-white/5 hover:text-white'
                  )}
                  style={pathname === link.path ? { backgroundColor: '#F59E0B' } : {}}
                >
                  {link.name}
                </Link>
              ))}

              {/* Auth Area */}
              <div className="pt-3 mt-3 border-t border-white/10 space-y-2">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 px-4 py-3 bg-white/5 rounded-xl mb-2">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm"
                        style={{ backgroundColor: '#F59E0B', color: '#0B2447' }}>
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{user.name}</p>
                        <p className="text-xs text-white/50">{user.email}</p>
                      </div>
                    </div>
                    {user.role === 'store_manager' && (
                      <Link href="/dashboard/store-manager" onClick={() => setIsOpen(false)}
                        className="block px-4 py-2.5 rounded-xl text-sm font-bold text-amber-400 hover:bg-white/5">
                        Quản lý cửa hàng
                      </Link>
                    )}
                    {user.role === 'staff' && (
                      <Link href="/dashboard/staff" onClick={() => setIsOpen(false)}
                        className="block px-4 py-2.5 rounded-xl text-sm font-bold text-amber-400 hover:bg-white/5">
                        Khu vực Nhân viên
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold text-red-400 hover:bg-white/5 transition-colors"
                    >
                      {t('nav.logout')}
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setIsOpen(false)}
                      className="block px-4 py-3 rounded-xl text-sm font-bold text-white/80 hover:bg-white/5 hover:text-white transition-colors uppercase tracking-wide">
                      {t('nav.login')}
                    </Link>
                    <Link href="/register" onClick={() => setIsOpen(false)}
                      className="block px-4 py-3 rounded-xl text-sm font-black text-center uppercase tracking-wide"
                      style={{ backgroundColor: 'white', color: '#0B2447' }}>
                      {t('nav.register')}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
