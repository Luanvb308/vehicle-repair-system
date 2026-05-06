import Link from 'next/link';
import { Wrench, Github, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-primary-950 text-slate-300 py-16 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
          
          {/* Brand & Description */}
          <div className="col-span-1 border-b border-slate-800 pb-8 md:border-none md:pb-0">
            <Link href="/" className="flex items-center space-x-2 mb-4 group">
              <div className="p-1.5 bg-primary-600 rounded-lg text-white shadow-lg shadow-primary-600/30">
                <Wrench size={20} />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                FixNow
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Kết nối bạn với những thợ sửa xe máy lành nghề mọi lúc, mọi nơi ngay khi bạn cần. Nhanh chóng, uy tín và minh bạch.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-all">
                <Twitter size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-all">
                <Github size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-all">
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-5">
              Dịch vụ
            </h3>
            <ul className="space-y-3">
              {['Cứu hộ khẩn cấp', 'Bảo dưỡng định kỳ', 'Thay lốp & Vá săm', 'Kích bình ắc quy'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-slate-400 hover:text-accent-500 hover:translate-x-1 inline-block transition-all font-medium">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-5">
              Công ty
            </h3>
            <ul className="space-y-3">
              {['Về FixNow', 'Cơ hội việc làm', 'Trở thành Đối tác', 'Liên hệ'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-slate-400 hover:text-accent-500 hover:translate-x-1 inline-block transition-all font-medium">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-5">
              Pháp lý
            </h3>
            <ul className="space-y-3">
              {['Điều khoản sử dụng', 'Chính sách bảo mật', 'Chính sách hoàn tiền'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-slate-400 hover:text-accent-500 hover:translate-x-1 inline-block transition-all font-medium">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>
        
        {/* Copyright */}
        <div className="mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-center text-sm text-slate-500">
            &copy; {new Date().getFullYear()} FixNow Inc. Mọi quyền được bảo lưu.
          </p>
          <div className="flex space-x-6 text-sm text-slate-500">
            <span>Việt Nam (VN)</span>
            <span>Tiếng Việt</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
