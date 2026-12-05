import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Menu,
  CheckCheck,
  X,
  ArrowLeft,
  ChevronLeft,
} from 'lucide-react';
import { ListingItem, NotificationItem, NavSectionId } from '../data/dashboardData';

interface TopBarProps {
  activeSection: NavSectionId;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNavigate: (section: NavSectionId) => void;
  onOpenMobileMenu: () => void;
  onOpenStorePreview: () => void;
  listings: ListingItem[];
}

const SECTION_LABELS: Record<NavSectionId, string> = {
  overview: 'النظرة العامة',
  'ads-review': 'الإعلانات والمراجعة',
  categories: 'الفئات والسجلات',
  users: 'المستخدمون والصلاحيات',
  verifications: 'توثيق المربين',
  'reports-reviews': 'البلاغات والتقييمات',
  commissions: 'العمولات والمدفوعات',
  'messages-requests': 'الرسائل والطلبات',
  'reports-settings': 'التقارير والإعدادات',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  onNavigate,
  onOpenMobileMenu,
  onOpenStorePreview,
  listings,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults =
    searchQuery.trim().length > 0
      ? listings.filter(
          (item) =>
            item.title.includes(searchQuery.trim()) ||
            item.category.includes(searchQuery.trim()) ||
            item.breed.includes(searchQuery.trim()) ||
            item.seller.includes(searchQuery.trim()) ||
            item.city.includes(searchQuery.trim()) ||
            item.pedigreeCode.toLowerCase().includes(searchQuery.trim().toLowerCase())
        )
      : [];

  return (
    <header
      ref={containerRef}
      className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#E8ECEF] bg-white px-5 lg:px-7"
    >
      {/* Start Zone: Mobile Menu + Active Dashboard Title */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F7F8FA] lg:hidden"
          aria-label="فتح القائمة"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 whitespace-nowrap">
          {activeSection !== 'overview' && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="text-[13px] font-semibold text-[#6B7280] transition-colors hover:text-[#1D5438]"
              >
                النظرة العامة
              </button>
              <ChevronLeft className="h-3.5 w-3.5 text-[#D1D5DB]" />
            </>
          )}
          <h1 className="font-display text-[19px] font-extrabold tracking-tight text-[#111827]">
            {SECTION_LABELS[activeSection]}
          </h1>
        </div>
      </div>

      {/* End Zone: Global Admin Search + View Marketplace + Notifications */}
      <div className="flex flex-1 items-center justify-end gap-3">
        <div className="relative hidden md:block w-full max-w-[340px]">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#9CA3AF]" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث بالإعلان، المربي، أو رمز السلالة..."
              aria-label="البحث في لوحة التحكم"
              className="w-full rounded-lg border border-[#ECEEF1] bg-[#F4F5F7] py-2 pr-10 pl-8 text-[12.5px] text-[#111827] placeholder-[#8C939D] transition-colors focus:border-[#1D5438] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute left-2.5 rounded p-0.5 text-[#9CA3AF] hover:text-[#111827]"
                aria-label="مسح البحث"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 left-0 top-full mt-1.5 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-lg z-50">
              <div className="border-b border-[#F3F4F6] px-3.5 py-2 text-[11px] font-semibold text-[#6B7280]">
                نتائج البحث ({searchResults.length})
              </div>
              {searchResults.length === 0 ? (
                <div className="px-4 py-5 text-center text-xs text-[#6B7280]">
                  لا توجد إعلانات مطابقة لـ "{searchQuery}"
                </div>
              ) : (
                <ul className="max-h-64 divide-y divide-[#F3F4F6] overflow-y-auto">
                  {searchResults.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('ads-review');
                          setSearchFocused(false);
                        }}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-right transition-colors hover:bg-[#F7F8FA]"
                      >
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[#111827]">{item.title}</span>
                          <span className="text-[11px] text-[#6B7280]">
                            {item.pedigreeCode} · {item.breed} · {item.city}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#1D5438] tabular-nums whitespace-nowrap">
                          {item.price.toLocaleString('en-US')} ر.س
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenStorePreview}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#111827] shadow-2xs transition-colors hover:border-[#1D5438] hover:bg-[#F5F9F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5438] whitespace-nowrap shrink-0"
        >
          <span>عرض المنصة</span>
          <ArrowLeft className="h-3.5 w-3.5 text-[#4B5563]" />
        </button>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] transition-colors hover:bg-[#F4F5F7] hover:text-[#111827]"
            aria-label="التنبيهات"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 left-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-80 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-lg z-50">
              <div className="mb-2 flex items-center justify-between border-b border-[#F3F4F6] pb-2">
                <span className="text-xs font-bold text-[#111827]">التنبيهات</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D5438] hover:underline"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>تحديد الكل كمقروء</span>
                  </button>
                )}
              </div>
              <ul className="space-y-1">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(n.targetSection);
                        setNotifOpen(false);
                      }}
                      className={`w-full rounded-lg p-2.5 text-right transition-colors ${
                        n.read ? 'text-[#6B7280]' : 'bg-[#F7F8FA] text-[#111827]'
                      } hover:bg-[#F3F4F6]`}
                    >
                      <p className="text-xs font-semibold">{n.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#9CA3AF]">{n.time}</p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
