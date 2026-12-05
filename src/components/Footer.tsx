import { useEffect, useState } from 'react';
import { Mail, Phone, X } from 'lucide-react';
import type { Breed, User } from '../types/marketplace';
import { trBreedName } from '../lib/bilingual';
import { useI18n } from '../lib/i18n';
import { useSiteCustomization } from '../lib/site-customization-context';
import { getRoleAwareFooterAccountLinks } from '../lib/marketplace-helpers';
import type { AuthMode, DashboardTab, PageView } from '../lib/router';

interface FooterProps {
  currentUser: User | null;
  breeds?: Breed[];
  compactTop?: boolean;
  onNavigate: (
    page: PageView,
    options?: {
      authMode?: AuthMode;
      dashboardTab?: DashboardTab;
      hash?: string;
      listingFilters?: { breedId?: string };
    }
  ) => void;
}

type LegalDocKey = 'privacy' | 'terms' | 'agreement';

export function Footer({ currentUser, breeds = [], compactTop = false, onNavigate }: FooterProps) {
  const { dir, lang, t } = useI18n();
  const { config: siteConfig } = useSiteCustomization();
  const isEn = lang === 'en';
  const accountLinks = getRoleAwareFooterAccountLinks(currentUser?.role ?? null, lang);
  const footerBrand = isEn ? t.brandName : siteConfig.brand.nameAr || t.brandName;
  const footerDesc = isEn
    ? t.footerDescription
    : siteConfig.brand.footerDescriptionAr || t.footerDescription;
  const footerCopy = isEn
    ? t.footerCopyright
    : siteConfig.brand.footerCopyrightAr || t.footerCopyright;
  const phoneClean = (siteConfig.brand.contactPhone || '+966564419966').replace(/[^+\d]/g, '');
  const waClean = (siteConfig.brand.contactWhatsapp || '+966564419966').replace(/[^\d]/g, '');
  const contactEmail = siteConfig.brand.contactEmail || 'kkfjahdali@icloud.com';

  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocKey | null>(null);

  useEffect(() => {
    if (!activeLegalDoc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveLegalDoc(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLegalDoc]);

  const breedLinks =
    breeds.length > 0
      ? breeds.slice(0, 5)
      : [
          { id: 'brd_naimi', name: 'نعيمي' },
          { id: 'brd_najdi', name: 'نجدي' },
          { id: 'brd_harri', name: 'حري' },
          { id: 'brd_ardhi', name: 'عارضي' },
          { id: 'brd_sawakni', name: 'سواكني' },
        ];

  const legalDocs: Record<
    LegalDocKey,
    { title: string; summary: string; points: string[] }
  > = {
    privacy: {
      title: isEn ? 'Privacy Policy' : 'سياسة الخصوصية وحماية البيانات',
      summary: isEn
        ? 'We protect seller and buyer contact information and only display verified listing specifications.'
        : 'نلتزم بحماية بيانات المربين والمشترين وعدم مشاركة أرقام التواصل أو البريد الإلكتروني مع أي طرف ثالث غير مصرح به.',
      points: isEn
        ? [
            'Account phone numbers and verification records are encrypted and used strictly for marketplace trust.',
            'Direct messaging keeps communication organized inside the platform with clear message history.',
            'You can request data updates or account closure anytime via the support center.',
          ]
        : [
            'تُستخدم بيانات التسجيل وتوثيق المراح للتحقق من موثوقية الإعلانات وحماية حقوق الأطراف فقط.',
            'تتم المحادثات والاستفسارات المباشرة داخل المنصة مع حفظ سجل واضح لتفاصيل التواصل.',
            'يمكنك طلب تحديث بياناتك أو إغلاق حسابك في أي وقت عبر صفحة تواصل معنا.',
          ],
    },
    terms: {
      title: isEn ? 'Terms of Use' : 'شروط الاستخدام',
      summary: isEn
        ? 'Clear rules that ensure truthful livestock specifications, fair pricing, and respectful communication.'
        : 'ضوابط استخدام منصة مِرباح لضمان مصداقية المواصفات والأسعار وتنظيم التعامل بين المربين والمشترين.',
      points: isEn
        ? [
            'Listings must accurately reflect breed, age, head count, approximate weight, and vaccination status.',
            'Duplicate, misleading, or off-topic listings are automatically paused during moderation review.',
            'All listed prices are in Saudi Riyals (SAR) and reflect direct breeder-to-buyer communication.',
          ]
        : [
            'يجب أن تعكس جميع الإعلانات المواصفات الحقيقية للسلالة والعمر والعدد والوزن التقريبي وحالة التحصين.',
            'تخضع الإعلانات لمراجعة الإدارة لضمان خلوها من التكرار أو المعلومات المضللة.',
            'تُعرض جميع الأسعار بالريال السعودي وبصيغة شفافة بين المربي والمشتري.',
          ],
    },
    agreement: {
      title: isEn ? 'Service Agreement' : 'اتفاقية الخدمة والوساطة',
      summary: isEn
        ? 'Transparent 1% marketplace commission upon completed sale, supporting ongoing platform moderation and verification.'
        : 'توضح اتفاقية الخدمة آلية الوساطة الرقمية واحتساب عمولة المنصة البالغة 1% بعد إتمام البيع الفعلي فقط.',
      points: isEn
        ? [
            'Publishing standard listings is free; the 1% service fee applies solely after a completed sale.',
            'Payment slips and commission settlements can be calculated and submitted directly from your dashboard.',
            'Breeder verification badges are granted after reviewing ranch details and direct identity confirmation.',
          ]
        : [
            'إضافة الإعلانات الأساسية مجانية، وتُستحق عمولة المنصة (1%) بعد إتمام صفقة البيع فقط.',
            'يمكن احتساب قيمة الرسوم وإرفاق إيصال السداد مباشرة من صفحة حساب وسداد رسوم المنصة أو قسم المستحقات المالية.',
            'تُمنح شارة المربي الموثق بعد التحقق من بيانات المراح ومطابقة معلومات التواصل.',
          ],
    },
  };

  const activeDoc = activeLegalDoc ? legalDocs[activeLegalDoc] : null;

  return (
    <div className={compactTop ? 'mt-0' : 'mt-12'} dir={dir}>
      <footer className="relative bg-[var(--color-footer)] text-[#FBFAF8] transition-colors overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 320"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full text-white/[0.045]"
        >
          <defs>
            <pattern id="saudi-sadu-band" width="48" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M0 12L12 2L24 12L36 2L48 12L36 22L24 12L12 22Z"
                fill="none"
                stroke="#E4D1AB"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
              <path d="M12 7L17 12L12 17L7 12Z" fill="#E4D1AB" fillOpacity="0.09" />
              <path d="M36 7L41 12L36 17L31 12Z" fill="currentColor" />
            </pattern>
          </defs>
          <rect x="0" y="6" width="1200" height="24" fill="url(#saudi-sadu-band)" />
          <g transform="translate(36 84)" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path
              d="M16 210V92C16 48 52 22 86 22C120 22 156 48 156 92V210"
              stroke="#E4D1AB"
              strokeOpacity="0.16"
            />
            <path d="M34 210V100C34 66 58 44 86 44C114 44 138 66 138 100V210" />
            <path
              d="M24 22L36 8L48 22L60 8L72 22L86 6L100 22L112 8L124 22L136 8L148 22"
              stroke="#E4D1AB"
              strokeOpacity="0.16"
            />
            <path d="M86 210V108" strokeWidth="2.4" />
            <path d="M86 112C64 98 44 102 32 116" />
            <path d="M86 108C66 84 46 82 32 92" />
            <path d="M86 106C76 80 64 70 50 70" />
            <path d="M86 106C96 80 108 70 122 70" />
            <path d="M86 108C106 84 126 82 140 92" />
            <path d="M86 112C108 98 128 102 140 116" />
          </g>
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 md:pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.5fr_repeat(5,minmax(0,1fr))] gap-7 lg:gap-6 pb-8 border-b border-white/10">
            {/* Brand Column */}
            <div className="sm:col-span-2 md:col-span-3 lg:col-span-1 space-y-4">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="group inline-flex items-center gap-3 text-white font-display text-xl font-extrabold cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C79A54]"
              >
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full p-0.5 bg-gradient-to-br from-[#F7EFE0] to-[#EAD8B8] border border-[#C79A54]/60 shadow-xs transition-transform duration-200 group-hover:scale-105"
                >
                  <img
                    src="/assets/aistudio/Golden_Livestock_Heritage_Emblem_ec8c3c44.png"
                    alt=""
                    width={1312}
                    height={1199}
                    loading="lazy"
                    className="h-full w-full object-cover object-[49.1%_50.4%] scale-[1.04] mix-blend-multiply"
                  />
                </span>
                <span className="transition-colors duration-200 group-hover:text-[#E4D1AB]">{footerBrand}</span>
              </button>

              <p className="text-sm text-[#FBFAF8]/80 max-w-md leading-relaxed">
                {footerDesc}
              </p>

              <div
                className="flex items-center gap-2.5 pt-1"
                aria-label={isEn ? 'Direct Contact' : 'التواصل المباشر'}
              >
                <a
                  href={`tel:${phoneClean}`}
                  title={siteConfig.brand.contactPhone}
                  aria-label={isEn ? `Call ${siteConfig.brand.contactPhone}` : `اتصال على ${siteConfig.brand.contactPhone}`}
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-white/25 bg-white/5 hover:bg-[#C79A54]/25 hover:border-[#E4D1AB] hover:text-[#F5D69B] hover:-translate-y-0.5 grid place-items-center text-white/90 transition-all duration-200"
                >
                  <Phone size={16} aria-hidden="true" />
                </a>
                <a
                  href={`https://wa.me/${waClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={isEn ? `WhatsApp ${siteConfig.brand.contactWhatsapp}` : `واتساب ${siteConfig.brand.contactWhatsapp}`}
                  aria-label={isEn ? `WhatsApp ${siteConfig.brand.contactWhatsapp}` : `تواصل عبر واتساب ${siteConfig.brand.contactWhatsapp}`}
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-white/25 bg-white/5 hover:bg-[#15803D]/35 hover:border-[#86EFAC]/75 hover:text-[#86EFAC] hover:-translate-y-0.5 grid place-items-center text-white/90 transition-all duration-200"
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                  </svg>
                </a>
                <a
                  href={`mailto:${contactEmail}`}
                  title={contactEmail}
                  aria-label={
                    isEn
                      ? `Email ${contactEmail}`
                      : `البريد الإلكتروني ${contactEmail}`
                  }
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-white/25 bg-white/5 hover:bg-[#C79A54]/25 hover:border-[#E4D1AB] hover:text-[#F5D69B] hover:-translate-y-0.5 grid place-items-center text-white/90 transition-all duration-200"
                >
                  <Mail size={16} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Marketplace Sections */}
            <div>
              <h2 className="text-sm font-medium text-[#C79A54] mb-3.5">
                {t.footerSectionsTitle}
              </h2>
              <ul className="space-y-1.5 text-sm text-[#FBFAF8]/85">
                {[
                  { page: 'home' as PageView, label: t.navHome },
                  { page: 'listings' as PageView, label: t.footerLinkAllListings },
                  { page: 'occasions' as PageView, label: t.footerLinkOccasions },
                  { page: 'breeds' as PageView, label: t.navBreeds },
                  { page: 'breeders' as PageView, label: t.navBreeders },
                  { page: 'pricing' as PageView, label: t.footerLinkPricing },
                  { page: 'services' as PageView, label: t.footerLinkServices },
                  { page: 'add' as PageView, label: t.footerLinkAdd },
                ].map((link) => (
                  <li key={link.page}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.page)}
                      className="min-h-[38px] sm:min-h-[28px] inline-flex items-center py-0.5 font-medium text-[#FBFAF8]/80 hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 rtl:hover:-translate-x-1 ltr:hover:translate-x-1 transition-all duration-200 cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C79A54]"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Smart Calculators & Tools */}
            <div>
              <h2 className="text-sm font-medium text-[#C79A54] mb-3.5">
                {isEn ? 'Smart Calculators' : 'الحاسبات والأدوات'}
              </h2>
              <ul className="space-y-1.5 text-sm text-[#FBFAF8]/85">
                {[
                  { key: 'transport', page: 'transport' as PageView, label: t.footerLinkTransport },
                  { key: 'feed', page: 'feed' as PageView, label: t.footerLinkFeed },
                  { key: 'feast', page: 'feast' as PageView, label: t.footerLinkFeast },
                  { key: 'weights', page: 'weights' as PageView, label: t.footerLinkWeights },
                  {
                    key: 'gestation',
                    page: 'gestation' as PageView,
                    label: isEn ? 'Gestation & Due Date' : 'حاسبة الحمل والولادة',
                  },
                  { key: 'commission', page: 'commission' as PageView, label: t.footerLinkCommission },
                ].map((link) => (
                  <li key={link.key}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.page)}
                      className="min-h-[38px] sm:min-h-[28px] inline-flex items-center py-0.5 font-medium text-[#FBFAF8]/80 hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 rtl:hover:-translate-x-1 ltr:hover:translate-x-1 transition-all duration-200 cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C79A54]"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Help, Knowledge & Policies */}
            <div>
              <h2 className="text-sm font-medium text-[#C79A54] mb-3.5">
                {t.footerHelpTitle}
              </h2>
              <ul className="space-y-1.5 text-sm text-[#FBFAF8]/85">
                {[
                  { key: 'help', page: 'help' as PageView, label: t.helpFaq },
                  { key: 'how', page: 'how' as PageView, label: t.helpHow },
                  { key: 'about', page: 'about' as PageView, label: t.helpAbout },
                  { key: 'rules', page: 'rules' as PageView, label: t.helpRules },
                  { key: 'contact', page: 'contact' as PageView, label: t.helpContact },
                ].map((link) => (
                  <li key={link.key}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.page)}
                      className="min-h-[38px] sm:min-h-[28px] inline-flex items-center py-0.5 font-medium text-[#FBFAF8]/80 hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 rtl:hover:-translate-x-1 ltr:hover:translate-x-1 transition-all duration-200 cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C79A54]"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Breeds */}
            <div>
              <h2 className="text-sm font-medium text-[#C79A54] mb-3.5">
                {t.footerBreedsTitle}
              </h2>
              <ul className="space-y-1.5 text-sm text-[#FBFAF8]/85">
                {breedLinks.map((breed) => (
                  <li key={breed.id}>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('listings', { listingFilters: { breedId: breed.id } })
                      }
                      className="min-h-[38px] sm:min-h-[28px] inline-flex items-center py-0.5 font-medium text-[#FBFAF8]/80 hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 rtl:hover:-translate-x-1 ltr:hover:translate-x-1 transition-all duration-200 cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C79A54]"
                    >
                      {t.footerLinkBreedAdsPrefix} {trBreedName(breed.name, lang)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Role-Aware Account Links */}
            <div>
              <h2 className="text-sm font-medium text-[#C79A54] mb-3.5">
                {currentUser ? t.footerAccountTitleUser : t.footerAccountTitleVisitor}
              </h2>
              <ul className="space-y-1.5 text-sm text-[#FBFAF8]/85">
                {accountLinks.map((link) => (
                  <li key={link.key}>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(link.page, {
                          authMode: link.authMode,
                          dashboardTab: link.dashboardTab,
                        })
                      }
                      className="min-h-[38px] sm:min-h-[28px] inline-flex items-center py-0.5 font-medium text-[#FBFAF8]/80 hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 rtl:hover:-translate-x-1 ltr:hover:translate-x-1 transition-all duration-200 cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C79A54]"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Legal Links */}
          <div className="pt-6 md:pr-20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FBFAF8]/70">
            <p>{footerCopy}</p>
            <nav
              aria-label={isEn ? 'Legal & support links' : 'روابط قانونية'}
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
            >
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="font-medium hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 transition-all duration-200 cursor-pointer"
              >
                {t.helpContact}
              </button>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="font-medium hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 transition-all duration-200 cursor-pointer"
              >
                {t.helpAbout}
              </button>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="font-medium hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 transition-all duration-200 cursor-pointer"
              >
                {isEn ? 'Privacy Policy' : 'سياسة الخصوصية'}
              </button>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="font-medium hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 transition-all duration-200 cursor-pointer"
              >
                {isEn ? 'Terms of Use' : 'شروط الاستخدام'}
              </button>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <button
                type="button"
                onClick={() => setActiveLegalDoc('agreement')}
                className="font-medium hover:text-[#E4D1AB] underline decoration-transparent underline-offset-4 hover:decoration-[#C79A54]/80 transition-all duration-200 cursor-pointer"
              >
                {isEn ? 'Service Agreement' : 'اتفاقية الخدمة'}
              </button>
            </nav>
          </div>
        </div>
      </footer>

      {/* Legal Policy Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setActiveLegalDoc(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="souq-legal-modal-title"
            className="w-full max-w-lg rounded-2xl bg-[var(--color-surface)] text-[var(--color-ink)] border border-[var(--color-border)] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-3">
              <div>
                <h2
                  id="souq-legal-modal-title"
                  className="font-display text-lg font-extrabold text-[var(--color-green-ink)]"
                >
                  {activeDoc.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-muted)]">{footerBrand}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                aria-label={isEn ? 'Close' : 'إغلاق'}
                className="p-1.5 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-cream)] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[var(--color-ink)]">
              {activeDoc.summary}
            </p>

            <ul className="space-y-2.5 text-sm text-[var(--color-muted)] list-disc ps-5">
              {activeDoc.points.map((point) => (
                <li key={point} className="leading-relaxed">
                  {point}
                </li>
              ))}
            </ul>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--color-border)]">
              <button
                type="button"
                onClick={() => {
                  setActiveLegalDoc(null);
                  onNavigate('contact');
                }}
                className="px-4 py-2 rounded-xl border border-[var(--color-border)] text-sm font-semibold hover:bg-[var(--color-cream)] transition-colors cursor-pointer"
              >
                {t.helpContact}
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="px-5 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                {isEn ? 'Close' : 'فهمت'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
