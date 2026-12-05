import { Download, Search } from 'lucide-react';
import type { AuditLog } from '../../types/marketplace';
import { formatRelativeArabicTime } from '../../lib/format';
import {
  AdminPaginationFooter,
  AUDIT_TARGET_LABELS,
  downloadCsv,
} from './AdminShared';

interface AdminAuditSectionProps {
  auditLogs: AuditLog[];
  auditTotal: number;
  auditHasMore: boolean;
  loadingAudit: boolean;
  loadingMoreAudit: boolean;
  auditError: string;
  auditTypeFilter: string;
  auditSearch: string;
  onTypeFilterChange: (val: string) => void;
  onSearchChange: (val: string) => void;
  onLoadMore: () => void;
  onNotify?: (message: string) => void;
}

export function AdminAuditSection({
  auditLogs,
  auditTotal,
  auditHasMore,
  loadingAudit,
  loadingMoreAudit,
  auditError,
  auditTypeFilter,
  auditSearch,
  onTypeFilterChange,
  onSearchChange,
  onLoadMore,
  onNotify,
}: AdminAuditSectionProps) {
  const handleExport = () => {
    downloadCsv(
      `mirbah-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`,
      ['المعرف', 'المنفذ', 'الإجراء', 'النوع', 'معرف الهدف', 'التفاصيل', 'التاريخ'],
      auditLogs.map((a) => [
        a.id,
        a.actorName,
        a.action,
        AUDIT_TARGET_LABELS[a.targetType] || a.targetType,
        a.targetId,
        a.note || '',
        a.createdAt,
      ])
    );
    onNotify?.('تم تصدير سجل الرقابة والتدقيق بصيغة CSV');
  };

  return (
    <div className="space-y-4">
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative">
          <Search
            size={15}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={auditSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="بحث في تفاصيل الإجراء أو معرف الهدف..."
            className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={auditTypeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value)}
            aria-label="تصفية حسب نوع الهدف"
            className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
          >
            <option value="all">كل العمليات</option>
            {Object.entries(AUDIT_TARGET_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2 flex justify-end">
          <button
            type="button"
            onClick={handleExport}
            className="w-full md:w-auto min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-cream)] hover:bg-[var(--color-cream-hover)] text-xs font-bold text-[var(--color-green-ink)] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download size={14} aria-hidden="true" />
            <span>تصدير CSV</span>
          </button>
        </div>
      </div>

      {auditError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {auditError}
        </div>
      )}

      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden">
        {loadingAudit && auditLogs.length === 0 ? (
          <p className="p-8 text-center text-xs text-[var(--color-muted)]">جاري تحميل السجل...</p>
        ) : auditLogs.length === 0 ? (
          <p className="p-8 text-center text-xs text-[var(--color-muted)]">
            لا توجد سجلات مطابقة.
          </p>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[var(--color-cream)]/60 border-b border-[var(--color-border)] text-[var(--color-muted)] font-bold">
                  <tr>
                    <th className="py-3 px-4">النوع</th>
                    <th className="py-3 px-3">المنفذ والإجراء</th>
                    <th className="py-3 px-3">التفاصيل</th>
                    <th className="py-3 px-4">التوقيت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {auditLogs.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[var(--color-cream)]/20">
                      <td className="py-3 px-4 font-bold text-[var(--color-green-ink)] whitespace-nowrap">
                        {AUDIT_TARGET_LABELS[entry.targetType] || entry.targetType}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-[var(--color-ink)]">{entry.actorName}</p>
                        <p className="font-mono text-[11px] text-[var(--color-muted)]">
                          {entry.action} · {entry.targetId}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-[var(--color-ink)]">
                        {entry.note || '—'}
                      </td>
                      <td className="py-3 px-4 text-[var(--color-muted)] tabular-nums whitespace-nowrap">
                        {formatRelativeArabicTime(entry.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-[var(--color-border)]">
              {auditLogs.map((entry) => (
                <div key={`mob-${entry.id}`} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[var(--color-green-ink)]">
                      {AUDIT_TARGET_LABELS[entry.targetType] || entry.targetType}
                    </span>
                    <span className="text-[11px] text-[var(--color-muted)] tabular-nums">
                      {formatRelativeArabicTime(entry.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-ink)] leading-relaxed">
                    {entry.note || entry.action}
                  </p>
                  <p className="text-[11px] font-mono text-[var(--color-muted)]">
                    {entry.actorName} · {entry.action} · {entry.targetId}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="px-4 pb-4">
          <AdminPaginationFooter
            shownCount={auditLogs.length}
            totalCount={auditTotal}
            hasMore={auditHasMore}
            loadingMore={loadingMoreAudit}
            onLoadMore={onLoadMore}
            itemLabel="عملية"
          />
        </div>
      </div>
    </div>
  );
}
