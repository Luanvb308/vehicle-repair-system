"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
    LayoutDashboard, 
    Package, 
    Calendar, 
    ShoppingCart, 
    History, 
    Menu, 
    X,
    ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_ITEMS = [
    { name: 'Tổng quan', href: '/dashboard/staff', icon: LayoutDashboard },
    { name: 'Kho hàng', href: '/dashboard/staff/inventory', icon: Package },
    { name: 'Lịch hẹn', href: '/dashboard/staff/appointments', icon: Calendar },
    { name: 'Thu ngân (POS)', href: '/dashboard/staff/pos', icon: ShoppingCart },
    { name: 'Giao dịch', href: '/dashboard/staff/orders', icon: History },
];

export default function StaffLayout({ children }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const pathname = usePathname();

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
            {/* Sidebar */}
            <aside 
                className={`fixed inset-y-0 left-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 transition-all duration-300 ease-in-out bg-primary-700 dark:bg-slate-900 border-r border-white/5 dark:border-slate-800 w-64 flex flex-col pt-4 shadow-2xl`}
            >
                <div className="px-6 mb-8 flex items-center justify-between">
                    <span className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                        Staff Panel
                    </span>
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
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                                    isActive 
                                    ? 'bg-accent-400 text-slate-900 font-bold shadow-lg shadow-accent-400/20' 
                                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon size={20} className={isActive ? 'text-slate-900' : 'text-white/50 group-hover:text-accent-400 transition-colors'} />
                                <span className="text-sm tracking-wide">{item.name}</span>
                                {isActive && (
                                    <motion.div 
                                        layoutId="active-pill" 
                                        className="ml-auto w-1.5 h-6 rounded-full bg-slate-900"
                                    />
                                )}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-slate-200 dark:border-slate-800">
                    <div className="bg-white/10 dark:bg-slate-800/50 rounded-xl p-3 border border-white/10 dark:border-slate-700 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-accent-400 flex items-center justify-center text-slate-900 font-black uppercase shadow-lg shadow-accent-400/20">
                            S
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-bold text-white truncate uppercase tracking-tighter">Staff Member</span>
                            <span className="text-[10px] font-bold text-white/50 truncate uppercase tracking-widest">Store Branch #1</span>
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
                    <span className="ml-4 font-bold text-slate-900 dark:text-white">FixNow Staff</span>
                </header>

                <main className="p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
