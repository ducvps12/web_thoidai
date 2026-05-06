import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Save, RefreshCw, Shield, UserPlus, Gift, Wallet, AlertTriangle,
  Bell, Eye, EyeOff, CheckCircle, XCircle, Settings2
} from 'lucide-react';
import { fetchAdminSettings, updateAdminSettings } from '@/lib/api';

interface ToggleProps {
  enabled: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  icon: React.ReactNode;
  color?: string;
}

function SettingToggle({ enabled, onChange, label, description, icon, color = 'primary' }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card/50 px-5 py-4 transition-all hover:bg-card">
      <div className="flex items-center gap-4">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${enabled ? `bg-${color}/10 text-${color}` : 'bg-muted text-muted-foreground'} transition-colors`}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{label}</p>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative h-7 w-12 rounded-full transition-colors duration-300 ${enabled ? 'bg-emerald-500' : 'bg-muted-foreground/30'
          }`}
      >
        <motion.div
          animate={{ x: enabled ? 22 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow-md"
        />
      </button>
    </div>
  );
}

export default function SettingsTab() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: fetchAdminSettings,
  });

  // Sync data to local state
  useEffect(() => {
    if (data?.data) {
      setSettings(data.data);
      setHasChanges(false);
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: updateAdminSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      setHasChanges(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    },
  });

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const toggleSetting = (key: string) => {
    updateSetting(key, settings[key] === 'true' ? 'false' : 'true');
  };

  const handleSave = () => {
    saveMutation.mutate(settings);
  };

  if (isLoading) {
    return <div className="py-20 text-center text-muted-foreground">Đang tải cài đặt...</div>;
  }

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <Settings2 size={24} className="text-primary" />
            Cài đặt hệ thống
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Quản lý cấu hình website và các tính năng
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <RefreshCw size={15} />
            Làm mới
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges || saveMutation.isPending}
            className="gradient-fire inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
          >
            {saveMutation.isPending ? (
              <motion.div
                className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
            ) : (
              <Save size={15} />
            )}
            Lưu thay đổi
          </button>
        </div>
      </div>

      {/* Success notification */}
      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500"
        >
          <CheckCircle size={16} />
          Đã lưu cài đặt thành công!
        </motion.div>
      )}

      {/* Error notification */}
      {saveMutation.isError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          <XCircle size={16} />
          Lỗi: {(saveMutation.error as Error)?.message}
        </motion.div>
      )}

      <div className="space-y-6">
        {/* ===== Bảo mật ===== */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-foreground">
            <Shield size={18} className="text-blue-500" />
            Bảo mật
          </h3>
          <div className="space-y-3">
            <SettingToggle
              enabled={settings.recaptcha_enabled === 'true'}
              onChange={() => toggleSetting('recaptcha_enabled')}
              label="Google reCAPTCHA v2"
              description="Bảo vệ form đăng nhập/đăng ký khỏi bot"
              icon={<Shield size={18} />}
            />

            {settings.recaptcha_enabled === 'true' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="ml-14 space-y-3"
              >
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Site Key</label>
                  <input
                    type="text"
                    value={settings.recaptcha_site_key || ''}
                    onChange={e => updateSetting('recaptcha_site_key', e.target.value)}
                    placeholder="6Le..."
                    className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Secret Key</label>
                  <div className="relative">
                    <input
                      type={showSecretKey ? 'text' : 'password'}
                      value={settings.recaptcha_secret_key || ''}
                      onChange={e => updateSetting('recaptcha_secret_key', e.target.value)}
                      placeholder="6Le..."
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 pr-10 text-sm text-foreground outline-none focus:border-primary/50 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecretKey(!showSecretKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showSecretKey ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* ===== Tính năng ===== */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-foreground">
            <UserPlus size={18} className="text-emerald-500" />
            Tính năng
          </h3>
          <div className="space-y-3">
            <SettingToggle
              enabled={settings.register_enabled === 'true'}
              onChange={() => toggleSetting('register_enabled')}
              label="Cho phép đăng ký"
              description="Tắt để ngừng nhận tài khoản mới"
              icon={<UserPlus size={18} />}
            />
            <SettingToggle
              enabled={settings.giftcode_enabled === 'true'}
              onChange={() => toggleSetting('giftcode_enabled')}
              label="Chức năng Giftcode"
              description="Cho phép người chơi đổi giftcode"
              icon={<Gift size={18} />}
            />
            <SettingToggle
              enabled={settings.deposit_enabled === 'true'}
              onChange={() => toggleSetting('deposit_enabled')}
              label="Nạp tiền ATM"
              description="Cho phép nạp tiền qua chuyển khoản"
              icon={<Wallet size={18} />}
            />
          </div>
        </section>

        {/* ===== Bảo trì ===== */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-foreground">
            <AlertTriangle size={18} className="text-yellow-500" />
            Bảo trì
          </h3>
          <div className="space-y-3">
            <SettingToggle
              enabled={settings.maintenance_mode === 'true'}
              onChange={() => toggleSetting('maintenance_mode')}
              label="Chế độ bảo trì"
              description="Hiện thông báo bảo trì cho toàn bộ website"
              icon={<AlertTriangle size={18} />}
            />
            {settings.maintenance_mode === 'true' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="ml-14"
              >
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Thông báo bảo trì</label>
                <textarea
                  value={settings.maintenance_message || ''}
                  onChange={e => updateSetting('maintenance_message', e.target.value)}
                  rows={2}
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50 resize-none"
                />
              </motion.div>
            )}
          </div>
        </section>

        {/* ===== Thông báo ===== */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-foreground">
            <Bell size={18} className="text-purple-500" />
            Thông báo
          </h3>
          <div className="rounded-2xl border border-border bg-card/50 px-5 py-4">
            <label className="mb-2 block text-sm font-semibold text-foreground">Thông báo trên website</label>
            <p className="mb-2 text-xs text-muted-foreground">Hiện banner thông báo ở đầu trang (để trống = ẩn)</p>
            <textarea
              value={settings.site_notice || ''}
              onChange={e => updateSetting('site_notice', e.target.value)}
              rows={2}
              placeholder="VD: Server sẽ bảo trì vào 22h tối nay..."
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50 resize-none placeholder:text-muted-foreground"
            />
          </div>
        </section>
      </div>

      {/* Floating save bar */}
      {hasChanges && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/95 px-6 py-3 shadow-2xl backdrop-blur-lg">
            <span className="text-sm font-medium text-yellow-500">Có thay đổi chưa lưu</span>
            <button
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="gradient-fire inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold text-primary-foreground shadow-glow"
            >
              <Save size={14} />
              Lưu
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
