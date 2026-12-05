import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { FAQ, IndicativePrice, SellerProfile } from '../types/marketplace';
import type { PageView } from '../lib/router';
import { partitionSellersByVerification } from '../lib/marketplace-helpers';
import { trCityName, trSellerSpecialty } from '../lib/bilingual';
import { useI18n } from '../lib/i18n';
import { DynamicHeroBanner } from './DynamicHeroBanner';
import { VerifiedSellerBadge } from './VerifiedSellerBadge';
import { BreedersVerifiedDealsSections } from './BreedersVerifiedDealsSections';

interface BreedersAndGuidesViewProps {
  sellers: SellerProfile[];
  faqs?: FAQ[];
  indicativePrices?: IndicativePrice[];
  onOpenSeller: (sellerId: string) => void;
  onOpenPricing?: () => void;
  onGoHome?: () => void;
  onNavigate?: (page: PageView) => void;
  onFilterCategory?: (categoryId: string) => void;
}

type BreederVerificationFilter = 'all' | 'verified' | 'other';
type BreederSortMode = 'sales' | 'rating' | 'experience';

export function BreedersAndGuidesView({
  sellers,
  faqs: _faqs,
  indicativePrices: _indicativePrices,
  onOpenSeller,
  onOpenPricing,
  onGoHome,
  onNavigate,
  onFilterCategory,
}: BreedersAndGuidesViewProps) {
  const { lang, isEn } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [verificationFilter, setVerificationFilter] =
    useState<BreederVerificationFilter>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [sortBy, setSortBy] = useState<BreederSortMode>('sales');

  const { verifiedSellers, otherSellers } = useMemo(
    () => partitionSellersByVerification(sellers),
    [sellers]
  );

  const cityOptions = useMemo(() => {
    const unique = new Set<string>();
    for (const s of sellers) {
      if (s.city?.trim()) unique.add(s.city.trim());
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'ar'));
  }, [sellers]);

  const totalVerifiedSales = useMemo(
    () => verifiedSellers.reduce((sum, s) => sum + (s.totalSales || 0), 0),
    [verifiedSellers]
  );

  const avgVerifiedRating = verifiedSellers.length
    ? (
        verifiedSellers.reduce((sum, s) => sum + (s.rating || 5), 0) /
        verifiedSellers.length
      ).toFixed(1)
    : '5.0';

  const filterAndSort = (list: SellerProfile[]) => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = list.filter((seller) => {
      if (selectedCity !== 'all' && seller.city.trim() !== selectedCity) {
        return false;
      }
      if (!q) return true;
      return (
        seller.displayName.toLowerCase().includes(q) ||
        seller.city.toLowerCase().includes(q) ||
        seller.specialty.toLowerCase().includes(q) ||
        seller.bio.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'rating') {
        return b.rating - a.rating || b.totalSales - a.totalSales;
      }
      if (sortBy === 'experience') {
        return b.yearsExperience - a.yearsExperience || b.totalSales - a.totalSales;
      }
      return b.totalSales - a.totalSales || b.rating - a.rating;
    });
  };

  const filteredVerified = useMemo(
    () =>
      verificationFilter === 'other' ? [] : filterAndSort(verifiedSellers),
    [verifiedSellers, verificationFilter, searchQuery, selectedCity, sortBy]
  );

  const filteredOther = useMemo(
    () =>
      verificationFilter === 'verified' ? [] : filterAndSort(otherSellers),
    [otherSellers, verificationFilter, searchQuery, selectedCity, sortBy]
  );

  const totalMatchingCount = filteredVerified.length + filteredOther.length;
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    verificationFilter !== 'all' ||
    selectedCity !== 'all' ||
    sortBy !== 'sales';

  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  const renderSellerCard = (seller: SellerProfile, verified: boolean) => {
    const starPct = Math.min(100, Math.max(0, (seller.rating / 5) * 100));
    const monogram = seller.displayName.trim().charAt(0) || 'م';

    return (
      <article
        key={seller.userId}
        className="group bg-white dark:bg-[var(--color-surface)] text-[var(--color-ink)] rounded-2xl p-5 sm:p-6 border border-[var(--color-border)] hover:border-[var(--color-gold)]/55 shadow-[0_6px_22px_-16px_rgba(61,46,32,0.16)] dark:shadow-[0_6px_22px_-16px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-16px_rgba(61,46,32,0.2)] transition-all duration-200 flex flex-col justify-between gap-5"
      >
        <div>
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              aria-hidden="true"
              className={`w-12 h-12 rounded-xl font-display text-lg font-extrabold flex items-center justify-center shrink-0 ${
                verified
                  ? 'bg-gradient-to-br from-[#3D2E20] to-[#5F4527] text-[#F3E8D3] ring-1 ring-[var(--color-gold)]/45'
                  : 'bg-[#F5F2EC] dark:bg-[var(--color-surface-warm)] text-[var(--color-ink)] border border-[var(--color-border)]'
              }`}
            >
              {monogram}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-display text-base sm:text-[17px] font-extrabold text-[var(--color-ink)] leading-snug truncate">
                  {seller.displayName}
                </h3>
                {verified ? (
                  <VerifiedSellerBadge variant="badge" />
                ) : (
                  <span className="text-[11px] font-semibold text-[var(--color-muted)]">
                    ·{' '}
                    {seller.verificationStatus === 'Pending'
                      ? isEn
                        ? 'Verification in review'
                        : 'قيد مراجعة التوثيق'
                      : isEn
                        ? 'Market seller'
                        : 'حساب بائع'}
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] tabular-nums">
                  {seller.rating.toFixed(1)}
                </span>
                <span
                  className="relative inline-block text-xs leading-none tracking-wider text-[var(--color-border)] select-none"
                  aria-hidden="true"
                >
                  ★★★★★
                  <span
                    className="absolute inset-0 overflow-hidden text-[var(--color-gold)]"
                    style={{ width: `${starPct}%` }}
                  >
                    ★★★★★
                  </span>
                </span>
                <span className="text-[var(--color-muted)] font-medium inline-flex items-center gap-1">
                  <span aria-hidden="true">·</span>
                  <MapPin size={12} className="text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] shrink-0" aria-hidden="true" />
                  <span>{trCityName(seller.city, lang)}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-[var(--color-border)]/70 space-y-1.5">
            <p className="text-xs font-bold text-[var(--color-green-ink)]">
              {isEn ? 'Specialty: ' : 'التخصص: '}
              <span className="text-[var(--color-ink)] font-semibold">
                {trSellerSpecialty(seller.specialty, lang)}
              </span>
            </p>
            <p className="text-xs sm:text-[13px] text-[var(--color-muted)] leading-relaxed line-clamp-2">
              {seller.bio}
            </p>
          </div>
        </div>

        <div className="pt-3.5 border-t border-[var(--color-border)]/80 flex items-center justify-between gap-3 text-xs font-semibold">
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[var(--color-ink)] tabular-nums">
              <FileText size={14} className="text-[var(--color-green-ink)] shrink-0" aria-hidden="true" />
              <span>
                {isEn ? `${seller.totalSales} sales` : `${seller.totalSales} بيعة`}
              </span>
            </span>

            <span className="w-px h-3.5 bg-[var(--color-border)]" aria-hidden="true" />

            <span className="inline-flex items-center gap-1.5 text-[var(--color-ink)] tabular-nums">
              <Users size={14} className="text-[var(--color-green-ink)] shrink-0" aria-hidden="true" />
              <span>
                {isEn
                  ? `${seller.yearsExperience} yrs${
                      seller.ratingCount !== undefined ? ` (${seller.ratingCount})` : ''
                    }`
                  : `خبرة ${seller.yearsExperience} سنة${
                      seller.ratingCount !== undefined ? ` (${seller.ratingCount})` : ''
                    }`}
              </span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenSeller(seller.userId)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[var(--color-cream)] group-hover:bg-[var(--color-green)] group-hover:text-white text-[var(--color-green-ink)] text-xs font-bold transition-colors shrink-0 cursor-pointer whitespace-nowrap"
          >
            <span>{isEn ? 'View Ranch' : 'عرض المراح'}</span>
            <DirArrow size={14} aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  };

  return (
    <section className="min-h-screen bg-[var(--color-canvas)] transition-colors">
      <DynamicHeroBanner
        pageKey="breeders"
        heroStyle="compact"
        variant="oasis-horizon"
        breadcrumbs={[
          { label: isEn ? 'Home' : 'الرئيسية', onClick: onGoHome },
          { label: isEn ? 'Verified Breeders' : 'المربون الموثقون' },
        ]}
        contextLabel={
          isEn ? 'Verified Breeders Directory' : 'دليل المراحات والمربين المعتمدين'
        }
        stats={[
          {
            label: isEn ? 'Verified Breeders' : 'مربون موثقون',
            value: verifiedSellers.length.toLocaleString('en-US'),
            accent: true,
          },
          {
            label: isEn ? 'Average Rating' : 'متوسط التقييم',
            value: `${avgVerifiedRating} / 5`,
          },
          {
            label: isEn ? 'Completed Sales' : 'مبيعات مكتملة',
            value: totalVerifiedSales.toLocaleString('en-US'),
          },
        ]}
        actions={
          onOpenPricing ? (
            <button
              type="button"
              onClick={onOpenPricing}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              {isEn ? 'Breeder Plans & Pricing' : 'باقات المربين والأسعار'}
            </button>
          ) : undefined
        }
        interactiveDock={
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--color-muted)]">
            <div className="flex flex-wrap items-center gap-3">
              {[
                isEn ? 'Verified Saudi mobile' : 'توثيق الجوال السعودي',
                isEn ? 'Confirmed ranch region' : 'تحديد المنطقة والمدينة',
                isEn ? 'Public buyer reviews' : 'سجل تقييمات مفتوح من المشترين',
              ].map((rule) => (
                <span key={rule} className="inline-flex items-center gap-1.5 font-semibold">
                  <CheckCircle2
                    size={13}
                    className="text-[var(--color-green-ink)] dark:text-[#C79A54] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{rule}</span>
                </span>
              ))}
            </div>
            <span className="font-bold text-[var(--color-green-ink)] dark:text-[#C79A54] tabular-nums">
              {isEn
                ? `Directory: ${sellers.length.toLocaleString('en-US')} breeders`
                : `إجمالي الدليل: ${sellers.length.toLocaleString('en-US')} مراح وبائع`}
            </span>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10 space-y-10">
        {/* Clean Nasl-Style Search & Filter Bar */}
        <div className="bg-white dark:bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-4 sm:p-5 shadow-[0_2px_12px_rgba(26,20,13,0.03)] space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search breeder, ranch name, city, or specialty...'
                    : 'ابحث باسم المربي، المراح، المدينة، أو التخصص...'
                }
                aria-label={isEn ? 'Search breeders' : 'البحث في دليل المربين'}
                className="w-full h-11 ps-10 pe-9 rounded-xl border border-[var(--color-border)] bg-[#F7F6F3] dark:bg-[var(--color-canvas)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/75 focus:outline-none focus:border-[var(--color-gold)] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={isEn ? 'Clear search' : 'مسح البحث'}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            {/* City & Sort Dropdowns */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label={isEn ? 'Filter by city' : 'تصفية حسب المدينة'}
                className="h-11 px-3.5 rounded-xl border border-[var(--color-border)] bg-[#F7F6F3] dark:bg-[var(--color-canvas)] text-xs sm:text-sm font-semibold text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)] cursor-pointer"
              >
                <option value="all">{isEn ? 'All Cities' : 'جميع المدن'}</option>
                {cityOptions.map((city) => (
                  <option key={city} value={city}>
                    {trCityName(city, lang)}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as BreederSortMode)}
                aria-label={isEn ? 'Sort breeders' : 'ترتيب المربين'}
                className="h-11 px-3.5 rounded-xl border border-[var(--color-border)] bg-[#F7F6F3] dark:bg-[var(--color-canvas)] text-xs sm:text-sm font-semibold text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-gold)] cursor-pointer"
              >
                <option value="sales">{isEn ? 'Most Sales' : 'الأكثر مبيعاً'}</option>
                <option value="rating">{isEn ? 'Highest Rated' : 'الأعلى تقييماً'}</option>
                <option value="experience">{isEn ? 'Most Experienced' : 'الأكثر خبرة'}</option>
              </select>
            </div>
          </div>

          {/* Segmented Verification Filter Tabs + Count */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[var(--color-border)]/70">
            <div
              role="tablist"
              aria-label={isEn ? 'Filter breeders by verification' : 'تصنيف المربين'}
              className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F6F3] dark:bg-[var(--color-canvas)] overflow-x-auto no-scrollbar"
            >
              {(
                [
                  {
                    id: 'all',
                    label: isEn
                      ? `All (${sellers.length})`
                      : `الكل (${sellers.length})`,
                  },
                  {
                    id: 'verified',
                    label: isEn
                      ? `Verified (${verifiedSellers.length})`
                      : `الموثقون (${verifiedSellers.length})`,
                  },
                  ...(otherSellers.length > 0
                    ? [
                        {
                          id: 'other' as const,
                          label: isEn
                            ? `Other Sellers (${otherSellers.length})`
                            : `بائعو السوق (${otherSellers.length})`,
                        },
                      ]
                    : []),
                ] as Array<{ id: BreederVerificationFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={verificationFilter === tab.id}
                  onClick={() => setVerificationFilter(tab.id)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                    verificationFilter === tab.id
                      ? 'bg-white dark:bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs border border-[var(--color-border)]/60'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-[var(--color-muted)]">
              <span className="tabular-nums font-semibold">
                {isEn
                  ? `Showing ${totalMatchingCount} breeders`
                  : `يعرض ${totalMatchingCount.toLocaleString('en-US')} مربي ومراح`}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setVerificationFilter('all');
                    setSelectedCity('all');
                    setSortBy('sales');
                  }}
                  className="font-bold text-[var(--color-green-ink)] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {isEn ? 'Reset' : 'إعادة ضبط'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Empty State if nothing matches */}
        {totalMatchingCount === 0 ? (
          <div className="bg-white dark:bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-10 text-center space-y-3 shadow-[0_2px_12px_rgba(26,20,13,0.03)]">
            <ShieldCheck
              size={28}
              className="mx-auto text-[var(--color-gold)]"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-extrabold text-[var(--color-ink)]">
              {isEn
                ? 'No breeders match your current filter'
                : 'لا توجد نتائج مطابقة للبحث الحالي'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-muted)] max-w-md mx-auto">
              {isEn
                ? 'Try clearing the city or search filter to see all registered Saudi breeders.'
                : 'جرّب تغيير اسم المدينة أو مسح كلمات البحث لعرض جميع المربين المعتمدين.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setVerificationFilter('all');
                setSelectedCity('all');
                setSortBy('sales');
              }}
              className="min-h-[40px] px-5 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              {isEn ? 'Show All Breeders' : 'عرض جميع المربين'}
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Verified Breeders Grid */}
            {filteredVerified.length > 0 && (
              <div>
                <div className="pb-4 border-b border-[var(--color-border)] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-green-ink)] mb-1">
                      <Award size={14} className="text-[var(--color-gold)]" aria-hidden="true" />
                      <span>{isEn ? 'Verified Ranches' : 'مراحات معتمدة'}</span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--color-ink)]">
                      {isEn
                        ? 'Verified Ranches & Breeders'
                        : 'المراحات والمربون الموثقون'}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[var(--color-muted)]">
                      {isEn
                        ? 'Browse vetted breeder profiles, active herd listings, and buyer feedback.'
                        : 'تصفح ملفات المربين المعتمدين واطلع على إعلاناتهم النشطة وتقييمات العملاء.'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {filteredVerified.map((seller) => renderSellerCard(seller, true))}
                </div>
              </div>
            )}

            {/* Other Registered Market Sellers */}
            {filteredOther.length > 0 && (
              <div
                className={
                  filteredVerified.length > 0
                    ? 'pt-8 border-t border-[var(--color-border)]'
                    : ''
                }
              >
                <div className="mb-6">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
                    {isEn
                      ? 'Other Registered Market Sellers'
                      : 'مربون وبائعون آخرون في السوق'}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[var(--color-muted)]">
                    {isEn
                      ? 'Registered ranch accounts whose verification review has not been completed yet.'
                      : 'حسابات مراحات وبائعين مسجلة في المنصة لم تُستكمل إجراءات توثيقها المعتمدة بعد.'}
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {filteredOther.map((seller) => renderSellerCard(seller, false))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Munaqiya-Inspired Verified Deals & Breeder Trust Sections */}
        <BreedersVerifiedDealsSections
          sellers={sellers}
          onOpenSeller={onOpenSeller}
          onNavigate={onNavigate}
          onFilterCategory={onFilterCategory}
        />
      </div>
    </section>
  );
}
