"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, ShoppingCart, Star, Package, CheckCircle2, 
  Tag, Shield, Truck, AlertCircle, Loader2
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import api from '@/services/api';

export default function PartDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [user, setUser] = useState(null);
  const { addToCart, cartCount } = useCart();
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        console.error("Error fetching product details:", err);
        setError("Không thể tải thông tin sản phẩm. Sản phẩm có thể không tồn tại hoặc đã bị xóa.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      setAddingToCart(true);
      await addToCart(product.id, quantity);
      // Optional: Show a success toast here
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Có lỗi xảy ra khi thêm vào giỏ hàng");
    } finally {
      setAddingToCart(false);
    }
  };

  const getEmoji = (cat) => {
    const m = { 'Lốp xe': '🛞', 'Nhớt': '🛢️', 'Phanh': '⚙️', 'Điện': '🔋', 'Truyền động': '🔗', 'Lọc': '💨' };
    return m[cat] || '🔧';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center text-slate-400">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary-500" />
          <p className="font-medium animate-pulse">Đang tải thông tin phụ tùng...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-slate-100">
          <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight">Lỗi tải dữ liệu</h2>
          <p className="text-slate-500 mb-6 text-sm">{error}</p>
          <button 
            onClick={() => router.push('/parts')}
            className="w-full py-3.5 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-slate-800 transition-colors"
          >
            Quay lại cửa hàng
          </button>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.quantity <= 0;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb & Back */}
        <div className="mb-6 flex items-center justify-between">
          <button 
            onClick={() => router.push('/parts')}
            className="flex items-center text-slate-500 hover:text-primary-600 transition-colors font-medium text-sm group"
          >
            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Trở về danh sách
          </button>
          
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <span>Cửa hàng</span>
            <span className="mx-1">/</span>
            <span className="text-primary-600">{product.category_name || 'Khác'}</span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden flex flex-col lg:flex-row">
          
          {/* Left: Image Gallery */}
          <div className="w-full lg:w-1/2 p-8 lg:p-12 bg-slate-50 flex items-center justify-center relative">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="w-full aspect-square relative flex items-center justify-center rounded-3xl bg-white shadow-sm overflow-hidden"
            >
              {product.image ? (
                <img src={product.image} alt={product.name} className="w-full h-full object-contain p-4 mix-blend-multiply" />
              ) : (
                <div className="text-9xl opacity-20 filter grayscale">{getEmoji(product.category_name)}</div>
              )}
            </motion.div>
          </div>

          {/* Right: Product Info */}
          <div className="w-full lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
            
            <div className="mb-6">
              {product.brand_name && (
                <span className="inline-block px-3 py-1 mb-4 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">
                  {product.brand_name}
                </span>
              )}
              <h1 className="text-3xl lg:text-4xl font-black text-slate-900 leading-tight mb-2">
                {product.name}
              </h1>
              <div className="flex items-center text-sm mt-3 space-x-4">
                <div className="flex items-center text-accent-500 font-bold">
                  <Star size={16} className="fill-accent-500 mr-1" />
                  <span>4.8</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                <span className="text-slate-500 font-medium">Đã bán {product.sold || 0}</span>
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                <span className="text-slate-500 font-medium font-mono text-xs">Mã: {product.product_code}</span>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex items-end gap-3">
                <span className="text-4xl font-black text-primary-600 tracking-tight">
                  {Number(product.price).toLocaleString('vi-VN')}₫
                </span>
              </div>
            </div>

            <div className="space-y-4 mb-8 py-6 border-y border-slate-100">
              <div className="flex items-center text-sm">
                <div className="w-8 flex justify-center"><CheckCircle2 size={18} className="text-emerald-500" /></div>
                <span className="text-slate-600 font-medium">Cam kết hàng chính hãng 100%</span>
              </div>
              <div className="flex items-center text-sm">
                <div className="w-8 flex justify-center"><Shield size={18} className="text-emerald-500" /></div>
                <span className="text-slate-600 font-medium">Bảo hành {product.is_service ? 'dịch vụ' : '1 đổi 1 trong 30 ngày'}</span>
              </div>
              <div className="flex items-center text-sm">
                <div className="w-8 flex justify-center"><Truck size={18} className="text-blue-500" /></div>
                <span className="text-slate-600 font-medium">Giao hàng toàn quốc & Lắp đặt tận nơi</span>
              </div>
            </div>

            {/* Action Area (For customers) */}
            {user?.role !== 'admin' && user?.role !== 'store_manager' && (
              <div className="mt-auto">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-slate-700 uppercase tracking-widest">Tình trạng</span>
                  {isOutOfStock ? (
                    <span className="px-3 py-1 bg-red-50 text-red-600 text-xs font-black uppercase tracking-widest rounded-lg">Hết hàng</span>
                  ) : (
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-black uppercase tracking-widest rounded-lg">Còn {product.quantity} sản phẩm</span>
                  )}
                </div>

                <div className="flex gap-4">
                  <div className="flex items-center bg-slate-100 rounded-2xl p-1">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={isOutOfStock || quantity <= 1}
                      className="w-12 h-12 flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-sm rounded-xl transition-all disabled:opacity-50"
                    >
                      -
                    </button>
                    <input 
                      type="number" 
                      value={quantity}
                      readOnly
                      className="w-12 text-center bg-transparent font-black text-slate-900 outline-none"
                    />
                    <button 
                      onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                      disabled={isOutOfStock || quantity >= product.quantity}
                      className="w-12 h-12 flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-sm rounded-xl transition-all disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || addingToCart}
                    className="flex-1 flex items-center justify-center bg-primary-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-primary-700 active:scale-[0.98] transition-all disabled:bg-slate-300 disabled:text-slate-500 shadow-xl shadow-primary-600/20"
                  >
                    {addingToCart ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : isOutOfStock ? (
                      'Tạm hết hàng'
                    ) : (
                      <>
                        <ShoppingCart size={18} className="mr-2" />
                        Thêm vào giỏ
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
            
            {/* Message for admins/staff */}
            {(user?.role === 'admin' || user?.role === 'store_manager') && (
              <div className="mt-auto p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-700 text-sm font-medium flex items-start gap-3">
                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                <p>Tài khoản Quản lý không thể đặt hàng. Vui lòng sử dụng tính năng POS tại cửa hàng hoặc tạo đơn nội bộ.</p>
              </div>
            )}

          </div>
        </div>

        {/* Product Details Section */}
        <div className="mt-12 bg-white rounded-[2.5rem] shadow-xl border border-slate-100 p-8 lg:p-12">
          <h2 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tight flex items-center">
            <Tag className="mr-3 text-primary-500" size={24} />
            Thông tin chi tiết
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="col-span-2 prose prose-slate max-w-none">
              {product.description ? (
                product.description.split('\n').map((paragraph, idx) => (
                  <p key={idx} className="text-slate-600 leading-relaxed">{paragraph}</p>
                ))
              ) : (
                <p className="text-slate-400 italic">Sản phẩm này chưa có bài viết mô tả chi tiết.</p>
              )}
            </div>
            
            <div>
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Thông số kỹ thuật</h3>
                
                <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0">
                  <span className="text-slate-500 text-sm">Mã SP</span>
                  <span className="text-slate-900 font-bold text-sm font-mono">{product.product_code}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0">
                  <span className="text-slate-500 text-sm">Danh mục</span>
                  <span className="text-slate-900 font-bold text-sm">{product.category_name || 'Khác'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0">
                  <span className="text-slate-500 text-sm">Thương hiệu</span>
                  <span className="text-slate-900 font-bold text-sm">{product.brand_name || 'Khác'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0">
                  <span className="text-slate-500 text-sm">Loại xe</span>
                  <span className="text-slate-900 font-bold text-sm">{product.vehicle_type_name || 'Đa năng'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-0">
                  <span className="text-slate-500 text-sm">Loại hình</span>
                  <span className="text-slate-900 font-bold text-sm">{product.is_service ? 'Dịch vụ' : 'Linh kiện'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Cart floating badge - Reusing from parts list */}
      {cartCount > 0 && user?.role !== 'admin' && user?.role !== 'store_manager' && (
        <div className="fixed bottom-6 right-6 z-50">
          <Link 
            href="/cart"
            className="flex items-center space-x-2 px-5 py-3 bg-accent-500 text-slate-900 font-bold rounded-full shadow-2xl hover:bg-accent-400 transition-all hover:scale-110 active:scale-95 group"
          >
            <ShoppingCart size={20} className="group-hover:rotate-12 transition-transform" />
            <span>{cartCount} sản phẩm trong giỏ</span>
          </Link>
        </div>
      )}
    </div>
  );
}
