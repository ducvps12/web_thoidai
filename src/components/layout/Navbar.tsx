import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Moon, Sun, User, LogOut, ChevronDown, FileText, Wallet, Settings, Heart, Shield, Crown, Coins, Gem, Sparkles, CreditCard, Home, Download, Newspaper, Users, Trophy, BookOpen, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '@/assets/logo.png';

interface NavLink {
  label: string;
  to: string;
  highlight?: boolean;
  icon?: React.ReactNode;
}

const navLinks: NavLink[] = [
  { label: 'Trang chủ', to: '/' },
  { label: 'Tải game', to: '/download' },
  { label: 'Tin tức', to: '/news' },
  { label: 'Cộng đồng', to: '/community' },
  { label: 'Top Server', to: '/top-server' },
  { label: 'Ủng hộ ATM', to: '/deposit', highlight: true },
];

// Mobile sidebar links with icons
const mobileNavLinks = [
  { label: 'Trang chủ', to: '/', icon: Home },
  { label: 'Tải game', to: '/download', icon: Download },
  { label: 'Tin tức', to: '/news', icon: Newspaper },
  { label: 'Sự kiện', to: '/news?tab=events', icon: Flame },
  { label: 'Hướng dẫn', to: '/news?tab=guides', icon: BookOpen },
  { label: 'Cộng đồng', to: '/community', icon: Users },
  { label: 'Top Server', to: '/top-server', icon: Trophy },
  { label: 'Ủng hộ ATM', to: '/deposit', icon: Heart, highlight: true },
];

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

interface UserInfo {
  id: number;
  username: string;
  email: string;
  is_admin: number;
  cash: number;
  vang: number;
  vip: number;
  vnd: number;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toLocaleString();
}

export default function Navbar({ isDark, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Load user from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { setUser(null); }
    }
  }, [location]); // re-check on route change (e.g. after login redirect)

  // Refresh user stats (cash, vàng, vip) từ server khi mở dropdown
  useEffect(() => {
    if (!dropdownOpen || !user) return;
    const currentUserId = user.id;
    const token = localStorage.getItem('session_token');
    fetch(`/api/auth/me?user_id=${user.id}`, {
      headers: token ? { 'x-session-token': token } : {},
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.removeItem('user');
          localStorage.removeItem('session_token');
          window.dispatchEvent(new CustomEvent('auth:session-expired'));
          return null;
        }
        return res.json();
      })
      .then(data => {
        if (!data) return;
        if (data.user && data.user.id === currentUserId) {
          const updated = { ...user, ...data.user };
          setUser(updated);
          localStorage.setItem('user', JSON.stringify(updated));
        }
      })
      .catch(() => { /* ignore */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropdownOpen]);

  // Sync user across tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        if (e.newValue) {
          try { setUser(JSON.parse(e.newValue)); } catch { setUser(null); }
        } else {
          setUser(null);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  // Listen for session expired
  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setDropdownOpen(false);
      navigate('/auth');
    };
    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
  }, [navigate]);

  const handleLogout = async () => {
    const userId = user?.id;
    const token = localStorage.getItem('session_token');
    if (userId && token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': String(userId),
          'x-session-token': token,
        },
      }).catch(() => { /* ignore */ });
    }
    localStorage.removeItem('user');
    localStorage.removeItem('session_token');
    setUser(null);
    setDropdownOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to.split('?')[0]);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Thời Đại Ngọc Rồng" className="h-10" />
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  link.highlight
                    ? 'text-primary font-semibold hover:text-accent hover:bg-primary/10'
                    : isActive(link.to)
                      ? 'text-primary bg-primary/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {link.highlight && <Heart size={14} className="inline mr-1 -mt-0.5" />}
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* === Mobile: Avatar circle that toggles mobile sidebar === */}
                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="flex h-8 w-8 items-center justify-center rounded-full gradient-fire text-xs font-bold text-primary-foreground shadow-glow md:hidden"
                >
                  {user.username.charAt(0).toUpperCase()}
                </button>
                {/* === Desktop: User Profile Dropdown === */}
                <div className="relative hidden md:block" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="group flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card/60 px-3 py-2 text-sm font-medium text-foreground backdrop-blur-sm transition-all duration-300 hover:border-primary/40 hover:bg-card/90 hover:shadow-glow"
                  >
                    <div className="relative">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full gradient-fire text-xs font-bold text-primary-foreground shadow-lg ring-2 ring-primary/20 transition-all duration-300 group-hover:ring-primary/50 group-hover:shadow-glow">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-emerald-500" />
                    </div>
                    <span className="max-w-[100px] truncate font-semibold">{user.username}</span>
                    {user.is_admin === 1 && (
                      <span className="flex items-center gap-0.5 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-500">
                        <Crown size={10} /> Admin
                      </span>
                    )}
                    <ChevronDown size={14} className={`text-muted-foreground transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute right-0 mt-3 w-72 overflow-hidden rounded-2xl border border-border/80 bg-card/95 shadow-2xl backdrop-blur-xl"
                      >
                        {/* User info header */}
                        <div className="relative overflow-hidden border-b border-border/50 px-5 py-4">
                          <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-accent/5" />
                          <div className="relative flex items-center gap-3">
                            <div className="relative">
                              <div className="flex h-11 w-11 items-center justify-center rounded-full gradient-fire text-base font-bold text-primary-foreground shadow-lg ring-2 ring-primary/30">
                                {user.username.charAt(0).toUpperCase()}
                              </div>
                              <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-emerald-500 shadow-sm" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-display text-sm font-bold text-foreground truncate">{user.username}</p>
                                {user.is_admin === 1 && (
                                  <span className="flex items-center gap-0.5 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-500 uppercase tracking-wider">
                                    <Shield size={9} /> Admin
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-xs text-muted-foreground truncate">{user.email}</p>
                            </div>
                          </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-4 gap-0.5 border-b border-border/50 bg-border/30 p-0.5">
                          {[
                            { label: 'Cash', value: user.cash, icon: <Coins size={13} />, color: 'text-primary', bg: 'from-primary/10 to-primary/5' },
                            { label: 'VND', value: user.vnd || 0, icon: <CreditCard size={13} />, color: 'text-emerald-500', bg: 'from-emerald-500/10 to-emerald-500/5' },
                            { label: 'Vàng', value: user.vang, icon: <Gem size={13} />, color: 'text-yellow-500', bg: 'from-yellow-500/10 to-yellow-500/5' },
                            { label: 'VIP', value: user.vip, icon: <Sparkles size={13} />, color: 'text-purple-400', bg: 'from-purple-400/10 to-purple-400/5' },
                          ].map((stat, i) => (
                            <motion.div
                              key={stat.label}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.05 * (i + 1) }}
                              className={`bg-gradient-to-b ${stat.bg} bg-card rounded-lg px-2 py-2.5 text-center transition-all hover:scale-[1.02]`}
                            >
                              <div className={`flex items-center justify-center gap-1 text-xs ${stat.color} opacity-70`}>
                                {stat.icon}
                                <span className="font-medium">{stat.label}</span>
                              </div>
                              <p className={`font-display text-sm font-bold ${stat.color} mt-0.5`}>
                                {formatCompact(stat.value)}
                              </p>
                            </motion.div>
                          ))}
                        </div>

                        {/* Menu Actions */}
                        <div className="p-1.5 space-y-0.5">
                          {[
                            { to: '/account', icon: <Settings size={16} />, label: 'Tài khoản & Bảo mật', iconColor: 'text-blue-400', hoverBg: 'hover:bg-blue-500/8' },
                            { to: '/my-posts', icon: <FileText size={16} />, label: 'Bài viết của tôi', iconColor: 'text-violet-400', hoverBg: 'hover:bg-violet-500/8' },
                            { to: '/deposit', icon: <Wallet size={16} />, label: 'Nạp tiền', iconColor: 'text-emerald-400', hoverBg: 'hover:bg-emerald-500/8' },
                            ...(user.is_admin === 1 ? [{ to: '/admin', icon: <Crown size={16} />, label: 'Quản trị', iconColor: 'text-amber-400', hoverBg: 'hover:bg-amber-500/8' }] : []),
                          ].map((item, i) => (
                            <motion.div
                              key={item.to}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.03 * (i + 1) }}
                            >
                              <Link
                                to={item.to}
                                onClick={() => setDropdownOpen(false)}
                                className={`group/item flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground transition-all duration-200 ${item.hoverBg}`}
                              >
                                <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-muted/50 ${item.iconColor} transition-all duration-200 group-hover/item:bg-muted group-hover/item:scale-110`}>
                                  {item.icon}
                                </div>
                                <span className="font-medium">{item.label}</span>
                              </Link>
                            </motion.div>
                          ))}
                        </div>

                        {/* Logout */}
                        <div className="border-t border-border/50 p-1.5">
                          <button
                            onClick={handleLogout}
                            className="group/logout flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-destructive transition-all duration-200 hover:bg-destructive/8"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 transition-all duration-200 group-hover/logout:bg-destructive/20 group-hover/logout:scale-110">
                              <LogOut size={16} />
                            </div>
                            <span className="font-medium">Đăng xuất thiết bị này</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              /* === Auth Buttons === */
              <div className="flex items-center gap-2">
                <Link
                  to="/auth"
                  className="gradient-fire inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/auth?tab=register"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-primary/50 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary/20 hover:scale-105"
                >
                  Đăng ký
                </Link>
              </div>
            )}
            <button
              onClick={onToggleTheme}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted md:hidden"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ======== MOBILE SIDEBAR OVERLAY ======== */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)}
            />

            {/* Sidebar Panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed left-0 top-0 z-[70] flex h-full w-[300px] max-w-[85vw] flex-col border-r border-border bg-background shadow-2xl md:hidden"
            >
              {/* Sidebar Header */}
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
                  <img src={logo} alt="Logo" className="h-9" />
                </Link>
                <div className="flex items-center gap-1">
                  <button onClick={onToggleTheme} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                  </button>
                  <button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* User Section */}
              {user && (
                <div className="border-b border-border px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full gradient-fire text-sm font-bold text-primary-foreground shadow-lg ring-2 ring-primary/20">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background bg-emerald-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-display text-sm font-bold text-foreground truncate">{user.username}</p>
                        {user.is_admin === 1 && (
                          <span className="flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-500">
                            <Crown size={9} /> Admin
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                  </div>

                  {/* Mini stats */}
                  <div className="mt-3 grid grid-cols-4 gap-1.5">
                    {[
                      { label: 'Cash', value: user.cash, color: 'text-primary' },
                      { label: 'VND', value: user.vnd || 0, color: 'text-emerald-500' },
                      { label: 'Vàng', value: user.vang, color: 'text-yellow-500' },
                      { label: 'VIP', value: user.vip, color: 'text-purple-400' },
                    ].map(s => (
                      <div key={s.label} className="rounded-lg bg-muted/50 px-2 py-1.5 text-center">
                        <p className="text-[9px] text-muted-foreground">{s.label}</p>
                        <p className={`text-xs font-bold ${s.color}`}>{formatCompact(s.value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto px-3 py-3">
                <nav className="space-y-0.5">
                  {mobileNavLinks.map((link, i) => {
                    const Icon = link.icon;
                    const active = isActive(link.to.split('?')[0]) && (
                      !link.to.includes('?') || location.search.includes(link.to.split('?')[1])
                    );
                    return (
                      <motion.div
                        key={link.to}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.03 * (i + 1) }}
                      >
                        <Link
                          to={link.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                            link.highlight
                              ? 'text-primary bg-primary/5 hover:bg-primary/10'
                              : active
                                ? 'text-primary bg-primary/10'
                                : 'text-foreground hover:bg-muted'
                          }`}
                        >
                          <Icon size={18} className={active || link.highlight ? 'text-primary' : 'text-muted-foreground'} />
                          {link.label}
                          {link.highlight && (
                            <span className="ml-auto flex h-2 w-2 rounded-full bg-primary animate-pulse" />
                          )}
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* User menu links */}
                {user && (
                  <div className="mt-4 border-t border-border pt-4 space-y-0.5">
                    {[
                      { to: '/account', icon: Settings, label: 'Tài khoản & Bảo mật' },
                      { to: '/my-posts', icon: FileText, label: 'Bài viết của tôi' },
                      { to: '/deposit', icon: Wallet, label: 'Nạp tiền' },
                      ...(user.is_admin === 1 ? [{ to: '/admin', icon: Crown, label: 'Quản trị viên' }] : []),
                    ].map((item, i) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={item.to}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.05 * (i + 1) + 0.3 }}
                        >
                          <Link
                            to={item.to}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-foreground hover:bg-muted transition-all"
                          >
                            <Icon size={18} className="text-muted-foreground" />
                            {item.label}
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="border-t border-border px-4 py-4 space-y-2">
                {user ? (
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/20"
                  >
                    <LogOut size={16} />
                    Đăng xuất thiết bị này
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      to="/auth"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 gradient-fire rounded-xl px-4 py-3 text-center text-sm font-semibold text-primary-foreground shadow-glow"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      to="/auth?tab=register"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-xl border border-primary/50 bg-primary/10 px-4 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
                    >
                      Đăng ký
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
