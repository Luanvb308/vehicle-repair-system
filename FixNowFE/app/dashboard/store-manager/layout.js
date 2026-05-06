"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
    LayoutDashboard, 
    Package, 
    Calendar, 
    ShoppingCart, 
    History, 
    Menu, 
    X,
    Users,
    ChevronRight,
    Store
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_ITEMS = [
    { name: 'Tổng quan', href: '/dashboard/store-manager', icon: LayoutDashboard },
    { name: 'Kho hàng', href: '/dashboard/store-manager/inventory', icon: Package },
    { name: 'Lịch hẹn', href: '/dashboard/store-manager/appointments', icon: Calendar },
    { name: 'Thu ngân (POS)', href: '/dashboard/store-manager/pos', icon: ShoppingCart },
    { name: 'Giao dịch', href: '/dashboard/store-manager/orders', icon: History },
    { name: 'Nhân viên', href: '/dashboard/store-manager/staff', icon: Users },
];

export default function StoreManagerLayout({ children }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [manager, setManager] = useState(null);
    const pathname = usePathname();

    useEffect(() => {
        const stored = sessionStorage.getItem('user');
        if (stored) {
            setManager(JSON.parse(stored));
        }
    }, []);

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
            {/* Sidebar */}
            <aside 
                className={`fixed inset-y-0 left-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 transition-all duration-300 ease-in-out bg-gradient-to-b from-primary-950 to-primary-900 dark:from-slate-950 dark:to-slate-900 border-r border-white/5 dark:border-slate-800 w-64 flex flex-col pt-4 shadow-2xl`}
            >
                <div className="px-5 mb-8 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                            <Image
                                src="/fixnow-logo.png"
                                alt="FixNow Logo"
                                width={36}
                                height={36}
                                className="object-contain"
                                priority
                            />
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="text-white font-black text-sm uppercase tracking-wider">FixNow</span>
                            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#F59E0B' }}>Store Manager</span>
                        </div>
                    </Link>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-white/50 hover:text-white hover:bg-white/10 p-1 rounded-lg transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-grow px-4 space-y-2">
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;
                        
                        return (
                            <Link 
                                key={item.href} 
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                                    isActive 
                                    ? 'bg-accent-500 text-slate-950 font-bold shadow-lg shadow-accent-500/20 active:scale-95' 
                                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                                }`}
                            >
                                <Icon size={20} className={isActive ? 'text-slate-950' : 'text-white/40 group-hover:text-accent-400 transition-colors'} />
                                <span className="text-sm tracking-tight">{item.name}</span>
                                {isActive && (
                                    <motion.div 
                                        layoutId="active-pill-manager" 
                                        className="ml-auto w-1 h-5 rounded-full bg-slate-950/20"
                                    />
                                )}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-white/5 dark:border-slate-800">
                    <div className="bg-white/5 dark:bg-slate-800/50 rounded-2xl p-3 border border-white/5 dark:border-slate-700 flex items-center gap-3 transition-colors hover:bg-white/10 group">
                        <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center text-slate-950 font-black uppercase shadow-lg shadow-accent-500/20 group-hover:scale-110 transition-transform">
                            {manager?.name?.charAt(0) || 'M'}
                        </div>
                        <div className="flex flex-col overflow-hidden text-wrap">
                            <span className="text-sm font-bold text-white truncate uppercase tracking-tighter">{manager?.name || 'Manager'}</span>
                            <span className="text-[10px] font-bold text-white/40 truncate uppercase tracking-widest">{manager?.store_name || 'Store Branch'}</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-grow flex flex-col min-w-0">
                <header className="h-16 flex items-center px-6 lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
                    <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-slate-600 dark:text-slate-300">
                        <Menu size={24} />
                    </button>
                    <span className="ml-4 font-bold text-slate-900 dark:text-white">FixNow Manager</span>
                </header>

                <main className="p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
