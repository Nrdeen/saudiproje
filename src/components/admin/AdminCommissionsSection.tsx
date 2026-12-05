import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Save,
  Search,
  XCircle,
} from 'lucide-react';
import {
  type CommissionAdminSummary,
  type CommissionRecord,
  getCommissionStatusMeta,
  isValidSaudiIban,
  normalizeSaudiIban,
} from '../../lib/commission';
import { api } from '../../lib/api';
import { formatPriceSar, formatRelativeArabicTime } from '../../lib/format';
import { Modal } from '../Modal';
import { AdminKpiCard, AdminPaginationFooter } from './AdminShared';

interface AdminCommissionsSectionProps {
  summary: CommissionAdminSummary | null;
  records: CommissionRecord[];
  commTotal: number;
  commHasMore: boolean;
  loadingComm: boolean;
  loadingMoreComm: boolean;
  commError: string;
  commStatusFilter: string;
  commKindFilter: string;
  commSearch: string;
  onStatusFilterChange: (val: string) => void;
  onKindFilterChange: (val: string) => void;
  onSearchChange: (val: string) => void;
  onLoadMore: () => void;

  rateInput: string;
  promoEnabledInput: boolean;
  promoDaysInput: string;
  promoCountInput: string;
  featuredPriceInput: string;
  bankNameInput: string;
  accountHolderInput: string;
  ibanInput: string;
  onRateChange: (val: string) => void;
  onPromoEnabledChange: (val: boolean) => void;
  onPromoDaysChange: (val: string) => void;
  onPromoCountChange: (val: string) => void;
  onFeaturedPriceChange: (val: string) => void;
  onBankNameChange: (val: string) => void;
  onAccountHolderChange: (val: string) => void;
  onIbanChange: (val: string) => void;

  onReloadCommissions: (offset?: number, append?: boolean, sync?: boolean) => Promise<void>;
  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

export function AdminCommissionsSection({
  summary,
  records,
  commTotal,
  commHasMore,
  loadingComm,
  loadingMoreComm,
  commError,
  commStatusFilter,
  commKindFilter,
  commSearch,
  onStatusFilterChange,
  onKindFilterChange,
  onSearchChange,
  onLoadMore,
  rateInput,
  promoEnabledInput,
  promoDaysInput,
  promoCountInput,
  featuredPriceInput,
  bankNameInput,
  accountHolderInput,
  ibanInput,
  onRateChange,
  onPromoEnabledChange,
  onPromoDaysChange,
  onPromoCountChange,
  onFeaturedPriceChange,
  onBankNameChange,
  onAccountHolderChange,
  onIbanChange,
  onReloadCommissions,
  onRefreshData,
  onNotify,
}: AdminCommissionsSectionProps) {
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [commBusyId, setCommBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<CommissionRecord | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [receiptPreview, setReceiptPreview] = useState<CommissionRecord | null>(null);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingSettings) return;
    setSettingsError('');

    const normalizedIban = normalizeSaudiIban(ibanInput);
    if (normalizedIban && !isValidSaudiIban(normalizedIban)) {
      setSettingsError('صيغة رقم الآيبان السعودي غير صحيحة (يجب أن يبدأ بـ SA ويتكون من 24 خانة)');
      return;
    }

    setSavingSettings(true);
    try {
      await api.updateCommissionSettings({
        commissionRatePercent: Number(rateInput),
        promoEnabled: promoEnabledInput,
        promoFreeDays: Number(promoDaysInput),
        promoFreeListingsCount: Number(promoCountInput),
        featuredWeeklyPriceSar: Number(featuredPriceInput),
        bankName: bankNameInput.trim(),
        accountHolderName: accountHolderInput.trim(),
        iban: normalizedIban,
      });
      await onReloadCommissions(0, false, true);
      await onRefreshData?.();
      onNotify?.('تم تحديث إعدادات العمولة والحساب البنكي بنجاح');
    } catch (err: any) {
      setSettingsError(err?.message || 'تعذر حفظ الإعدادات المالية');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleReviewTransfer = async (
    record: CommissionRecord,
    decision: 'approved' | 'rejected',
    note?: string
  ) => {
    setCommBusyId(record.id);
    try {
      await api.reviewCommissionRecord(record.id, decision, note);
      await onReloadCommissions(0, false, false);
      await onRefreshData?.();
      onNotify?.(
        decision === 'approved'
          ? 'تم اعتماد الحوالة البنكية وتحديث سجل البائع'
          : 'تم رفض الحوالة وإشعار البائع بالملاحظة'
      );
      return true;
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر مراجعة الحوالة');
      return false;
    } finally {
      setCommBusyId(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    const trimmed = rejectNote.trim();
    if (trimmed.length < 3) {
      setRejectError('يرجى كتابة سبب واضح للرفض (3 أحرف على الأقل)');
      return;
    }
    setRejectError('');
    const ok = await handleReviewTransfer(rejectTarget, 'rejected', trimmed);
    if (ok) {
      setRejectTarget(null);
      setRejectNote('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <AdminKpiCard
          label="إجمالي العمولات المحصلة"
          value={formatPriceSar(summary?.totalApprovedSar ?? 0)}
          meta={`${summary?.totalPlatformSalesCount ?? 0} بيعة مسجلة`}
          accentClass="text-[var(--color-green-ink)]"
        />
        <AdminKpiCard
          label="حوالات قيد المراجعة"
          value={formatPriceSar(summary?.totalPendingReviewSar ?? 0)}
          meta={`${summary?.pendingReviewCount ?? 0} طلب بانتظار الاعتماد`}
          accentClass="text-[var(--color-gold)]"
        />
        <AdminKpiCard
          label="عمولات مستحقة غير مسددة"
          value={formatPriceSar(summary?.totalDueSar ?? 0)}
          meta={`${summary?.pendingPaymentCount ?? 0} عملية بانتظار السداد`}
        />
        <AdminKpiCard
          label="طلبات تمييز الإعلانات"
          value={summary?.featuredRequestsPendingCount ?? 0}
          meta={`${summary?.totalExemptSalesCount ?? 0} عملية معفاة`}
        />
      </div>

      <form
        onSubmit={handleSaveSettings}
        className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2">
            <Building2 size={18} className="text-[var(--color-green-ink)]" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-extrabold text-[var(--color-ink)]">
                إعدادات العمولة والحساب البنكي للمنصة
              </h3>
              <p className="text-xs text-[var(--color-muted)]">
                يظهر الآيبان ونسبة العمولة للبائعين في حاسبة السداد وصفحة إتمام البيع
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Save size={14} aria-hidden="true" />
            <span>{savingSettings ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</span>
          </button>
        </div>

        {settingsError && (
          <p className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
            {settingsError}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-bold mb-1.5">نسبة العمولة (%)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="25"
              value={rateInput}
              onChange={(e) => onRateChange(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">رسوم التمييز الأسبوعي (ر.س)</label>
            <input
              type="number"
              min="0"
              value={featuredPriceInput}
              onChange={(e) => onFeaturedPriceChange(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">أيام العرض الترحيبي المجاني</label>
            <input
              type="number"
              min="0"
              value={promoDaysInput}
              onChange={(e) => onPromoDaysChange(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">عدد الإعلانات المعفاة</label>
            <input
              type="number"
              min="0"
              value={promoCountInput}
              onChange={(e) => onPromoCountChange(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-bold mb-1.5">اسم البنك</label>
            <input
              type="text"
              value={bankNameInput}
              onChange={(e) => onBankNameChange(e.target.value)}
              placeholder="مصرف الراجحي"
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">اسم صاحب الحساب</label>
            <input
              type="text"
              value={accountHolderInput}
              onChange={(e) => onAccountHolderChange(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">رقم الآيبان السعودي (IBAN)</label>
            <input
              type="text"
              dir="ltr"
              value={ibanInput}
              onChange={(e) => onIbanChange(e.target.value)}
              placeholder="SA00 0000 0000 0000 0000 0000"
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm font-mono tabular-nums"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={promoEnabledInput}
            onChange={(e) => onPromoEnabledChange(e.target.checked)}
            className="w-4 h-4 accent-[var(--color-green)]"
          />
          <span>تفعيل باقة الإعفاء الترحيبي للمشتركين الجدد</span>
        </label>
      </form>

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
              value={commSearch}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="بحث باسم البائع، المرجع، رقم الحوالة، أو الإعلان..."
              className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={commStatusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
            >
              <option value="all">كل حالات السداد</option>
              <option value="pending_review">بانتظار المطابقة</option>
              <option value="pending_payment">مستحقة</option>
              <option value="approved">معتمدة</option>
              <option value="rejected">مرفوضة</option>
              <option value="exempt">معفاة</option>
              <option value="not_applicable">بيع خارج المنصة</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={commKindFilter}
              onChange={(e) => onKindFilterChange(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
            >
              <option value="all">كل الأنواع</option>
              <option value="sale_commission">عمولة بيع (1%)</option>
              <option value="featured_listing">تمييز إعلان</option>
            </select>
          </div>
        </div>

        {commError && <p className="text-xs text-red-700">{commError}</p>}

        {loadingComm && records.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--color-muted)]">جاري التحميل...</p>
        ) : records.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--color-muted)]">لا توجد حوالات مطابقة.</p>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {records.map((rec) => {
              const meta = getCommissionStatusMeta(rec.status);
              const isPdfReceipt = rec.receiptMimeType === 'application/pdf';
              const amountMismatch =
                rec.transferAmountSar !== null &&
                rec.transferAmountSar !== undefined &&
                rec.commissionAmountSar > 0 &&
                Math.abs(rec.transferAmountSar - rec.commissionAmountSar) > 0.01;

              return (
                <div
                  key={rec.id}
                  className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-[var(--color-ink)]">
                        {rec.listingTitle}
                      </span>
                      {rec.isPartialSale && rec.soldQuantity && rec.listingTotalQuantity && (
                        <span className="px-2 py-0.5 rounded-md bg-[var(--color-gold-soft)] text-[var(--color-ink)] text-[11px] font-bold tabular-nums">
                          بيع جزئي ({rec.soldQuantity}/{rec.listingTotalQuantity} رأس)
                        </span>
                      )}
                      <span className="font-bold text-[var(--color-green-ink)] tabular-nums">
                        {formatPriceSar(rec.commissionAmountSar)}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${meta.cls}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-muted)] tabular-nums">
                      البائع: {rec.sellerName}
                      {rec.kind === 'sale_commission' && rec.saleAmountSar > 0
                        ? ` · قيمة البيع: ${formatPriceSar(rec.saleAmountSar)} (${rec.ratePercent}%)`
                        : ''}
                      {rec.payerName ? ` · المحوّل: ${rec.payerName}` : ''}
                      {rec.transferReference ? ` · مرجع الحوالة: ${rec.transferReference}` : ''}
                      {rec.transferAmountSar !== null && rec.transferAmountSar !== undefined
                        ? ` · المحوّل فعلياً: ${formatPriceSar(rec.transferAmountSar)}`
                        : ''}
                      {' · '}
                      {formatRelativeArabicTime(rec.createdAt)}
                    </p>
                    {amountMismatch && (
                      <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        تنبيه: مبلغ الحوالة المدخل ({formatPriceSar(rec.transferAmountSar || 0)}) يختلف عن العمولة المحسوبة ({formatPriceSar(rec.commissionAmountSar)}).
                      </p>
                    )}
                    {rec.transferNote && (
                      <p className="text-[11px] text-[var(--color-muted)]">
                        ملاحظة المحوّل: {rec.transferNote}
                      </p>
                    )}
                    {rec.reviewNote && (
                      <p className="text-[11px] text-[var(--color-ink)] bg-[var(--color-cream)]/60 border border-[var(--color-border)] rounded-lg px-2.5 py-1 inline-block">
                        ملاحظة المراجعة: {rec.reviewNote}
                      </p>
                    )}
                    {rec.receiptUrl && (
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => setReceiptPreview(rec)}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-green-ink)] text-[11px] font-bold text-[var(--color-green-ink)] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileText size={13} aria-hidden="true" />
                          <span>
                            {isPdfReceipt
                              ? `عرض إيصال PDF (${rec.receiptOriginalName || 'مستند'})`
                              : `معاينة صورة الإيصال (${rec.receiptOriginalName || 'صورة'})`}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  {rec.status === 'pending_review' && (
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={commBusyId === rec.id}
                        onClick={() => handleReviewTransfer(rec, 'approved')}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[var(--color-green)] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      >
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>اعتماد الحوالة</span>
                      </button>
                      <button
                        type="button"
                        disabled={commBusyId === rec.id}
                        onClick={() => {
                          setRejectTarget(rec);
                          setRejectNote('');
                          setRejectError('');
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-red-300 text-red-700 dark:text-red-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      >
                        <XCircle size={14} aria-hidden="true" />
                        <span>رفض</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <AdminPaginationFooter
          shownCount={records.length}
          totalCount={commTotal}
          hasMore={commHasMore}
          loadingMore={loadingMoreComm}
          onLoadMore={onLoadMore}
          itemLabel="سجل مالي"
        />
      </div>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => {
          setRejectTarget(null);
          setRejectError('');
        }}
        title="رفض مطابقة الحوالة البنكية"
        subtitle={rejectTarget?.listingTitle}
        size="md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          {rejectError && (
            <p role="alert" className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
              {rejectError}
            </p>
          )}
          <div>
            <label className="block text-xs font-bold mb-1.5">سبب الرفض للمستخدم</label>
            <input
              type="text"
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="مثال: المبلغ المحول غير مطابق أو رقم المرجع غير ظاهر"
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setRejectTarget(null);
                setRejectError('');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={commBusyId === rejectTarget?.id}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              تأكيد الرفض
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(receiptPreview)}
        onClose={() => setReceiptPreview(null)}
        title="مراجعة مرفق إيصال الحوالة"
        subtitle={receiptPreview ? `${receiptPreview.listingTitle} — ${receiptPreview.sellerName}` : undefined}
        size="lg"
      >
        {receiptPreview?.receiptUrl && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
              <span>{receiptPreview.receiptOriginalName || 'مرفق الإيصال'}</span>
              <a
                href={receiptPreview.receiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[var(--color-green-ink)] hover:underline"
              >
                <span>فتح في نافذة جديدة</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
            {receiptPreview.receiptMimeType === 'application/pdf' ? (
              <iframe
                src={receiptPreview.receiptUrl}
                title={receiptPreview.receiptOriginalName || 'إيصال الحوالة PDF'}
                className="w-full h-[460px] rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]"
              />
            ) : (
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-2 flex justify-center">
                <img
                  src={receiptPreview.receiptUrl}
                  alt={receiptPreview.receiptOriginalName || 'صورة إيصال الحوالة'}
                  className="max-h-[480px] w-auto rounded-lg object-contain"
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
