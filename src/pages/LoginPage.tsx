import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, ArrowRight, Shield } from 'lucide-react';
import bgAuth from '@/assets/bg-auth.jpg';
import { fetchPublicSettings, type SiteSettings } from '@/lib/api';

function getRecaptchaResponse(): string {
  const g = (window as any).grecaptcha;
  if (!g) return '';
  try { return g.getResponse() || ''; } catch { return ''; }
}

export default function LoginPage() {
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPublicSettings().then(s => {
      setSiteSettings(s);
      if (s.recaptcha_enabled && s.recaptcha_site_key) {
        if (!document.querySelector('script[src*="recaptcha"]')) {
          const script = document.createElement('script');
          script.src = 'https://www.google.com/recaptcha/api.js';
          script.async = true;
          script.defer = true;
          document.head.appendChild(script);
        }
      }
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.identifier.trim()) errs.identifier = 'Vui lòng nhập email hoặc tên tài khoản';
    if (!form.password) errs.password = 'Mật khẩu không được để trống';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    setErrors({});

    try {
      let recaptchaToken: string | undefined;
      if (siteSettings?.recaptcha_enabled) {
        recaptchaToken = getRecaptchaResponse();
        if (!recaptchaToken) {
          setErrors({ server: 'Vui lòng xác minh reCAPTCHA' });
          setLoading(false);
          return;
        }
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: form.identifier,
          password: form.password,
          ...(recaptchaToken ? { recaptchaToken } : {}),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Hiển thị lỗi chi tiết từ server
        const errorMsg = data.error || data.message || `Lỗi HTTP ${res.status}: ${res.statusText}`;
        setErrors({ server: errorMsg });
        setLoading(false);
        return;
      }

      localStorage.setItem('user', JSON.stringify(data.user));
      if (data.session_token) localStorage.setItem('session_token', data.session_token);
      setLoading(false);
      navigate('/');
    } catch (err: any) {
      setErrors({ server: `Không thể kết nối server: ${err.message || 'Kiểm tra lại kết nối mạng'}` });
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img src={bgAuth} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-background/60 dark:bg-background/75" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 mx-4 w-full max-w-md"
      >
        <div className="rounded-3xl border border-border/50 bg-card/80 p-8 shadow-glow backdrop-blur-xl">
          <div className="mb-2 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl gradient-fire shadow-glow">
              <Shield size={28} className="text-primary-foreground" />
            </div>
          </div>
          <h1 className="mb-1 text-center font-display text-3xl font-bold text-foreground">Đăng Nhập</h1>
          <p className="mb-8 text-center text-sm text-muted-foreground">Chào mừng chiến binh trở lại!</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {errors.server && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <p className="font-semibold">⚠️ Lỗi đăng nhập</p>
                <p className="mt-1 text-xs opacity-90">{errors.server}</p>
              </motion.div>
            )}

            <div>
              <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${errors.identifier ? 'border-destructive bg-destructive/5' : 'border-border bg-background/50 focus-within:border-primary/50'}`}>
                <User size={18} className="text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Email hoặc tên tài khoản"
                  value={form.identifier}
                  onChange={e => setForm(f => ({ ...f, identifier: e.target.value }))}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
              </div>
              {errors.identifier && <p className="mt-1.5 text-xs text-destructive">{errors.identifier}</p>}
            </div>

            <div>
              <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${errors.password ? 'border-destructive bg-destructive/5' : 'border-border bg-background/50 focus-within:border-primary/50'}`}>
                <Lock size={18} className="text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Mật khẩu"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-muted-foreground hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-destructive">{errors.password}</p>}
            </div>

            {siteSettings?.recaptcha_enabled && siteSettings.recaptcha_site_key && (
              <div className="flex justify-center">
                <div className="g-recaptcha" data-sitekey={siteSettings.recaptcha_site_key}></div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="gradient-fire flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:scale-[1.02] disabled:opacity-60"
            >
              {loading ? (
                <motion.div
                  className="h-5 w-5 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
              ) : (
                <>Đăng Nhập <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">Đăng ký ngay</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
