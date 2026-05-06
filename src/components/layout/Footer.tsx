import { Link } from 'react-router-dom';
import { Download, Zap, ExternalLink, Heart, MessageCircle, Shield, FileText } from 'lucide-react';
import logo from '@/assets/logo.png';

const footerLinks = {
  trangWeb: [
    { label: 'Trang Chủ', to: '/' },
    { label: 'Hướng Dẫn', to: '/news?tab=guides' },
    { label: 'Tải Game', to: '/download' },
    { label: 'Tin Tức', to: '/news' },
    { label: 'Ủng Hộ ATM', to: '/deposit' },
    { label: 'Cộng Đồng', to: '/community' },
  ],
  xepHang: [
    { label: 'Top Server', to: '/top-server' },
    { label: 'Sự Kiện', to: '/news?tab=events' },
    { label: 'GiftCode', to: '/download' },
  ],
  phapLy: [
    { label: 'Chính Sách Bảo Mật', to: '/privacy' },
    { label: 'Điều Khoản Sử Dụng', to: '/terms' },
  ],
};

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06]" style={{ background: 'linear-gradient(180deg, hsl(220 25% 10%) 0%, hsl(220 30% 6%) 100%)' }}>
      {/* Subtle glow effect */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-3/4 -translate-x-1/2" style={{ background: 'linear-gradient(90deg, transparent, hsl(30 90% 50% / 0.3), transparent)' }} />

      <div className="container mx-auto px-4 py-12 md:py-16">
        {/* Main Grid */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">

          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 mb-4">
              <img src={logo} alt="Thời Đại Ngọc Rồng" className="h-12 w-12 rounded-xl object-contain" />
              <div>
                <h3 className="font-display text-lg font-bold text-white">Thời Đại Ngọc Rồng</h3>
                <p className="text-sm text-slate-400">Game nhập vai cảm hứng Dragon Ball</p>
              </div>
            </div>
            <p className="mb-6 max-w-xs text-sm leading-relaxed text-slate-500">
              Thu thập 7 viên Ngọc Rồng, chiến đấu bảo vệ vũ trụ. Tải miễn phí trên mọi nền tảng!
            </p>
            <div className="flex gap-3">
              <Link
                to="/auth?tab=register"
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                style={{ background: 'linear-gradient(135deg, hsl(30 90% 50%), hsl(15 85% 50%))' }}
              >
                <Zap size={15} />
                ĐĂNG KÝ
              </Link>
              <Link
                to="/download"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-300 transition-all hover:border-white/20 hover:bg-white/10 hover:scale-105"
              >
                <Download size={15} />
                TẢI GAME
              </Link>
            </div>
          </div>

          {/* Links: Trang Web */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-white">
              Trang Web
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.trangWeb.map(link => (
                <li key={link.to + link.label}>
                  <Link
                    to={link.to}
                    className="group flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-orange-400"
                  >
                    <span className="h-1 w-1 rounded-full bg-slate-600 transition-colors group-hover:bg-orange-400" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Links: Xếp Hạng */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-white">
              Xếp Hạng
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.xepHang.map(link => (
                <li key={link.to + link.label}>
                  <Link
                    to={link.to}
                    className="group flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-orange-400"
                  >
                    <span className="h-1 w-1 rounded-full bg-slate-600 transition-colors group-hover:bg-orange-400" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Pháp Lý section below */}
            <h4 className="mb-4 mt-8 font-display text-sm font-bold uppercase tracking-wider text-white">
              Pháp Lý
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.phapLy.map(link => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="group flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-orange-400"
                  >
                    {link.label === 'Chính Sách Bảo Mật' ? (
                      <Shield size={13} className="text-slate-600 group-hover:text-orange-400 transition-colors" />
                    ) : (
                      <FileText size={13} className="text-slate-600 group-hover:text-orange-400 transition-colors" />
                    )}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kết Nối */}
          <div className="lg:col-span-4">
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-white">
              Kết Nối
            </h4>

            {/* Zalo Box */}
            <a
              href="https://zalo.me/g/thoidaingocrong"
              target="_blank"
              rel="noopener noreferrer"
              className="group mb-4 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 transition-all hover:border-blue-500/30 hover:bg-blue-500/5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <MessageCircle size={20} className="text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">Box Zalo</p>
                <p className="text-xs text-slate-500">Chat & tìm đội</p>
              </div>
              <ExternalLink size={14} className="text-slate-600 transition-colors group-hover:text-blue-400" />
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com/thoidaingocrong"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 transition-all hover:border-blue-600/30 hover:bg-blue-600/5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-blue-500" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">Fanpage Facebook</p>
                <p className="text-xs text-slate-500">Cộng đồng 50K+</p>
              </div>
              <ExternalLink size={14} className="text-slate-600 transition-colors group-hover:text-blue-500" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/[0.06]" style={{ background: 'hsl(220 30% 5%)' }}>
        <div className="container mx-auto flex flex-col items-center gap-2 px-4 py-5 text-center md:flex-row md:justify-between md:text-left">
          <p className="text-xs text-slate-500">
            © {currentYear} Thời Đại Ngọc Rồng — Dự án phi thương mại, mục đích học tập.
          </p>
          <p className="text-[10px] leading-relaxed text-slate-600">
            Dragon Ball là thương hiệu của Akira Toriyama / Shueisha / Toei Animation. Dự án này không liên kết với bất kỳ tổ chức thương mại nào.
          </p>
        </div>
      </div>
    </footer>
  );
}
