"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, Star, Filter, Tag, Package, ChevronRight, Loader2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import api from '@/services/api';

export default function PartsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['Tất cả']);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Tất cả');
  const [user, setUser] = useState(null);
  const { addToCart, cartCount } = useCart();
  const { t } = useLanguage();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsRes, metaRes] = await Promise.all([
          api.get('/products'),
          api.get('/products/metadata')
        ]);
        setProducts(productsRes.data);
        if (metaRes.data.categories) {
          setCategories(['Tất cả', ...metaRes.data.categories.map(c => c.name)]);
        }
      } catch (error) {
        console.error("Error fetching parts:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = products.filter(p =>
    (category === 'Tất cả' || p.category_name === category)
  );

  const handleAddToCart = async (product) => {
    try {
      await addToCart(product.id, 1);
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      {/* Hero */}
      <div className="relative pt-44 pb-16 overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1558981852-426c6c22a560?q=80&w=2069&auto=format&fit=crop')" }}
        />
        {/* Deep Navy overlay for top-down visibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary-950 via-primary-900/40 to-transparent z-1" />
        <div className="absolute inset-0 bg-white/5 mix-blend-overlay z-1" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-slate-900">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-black mb-4 uppercase tracking-tighter"
          >
            🔩 Cửa hàng phụ tùng
          </motion.h1>
          <p className="text-slate-600 text-lg md:text-xl font-medium tracking-tight">Phụ tùng chính hãng, giao hàng tận nơi, bảo hành uy tín</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                category === cat
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-primary-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary-500" />
            <p className="animate-pulse">Đang tải danh sách phụ tùng...</p>
          </div>
        ) : (
          <>
            {/* Product grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filtered.map((p, i) => {
                const getEmoji = (cat) => {
                  const m = { 'Lốp xe': '🛞', 'Nhớt': '🛢️', 'Phanh': '⚙️', 'Điện': '🔋', 'Truyền động': '🔗', 'Lọc': '💨' };
                  return m[cat] || '🔧';
                };

                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl shadow-md hover:shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden transition-all hover:-translate-y-1 group relative flex flex-col"
                  >
                    <Link href={`/parts/${p.id}`} className="flex-1 flex flex-col">
                      <div className="h-40 bg-gradient-to-br from-primary-50 to-slate-100 dark:from-primary-900/10 dark:to-slate-800 flex items-center justify-center text-6xl group-hover:scale-105 transition-transform duration-300 overflow-hidden relative">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <span>{getEmoji(p.category_name)}</span>
                        )}
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        {p.category_name && (
                          <span className="text-[10px] uppercase tracking-wider font-bold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded-md w-fit mb-2">
                            {p.category_name}
                          </span>
                        )}
                        <h3 className="text-sm font-semibold text-foreground leading-tight line-clamp-2 min-h-[2.5rem] group-hover:text-primary-600 transition-colors">{p.name}</h3>
                        <div className="flex items-center space-x-1 mt-1">
                          <Star size={12} className="text-accent-500 fill-accent-500" />
                          <span className="text-xs text-slate-500">4.8 · Đã bán {p.sold || 0}</span>
                        </div>
                      </div>
                    </Link>
                    
                    <div className="p-4 pt-0 mt-auto flex items-end justify-between">
                      <div className="flex flex-col">
                        <span className="text-base font-black text-primary-600 dark:text-primary-400 tracking-tight">
                          {Number(p.price).toLocaleString('vi-VN')}đ
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Kho: {p.quantity}</span>
                      </div>
                      {user?.role !== 'admin' && user?.role !== 'store_manager' && (
                        <button
                          onClick={(e) => {
                            e.preventDefault(); // Prevent Link navigation if button is clicked
                            handleAddToCart(p);
                          }}
                          className="p-2.5 rounded-xl bg-accent-500 hover:bg-accent-400 text-slate-900 transition-all shadow-md active:scale-90 z-10 relative"
                        >
                          <ShoppingCart size={18} />
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-20 text-slate-400">
                <Package size={48} className="mx-auto mb-3 opacity-40" />
                <p>Không tìm thấy sản phẩm nào phù hợp</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Cart floating badge - Hide for Admins */}
      {cartCount > 0 && user?.role !== 'admin' && (
        <div className="fixed bottom-6 right-6 z-50">
          <Link 
            href="/cart"
            className="flex items-center space-x-2 px-5 py-3 bg-accent-500 text-slate-900 font-bold rounded-full shadow-2xl hover:bg-accent-400 transition-all hover:scale-110 active:scale-95 group"
          >
            <ShoppingCart size={20} className="group-hover:rotate-12 transition-transform" />
            <span>{cartCount} sản phẩm</span>
          </Link>
        </div>
      )}
    </div>
  );
}
