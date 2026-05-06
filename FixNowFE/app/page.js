"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Wrench, MapPin, Clock, ShieldCheck, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

const BANNERS = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=2070&auto=format&fit=crop',
    title: 'Cứu Hộ & Sửa Xe Tận Nơi',
    desc: 'Có mặt chỉ sau 15 phút. Khắc phục mọi sự cố trên đường nhanh chóng.',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?q=80&w=2070&auto=format&fit=crop',
    title: 'Phụ Tùng Chính Hãng 100%',
    desc: 'Cam kết chất lượng, bảo hành dài hạn. An tâm trên mọi nẻo đường.',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=2070&auto=format&fit=crop',
    title: 'Đội Ngũ Thợ Chuyên Nghiệp',
    desc: 'Tay nghề cao, tận tâm, kiểm tra và bắt bệnh chính xác.',
  }
];

export default function Home() {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const role = sessionStorage.getItem('role');
    if (role === 'admin') window.location.href = '/admin';
    else if (role === 'staff') window.location.href = '/dashboard/staff';
    else if (role === 'store_manager') window.location.href = '/dashboard/store-manager';
    else if (role === 'mobile_technician') window.location.href = '/mobile-dashboard';

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % BANNERS.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      {/* Animated Banner Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] w-full flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 z-0"
          >
            {/* Background Image */}
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${BANNERS[currentSlide].image})` }}
            />
            {/* Deep Navy overlay for top-down visibility */}
            <div className="absolute inset-0 bg-gradient-to-b from-primary-950 via-primary-900/40 to-transparent" />
            <div className="absolute inset-0 bg-white/5 mix-blend-overlay" />
          </motion.div>
        </AnimatePresence>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mt-32 sm:mt-40">
          <AnimatePresence mode="wait">
            <motion.div 
              key={`text-${currentSlide}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
              className="max-w-4xl mx-auto"
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white mb-6 drop-shadow-xl leading-tight">
                {BANNERS[currentSlide].title}
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-12 drop-shadow-md">
                {BANNERS[currentSlide].desc}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Arrows */}
        <button 
          onClick={prevSlide} 
          className="absolute left-4 md:left-8 z-20 p-3 rounded-full bg-black/20 hover:bg-black/50 text-white backdrop-blur-sm transition-all hidden md:block"
        >
          <ChevronLeft size={30} />
        </button>
        <button 
          onClick={nextSlide} 
          className="absolute right-4 md:right-8 z-20 p-3 rounded-full bg-black/20 hover:bg-black/50 text-white backdrop-blur-sm transition-all hidden md:block"
        >
          <ChevronRight size={30} />
        </button>

        {/* Dots */}
        <div className="absolute bottom-10 left-0 right-0 z-20 flex justify-center space-x-3">
          {BANNERS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-3 rounded-full transition-all duration-300 ${
                idx === currentSlide ? 'bg-accent-500 w-10 shadow-lg shadow-accent-500/50' : 'bg-white/50 hover:bg-white w-3'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Features Section - Harmonized Background */}
      <section className="py-24 bg-transparent relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 tracking-tight uppercase">{t('home.whyChoose')}</h2>
            <div className="w-20 h-1.5 bg-accent-500 mx-auto rounded-full mb-6"></div>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium">{t('home.whyChooseDesc')}</p>
          </div>
 
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-10"
          >
            {[
              { icon: MapPin, title: t('home.feat1Title'), desc: t('home.feat1Desc'), color: "bg-blue-100 text-blue-600" },
              { icon: Clock, title: t('home.feat2Title'), desc: t('home.feat2Desc'), color: "bg-amber-100 text-amber-600" },
              { icon: ShieldCheck, title: t('home.feat3Title'), desc: t('home.feat3Desc'), color: "bg-emerald-100 text-emerald-600" }
            ].map((feature, idx) => (
              <motion.div key={idx} variants={fadeIn} className="bg-white dark:bg-slate-900 p-10 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none hover:shadow-2xl transition-all duration-300 group">
                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-3xl ${feature.color} mb-8 group-hover:scale-110 transition-transform`}>
                  <feature.icon size={40} />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{feature.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
