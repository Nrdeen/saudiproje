import { Search } from 'lucide-react';
import type { AdminInquiryItem, InquiryStatus } from '../../types/marketplace';
import { api } from '../../lib/api';
import { formatRelativeArabicTime } from '../../lib/format';
import { AdminPaginationFooter } from './AdminShared';

interface AdminInquiriesSectionProps {
  inquiries: AdminInquiryItem[];
  summary: {
    total: number;
    newCount: number;
    inProgressCount: number;
    resolvedCount: number;
  } | null;
  inquiriesTotal: number;
  inquiriesHasMore: boolean;
  loadingInquiries: boolean;
  loadingMoreInquiries: boolean;
  inquiriesError: string;
  statusFilter: 'all' | InquiryStatus;
  kindFilter: 'all' | 'contact' | 'service_request';
  search: string;
  noteDrafts: Record<string, string>;
  busyRefId: string | null;
  onStatusFilterChange: (val: 'all' | InquiryStatus) => void;
  onKindFilterChange: (val: 'all' | 'contact' | 'service_request') => void;
  onSearchChange: (val: string) => void;
  onNoteDraftChange: (refId: string, note: string) => void;
  onBusyChange: (refId: string | null) => void;
  onLoadMore: () => void;
  onReload: () => Promise<void>;
  onNotify?: (message: string) => void;
}

const STATUS_LABEL: Record<InquiryStatus, string> = {
  new: 'جديد',
  in_progress: 'قيد المتابعة',
  resolved: 'مكتمل',
};

const STATUS_TEXT_CLASS: Record<InquiryStatus, string> = {
  new: 'text-[var(--color-gold)]',
  in_progress: 'text-[var(--color-green-ink)]',
  resolved: 'text-[var(--color-muted)]',
};

export function AdminInquiriesSection({
  inquiries,
  summary,
  inquiriesTotal,
  inquiriesHasMore,
  loadingInquiries,
  loadingMoreInquiries,
  inquiriesError,
  statusFilter,
  kindFilter,
  search,
  noteDrafts,
  busyRefId,
  onStatusFilterChange,
  onKindFilterChange,
  onSearchChange,
  onNoteDraftChange,
  onBusyChange,
  onLoadMore,
  onReload,
  onNotify,
}: AdminInquiriesSectionProps) {
  const handleStatusUpdate = async (item: AdminInquiryItem, status: InquiryStatus) => {
    onBusyChange(item.referenceId);
    try {
      const note =
        noteDrafts[item.referenceId] !== undefined
          ? noteDrafts[item.referenceId]
          : item.adminNote || '';
      await api.updateAdminInquiry(item.referenceId, { status, adminNote: note });
      await onReload();
      onNotify?.(`تم تحديث حالة الطلب ${item.referenceId} إلى «${STATUS_LABEL[status]}»`);
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر تحديث حالة الاستفسار');
    } finally {
      onBusyChange(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي الطلبات', val: summary?.total ?? inquiriesTotal },
          { label: 'طلبات جديدة', val: summary?.newCount ?? 0 },
          { label: 'قيد المتابعة', val: summary?.inProgressCount ?? 0 },
          { label: 'مكتملة', val: summary?.resolvedCount ?? 0 },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-3.5"
          >
            <p className="text-xs text-[var(--color-muted)] font-semibold">{kpi.label}</p>
            <p className="mt-1 font-display text-xl font-extrabold text-[var(--color-ink)] tabular-nums">
              {kpi.val.toLocaleString('en-US')}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search
              size={15}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="بحث برقم المرجع أو الاسم أو الجوال أو الرسالة..."
              className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as any)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
            >
              <option value="all">كل الحالات</option>
              <option value="new">جديد</option>
              <option value="in_progress">قيد المتابعة</option>
              <option value="resolved">مكتمل</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={kindFilter}
              onChange={(e) => onKindFilterChange(e.target.value as any)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
            >
              <option value="all">كل الأنواع</option>
              <option value="contact">رسائل التواصل</option>
              <option value="service_request">طلبات الخدمات اللوجستية</option>
            </select>
          </div>
        </div>

        {inquiriesError && <p className="text-xs text-red-700">{inquiriesError}</p>}

        {loadingInquiries && inquiries.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--color-muted)]">جاري التحميل...</p>
        ) : inquiries.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--color-muted)]">
            لا توجد رسائل أو طلبات مطابقة.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {inquiries.map((item) => {
              const draft =
                noteDrafts[item.referenceId] !== undefined
                  ? noteDrafts[item.referenceId]
                  : item.adminNote || '';
              const contactLine = item.phone || item.contact || item.email || '—';
              const bodyText = item.message || item.details || '';
              return (
                <div key={item.referenceId} className="py-4 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[var(--color-ink)]">{item.name || 'زائر'}</span>
                        <span className="text-[var(--color-muted)]">·</span>
                        <span className="font-semibold text-[var(--color-green-ink)]">
                          {item.kind === 'service_request' ? `طلب خدمة: ${item.serviceType || 'لوجستيات'}` : 'تواصل معنا'}
                        </span>
                        <span className="text-[var(--color-muted)]">·</span>
                        <span className={`font-bold ${STATUS_TEXT_CLASS[item.status]}`}>
                          {STATUS_LABEL[item.status]}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-muted)] tabular-nums">
                        المرجع: {item.referenceId} · <span dir="ltr">{contactLine}</span> ·{' '}
                        {formatRelativeArabicTime(item.receivedAt)}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[var(--color-ink)] bg-[var(--color-canvas)] rounded-xl border border-[var(--color-border)] p-3 leading-relaxed">
                    {item.topic ? <strong className="block mb-1">{item.topic}</strong> : null}
                    {bodyText}
                  </p>

                  <div className="flex flex-col md:flex-row md:items-center gap-2">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => onNoteDraftChange(item.referenceId, e.target.value)}
                      placeholder="ملاحظة إدارية داخلية..."
                      className="flex-1 h-10 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs"
                    />
                    <div className="flex flex-wrap gap-1.5 shrink-0">
                      {(['new', 'in_progress', 'resolved'] as const).map((nextStatus) => (
                        <button
                          key={nextStatus}
                          type="button"
                          disabled={busyRefId === item.referenceId}
                          onClick={() => handleStatusUpdate(item, nextStatus)}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                            item.status === nextStatus
                              ? 'bg-[var(--color-green)] text-white border-[var(--color-green)]'
                              : 'bg-[var(--color-surface)] text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-border)]'
                          }`}
                        >
                          {STATUS_LABEL[nextStatus]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <AdminPaginationFooter
          shownCount={inquiries.length}
          totalCount={inquiriesTotal}
          hasMore={inquiriesHasMore}
          loadingMore={loadingMoreInquiries}
          onLoadMore={onLoadMore}
          itemLabel="طلب"
        />
      </div>
    </div>
  );
}
