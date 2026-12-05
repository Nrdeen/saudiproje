import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Pencil,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  Breed,
  Category,
  Listing,
  ListingStatus,
  Region,
  SellerProfile,
} from '../../types/marketplace';
import { api } from '../../lib/api';
import { formatPriceSar, formatRelativeArabicTime, formatStatusLabel } from '../../lib/format';
import { Modal } from '../Modal';
import { SafeImage } from '../SafeImage';

interface AdminListingsSectionProps {
  allListings: Listing[];
  categories: Category[];
  breeds: Breed[];
  regions: Region[];
  sellers: SellerProfile[];
  listingBusyId: string | null;
  onSelectListing: (listing: Listing) => void;
  onApproveListing: (listingId: string) => Promise<void>;
  onOpenRejectListing: (listing: Listing) => void;
  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

const ALL_STATUSES: Array<{ value: 'all' | ListingStatus; label: string }> = [
  { value: 'Pending', label: 'قيد المراجعة' },
  { value: 'Published', label: 'منشور' },
  { value: 'Rejected', label: 'مرفوض' },
  { value: 'Sold', label: 'مباع' },
  { value: 'Expired', label: 'منتهي' },
  { value: 'Draft', label: 'مسودة' },
  { value: 'all', label: 'الكل' },
];

export function AdminListingsSection({
  allListings,
  categories,
  breeds,
  regions,
  sellers,
  listingBusyId,
  onSelectListing,
  onApproveListing,
  onOpenRejectListing,
  onRefreshData,
  onNotify,
}: AdminListingsSectionProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | ListingStatus>('Pending');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(25);

  const [editTarget, setEditTarget] = useState<Listing | null>(null);
  const [editStatus, setEditStatus] = useState<ListingStatus>('Published');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editSubCategoryId, setEditSubCategoryId] = useState<string>('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const mainCategories = useMemo(
    () => categories.filter((c) => c.parentId === null),
    [categories]
  );
  const subCategories = useMemo(
    () => categories.filter((c) => c.parentId !== null),
    [categories]
  );

  const sellerMap = useMemo(
    () => new Map(sellers.map((s) => [s.userId, s.displayName])),
    [sellers]
  );
  const breedMap = useMemo(
    () => new Map(breeds.map((b) => [b.id, b.name])),
    [breeds]
  );
  const regionMap = useMemo(
    () => new Map(regions.map((r) => [r.id, r.name])),
    [regions]
  );
  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allListings.length };
    for (const item of allListings) {
      counts[item.status] = (counts[item.status] || 0) + 1;
    }
    return counts;
  }, [allListings]);

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allListings.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
      if (featuredOnly && !item.isFeatured) return false;
      if (q) {
        const sName = sellerMap.get(item.sellerId) || '';
        const bName = breedMap.get(item.breedId) || '';
        const rName = regionMap.get(item.regionId) || '';
        const hay = `${item.title} ${item.id} ${sName} ${bName} ${rName} ${item.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allListings, statusFilter, categoryFilter, featuredOnly, search, sellerMap, breedMap, regionMap]);

  const visibleListings = filteredListings.slice(0, visibleLimit);

  const openEditModal = (listing: Listing) => {
    setEditTarget(listing);
    setEditStatus(listing.status);
    setEditFeatured(Boolean(listing.isFeatured));
    setEditSubCategoryId(listing.subCategoryId || '');
    setEditError('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget || savingEdit) return;
    setSavingEdit(true);
    setEditError('');
    try {
      await api.adminUpdateListing(editTarget.id, {
        status: editStatus,
        isFeatured: editFeatured,
        subCategoryId: editSubCategoryId || null,
      });
      await onRefreshData?.();
      onNotify?.(`تم تحديث بيانات الإعلان «${editTarget.title}»`);
      setEditTarget(null);
    } catch (err: any) {
      setEditError(err?.message || 'تعذر حفظ التعديلات على الإعلان');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.adminDeleteListing(deleteTarget.id);
      await onRefreshData?.();
      onNotify?.(`تم حذف الإعلان «${deleteTarget.title}»`);
      setDeleteTarget(null);
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر حذف الإعلان');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {ALL_STATUSES.map((tab) => {
            const count = statusCounts[tab.value] || 0;
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setVisibleLimit(25);
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  active
                    ? 'bg-[var(--color-green)] text-white border-[var(--color-green)]'
                    : 'bg-[var(--color-canvas)] text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-border)]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`tabular-nums ${active ? 'text-[#E4D1AB]' : 'text-[var(--color-muted)]'}`}>
                  {count.toLocaleString('en-US')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <Search
              size={15}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleLimit(25);
              }}
              placeholder="بحث بالعنوان، البائع، السلالة، المنطقة أو المعرّف..."
              className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-green-ink)]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setVisibleLimit(25);
              }}
              aria-label="تصفية حسب الفئة الرئيسية"
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm text-[var(--color-ink)]"
            >
              <option value="all">كل الفئات الرئيسية</option>
              {mainCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-2">
            <button
              type="button"
              onClick={() => setFeaturedOnly((prev) => !prev)}
              aria-pressed={featuredOnly}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                featuredOnly
                  ? 'border-[var(--color-border)] bg-[var(--color-gold-soft)] text-[var(--color-ink)]'
                  : 'border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>المميزة فقط</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden">
        {visibleListings.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--color-muted)]">
            لا توجد إعلانات مطابقة لمعايير البحث الحالية.
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[var(--color-cream)]/60 border-b border-[var(--color-border)] text-[var(--color-muted)] font-bold">
                  <tr>
                    <th className="py-3 px-4">الإعلان</th>
                    <th className="py-3 px-3">البائع والمنطقة</th>
                    <th className="py-3 px-3">الفئة والسلالة</th>
                    <th className="py-3 px-3">السعر</th>
                    <th className="py-3 px-3">الحالة</th>
                    <th className="py-3 px-4 text-left">إجراءات الإدارة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {visibleListings.map((listing) => {
                    const sName = sellerMap.get(listing.sellerId) || 'مربي';
                    const rName = regionMap.get(listing.regionId) || '';
                    const bName = breedMap.get(listing.breedId) || 'غير محدد';
                    const catName =
                      (listing.subCategoryId && categoryMap.get(listing.subCategoryId)) ||
                      categoryMap.get(listing.categoryId) ||
                      '';
                    return (
                      <tr key={listing.id} className="hover:bg-[var(--color-cream)]/25 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3 min-w-0 max-w-xs">
                            <SafeImage
                              src={listing.images[0]?.url}
                              alt={listing.title}
                              className="w-12 h-12 rounded-lg object-cover border border-[var(--color-border)] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-[var(--color-ink)] truncate">
                                {listing.title}
                              </p>
                              <p className="text-[11px] text-[var(--color-muted)] tabular-nums mt-0.5">
                                {listing.id} · {formatRelativeArabicTime(listing.createdAt)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-semibold text-[var(--color-ink)]">{sName}</p>
                          <p className="text-[11px] text-[var(--color-muted)]">
                            {rName} · {listing.city}
                          </p>
                        </td>
                        <td className="py-3 px-3">
                          <p className="text-[var(--color-ink)] font-medium">{bName}</p>
                          <p className="text-[11px] text-[var(--color-muted)]">{catName}</p>
                        </td>
                        <td className="py-3 px-3 font-bold text-[var(--color-green-ink)] tabular-nums whitespace-nowrap">
                          {formatPriceSar(listing.priceAmount)}
                        </td>
                        <td className="py-3 px-3">
                          <div className="space-y-0.5">
                            <span className="block font-bold text-[var(--color-ink)]">
                              {formatStatusLabel(listing.status)}
                            </span>
                            {listing.isFeatured && (
                              <span className="block text-[11px] font-bold text-[var(--color-gold)]">
                                ★ إعلان مميز
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectListing(listing)}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-cream)] text-[var(--color-ink)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <ExternalLink size={13} aria-hidden="true" />
                              <span>عرض</span>
                            </button>
                            {(listing.status === 'Pending' || listing.status === 'Rejected') && (
                              <button
                                type="button"
                                disabled={listingBusyId === listing.id}
                                onClick={() => onApproveListing(listing.id)}
                                className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] disabled:opacity-60 text-white font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <CheckCircle2 size={13} aria-hidden="true" />
                                <span>اعتماد</span>
                              </button>
                            )}
                            {listing.status === 'Pending' && (
                              <button
                                type="button"
                                disabled={listingBusyId === listing.id}
                                onClick={() => onOpenRejectListing(listing)}
                                className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-red-300 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <XCircle size={13} aria-hidden="true" />
                                <span>رفض</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditModal(listing)}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-border)] text-[var(--color-ink)] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Pencil size={13} aria-hidden="true" />
                              <span>تعديل</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(listing)}
                              aria-label={`حذف ${listing.title}`}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden divide-y divide-[var(--color-border)]">
              {visibleListings.map((listing) => {
                const sName = sellerMap.get(listing.sellerId) || 'مربي';
                const rName = regionMap.get(listing.regionId) || '';
                const bName = breedMap.get(listing.breedId) || '';
                return (
                  <div key={`mob-${listing.id}`} className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <SafeImage
                        src={listing.images[0]?.url}
                        alt={listing.title}
                        className="w-14 h-14 rounded-xl object-cover border border-[var(--color-border)] shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-sm font-bold text-[var(--color-ink)] line-clamp-2">
                          {listing.title}
                        </p>
                        <p className="text-xs text-[var(--color-muted)] tabular-nums">
                          {formatPriceSar(listing.priceAmount)} · {formatStatusLabel(listing.status)}
                          {listing.isFeatured ? ' · ★ مميز' : ''}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          {sName} · {bName} · {rName}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectListing(listing)}
                        className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--color-border)] text-xs font-semibold text-[var(--color-ink)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                        <span>عرض</span>
                      </button>
                      {(listing.status === 'Pending' || listing.status === 'Rejected') && (
                        <button
                          type="button"
                          disabled={listingBusyId === listing.id}
                          onClick={() => onApproveListing(listing.id)}
                          className="min-h-[44px] px-3 py-2 rounded-lg bg-[var(--color-green)] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 size={14} aria-hidden="true" />
                          <span>اعتماد</span>
                        </button>
                      )}
                      {listing.status === 'Pending' && (
                        <button
                          type="button"
                          disabled={listingBusyId === listing.id}
                          onClick={() => onOpenRejectListing(listing)}
                          className="min-h-[44px] px-3 py-2 rounded-lg border border-red-300 text-red-700 dark:text-red-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle size={14} aria-hidden="true" />
                          <span>رفض</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(listing)}
                        className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--color-border)] text-xs font-semibold text-[var(--color-ink)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>تعديل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(listing)}
                        className="min-h-[44px] px-3 py-2 rounded-lg border border-red-300 text-red-700 dark:text-red-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {filteredListings.length > visibleLimit && (
          <div className="p-4 border-t border-[var(--color-border)] text-center">
            <button
              type="button"
              onClick={() => setVisibleLimit((prev) => prev + 25)}
              className="min-h-[44px] px-5 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-cream)] hover:bg-[var(--color-cream-hover)] text-xs font-bold text-[var(--color-green-ink)] cursor-pointer"
            >
              عرض المزيد ({filteredListings.length - visibleLimit} إعلان متبقٍ)
            </button>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="تعديل خصائص الإعلان إدارياً"
        subtitle={editTarget?.title}
        size="md"
      >
        {editTarget && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            {editError && (
              <p className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
                {editError}
              </p>
            )}

            <div>
              <label className="block text-xs font-bold text-[var(--color-ink)] mb-1.5">
                حالة الإعلان
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ListingStatus)}
                className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm text-[var(--color-ink)]"
              >
                <option value="Published">منشور (Published)</option>
                <option value="Pending">قيد المراجعة (Pending)</option>
                <option value="Rejected">مرفوض (Rejected)</option>
                <option value="Sold">مباع (Sold)</option>
                <option value="Expired">منتهي (Expired)</option>
                <option value="Draft">مسودة (Draft)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--color-ink)] mb-1.5">
                الفئة الفرعية
              </label>
              <select
                value={editSubCategoryId}
                onChange={(e) => setEditSubCategoryId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm text-[var(--color-ink)]"
              >
                <option value="">— بدون فئة فرعية —</option>
                {subCategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]">
              <input
                type="checkbox"
                checked={editFeatured}
                onChange={(e) => setEditFeatured(e.target.checked)}
                className="w-4 h-4 accent-[var(--color-green)]"
              />
              <span className="text-sm font-semibold text-[var(--color-ink)]">
                تمييز الإعلان في صدارة السوق (إعلان مميز)
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold text-[var(--color-ink)] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {savingEdit ? 'جاري الحفظ...' : 'حفظ التعديلات'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="تأكيد حذف الإعلان"
        subtitle={deleteTarget?.title}
        size="md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-[var(--color-muted)] leading-relaxed">
              سيتم حذف الإعلان بشكل نهائي وفك ارتباط الصور المرفقة به مع توثيق العملية في سجل التدقيق.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
              >
                تراجع
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {deleting ? 'جاري الحذف...' : 'حذف الإعلان نهائياً'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
