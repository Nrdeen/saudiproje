import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { UserRole } from '../../types/marketplace';

export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export function userRoleLabel(role: UserRole | string): string {
  if (role === 'admin') return 'مشرف الإدارة';
  if (role === 'seller') return 'بائع ومربي';
  return 'مشتري';
}

export const AUDIT_TARGET_LABELS: Record<string, string> = {
  listing: 'إعلان',
  seller: 'مربي / بائع',
  user: 'مستخدم',
  report: 'بلاغ',
  comment: 'تعليق',
  commission: 'عمولة / حوالة',
  category: 'تصنيف',
  breed: 'سلالة',
  price: 'سعر استرشادي',
  article: 'مقال',
  faq: 'سؤال شائع',
  inquiry: 'استفسار',
  review: 'تقييم',
  site_customization: 'تخصيص الموقع',
};

function escapeCsvCell(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined) return '""';
  const text = String(raw).replace(/"/g, '""');
  return `"${text}"`;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): void {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([`\uFEFF${csvLines.join('\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

interface AdminKpiCardProps {
  label: string;
  value: string | number;
  meta?: string;
  accentClass?: string;
}

export function AdminKpiCard({
  label,
  value,
  meta,
  accentClass = 'text-[var(--color-ink)]',
}: AdminKpiCardProps) {
  return (
    <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 flex flex-col justify-between gap-1.5">
      <p className="text-xs font-semibold text-[var(--color-muted)]">{label}</p>
      <p className={`font-display text-2xl font-extrabold tabular-nums ${accentClass}`}>
        {value}
      </p>
      {meta && <p className="text-[11px] text-[var(--color-muted)]">{meta}</p>}
    </div>
  );
}

interface AdminPaginationFooterProps {
  shownCount: number;
  totalCount: number;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  itemLabel?: string;
}

export function AdminPaginationFooter({
  shownCount,
  totalCount,
  hasMore,
  loadingMore,
  onLoadMore,
  itemLabel = 'عنصر',
}: AdminPaginationFooterProps) {
  if (totalCount === 0 && shownCount === 0) return null;

  return (
    <div className="pt-4 mt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[var(--color-muted)]">
      <p className="tabular-nums">
        عرض <strong>{shownCount}</strong> من أصل <strong>{totalCount}</strong> {itemLabel}
      </p>
      {hasMore && (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loadingMore}
          className="min-h-[38px] px-4 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] hover:bg-[var(--color-cream)] font-bold text-[var(--color-green-ink)] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {loadingMore && <Loader2 size={13} className="animate-spin" aria-hidden="true" />}
          <span>{loadingMore ? 'جاري التحميل...' : 'تحميل المزيد'}</span>
        </button>
      )}
    </div>
  );
}
