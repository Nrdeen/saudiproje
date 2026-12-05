import React from 'react';
import {
  LayoutGrid,
  ClipboardCheck,
  GitFork,
  Users,
  ShieldCheck,
  AlertTriangle,
  Wallet,
  Mail,
  Settings,
  RefreshCw,
  LogOut,
  X,
} from 'lucide-react';
import { NavSectionId } from '../data/dashboardData';

interface SidebarProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  pendingAdsCount: number;
  pendingVerificationsCount: number;
  openReportsCount: number;
  messagesAndRequestsCount: number;
  onRefresh: () => void;
  isRefreshing: boolean;
  onOpenAccount: () => void;
  onSignOutClick: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_GROUPS: {
  heading: string;
  items: { id: NavSectionId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    heading: 'الرئيسية والعمليات',
    items: [
      { id: 'overview', label: 'النظرة العامة', icon: LayoutGrid },
      { id: 'ads-review', label: 'الإعلانات والمراجعة', icon: ClipboardCheck },
      { id: 'categories', label: 'الفئات والسجلات', icon: GitFork },
      { id: 'users', label: 'المستخدمون والصلاحيات', icon: Users },
    ],
  },
  {
    heading: 'الثقة والجودة',
    items: [
      { id: 'verifications', label: 'توثيق المربين', icon: ShieldCheck },
      { id: 'reports-reviews', label: 'البلاغات والتقييمات', icon: AlertTriangle },
    ],
  },
  {
    heading: 'المالية والتواصل',
    items: [
      { id: 'commissions', label: 'العمولات والمدفوعات', icon: Wallet },
      { id: 'messages-requests', label: 'الرسائل والطلبات', icon: Mail },
      { id: 'reports-settings', label: 'التقارير والإعدادات', icon: Settings },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  pendingAdsCount,
  pendingVerificationsCount,
  openReportsCount,
  messagesAndRequestsCount,
  onRefresh,
  isRefreshing,
  onOpenAccount,
  onSignOutClick,
  mobileOpen,
  onCloseMobile,
}) => {
  const getBadgeCount = (id: NavSectionId): number => {
    switch (id) {
      case 'ads-review':
        return pendingAdsCount;
      case 'verifications':
        return pendingVerificationsCount;
      case 'reports-reviews':
        return openReportsCount;
      case 'messages-requests':
        return messagesAndRequestsCount;
      default:
        return 0;
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0B140F]/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-[256px] shrink-0 flex-col justify-between bg-gradient-to-b from-[#111E17] via-[#0F1B15] to-[#0B140F] text-[#F3F6F4] shadow-xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="القائمة الجانبية"
      >
        <div className="flex min-h-0 flex-1 flex-col px-3.5 pt-4">
          {/* Mirba Brand Mark */}
          <div className="mb-4 flex items-center justify-between px-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                onSelectSection('overview');
                onCloseMobile();
              }}
              className="flex items-center gap-3 text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2A6F4D] rounded-xl"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2A6F4D]/50 bg-[#183C29] shadow-xs">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 9c-2.5 0-4 1.5-4 3.5S5.5 16 7.5 16c.8 0 1.5-.3 2-.8" />
                  <path d="M16 9c2.5 0 4 1.5 4 3.5S18.5 16 16.5 16c-.8 0-1.5-.3-2-.8" />
                  <path d="M8.5 10.5C8.5 7.5 10 6 12 6s3.5 1.5 3.5 4.5c0 3.5-1.5 7-3.5 7s-3.5-3.5-3.5-7Z" />
                  <circle cx="10.8" cy="11" r="0.6" fill="currentColor" />
                  <circle cx="13.2" cy="11" r="0.6" fill="currentColor" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-[18px] font-extrabold leading-none tracking-wide text-white">
                  مرباع
                </span>
                <span className="mt-1 text-[10.5px] font-medium text-[#8EA398]">
                  سوق المواشي السعودية
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-[#8EA398] hover:bg-white/10 lg:hidden"
              aria-label="إغلاق القائمة"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Grouped 10-Item Navigation */}
          <nav className="flex-1 space-y-3.5 overflow-y-auto pb-3" aria-label="التنقل الرئيسي">
            {NAV_GROUPS.map((group) => (
              <div key={group.heading}>
                <div className="mb-1 px-2.5 text-[10.5px] font-semibold text-[#6E8579]">
                  {group.heading}
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    const count = getBadgeCount(item.id);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectSection(item.id);
                          onCloseMobile();
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[12.5px] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2A6F4D] ${
                          isActive
                            ? 'bg-[#1D5438] font-bold text-white shadow-xs'
                            : 'font-medium text-[#B8C7BF] hover:bg-white/7 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 whitespace-nowrap">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-white' : 'text-[#7D9488]'
                            }`}
                          />
                          <span>{item.label}</span>
                        </span>
                        {count > 0 && (
                          <span
                            className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10.5px] font-bold tabular-nums ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-[#228B54] text-white'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Admin Strip */}
        <div className="shrink-0 border-t border-white/10 bg-[#0A120E]/60 px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenAccount}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 text-right transition-colors hover:bg-white/7"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#2A6F4D]/50 bg-[#1D5438] text-xs font-bold text-white">
                خ
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-bold text-white">خالد المنصور</p>
                <p className="truncate text-[11px] text-[#8EA398]">مدير منصة مرباع</p>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onRefresh}
                title="تحديث البيانات"
                aria-label="تحديث البيانات"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8EA398] transition-colors hover:bg-white/10 hover:text-white"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#34D399]' : ''}`}
                />
              </button>
              <button
                type="button"
                onClick={onSignOutClick}
                title="تسجيل الخروج"
                aria-label="تسجيل الخروج"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8EA398] transition-colors hover:bg-rose-500/20 hover:text-rose-200"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
