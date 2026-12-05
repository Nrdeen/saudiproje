import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  FileCheck2,
  Handshake,
  MapPin,
  MessageCircle,
  PhoneCall,
  Plus,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { SellerProfile } from '../types/marketplace';
import type { PageView } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { SafeImage } from './SafeImage';
import { Modal } from './Modal';

type DealCategoryFilter = 'all' | 'camels' | 'livestock';

interface VerifiedDealRecord {
  id: string;
  kind: 'camels' | 'livestock';
  titleAr: string;
  titleEn: string;
  breedLabelAr: string;
  breedLabelEn: string;
  cityAr: string;
  cityEn: string;
  amountSar: number;
  headCountAr: string;
  headCountEn: string;
  saleModeAr: string;
  saleModeEn: string;
  inspectionAr: string;
  inspectionEn: string;
  completedAgoAr: string;
  completedAgoEn: string;
  sellerNameAr: string;
  sellerNameEn: string;
  sellerId?: string;
  imageUrl: string;
  notesAr: string;
  notesEn: string;
  verifiedSpecsAr: string[];
  verifiedSpecsEn: string[];
}

const VERIFIED_DEALS: VerifiedDealRecord[] = [
  {
    id: 'deal-waddah-munaqiya',
    kind: 'camels',
    titleAr: 'خلفة وضحى منتجة من منقية أصيلة',
    titleEn: 'Productive Waddah Camel & Calf (Munaqiya)',
    breedLabelAr: 'إبل مغاتير · وضح',
    breedLabelEn: 'Maghateer Camels · Waddah',
    cityAr: 'الرياض — رماح',
    cityEn: 'Riyadh — Rumah',
    amountSar: 68500,
    headCountAr: 'خلفة مع حوارها',
    headCountEn: 'Dam + Calf',
    saleModeAr: 'بيع على السوم',
    saleModeEn: 'Open Bid Deal',
    inspectionAr: 'معاينة ميدانية (الشوف والحوف)',
    inspectionEn: 'On-site Inspection',
    completedAgoAr: 'اكتملت قبل ٣ أيام',
    completedAgoEn: 'Closed 3 days ago',
    sellerNameAr: 'مراح آل فهاد للإبل والمنقيات',
    sellerNameEn: 'Al-Fahhad Camels & Munaqiya Ranch',
    imageUrl: '/src/assets/images/cat_maghateer_camels_1795789306949.jpg',
    notesAr:
      'تم الاتفاق بين المالك والمشتري بعد فتح باب السوم عبر المنصة ومعاينة الخلفة وحوارها ميدانياً في عزبة رماح والتأكد من هداوتها ووفرة حليبها وسلامتها من العيوب.',
    notesEn:
      'Concluded after transparent bidding on Mirbah and an in-person ranch inspection in Rumah confirming health, temperament, and pedigree.',
    verifiedSpecsAr: ['شوف وحوف ميداني', 'سجل نسب موثق', 'سليمة من العذاريب', 'تسليم فوري بالعزبة'],
    verifiedSpecsEn: ['Field inspection', 'Verified lineage', 'Health cleared', 'Ranch pickup'],
  },
  {
    id: 'deal-majaheem-stud',
    kind: 'camels',
    titleAr: 'بعير مجهم فحل منتج من سلالة معروفة',
    titleEn: 'Proven Majaheem Breeding Camel',
    breedLabelAr: 'إبل مجاهيم · فحول',
    breedLabelEn: 'Majaheem Camels · Sire',
    cityAr: 'القصيم — بريدة',
    cityEn: 'Al-Qassim — Buraidah',
    amountSar: 94000,
    headCountAr: 'رأس واحد (فحل إنتاج)',
    headCountEn: '1 Proven Sire',
    saleModeAr: 'مبايعة بالحد',
    saleModeEn: 'Fixed Ask Deal',
    inspectionAr: 'معاينة وفحص بيطري مكتمل',
    inspectionEn: 'Inspected + Vet Check',
    completedAgoAr: 'اكتملت قبل ٥ أيام',
    completedAgoEn: 'Closed 5 days ago',
    sellerNameAr: 'مربط النخبة للمجاهيم',
    sellerNameEn: 'Al-Nukhbah Majaheem Ranch',
    imageUrl: '/src/assets/images/cat_majaheem_camels_1795789306172.jpg',
    notesAr:
      'أتم البائع والمشتري المبايعة بالحد المعلن بعد الاطلاع على إنتاج الفحل في المراح وتوثيق حالته الصحية ونقل الملكية بشكل مباشر وموثوق.',
    notesEn:
      'Completed at the listed price after reviewing offspring records at the ranch and completing direct handover.',
    verifiedSpecsAr: ['إنتاج مثبت بالمراح', 'فحص بيطري سليم', 'تواصل مباشر وموثق', 'نقل وتوثيق فوري'],
    verifiedSpecsEn: ['Proven offspring', 'Vet cleared', 'Direct verified chat', 'Documented handover'],
  },
  {
    id: 'deal-sawakni-pack',
    kind: 'camels',
    titleAr: 'قعدان مفرودة مختارة من منقية طيبة',
    titleEn: 'Selected Young Camels Pack (4 Heads)',
    breedLabelAr: 'إبل منقيات · قعدان',
    breedLabelEn: 'Selected Young Camels',
    cityAr: 'الشرقية — حفر الباطن',
    cityEn: 'Eastern · Hafr Al-Batin',
    amountSar: 36800,
    headCountAr: '٤ رؤوس',
    headCountEn: '4 Heads',
    saleModeAr: 'بيع على السوم',
    saleModeEn: 'Open Bid Deal',
    inspectionAr: 'معاينة مباشرة (الشوف والحوف)',
    inspectionEn: 'On-site Inspection',
    completedAgoAr: 'اكتملت هذا الأسبوع',
    completedAgoEn: 'Closed this week',
    sellerNameAr: 'عزبة بن سيف للمنقيات',
    sellerNameEn: 'Bin Saif Munaqiya',
    imageUrl: '/src/assets/images/breed_sawakni_camels_1794608171012.jpg',
    notesAr:
      'صفقة جملة لأربعة قعدان مفرودة بتربية برية وتغذية طبيعية، تمت بعد مفاوضة مباشرة عبر رسائل مِرباح ومعاينة القطيع في حفر الباطن.',
    notesEn:
      'Bulk deal for 4 pasture-raised young camels closed after direct negotiation via Mirbah messages and field inspection.',
    verifiedSpecsAr: ['بيع جملة متكامل', 'تغذية برية طبيعية', 'اتفاق موثق بالسوم', 'توصيل آمن للمشتري'],
    verifiedSpecsEn: ['Complete herd lot', 'Pasture raised', 'Verified bid agreement', 'Safe transport'],
  },
  {
    id: 'deal-naimi-qahtani',
    kind: 'livestock',
    titleAr: 'صفقة جذعان نعيمي بلدي — ١٢ رأساً',
    titleEn: 'Local Naimi Lambs Lot — 12 Heads',
    breedLabelAr: 'أغنام نعيمي بلدي',
    breedLabelEn: 'Local Naimi Sheep',
    cityAr: 'الرياض — المزاحمية',
    cityEn: 'Riyadh — Al-Muzahimiyah',
    amountSar: 21000,
    headCountAr: '١٢ رأساً',
    headCountEn: '12 Heads',
    saleModeAr: 'تفاوض على السوم',
    saleModeEn: 'Negotiated Deal',
    inspectionAr: 'شوف وحوف بالمراح',
    inspectionEn: 'Ranch Inspection',
    completedAgoAr: 'اكتملت قبل ٤ أيام',
    completedAgoEn: 'Closed 4 days ago',
    sellerNameAr: 'مراح القحطاني للنعيمي الفاخر',
    sellerNameEn: 'Al-Qahtani Naimi Ranch',
    sellerId: 'usr_seller_1',
    imageUrl: '/src/assets/images/breed_naimi_sheep_1794608169331.jpg',
    notesAr:
      'بيعة مكتملة عبر حساب مربي موثق في المزاحمية، شاملة التحصين الدموي والمعوي مع المعاينة المباشرة قبل الاستلام.',
    notesEn:
      'Closed through a verified breeder in Al-Muzahimiyah including full vaccination records and direct ranch inspection.',
    verifiedSpecsAr: ['مربي موثق بالمنصة', 'تحصين دموي ومعوي', 'تغذية شعير وبرسيم', 'تقييم 5/5 من المشتري'],
    verifiedSpecsEn: ['Verified breeder', 'Full vaccinations', 'Clean grain feed', '5/5 buyer rating'],
  },
  {
    id: 'deal-najdi-dosari',
    kind: 'livestock',
    titleAr: 'فحل نجدي رباع صنف — شرط النسف',
    titleEn: 'Pedigree Najdi Breeding Ram',
    breedLabelAr: 'فحول نجدية أصيلة',
    breedLabelEn: 'Pure Najdi Ram',
    cityAr: 'القصيم — بريدة',
    cityEn: 'Al-Qassim — Buraidah',
    amountSar: 3250,
    headCountAr: 'رأس واحد (فحل صنف)',
    headCountEn: '1 Pedigree Sire',
    saleModeAr: 'بيع بالحد',
    saleModeEn: 'Fixed Price Deal',
    inspectionAr: 'توثيق فيديو وشوف وحوف',
    inspectionEn: 'Video + Field Check',
    completedAgoAr: 'اكتملت قبل أسبوع',
    completedAgoEn: 'Closed 1 week ago',
    sellerNameAr: 'مزارع الدوسري للسلالات النجدية والعارضية',
    sellerNameEn: 'Al-Dosari Najdi & Ardhi Farms',
    sellerId: 'usr_seller_2',
    imageUrl: '/src/assets/images/breed_najdi_sheep_1794608169810.jpg',
    notesAr:
      'مبايعة سريعة لفحل نجدي أصيل موثق بالشهادة الصحية وصور الإنتاج، وتمت المعاينة والتسليم في بريدة.',
    notesEn:
      'Fast direct deal for a pedigree Najdi ram verified with ranch health papers and direct inspection in Buraidah.',
    verifiedSpecsAr: ['مربي موثق في القصيم', 'سجل إنتاج بالمراح', 'فحص صحة وسلامة', 'إتمام سريع ومباشر'],
    verifiedSpecsEn: ['Verified in Qassim', 'Offspring history', 'Health verified', 'Fast direct closing'],
  },
  {
    id: 'deal-harri-harbi',
    kind: 'livestock',
    titleAr: 'قطيع بهم حري بلدي — ٢٠ رأساً',
    titleEn: 'Local Harri Herd Lot — 20 Heads',
    breedLabelAr: 'أغنام حري بلدي',
    breedLabelEn: 'Local Harri Sheep',
    cityAr: 'مكة المكرمة — الطائف',
    cityEn: 'Makkah — Taif',
    amountSar: 28800,
    headCountAr: '٢٠ رأساً',
    headCountEn: '20 Heads',
    saleModeAr: 'تجهيز وتوصيل مباشر',
    saleModeEn: 'Direct Delivery Deal',
    inspectionAr: 'معاينة وتوصيل داخل الطائف',
    inspectionEn: 'Inspected + Delivered',
    completedAgoAr: 'اكتملت قبل ٦ أيام',
    completedAgoEn: 'Closed 6 days ago',
    sellerNameAr: 'حظائر الحربي للحري والسواكني',
    sellerNameEn: 'Al-Harbi Harri & Sawakni Pens',
    sellerId: 'usr_seller_3',
    imageUrl: '/src/assets/images/breed_harri_sheep_1794608169989.jpg',
    notesAr:
      'اتفاق مكتمل لتوريد ٢٠ رأساً من الحري البلدي، مع توثيق الصفقة عبر المنصة وتنسيق النقل المبرد بين الطائف وجدة.',
    notesEn:
      'Completed supply deal for 20 Harri heads with verified platform agreement and coordinated regional transport.',
    verifiedSpecsAr: ['تقييم المربي 5.0', 'بيع جملة للمناسبات', 'تنسيق نقل موثوق', 'مطابق للمواصفات'],
    verifiedSpecsEn: ['5.0 breeder rating', 'Bulk event order', 'Coordinated transport', 'Spec verified'],
  },
];

interface BreedersVerifiedDealsSectionsProps {
  sellers: SellerProfile[];
  onOpenSeller: (sellerId: string) => void;
  onNavigate?: (page: PageView) => void;
  onFilterCategory?: (categoryId: string) => void;
}

export function BreedersVerifiedDealsSections({
  sellers,
  onOpenSeller,
  onNavigate,
  onFilterCategory,
}: BreedersVerifiedDealsSectionsProps) {
  const { isEn } = useI18n();
  const [dealFilter, setDealFilter] = useState<DealCategoryFilter>('all');
  const [selectedDeal, setSelectedDeal] = useState<VerifiedDealRecord | null>(null);

  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  const filteredDeals = useMemo(() => {
    if (dealFilter === 'all') return VERIFIED_DEALS;
    return VERIFIED_DEALS.filter((deal) => deal.kind === dealFilter);
  }, [dealFilter]);

  const totalDealVolumeSar = useMemo(
    () => VERIFIED_DEALS.reduce((sum, d) => sum + d.amountSar, 0),
    []
  );

  const camelDealsCount = useMemo(
    () => VERIFIED_DEALS.filter((d) => d.kind === 'camels').length,
    []
  );

  const livestockDealsCount = useMemo(
    () => VERIFIED_DEALS.filter((d) => d.kind === 'livestock').length,
    []
  );

  const sellerMap = useMemo(
    () => new Map(sellers.map((s) => [s.userId, s])),
    [sellers]
  );

  const formatSar = (val: number) => val.toLocaleString('en-US');

  return (
    <div className="space-y-12 pt-4">
      {/* =====================================================================
          SECTION 1: صفقات موثّقة عبر مِرباح (Adapted from Munaqiya Verified Deals)
         ===================================================================== */}
      <section
        id="verified-deals"
        aria-labelledby="breeders-verified-deals-heading"
        className="pt-8 border-t border-[var(--color-border)] scroll-mt-24"
      >
        {/* Editorial Section Header + Filter Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[var(--color-border)]">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[var(--color-green-ink)] dark:text-[var(--color-gold)] mb-1.5">
              <TrendingUp size={15} className="text-[var(--color-gold)] shrink-0" aria-hidden="true" />
              <span>
                {isEn ? 'COMPLETED MARKETPLACE DEALS' : 'مبايعات حقيقية مكتملة عبر المنصة'}
              </span>
            </div>
            <h2
              id="breeders-verified-deals-heading"
              className="souq-type-section text-[var(--color-ink)]"
            >
              {isEn ? 'Verified Deals Completed via Mirbah' : 'صفقات موثّقة عبر مِرباح'}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">
              {isEn
                ? 'Real examples of camel owners, munaqiya herds, and Saudi breeders who closed their sales safely through the platform.'
                : 'نماذج حقيقية لملاك إبل ومنقيات ومراحات أتمّوا مبايعاتهم عبر المنصة وفق المعاينة المباشرة (الشوف والحوف).'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            {/* Compact Deal Volume Readout */}
            <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-xs">
              <div>
                <span className="block text-[10.5px] font-semibold text-[var(--color-muted)]">
                  {isEn ? 'Sample Volume' : 'إجمالي قيمة النماذج'}
                </span>
                <span className="font-display font-black text-sm text-[var(--color-ink)] tabular-nums">
                  {formatSar(totalDealVolumeSar)}{' '}
                  <span className="text-[11px] font-bold text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
                    {isEn ? 'SAR' : 'ر.س'}
                  </span>
                </span>
              </div>
              <span className="w-px h-7 bg-[var(--color-border)]" aria-hidden="true" />
              <div>
                <span className="block text-[10.5px] font-semibold text-[var(--color-muted)]">
                  {isEn ? 'Verified Cases' : 'صفقات موثقة'}
                </span>
                <span className="font-display font-black text-sm text-[var(--color-green-ink)] dark:text-[var(--color-gold)] tabular-nums">
                  {VERIFIED_DEALS.length}
                </span>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label={isEn ? 'Filter verified deals' : 'تصفية الصفقات الموثقة'}
              className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F6F3] dark:bg-[var(--color-surface)] border border-[var(--color-border)]/70"
            >
              {(
                [
                  {
                    id: 'all',
                    label: isEn ? `All (${VERIFIED_DEALS.length})` : `الكل (${VERIFIED_DEALS.length})`,
                  },
                  {
                    id: 'camels',
                    label: isEn
                      ? `Camels & Munaqiya (${camelDealsCount})`
                      : `إبل ومنقيات (${camelDealsCount})`,
                  },
                  {
                    id: 'livestock',
                    label: isEn
                      ? `Breeders & Sheep (${livestockDealsCount})`
                      : `حلال ومراحات (${livestockDealsCount})`,
                  },
                ] as Array<{ id: DealCategoryFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={dealFilter === tab.id}
                  onClick={() => setDealFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
                    dealFilter === tab.id
                      ? 'bg-white dark:bg-[var(--color-canvas)] text-[var(--color-ink)] shadow-xs border border-[var(--color-border)]/70'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Verified Deals Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredDeals.map((deal) => {
            const matchedSeller = deal.sellerId ? sellerMap.get(deal.sellerId) : undefined;
            const sellerDisplay = matchedSeller?.displayName || (isEn ? deal.sellerNameEn : deal.sellerNameAr);

            return (
              <article
                key={deal.id}
                className="group bg-white dark:bg-[var(--color-surface)] text-[var(--color-ink)] rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-gold)]/65 shadow-[0_6px_22px_-16px_rgba(61,46,32,0.16)] dark:shadow-[0_6px_22px_-16px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-18px_rgba(61,46,32,0.22)] transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                {/* Visual Strip + Gold Deal Medallion */}
                <div>
                  <div className="relative h-40 overflow-hidden bg-[var(--color-cream)]">
                    <SafeImage
                      src={deal.imageUrl}
                      alt={isEn ? deal.titleEn : deal.titleAr}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#1A140D]/75 via-[#1A140D]/15 to-transparent"
                    />
                    <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2 text-white">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold">
                        <MapPin size={12} className="text-[#E6C891] shrink-0" aria-hidden="true" />
                        <span>{isEn ? deal.cityEn : deal.cityAr}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11.5px] font-extrabold text-[#E6C891]">
                        <CheckCircle2 size={13} aria-hidden="true" />
                        <span>{isEn ? 'Deal Completed' : 'تمت الصفقة'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Header (Icon Medallion + Title + Breed) */}
                  <div className="p-5 pb-4">
                    <div className="flex items-start gap-3">
                      <div
                        aria-hidden="true"
                        className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D9B16A] to-[#9A7440] text-[#1A140D] flex items-center justify-center shrink-0 shadow-xs"
                      >
                        <TrendingUp size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-[15.5px] font-extrabold text-[var(--color-ink)] leading-snug line-clamp-2">
                          {isEn ? deal.titleEn : deal.titleAr}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[var(--color-muted)]">
                          {isEn ? deal.breedLabelEn : deal.breedLabelAr}
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">
                            {isEn ? deal.headCountEn : deal.headCountAr}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Deal Value & Seller Row (Modeled on Munaqiya Card Anatomy) */}
                    <div className="mt-4 pt-3.5 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
                          {isEn ? 'Deal Value' : 'قيمة الصفقة'}
                        </span>
                        <div className="font-display text-xl font-black text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] tabular-nums leading-tight mt-0.5">
                          {formatSar(deal.amountSar)}{' '}
                          <span className="text-[11px] font-bold text-[var(--color-muted)]">
                            {isEn ? 'SAR' : 'ر.س'}
                          </span>
                        </div>
                      </div>

                      <div className="text-end min-w-0 max-w-[54%]">
                        <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
                          {isEn ? 'Seller / Ranch' : 'البائع'}
                        </span>
                        {deal.sellerId ? (
                          <button
                            type="button"
                            onClick={() => onOpenSeller(deal.sellerId!)}
                            className="mt-0.5 text-xs font-extrabold text-[var(--color-ink)] hover:text-[var(--color-green-ink)] dark:hover:text-[var(--color-gold)] hover:underline truncate max-w-full cursor-pointer text-end"
                          >
                            {sellerDisplay}
                          </button>
                        ) : (
                          <p className="mt-0.5 text-xs font-extrabold text-[var(--color-ink)] truncate">
                            {sellerDisplay}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3.5 bg-[#FAF8F4]/70 dark:bg-[var(--color-canvas)]/55 border-t border-[var(--color-border)]/80 flex items-center justify-between gap-3">
                  <span className="text-[11.5px] font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5 min-w-0">
                    <ShieldCheck size={14} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {isEn ? deal.saleModeEn : deal.saleModeAr}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedDeal(deal)}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg bg-white dark:bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-gold)] text-[var(--color-ink)] hover:text-[var(--color-green-ink)] text-xs font-bold transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <span>{isEn ? 'Deal Details' : 'تفاصيل الصفقة'}</span>
                    <DirArrow size={13} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: من توثيق المراح إلى إتمام الصفقة في ٣ خطوات
          (Adapted from Munaqiya 3-Step Deal Journey)
         ===================================================================== */}
      <section
        aria-labelledby="breeders-deal-steps-heading"
        className="pt-8 border-t border-[var(--color-border)]"
      >
        <div className="max-w-2xl">
          <span className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
            {isEn ? 'VERIFIED DEAL WORKFLOW' : 'آلية إتمام المبايعات'}
          </span>
          <h2
            id="breeders-deal-steps-heading"
            className="mt-1.5 souq-type-section text-[var(--color-ink)]"
          >
            {isEn
              ? 'From Verified Ranch to Closed Deal in 3 Steps'
              : 'من توثيق الحلال إلى إتمام الصفقة في ٣ خطوات'}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-muted)] leading-relaxed">
            {isEn
              ? 'A clear process uniting ranch verification, fixed-price or open-bid offers, and direct on-site inspection.'
              : 'رحلة واضحة تجمع توثيق مراحك وعرض الفرديات والمنقيات للبيع المباشر أو السوم حتى إتمام الاتفاق في منصة واحدة.'}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {[
            {
              num: '١',
              stepCode: '01',
              icon: FileCheck2,
              title: isEn ? 'Verify Ranch & List Your Herd' : 'وثّق مراحك وسجّل حلالك',
              body: isEn
                ? 'Verify your Saudi mobile and ranch region, then publish each camel, munaqiya, or herd lot with lineage, age, vaccinations, and clear photos.'
                : 'أنشئ ملف مراحك الموثّق وأضف تفاصيل كل فردية أو قطيع من النسب والعمر والتحصين البيطري والصور الميدانية في مكان واحد.',
            },
            {
              num: '٢',
              stepCode: '02',
              icon: Scale,
              title: isEn ? 'Offer by Fixed Price or Open Bid' : 'اعرض للبيع بالحد أو على السوم',
              body: isEn
                ? 'Set a clear asking price (Limit) or open transparent bidding (Soum) so serious buyers across all regions of Saudi Arabia reach your listing instantly.'
                : 'اختر البيع بسعر محدد (بالحد) أو افتح باب السوم الحر والشفاف، ليصل عرضك فوراً إلى ملاك الإبل والمشترين في جميع مناطق المملكة.',
            },
            {
              num: '٣',
              stepCode: '٠٣',
              icon: Handshake,
              title: isEn ? 'Direct Contact & Field Inspection' : 'تواصل مباشر وشوف وحوف',
              body: isEn
                ? 'Connect directly by phone, WhatsApp, or platform chat, inspect the livestock on site under the Shouf & Houf rule, and confirm the completed deal.'
                : 'تواصل مباشرة مع المشتري عبر الجوال أو الواتساب أو محادثة المنصة، وأتمّ المعاينة وفق قاعدة الشوف والحوف لتوثيق الصفقة.',
            },
          ].map((step) => {
            const StepIcon = step.icon;
            return (
              <div
                key={step.stepCode}
                className="relative bg-white dark:bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-6 pt-8 shadow-[0_6px_22px_-16px_rgba(61,46,32,0.12)] flex flex-col gap-3"
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-4 start-6 w-8 h-8 rounded-full bg-gradient-to-br from-[#D9B16A] to-[#9A7440] text-[#1A140D] font-display text-sm font-black flex items-center justify-center shadow-xs ring-4 ring-[var(--color-canvas)]"
                >
                  {isEn ? step.stepCode : step.num}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[var(--color-cream)] dark:bg-[var(--color-surface-warm)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
                    <StepIcon size={21} aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[var(--color-muted)] tabular-nums">
                    {step.stepCode}
                  </span>
                </div>

                <h3 className="font-display text-base sm:text-[17px] font-extrabold text-[var(--color-ink)]">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-[13.5px] text-[var(--color-muted)] leading-relaxed">
                  {step.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: منظومة الثقة وأدوات الصفقات الموثّقة
          (Heritage Mocha Showcase Block — preserves colored brand accents)
         ===================================================================== */}
      <section
        aria-labelledby="breeders-tools-heading"
        className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#4E3B29] via-[#3D2E20] to-[#2B1F15] text-white border border-[#C79A54]/30 shadow-[0_24px_48px_-24px_rgba(43,31,21,0.55)]"
      >
        <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left/Start Editorial Summary & Action */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#E6C891]">
              <Sparkles size={15} className="shrink-0" aria-hidden="true" />
              <span>
                {isEn
                  ? 'SPECIALIZED FOR BREEDERS & CAMEL OWNERS'
                  : 'منظومة متكاملة لملاك الإبل والمربين'}
              </span>
            </div>

            <h2
              id="breeders-tools-heading"
              className="font-display text-2xl sm:text-[28px] font-black text-white leading-snug"
            >
              {isEn
                ? 'Trusted Deal Standards for Camels, Munaqiya & Ranches'
                : 'معايير وأدوات توثيق الصفقات لملاك الإبل والمنقيات'}
            </h2>

            <p className="text-sm text-[#EFE3CE]/85 leading-relaxed">
              {isEn
                ? 'Everything a breeder and buyer need to document herd details, negotiate clearly by limit or soum, and close deals with full transparency.'
                : 'كل ما يحتاجه المالك والمشتري لتوثيق الفرديات والمنقيات والتفاوض بوضوح تام، من السجل الصحي حتى لحظة المعاينة والمبايعة.'}
            </p>

            {/* Trust Benchmark Metrics */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-white/8 border border-white/12 p-3.5">
                <span className="block font-display text-xl font-black text-[#E6C891] tabular-nums">
                  {isEn ? '100%' : '١٠٠٪'}
                </span>
                <span className="mt-0.5 block text-xs text-[#EFE3CE]/80 font-semibold">
                  {isEn ? 'Direct Shouf & Houf Deals' : 'مبايعات مباشرة بالشوف والحوف'}
                </span>
              </div>
              <div className="rounded-xl bg-white/8 border border-white/12 p-3.5">
                <span className="block font-display text-xl font-black text-[#E6C891] tabular-nums">
                  {sellers.filter((s) => s.verificationStatus === 'Verified').length.toLocaleString('en-US')}+
                </span>
                <span className="mt-0.5 block text-xs text-[#EFE3CE]/80 font-semibold">
                  {isEn ? 'Verified Ranch Accounts' : 'مراحاً وحساباً موثقاً بالمنصة'}
                </span>
              </div>
            </div>

            {/* Primary & Secondary Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('add')}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C79A54] hover:bg-[#D4AA68] text-[#1A140D] text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Plus size={16} aria-hidden="true" />
                  <span>{isEn ? 'List Your Herd Now' : 'أضف إعلان حلالك الآن'}</span>
                </button>
              )}

              {onFilterCategory ? (
                <button
                  type="button"
                  onClick={() => onFilterCategory('cat_camels')}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/20 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{isEn ? 'Browse Camel Offers' : 'تصفح عروض الإبل والمنقيات'}</span>
                  <DirArrow size={15} aria-hidden="true" />
                </button>
              ) : (
                onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('listings')}
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/20 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{isEn ? 'Browse All Offers' : 'تصفح عروض السوق'}</span>
                    <DirArrow size={15} aria-hidden="true" />
                  </button>
                )
              )}
            </div>
          </div>

          {/* Right/End 6 Specialized Tools Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                icon: ShieldCheck,
                title: isEn ? 'Verified Ranch & Herd Record' : 'توثيق المراح والسجل الصحي',
                body: isEn
                  ? 'Display verified Saudi mobile, exact ranch city, vaccination status, and lineage history for every animal or lot.'
                  : 'حفظ بيانات التحصينات البيطرية والأصل والموقع الجغرافي للمراح لتعزيز ثقة المشتري قبل التواصل.',
              },
              {
                icon: Scale,
                title: isEn ? 'Sell by Limit or Open Soum' : 'مرونة البيع بالحد أو على السوم',
                body: isEn
                  ? 'Choose fixed-price sale or transparent bidding with recorded bid history and instant seller review.'
                  : 'إتاحة تحديد السعر المطلوب مباشرة أو فتح باب السوم الحر للمشترين مع سجل واضح للعروض.',
              },
              {
                icon: PhoneCall,
                title: isEn ? 'Direct Call & WhatsApp Access' : 'تواصل مباشر (اتصال وواتساب)',
                body: isEn
                  ? 'Instant communication between camel/livestock owners and buyers via phone, WhatsApp, or internal chat.'
                  : 'قنوات تواصل فورية ومباشرة بين البائع والمشتري دون حواجز لتنسيق الموعد والاتفاق.',
              },
              {
                icon: Eye,
                title: isEn ? 'Field Inspection (Shouf & Houf)' : 'معاينة ميدانية (الشوف والحوف)',
                body: isEn
                  ? 'Mirbah acts as a transparent technical bridge — deals close only after physical inspection at the ranch.'
                  : 'تتم المبايعة والتسليم مباشرة بين الطرفين بعد معاينة الحلال على الطبيعة لضمان الرضا التام.',
              },
              {
                icon: Award,
                title: isEn ? 'Completed Deal Reputation' : 'سجل الصفقات وتقييمات المشترين',
                body: isEn
                  ? 'Every closed sale builds the breeder’s public track record of completed transactions and buyer ratings.'
                  : 'كل مبايعة مكتملة ترفع رصيد المراح في دليل المربين مع تقييمات حقيقية من المشترين.',
              },
              {
                icon: MessageCircle,
                title: isEn ? 'Transparent Technical Mediation' : 'وساطة تقنية واضحة وحفظ حقوق',
                body: isEn
                  ? 'Clear commission pledge and digital deal confirmation built around Saudi livestock market customs.'
                  : 'إقرار عمولة شفاف وتوثيق إلكتروني للعرض والطلب يخدم أعراف أسواق الإبل والماشية في المملكة.',
              },
            ].map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <div
                  key={tool.title}
                  className="rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/12 p-4 transition-colors flex items-start gap-3.5"
                >
                  <div
                    aria-hidden="true"
                    className="w-10 h-10 rounded-xl bg-[#C79A54]/18 border border-[#C79A54]/35 text-[#E6C891] flex items-center justify-center shrink-0"
                  >
                    <ToolIcon size={19} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-extrabold text-white leading-snug">
                      {tool.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#EFE3CE]/78 leading-relaxed">
                      {tool.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: تجارب ملاك الإبل والمربين بعد إتمام صفقاتهم
         ===================================================================== */}
      <section
        aria-labelledby="breeders-stories-heading"
        className="pt-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[var(--color-border)]">
          <div>
            <span className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
              {isEn ? 'BREEDER EXPERIENCES' : 'انطباعات من أتمّوا صفقاتهم'}
            </span>
            <h2
              id="breeders-stories-heading"
              className="mt-1 souq-type-section text-[var(--color-ink)]"
            >
              {isEn
                ? 'Stories from Camel Owners & Verified Breeders'
                : 'تجارب ملاك الإبل والمراحات عبر مِرباح'}
            </h2>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('how')}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--color-green-ink)] dark:text-[var(--color-gold)] hover:underline cursor-pointer shrink-0"
            >
              <span>{isEn ? 'How Verification Works' : 'تعرف على آلية التوثيق والوساطة'}</span>
              <DirArrow size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {[
            {
              owner: isEn ? 'Fahad Al-Fahhad' : 'فهد آل فهاد',
              role: isEn
                ? 'Maghateer Camel Owner · Rumah'
                : 'مالك منقية وضح · رماح',
              dealSummary: isEn ? 'Sold Waddah Dam & Calf' : 'أتمّ بيعة خلفة وضحى على السوم',
              quote: isEn
                ? 'Opening Soum bidding with clear photos brought serious buyers from Riyadh and Qassim within two days, and the inspection at the ranch was smooth.'
                : 'فتح باب السوم بالصور الواضحة وصل بالعرض لملاك صاملين خلال يومين، وحضر المشتري للمراح في رماح وتمت المبايعة بالشوف والحوف بكل يسر.',
            },
            {
              owner: isEn ? 'Saad Al-Qahtani' : 'سعد القحطاني',
              role: isEn
                ? 'Verified Naimi Ranch · Al-Muzahimiyah'
                : 'مراح القحطاني للنعيمي · المزاحمية',
              dealSummary: isEn ? '142+ Verified Sales Completed' : 'أكثر من ١٤٢ بيعة مكتملة موثّقة',
              quote: isEn
                ? 'Having the Verified Breeder badge and public buyer ratings saved us endless questions — buyers come ready after checking vaccinations and prices.'
                : 'شارة المربي الموثق وسجل التقييمات اختصرت علينا الكثير من الأسئلة؛ المشتري يتواصل وهو مطمئن للتحصين والموقع ونتم المبايعة بسرعة.',
              sellerId: 'usr_seller_1',
            },
            {
              owner: isEn ? 'Mohammed Al-Dosari' : 'محمد الدوسري',
              role: isEn
                ? 'Najdi & Ardhi Pedigree Farm · Buraidah'
                : 'مزارع الدوسري للصنف · بريدة',
              dealSummary: isEn ? '98+ Verified Deals in Qassim' : '٩٨ صفقة مكتملة في القصيم',
              quote: isEn
                ? 'Listing pedigree sires by fixed limit alongside video evidence makes buyers confident even before driving out to inspect in person.'
                : 'عرض فحول الصنف مع صور الإنتاج والحد الواضح يعطي المشتري صورة دقيقة قبل الحضور للمعاينة وإتمام الاتفاق في المراح.',
              sellerId: 'usr_seller_2',
            },
          ].map((story) => (
            <blockquote
              key={story.owner}
              className="bg-white dark:bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_6px_22px_-16px_rgba(61,46,32,0.12)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[var(--color-green-ink)] dark:text-[var(--color-gold)]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="shrink-0" aria-hidden="true" />
                    <span>{story.dealSummary}</span>
                  </span>
                </div>
                <p className="text-xs sm:text-[13.5px] text-[var(--color-ink)] leading-relaxed">
                  “{story.quote}”
                </p>
              </div>

              <footer className="pt-3.5 border-t border-[var(--color-border)]/80 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <cite className="not-italic block font-display text-sm font-extrabold text-[var(--color-ink)] truncate">
                    {story.owner}
                  </cite>
                  <span className="block text-[11.5px] text-[var(--color-muted)] truncate">
                    {story.role}
                  </span>
                </div>
                {story.sellerId && (
                  <button
                    type="button"
                    onClick={() => onOpenSeller(story.sellerId!)}
                    className="text-xs font-bold text-[var(--color-green-ink)] dark:text-[var(--color-gold)] hover:underline shrink-0 cursor-pointer"
                  >
                    {isEn ? 'View Ranch' : 'ملف المراح'}
                  </button>
                )}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* =====================================================================
          MODAL: Verified Deal Inspection Breakdown
         ===================================================================== */}
      <Modal
        open={Boolean(selectedDeal)}
        onClose={() => setSelectedDeal(null)}
        title={
          selectedDeal
            ? isEn
              ? selectedDeal.titleEn
              : selectedDeal.titleAr
            : ''
        }
        subtitle={
          selectedDeal
            ? `${isEn ? selectedDeal.breedLabelEn : selectedDeal.breedLabelAr} · ${
                isEn ? selectedDeal.cityEn : selectedDeal.cityAr
              }`
            : undefined
        }
        size="lg"
      >
        {selectedDeal && (
          <div className="space-y-5">
            <div className="relative h-52 rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-cream)]">
              <SafeImage
                src={selectedDeal.imageUrl}
                alt={isEn ? selectedDeal.titleEn : selectedDeal.titleAr}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
              />
              <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-3 text-white">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#E6C891]">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>
                    {isEn ? 'Deal Verified & Completed' : 'صفقة مكتملة وموثّقة عبر مِرباح'}
                  </span>
                </span>
                <span className="text-xs font-semibold text-white/90">
                  {isEn ? selectedDeal.completedAgoEn : selectedDeal.completedAgoAr}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3">
                <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
                  {isEn ? 'Closing Value' : 'قيمة الصفقة'}
                </span>
                <span className="mt-0.5 block font-display text-lg font-black text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] tabular-nums">
                  {formatSar(selectedDeal.amountSar)} {isEn ? 'SAR' : 'ر.س'}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3">
                <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
                  {isEn ? 'Quantity / Type' : 'العدد / الوصف'}
                </span>
                <span className="mt-0.5 block font-display text-sm font-extrabold text-[var(--color-ink)]">
                  {isEn ? selectedDeal.headCountEn : selectedDeal.headCountAr}
                </span>
              </div>

              <div className="col-span-2 sm:col-span-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3">
                <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
                  {isEn ? 'Deal Channel' : 'طريقة المبايعة'}
                </span>
                <span className="mt-0.5 block font-display text-sm font-extrabold text-[var(--color-ink)]">
                  {isEn ? selectedDeal.saleModeEn : selectedDeal.saleModeAr}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-cream)]/60 dark:bg-[var(--color-canvas)] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--color-muted)]">
                  {isEn ? 'Breeder / Owner:' : 'البائع / المالك:'}
                </span>
                <span className="font-extrabold text-[var(--color-ink)]">
                  {isEn ? selectedDeal.sellerNameEn : selectedDeal.sellerNameAr}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--color-muted)]">
                  {isEn ? 'Verification Rule:' : 'ضابط المعاينة:'}
                </span>
                <span className="font-bold text-[var(--color-green-ink)] dark:text-[var(--color-gold)]">
                  {isEn ? selectedDeal.inspectionEn : selectedDeal.inspectionAr}
                </span>
              </div>
              <p className="pt-2 border-t border-[var(--color-border)] text-xs sm:text-[13px] text-[var(--color-muted)] leading-relaxed">
                {isEn ? selectedDeal.notesEn : selectedDeal.notesAr}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(isEn ? selectedDeal.verifiedSpecsEn : selectedDeal.verifiedSpecsAr).map((spec) => (
                <div
                  key={spec}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]"
                >
                  <CheckCircle2
                    size={14}
                    className="text-emerald-600 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{spec}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-center justify-end gap-2.5">
              {selectedDeal.sellerId && (
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedDeal.sellerId!;
                    setSelectedDeal(null);
                    onOpenSeller(id);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{isEn ? 'Open Breeder Ranch' : 'عرض ملف المراح'}</span>
                  <DirArrow size={14} aria-hidden="true" />
                </button>
              )}

              {onFilterCategory && (
                <button
                  type="button"
                  onClick={() => {
                    const cat = selectedDeal.kind === 'camels' ? 'cat_camels' : 'cat_sheep';
                    setSelectedDeal(null);
                    onFilterCategory(cat);
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-cream)] text-[var(--color-ink)] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  {isEn ? 'Browse Similar Offers' : 'تصفح عروضاً مشابهة'}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
