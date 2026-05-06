"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, PhoneCall, HeadphonesIcon, X, Send } from 'lucide-react';

export default function ContactWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Expanded Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="mb-4 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-primary-600 to-accent-500 p-4 text-white">
              <h3 className="font-bold text-lg flex items-center space-x-2">
                <HeadphonesIcon size={20} />
                <span>Liên hệ & Trợ giúp</span>
              </h3>
              <p className="text-white/80 text-sm mt-1">Chúng tôi luôn sẵn sàng hỗ trợ bạn 24/7</p>
            </div>
            <div className="p-2">
              <a 
                href="tel:19001234" 
                className="flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
              >
                <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <PhoneCall size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Gọi tổng đài</p>
                  <p className="text-xs text-slate-500">1900 1234 (Miễn phí)</p>
                </div>
              </a>
              
              <a 
                href="https://zalo.me" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <MessageCircle size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Chat qua Zalo</p>
                  <p className="text-xs text-slate-500">Phản hồi trong 5 phút</p>
                </div>
              </a>
              
              <button 
                className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group text-left"
              >
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Send size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Gửi yêu cầu hỗ trợ</p>
                  <p className="text-xs text-slate-500">Góp ý, khiếu nại dịch vụ</p>
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-accent-500 text-slate-900 rounded-full shadow-lg shadow-accent-500/40 flex items-center justify-center hover:bg-accent-400 hover:scale-105 transition-all outline-none focus:ring-4 focus:ring-accent-500/30"
      >
        {isOpen ? <X size={28} /> : <HeadphonesIcon size={28} />}
      </button>

      {/* Pulsing rings effect when closed */}
      {!isOpen && (
        <>
          <div className="absolute w-14 h-14 bg-accent-500 rounded-full opacity-0 animate-[ping_2s_ease-out_infinite] z-[-1]"></div>
          <div className="absolute w-14 h-14 bg-accent-500 rounded-full opacity-0 animate-[ping_2s_ease-out_infinite_0.5s] z-[-1]"></div>
        </>
      )}
    </div>
  );
}
