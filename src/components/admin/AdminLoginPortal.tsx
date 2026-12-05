import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, LogOut, Mail, ShieldAlert } from 'lucide-react';
import type { User } from '../../types/marketplace';
import { userRoleLabel } from './AdminShared';

interface AdminLoginPortalProps {
  currentUser: User | null;
  onLogin: (payload: { phone?: string; email?: string; password: string }) => Promise<void>;
  onLogout: () => Promise<void>;
  onBackToMarketplace: () => void;
  onOpenUserAccount: () => void;
}

const adminLoginFieldCls =
  'w-full h-12 px-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/75 focus:outline-none focus:bg-[var(--color-surface)] focus:border-[var(--color-gold)] focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]/30 transition-colors';

export function AdminLoginPortal({
  currentUser,
  onLogin,
  onLogout,
  onBackToMarketplace,
  onOpenUserAccount,
}: AdminLoginPortalProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const rawId = identifier.trim();
    if (!rawId || !password) {
      setError('أدخل رقم الجوال أو البريد الإلكتروني وكلمة المرور');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload = rawId.includes('@')
        ? { email: rawId, password }
        : { phone: rawId, password };
      await onLogin(payload);
    } catch (err: any) {
      setError(err?.message || 'بيانات الدخول غير صحيحة أو لا تملك صلاحية الوصول');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      dir="rtl"
      aria-label="تسجيل دخول الإدارة"
      className="h-full overflow-y-auto w-full py-8 sm:py-12 px-4 sm:px-6 bg-[var(--color-canvas)] text-[var(--color-ink)] flex flex-col items-center justify-center transition-colors"
    >
      <div className="w-full max-w-[490px] space-y-5 my-auto">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToMarketplace}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--color-muted)] hover:text-[var(--color-green-ink)] transition-colors cursor-pointer"
          >
            <ArrowRight size={15} aria-hidden="true" />
            <span>العودة إلى الرئيسية</span>
          </button>
        </div>

        {/* Unified Single-Elevation Auth Card matching regular login */}
        <div className="w-full bg-[var(--color-surface)] rounded-[22px] border border-[var(--color-border)] shadow-[0_18px_44px_-22px_rgba(61,46,32,0.22)] dark:shadow-[0_18px_44px_-16px_rgba(0,0,0,0.5)] p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5 text-start">
            <p className="text-[11px] font-extrabold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] tracking-wide">
              بوابة الإدارة الآمنة
            </p>
            <h1 className="font-display text-[26px] sm:text-[28px] font-extrabold text-[var(--color-ink)] tracking-tight">
              تسجيل دخول المشرف
            </h1>
            <p className="text-[13px] sm:text-sm text-[var(--color-muted)] leading-relaxed">
              أدخل بيانات حساب المشرف المصرح له للوصول إلى لوحة التحكم وإدارة المنصة
            </p>
          </div>

          {currentUser && currentUser.role !== 'admin' ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#F0B6B6] bg-[#FCEAEA] dark:bg-red-950/40 dark:border-red-900/60 p-4 flex items-start gap-3">
                <ShieldAlert
                  size={20}
                  className="text-[#B42318] dark:text-red-300 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-[#B42318] dark:text-red-200">
                    هذا الحساب لا يملك صلاحية الإدارة
                  </p>
                  <p className="text-xs text-[#B42318]/85 dark:text-red-200/80 leading-relaxed">
                    أنت مسجل الدخول حالياً باسم <strong>{currentUser.name}</strong> ({userRoleLabel(currentUser.role)}).
                    الدخول إلى بوابة الإدارة متاح لحسابات المشرفين المصرح لهم فقط.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-full bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>تسجيل الخروج والدخول بحساب إداري</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenUserAccount}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-cream)]/55 text-[var(--color-ink)] text-sm font-semibold cursor-pointer transition-colors"
                >
                  الانتقال إلى حسابي الشخصي
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <p
                  role="alert"
                  className="rounded-2xl border border-[#F0B6B6] bg-[#FCEAEA] px-3.5 py-3 text-[12px] sm:text-[13px] font-semibold leading-relaxed text-[#B42318] dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300"
                >
                  {error}
                </p>
              )}

              <div>
                <label
                  htmlFor="admin-portal-id"
                  className="block text-[12px] font-bold text-[var(--color-ink)] mb-1.5"
                >
                  رقم الجوال أو البريد الإلكتروني الإداري
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-portal-id"
                    type="text"
                    dir="ltr"
                    autoComplete="username"
                    placeholder="05XXXXXXXX أو admin@souq.sa"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className={`${adminLoginFieldCls} pr-10 text-right`}
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-portal-password"
                  className="block text-[12px] font-bold text-[var(--color-ink)] mb-1.5"
                >
                  كلمة المرور
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-portal-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${adminLoginFieldCls} pr-10 pl-12`}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute left-1 top-1/2 flex min-h-[40px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] px-4 py-2.5 text-sm font-bold text-white transition-colors disabled:opacity-60"
              >
                {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                <span>{busy ? 'جاري التحقق من الصلاحية...' : 'دخول إلى لوحة الإدارة'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

