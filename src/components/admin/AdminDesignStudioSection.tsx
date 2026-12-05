import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Globe,
  Layers,
  LayoutTemplate,
  Monitor,
  Palette,
  Phone,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Type,
  Undo2,
} from 'lucide-react';
import { api } from '../../lib/api';
import {
  cloneSiteCustomization,
  createDefaultSiteCustomization,
  EDITABLE_PAGE_BANNER_LABELS,
  mergeSiteCustomization,
  SITE_THEME_PRESETS,
  type AnnouncementTargetPage,
  type AnnouncementTone,
  type EditablePageBannerKey,
  type SiteButtonRadius,
  type SiteCustomizationConfig,
} from '../../lib/site-customization';
import { useSiteCustomization } from '../../lib/site-customization-context';
import { Modal } from '../Modal';

interface AdminDesignStudioSectionProps {
  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

type StudioTab = 'theme' | 'hero' | 'banners' | 'brand' | 'visibility';
type PreviewMode = 'home' | 'page-banner' | 'footer';
type BannerScope = 'home-sections' | 'internal-pages';

const ANNOUNCEMENT_TARGET_OPTIONS: { value: AnnouncementTargetPage; label: string }[] = [
  { value: 'pricing', label: 'صفحة باقاتنا' },
  { value: 'listings', label: 'دليل إعلانات المواشي' },
  { value: 'add', label: 'صفحة إضافة إعلان' },
  { value: 'occasions', label: 'إعلانات المناسبات والعقيقة' },
  { value: 'breeds', label: 'مؤشر الأسعار الموسمي' },
  { value: 'commission', label: 'صفحة عمولة الموقع (1%)' },
  { value: 'contact', label: 'صفحة تواصل معنا' },
];

const ANNOUNCEMENT_TONE_OPTIONS: { value: AnnouncementTone; label: string }[] = [
  { value: 'dark-gold', label: 'داكن بلمسة ذهبية' },
  { value: 'primary', label: 'لون الهوية الرئيسي' },
  { value: 'warm-cream', label: 'رملي دافئ' },
];

const RADIUS_OPTIONS: { value: SiteButtonRadius; label: string; sampleClass: string }[] = [
  { value: 'sharp', label: 'زوايا هندسية (8px)', sampleClass: 'rounded-lg' },
  { value: 'rounded', label: 'زوايا متوازنة (12px)', sampleClass: 'rounded-xl' },
  { value: 'pill', label: 'حواف دائرية كاملة', sampleClass: 'rounded-full' },
];

const VISIBILITY_ITEMS: {
  key: keyof SiteCustomizationConfig['visibility'];
  title: string;
  desc: string;
}[] = [
  {
    key: 'showCategoriesSection',
    title: 'قسم الفئات والمواشي السعودية',
    desc: 'أيقونات الفئات والأنواع والسلالات الرئيسية في أعلى الصفحة.',
  },
  {
    key: 'showLatestListingsSection',
    title: 'معرض أحدث إعلانات المواشي',
    desc: 'شبكة الإعلانات النشطة مع التصفية السريعة حسب السلالة والمنطقة.',
  },
  {
    key: 'showActivityTicker',
    title: 'شريط أحدث العمليات المتحرك',
    desc: 'الشريط العرضي السريع لآخر العروض والإعلانات المضافة.',
  },
  {
    key: 'showHowItWorksSection',
    title: 'قسم كيف يعمل مِرباح',
    desc: 'خطوات الشراء والبيع والتواصل المباشر في أربع بطاقات.',
  },
  {
    key: 'showPriceIndexSection',
    title: 'قسم مؤشر أسعار السوق',
    desc: 'بطاقات متوسطات أسعار السلالات الموسمية والربط مع المؤشر.',
  },
  {
    key: 'showBoostSpotlight',
    title: 'قسم تفعيل التمييز وتصدّر النتائج',
    desc: 'العرض التفاعلي المتحرك لشرح باقات التمييز والأولوية.',
  },
  {
    key: 'showDualAction',
    title: 'بانر الخطوتين (للمشتري والمربي)',
    desc: 'البطاقة المزدوجة للدخول السريع لتصفح السوق أو نشر إعلان.',
  },
  {
    key: 'showPackagesSection',
    title: 'قسم شفافية العمولة والتسعير في الرئيسية',
    desc: 'قسم «لا عمولة إلا بعد أن تبيع» وتفاصيل الرسوم الواضحة للمشتري والمربي.',
  },
  {
    key: 'showFaqSection',
    title: 'قسم الأسئلة الشائعة',
    desc: 'أهم الأسئلة وإجاباتها مع رابط مركز المساعدة.',
  },
  {
    key: 'showQuickContactSection',
    title: 'بانر خدمة العملاء والوصول السريع (تواصل معنا)',
    desc: 'القسم الداكن الذي يعرض الهاتف والبريد والأدوات الذكية في صفحة تواصل معنا.',
  },
];

export function AdminDesignStudioSection({
  onRefreshData,
  onNotify,
}: AdminDesignStudioSectionProps) {
  const { config: liveConfig, setConfig: setLiveConfig } = useSiteCustomization();

  const [draft, setDraft] = useState<SiteCustomizationConfig>(() =>
    cloneSiteCustomization(liveConfig)
  );
  const [activeTab, setActiveTab] = useState<StudioTab>('theme');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [bannerScope, setBannerScope] = useState<BannerScope>('home-sections');
  const [selectedPageBanner, setSelectedPageBanner] = useState<EditablePageBannerKey>('listings');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('home');
  const [saving, setSaving] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setDraft(cloneSiteCustomization(liveConfig));
  }, [liveConfig]);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(liveConfig),
    [draft, liveConfig]
  );

  const radiusStyle =
    draft.theme.buttonRadius === 'sharp'
      ? '8px'
      : draft.theme.buttonRadius === 'pill'
      ? '9999px'
      : '12px';

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const res = await api.updateSiteCustomization(draft);
      const saved = mergeSiteCustomization(res.siteCustomization);
      setLiveConfig(saved);
      setDraft(cloneSiteCustomization(saved));
      onNotify?.('تم حفظ ونشر تعديلات التصميم والبانرات على الموقع');
      await onRefreshData?.();
    } catch (err: any) {
      const msg = err?.message || 'تعذر حفظ إعدادات التصميم';
      setErrorMsg(msg);
      onNotify?.(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setDraft(cloneSiteCustomization(liveConfig));
    setErrorMsg('');
    onNotify?.('تم التراجع عن التعديلات غير المحفوظة');
  };

  const handleResetAll = async () => {
    if (saving) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const res = await api.resetSiteCustomization('all');
      const saved = mergeSiteCustomization(res.siteCustomization);
      setLiveConfig(saved);
      setDraft(cloneSiteCustomization(saved));
      setResetModalOpen(false);
      onNotify?.('تمت استعادة التصميم والنصوص الافتراضية بنجاح');
      await onRefreshData?.();
    } catch (err: any) {
      setErrorMsg(err?.message || 'تعذر استعادة الإعدادات الافتراضية');
    } finally {
      setSaving(false);
    }
  };

  const currentSlide = draft.hero.slides[activeSlideIdx] || draft.hero.slides[0];
  const currentPageBanner = draft.pageBanners[selectedPageBanner];

  const inputClass =
    'w-full h-10 rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] px-3 text-[13px] text-[#1A140D] focus:border-[#C79A54] focus:bg-white focus:outline-none transition-colors';
  const textareaClass =
    'w-full rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-3 text-[13px] leading-relaxed text-[#1A140D] focus:border-[#C79A54] focus:bg-white focus:outline-none transition-colors';
  const labelClass = 'block text-[12px] font-bold text-[#3D2E20] mb-1.5';

  return (
    <div className="space-y-4">
      {/* Studio Command Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E7E2DB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-lg font-extrabold text-[#1A140D]">
              استوديو التصميم والبانرات والنصوص
            </h2>
            <span className="text-[12px] font-semibold text-[#5C5348]">
              {hasUnsavedChanges ? '· لديك تعديلات بانتظار النشر' : '· متطابق مع الموقع المباشر'}
            </span>
          </div>
          <p className="text-xs text-[#5C5348]">
            عدّل ألوان الموقع والبانرات الرئيسية ونصوص الأقسام وبيانات التواصل مع معاينة فورية قبل النشر.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            disabled={saving}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E7E2DB] bg-white px-3.5 py-2 text-xs font-bold text-[#5C5348] transition-colors hover:border-[#C79A54] hover:text-[#1A140D] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>استعادة الافتراضي</span>
          </button>

          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleDiscard}
              disabled={saving}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] px-3.5 py-2 text-xs font-bold text-[#5C5348] transition-colors hover:bg-[#F5EFE4] cursor-pointer whitespace-nowrap"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تجاهل</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving || !hasUnsavedChanges}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#3D2E20] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#2F2418] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5 text-[#E4D1AB]" aria-hidden="true" />
            <span>{saving ? 'جاري النشر...' : 'حفظ ونشر على الموقع'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {/* Navigation Category Strip */}
      <div
        role="tablist"
        aria-label="أقسام استوديو التصميم"
        className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E7E2DB] bg-white p-2"
      >
        {(
          [
            { id: 'theme', label: 'الألوان والشريط العلوي', Icon: Palette },
            { id: 'hero', label: 'البانر الرئيسي', Icon: Sparkles },
            { id: 'banners', label: 'بانرات الصفحات والأقسام', Icon: LayoutTemplate },
            { id: 'brand', label: 'الهوية وبيانات التواصل', Icon: Type },
            { id: 'visibility', label: 'إظهار وإخفاء الأقسام', Icon: Layers },
          ] as { id: StudioTab; label: string; Icon: typeof Palette }[]
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(id);
                if (id === 'banners' && bannerScope === 'internal-pages') {
                  setPreviewMode('page-banner');
                } else if (id === 'brand') {
                  setPreviewMode('footer');
                } else {
                  setPreviewMode('home');
                }
              }}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#3D2E20] text-white'
                  : 'text-[#5C5348] hover:bg-[#F5EFE4]/70 hover:text-[#1A140D]'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 ${active ? 'text-[#E4D1AB]' : 'text-[#7A582B]'}`}
                aria-hidden="true"
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Studio Workspace: Controls (7 cols) + Live Preview (5 cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        {/* LEFT/START: Editor Controls */}
        <div className="xl:col-span-7 space-y-4">
          {activeTab === 'theme' && (
            <div className="space-y-5 rounded-2xl border border-[#E7E2DB] bg-white p-5">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#1A140D]">
                  قوالب الألوان الجاهزة
                </h3>
                <p className="mt-1 text-xs text-[#5C5348]">
                  اختر سمة لونية متكاملة بنقرة واحدة أو خصّص كل لون يدوياً بالأسفل.
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SITE_THEME_PRESETS.map((preset) => {
                    const selected = draft.theme.preset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              preset: preset.id,
                              primaryColor: preset.primaryColor,
                              accentColor: preset.accentColor,
                              canvasColor: preset.canvasColor,
                              surfaceColor: preset.surfaceColor,
                            },
                          }));
                        }}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-right transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#C79A54] bg-[#FAF6EE]'
                            : 'border-[#E7E2DB] bg-[#FBFAF8] hover:border-[#C79A54]/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-extrabold text-[#1A140D]">
                              {preset.nameAr}
                            </span>
                            {selected && (
                              <Check className="h-3.5 w-3.5 text-[#7A582B] shrink-0" aria-hidden="true" />
                            )}
                          </div>
                          <p className="mt-1 text-[11.5px] leading-5 text-[#5C5348]">
                            {preset.descAr}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 pt-0.5" aria-hidden="true">
                          <span
                            className="h-5 w-5 rounded-md border border-black/10"
                            style={{ backgroundColor: preset.primaryColor }}
                          />
                          <span
                            className="h-5 w-5 rounded-md border border-black/10"
                            style={{ backgroundColor: preset.accentColor }}
                          />
                          <span
                            className="h-5 w-5 rounded-md border border-black/10"
                            style={{ backgroundColor: preset.surfaceColor }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#E7E2DB] pt-4">
                <h4 className="font-display text-sm font-extrabold text-[#1A140D]">
                  التخصيص اليدوي للألوان
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      {
                        key: 'primaryColor',
                        label: 'اللون الرئيسي والأزرار',
                        value: draft.theme.primaryColor,
                      },
                      {
                        key: 'accentColor',
                        label: 'اللون الذهبي والتمييز',
                        value: draft.theme.accentColor,
                      },
                      {
                        key: 'canvasColor',
                        label: 'خلفية الصفحات الأساسية',
                        value: draft.theme.canvasColor,
                      },
                      {
                        key: 'surfaceColor',
                        label: 'خلفية البطاقات والأقسام الدافئة',
                        value: draft.theme.surfaceColor,
                      },
                    ] as const
                  ).map(({ key, label, value }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-[#1A140D]">{label}</span>
                        <span
                          dir="ltr"
                          className="font-mono-code text-[11px] font-semibold text-[#5C5348]"
                        >
                          {value}
                        </span>
                      </div>
                      <input
                        type="color"
                        aria-label={label}
                        value={value}
                        onChange={(e) => {
                          const nextHex = e.target.value.toUpperCase();
                          setDraft((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              preset: 'custom',
                              [key]: nextHex,
                            },
                          }));
                        }}
                        className="h-9 w-12 cursor-pointer rounded-lg border border-[#E7E2DB] bg-white p-0.5 shrink-0"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E7E2DB] pt-4">
                <h4 className="font-display text-sm font-extrabold text-[#1A140D]">
                  انحناء زوايا الأزرار
                </h4>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {RADIUS_OPTIONS.map((opt) => {
                    const active = draft.theme.buttonRadius === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, buttonRadius: opt.value },
                          }))
                        }
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#C79A54] bg-[#FAF6EE] text-[#1A140D]'
                            : 'border-[#E7E2DB] bg-[#FBFAF8] text-[#5C5348] hover:border-[#C79A54]/60'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span
                          aria-hidden="true"
                          className={`h-4 w-7 bg-[#3D2E20] shrink-0 ${opt.sampleClass}`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Global Seasonal Announcement Bar */}
              <div className="border-t border-[#E7E2DB] pt-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-sm font-extrabold text-[#1A140D]">
                      شريط الإعلانات العلوي (للعروض والمواسم)
                    </h4>
                    <p className="text-xs text-[#5C5348]">
                      شريط رفيع يظهر أعلى الموقع للتنبيهات الموسمية مثل الأضاحي أو الإعفاء من العمولة.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draft.announcementBar.enabled}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        announcementBar: {
                          ...prev.announcementBar,
                          enabled: !prev.announcementBar.enabled,
                        },
                      }))
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                      draft.announcementBar.enabled ? 'bg-[#3D2E20]' : 'bg-[#D6CAB7]'
                    }`}
                  >
                    <span
                      className={`pointer-events-none absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-xs transition-all ${
                        draft.announcementBar.enabled ? 'left-[3px]' : 'right-[3px]'
                      }`}
                    />
                  </button>
                </div>

                {draft.announcementBar.enabled && (
                  <div className="space-y-3 rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-3.5">
                    <div>
                      <label className={labelClass}>نص الشريط العلوي</label>
                      <input
                        type="text"
                        maxLength={200}
                        value={draft.announcementBar.textAr}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            announcementBar: {
                              ...prev.announcementBar,
                              textAr: e.target.value,
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>نص زر الانتقال</label>
                        <input
                          type="text"
                          maxLength={50}
                          value={draft.announcementBar.ctaLabelAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              announcementBar: {
                                ...prev.announcementBar,
                                ctaLabelAr: e.target.value,
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>وجهة الزر</label>
                        <select
                          value={draft.announcementBar.ctaTarget}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              announcementBar: {
                                ...prev.announcementBar,
                                ctaTarget: e.target.value as AnnouncementTargetPage,
                              },
                            }))
                          }
                          className={inputClass}
                        >
                          {ANNOUNCEMENT_TARGET_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>لون الشريط</label>
                        <select
                          value={draft.announcementBar.tone}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              announcementBar: {
                                ...prev.announcementBar,
                                tone: e.target.value as AnnouncementTone,
                              },
                            }))
                          }
                          className={inputClass}
                        >
                          {ANNOUNCEMENT_TONE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'hero' && (
            <div className="space-y-5 rounded-2xl border border-[#E7E2DB] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#1A140D]">
                    شرائح البانر الرئيسي في الصفحة الرئيسية
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5C5348]">
                    يتبدل النص تلقائياً بين 3 رسائل ترحيبية؛ يمكنك تعديل كل شريحة على حدة.
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-1">
                  {draft.hero.slides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`min-h-[34px] rounded-lg px-3 text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                        activeSlideIdx === idx
                          ? 'bg-[#3D2E20] text-white'
                          : 'text-[#5C5348] hover:text-[#1A140D]'
                      }`}
                    >
                      شريحة {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3.5">
                <div>
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>السطر التعريفي العلوي</label>
                    <span className="text-[11px] text-[#8A7A63] tabular-nums">
                      {currentSlide.badgeAr.length} / 140
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={140}
                    value={currentSlide.badgeAr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        hero: {
                          ...prev.hero,
                          slides: prev.hero.slides.map((s, i) =>
                            i === activeSlideIdx ? { ...s, badgeAr: val } : s
                          ),
                        },
                      }));
                    }}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>العنوان الرئيسي</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={currentSlide.titleAr}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            slides: prev.hero.slides.map((s, i) =>
                              i === activeSlideIdx ? { ...s, titleAr: val } : s
                            ),
                          },
                        }));
                      }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>العبارة الذهبية المميزة</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={currentSlide.accentAr}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            slides: prev.hero.slides.map((s, i) =>
                              i === activeSlideIdx ? { ...s, accentAr: val } : s
                            ),
                          },
                        }));
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>الوصف تحت العنوان</label>
                  <textarea
                    rows={3}
                    maxLength={340}
                    value={currentSlide.descriptionAr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        hero: {
                          ...prev.hero,
                          slides: prev.hero.slides.map((s, i) =>
                            i === activeSlideIdx ? { ...s, descriptionAr: val } : s
                          ),
                        },
                      }));
                    }}
                    className={textareaClass}
                  />
                </div>
              </div>

              <div className="border-t border-[#E7E2DB] pt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>تسمية الزر الأساسي</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.hero.primaryCtaAr}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, primaryCtaAr: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>تسمية الزر الثانوي</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.hero.secondaryCtaAr}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, secondaryCtaAr: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="border-t border-[#E7E2DB] pt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] px-3.5 py-2.5">
                  <div>
                    <span className="block text-xs font-bold text-[#1A140D]">
                      إظهار مجسمات المواشي الجانبية
                    </span>
                    <span className="text-[11px] text-[#5C5348]">
                      الفحل والإبل على جانبي البانر الرئيسي
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draft.hero.showSideVisuals}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, showSideVisuals: !prev.hero.showSideVisuals },
                      }))
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                      draft.hero.showSideVisuals ? 'bg-[#3D2E20]' : 'bg-[#D6CAB7]'
                    }`}
                  >
                    <span
                      className={`pointer-events-none absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-xs transition-all ${
                        draft.hero.showSideVisuals ? 'left-[3px]' : 'right-[3px]'
                      }`}
                    />
                  </button>
                </div>

                <div className="rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] px-3.5 py-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#1A140D]">
                    <span>تدرج خلفية البانر</span>
                    <span className="tabular-nums text-[#7A582B]">
                      {draft.hero.overlayOpacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={draft.hero.overlayOpacity}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, overlayOpacity: Number(e.target.value) },
                      }))
                    }
                    className="mt-2 w-full accent-[#C79A54] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'banners' && (
            <div className="space-y-4 rounded-2xl border border-[#E7E2DB] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#1A140D]">
                    بانرات الأقسام والصفحات الداخلية
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5C5348]">
                    عدّل عناوين ونصوص أقسام الصفحة الرئيسية أو اختر أي صفحة داخلية لتعديل بانرها.
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setBannerScope('home-sections');
                      setPreviewMode('home');
                    }}
                    className={`min-h-[34px] rounded-lg px-3 text-xs font-bold cursor-pointer whitespace-nowrap ${
                      bannerScope === 'home-sections'
                        ? 'bg-[#3D2E20] text-white'
                        : 'text-[#5C5348] hover:text-[#1A140D]'
                    }`}
                  >
                    أقسام الرئيسية
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBannerScope('internal-pages');
                      setPreviewMode('page-banner');
                    }}
                    className={`min-h-[34px] rounded-lg px-3 text-xs font-bold cursor-pointer whitespace-nowrap ${
                      bannerScope === 'internal-pages'
                        ? 'bg-[#3D2E20] text-white'
                        : 'text-[#5C5348] hover:text-[#1A140D]'
                    }`}
                  >
                    بانرات الصفحات (12)
                  </button>
                </div>
              </div>

              {bannerScope === 'home-sections' ? (
                <div className="space-y-5">
                  {/* Categories Banner */}
                  <div className="rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-4 space-y-3">
                    <h4 className="font-display text-sm font-extrabold text-[#1A140D]">
                      1. قسم الفئات والمواشي السعودية
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>العنوان التوضيحي العلوي</label>
                        <input
                          type="text"
                          value={draft.sections.categories.eyebrowAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                categories: {
                                  ...prev.sections.categories,
                                  eyebrowAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>العنوان الرئيسي</label>
                        <input
                          type="text"
                          value={draft.sections.categories.titleAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                categories: {
                                  ...prev.sections.categories,
                                  titleAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Latest Listings Header */}
                  <div className="rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-4 space-y-3">
                    <h4 className="font-display text-sm font-extrabold text-[#1A140D]">
                      2. قسم معرض الإعلانات
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>العنوان العلوي</label>
                        <input
                          type="text"
                          value={draft.sections.latestListings.eyebrowAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                latestListings: {
                                  ...prev.sections.latestListings,
                                  eyebrowAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>العنوان الرئيسي</label>
                        <input
                          type="text"
                          value={draft.sections.latestListings.titleAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                latestListings: {
                                  ...prev.sections.latestListings,
                                  titleAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>الوصف المختصر</label>
                        <input
                          type="text"
                          value={draft.sections.latestListings.subtitleAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                latestListings: {
                                  ...prev.sections.latestListings,
                                  subtitleAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Boost Spotlight Banner */}
                  <div className="rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-4 space-y-3">
                    <h4 className="font-display text-sm font-extrabold text-[#1A140D]">
                      3. بانر التمييز والصدارة
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>العنوان العلوي</label>
                        <input
                          type="text"
                          value={draft.sections.boostSpotlight.eyebrowAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                boostSpotlight: {
                                  ...prev.sections.boostSpotlight,
                                  eyebrowAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>نص الزر</label>
                        <input
                          type="text"
                          value={draft.sections.boostSpotlight.ctaLabelAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                boostSpotlight: {
                                  ...prev.sections.boostSpotlight,
                                  ctaLabelAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>العنوان الرئيسي</label>
                      <input
                        type="text"
                        value={draft.sections.boostSpotlight.titleAr}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            sections: {
                              ...prev.sections,
                              boostSpotlight: {
                                ...prev.sections.boostSpotlight,
                                titleAr: e.target.value,
                              },
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>الوصف</label>
                      <input
                        type="text"
                        value={draft.sections.boostSpotlight.descriptionAr}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            sections: {
                              ...prev.sections,
                              boostSpotlight: {
                                ...prev.sections.boostSpotlight,
                                descriptionAr: e.target.value,
                              },
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Quick Contact Dark Banner */}
                  <div className="rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-4 space-y-3">
                    <h4 className="font-display text-sm font-extrabold text-[#1A140D]">
                      4. البانر الختامي للتواصل وإضافة إعلان
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>العنوان العلوي</label>
                        <input
                          type="text"
                          value={draft.sections.quickContact.eyebrowAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                quickContact: {
                                  ...prev.sections.quickContact,
                                  eyebrowAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>العنوان الرئيسي</label>
                        <input
                          type="text"
                          value={draft.sections.quickContact.titleAr}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              sections: {
                                ...prev.sections,
                                quickContact: {
                                  ...prev.sections.quickContact,
                                  titleAr: e.target.value,
                                },
                              },
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>النص التوضيحي</label>
                      <input
                        type="text"
                        value={draft.sections.quickContact.descriptionAr}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            sections: {
                              ...prev.sections,
                              quickContact: {
                                ...prev.sections.quickContact,
                                descriptionAr: e.target.value,
                              },
                            },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[#3D2E20]">
                      اختر الصفحة لتعديل بانرها العلوي:
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const def = createDefaultSiteCustomization().pageBanners[selectedPageBanner];
                        setDraft((prev) => ({
                          ...prev,
                          pageBanners: {
                            ...prev.pageBanners,
                            [selectedPageBanner]: def,
                          },
                        }));
                      }}
                      className="text-xs font-bold text-[#7A582B] hover:underline cursor-pointer"
                    >
                      استعادة هذا البانر للافتراضي
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {(Object.keys(EDITABLE_PAGE_BANNER_LABELS) as EditablePageBannerKey[]).map(
                      (key) => {
                        const selected = selectedPageBanner === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              setSelectedPageBanner(key);
                              setPreviewMode('page-banner');
                            }}
                            className={`rounded-xl border px-3 py-2 text-right text-xs font-bold transition-colors cursor-pointer truncate ${
                              selected
                                ? 'border-[#C79A54] bg-[#FAF6EE] text-[#1A140D]'
                                : 'border-[#E7E2DB] bg-[#FBFAF8] text-[#5C5348] hover:border-[#C79A54]/60'
                            }`}
                          >
                            {EDITABLE_PAGE_BANNER_LABELS[key]}
                          </button>
                        );
                      }
                    )}
                  </div>

                  <div className="rounded-xl border border-[#E7E2DB] bg-[#FBFAF8] p-4 space-y-3">
                    <div>
                      <label className={labelClass}>السطر التعريفي الصغير</label>
                      <input
                        type="text"
                        maxLength={120}
                        value={currentPageBanner.eyebrowAr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            pageBanners: {
                              ...prev.pageBanners,
                              [selectedPageBanner]: {
                                ...prev.pageBanners[selectedPageBanner],
                                eyebrowAr: val,
                              },
                            },
                          }));
                        }}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>عنوان البانر</label>
                        <input
                          type="text"
                          maxLength={100}
                          value={currentPageBanner.titleAr}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((prev) => ({
                              ...prev,
                              pageBanners: {
                                ...prev.pageBanners,
                                [selectedPageBanner]: {
                                  ...prev.pageBanners[selectedPageBanner],
                                  titleAr: val,
                                },
                              },
                            }));
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>الجزء المميّز من العنوان</label>
                        <input
                          type="text"
                          maxLength={100}
                          value={currentPageBanner.titleAccentAr}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((prev) => ({
                              ...prev,
                              pageBanners: {
                                ...prev.pageBanners,
                                [selectedPageBanner]: {
                                  ...prev.pageBanners[selectedPageBanner],
                                  titleAccentAr: val,
                                },
                              },
                            }));
                          }}
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>الوصف أسفل البانر</label>
                      <textarea
                        rows={3}
                        maxLength={340}
                        value={currentPageBanner.subHeadlineAr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            pageBanners: {
                              ...prev.pageBanners,
                              [selectedPageBanner]: {
                                ...prev.pageBanners[selectedPageBanner],
                                subHeadlineAr: val,
                              },
                            },
                          }));
                        }}
                        className={textareaClass}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'brand' && (
            <div className="space-y-5 rounded-2xl border border-[#E7E2DB] bg-white p-5">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#1A140D]">
                  الهوية وبيانات التواصل الرسمية
                </h3>
                <p className="mt-0.5 text-xs text-[#5C5348]">
                  تتحدث هذه البيانات تلقائياً في الشريط العلوي، التذييل، صفحة التواصل، وصفحة من نحن.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>اسم المنصة</label>
                  <input
                    type="text"
                    maxLength={50}
                    value={draft.brand.nameAr}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, nameAr: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>الشعار الوصفي</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={draft.brand.taglineAr}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, taglineAr: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>رقم الهاتف المباشر</label>
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={35}
                    value={draft.brand.contactPhone}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, contactPhone: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>البريد الإلكتروني للدعم</label>
                  <input
                    type="email"
                    dir="ltr"
                    maxLength={120}
                    value={draft.brand.contactEmail}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, contactEmail: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>ساعات العمل</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={draft.brand.supportHoursAr}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, supportHoursAr: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="border-t border-[#E7E2DB] pt-4 space-y-3">
                <h4 className="font-display text-sm font-extrabold text-[#1A140D]">
                  نصوص صفحة «من نحن» والتذييل
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>عنوان صفحة من نحن</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={draft.brand.aboutHeaderTitleAr}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, aboutHeaderTitleAr: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>عنوان قسم تعرّف على المنصة</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={draft.brand.aboutMeetTitleAr}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, aboutMeetTitleAr: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>الوصف الافتتاحي لصفحة من نحن</label>
                  <textarea
                    rows={2}
                    maxLength={340}
                    value={draft.brand.aboutHeaderSubtitleAr}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, aboutHeaderSubtitleAr: e.target.value },
                      }))
                    }
                    className={textareaClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>نبذة المنصة في التذييل</label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={draft.brand.footerDescriptionAr}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, footerDescriptionAr: e.target.value },
                      }))
                    }
                    className={textareaClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>نص حقوق النشر أسفل التذييل</label>
                  <input
                    type="text"
                    maxLength={160}
                    value={draft.brand.footerCopyrightAr}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, footerCopyrightAr: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'visibility' && (
            <div className="rounded-2xl border border-[#E7E2DB] bg-white p-5 space-y-3">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#1A140D]">
                  التحكم في إظهار وإخفاء أقسام الصفحة الرئيسية
                </h3>
                <p className="mt-0.5 text-xs text-[#5C5348]">
                  أخفِ أي قسم موسمي أو أعد تفعيله في أي وقت دون التأثير على بيانات الإعلانات.
                </p>
              </div>

              <div className="divide-y divide-[#E7E2DB] rounded-xl border border-[#E7E2DB] bg-[#FBFAF8]">
                {VISIBILITY_ITEMS.map((item) => {
                  const enabled = draft.visibility[item.key];
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {enabled ? (
                            <Eye className="h-3.5 w-3.5 text-[#7A582B] shrink-0" aria-hidden="true" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-[#9A8A74] shrink-0" aria-hidden="true" />
                          )}
                          <span className="text-[13px] font-bold text-[#1A140D]">{item.title}</span>
                        </div>
                        <p className="mt-0.5 text-[11.5px] text-[#5C5348]">{item.desc}</p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={item.title}
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            visibility: {
                              ...prev.visibility,
                              [item.key]: !prev.visibility[item.key],
                            },
                          }))
                        }
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                          enabled ? 'bg-[#3D2E20]' : 'bg-[#D6CAB7]'
                        }`}
                      >
                        <span
                          className={`pointer-events-none absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-xs transition-all ${
                            enabled ? 'left-[3px]' : 'right-[3px]'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT/END: Sticky Live Interactive Preview Canvas */}
        <aside className="xl:col-span-5 xl:sticky xl:top-20 rounded-2xl border border-[#E7E2DB] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2DB] pb-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#7A582B]" aria-hidden="true" />
              <span className="font-display text-sm font-extrabold text-[#1A140D]">
                معاينة حية للتصميم
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-[#E7E2DB] bg-[#FBFAF8] p-0.5">
              <button
                type="button"
                onClick={() => setPreviewViewport('desktop')}
                className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-bold cursor-pointer ${
                  previewViewport === 'desktop'
                    ? 'bg-white text-[#1A140D] shadow-xs'
                    : 'text-[#5C5348]'
                }`}
                aria-label="معاينة سطح المكتب"
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>سطح المكتب</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewport('mobile')}
                className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-bold cursor-pointer ${
                  previewViewport === 'mobile'
                    ? 'bg-white text-[#1A140D] shadow-xs'
                    : 'text-[#5C5348]'
                }`}
                aria-label="معاينة الجوال"
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>الجوال</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'home', label: 'الرئيسية والبانر' },
                { id: 'page-banner', label: 'بانر الصفحة' },
                { id: 'footer', label: 'التواصل والتذييل' },
              ] as { id: PreviewMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPreviewMode(m.id)}
                className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-bold cursor-pointer transition-colors ${
                  previewMode === m.id
                    ? 'bg-[#FAF6EE] text-[#7A582B] border border-[#C79A54]/60'
                    : 'text-[#5C5348] hover:bg-[#FBFAF8]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Scaled Preview Frame */}
          <div
            className={`mx-auto overflow-hidden border border-[#E7E2DB] transition-all duration-200 ${
              previewViewport === 'mobile'
                ? 'max-w-[350px] rounded-[26px] border-[6px] border-[#241B12] shadow-lg'
                : 'w-full rounded-xl'
            }`}
            style={{ backgroundColor: draft.theme.canvasColor }}
          >
            {/* Optional Announcement Bar */}
            {draft.announcementBar.enabled && (
              <div
                className="px-3 py-1.5 text-center text-[10.5px] font-bold flex flex-wrap items-center justify-center gap-2"
                style={{
                  backgroundColor:
                    draft.announcementBar.tone === 'dark-gold'
                      ? '#422817'
                      : draft.announcementBar.tone === 'primary'
                      ? draft.theme.primaryColor
                      : draft.theme.surfaceColor,
                  color:
                    draft.announcementBar.tone === 'warm-cream'
                      ? '#1A140D'
                      : draft.announcementBar.tone === 'dark-gold'
                      ? '#F8E8CE'
                      : '#FFFFFF',
                }}
              >
                <span className="truncate max-w-[230px]">{draft.announcementBar.textAr}</span>
                {draft.announcementBar.ctaLabelAr && (
                  <span
                    className="rounded px-2 py-0.5 font-extrabold whitespace-nowrap"
                    style={{
                      backgroundColor:
                        draft.announcementBar.tone === 'dark-gold' ? '#D9A64F' : 'transparent',
                      color:
                        draft.announcementBar.tone === 'warm-cream'
                          ? draft.theme.primaryColor
                          : draft.announcementBar.tone === 'dark-gold'
                          ? '#24150B'
                          : draft.theme.accentColor,
                    }}
                  >
                    {draft.announcementBar.ctaLabelAr}
                  </span>
                )}
              </div>
            )}

            {/* Mini Header */}
            <div
              className="flex items-center justify-between gap-2 border-b border-[#E7E2DB] px-3.5 py-2.5"
              style={{ backgroundColor: draft.theme.surfaceColor }}
            >
              <span className="font-display text-sm font-black text-[#1A140D]">
                {draft.brand.nameAr}
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className="px-2.5 py-1 text-[10px] font-bold text-white whitespace-nowrap"
                  style={{
                    backgroundColor: draft.theme.primaryColor,
                    borderRadius: radiusStyle,
                  }}
                >
                  {draft.hero.primaryCtaAr}
                </span>
              </div>
            </div>

            {previewMode === 'home' && (
              <div className="space-y-3 p-3.5">
                {/* Mini Hero Banner */}
                <div
                  className="relative overflow-hidden rounded-xl border border-[#E7E2DB] p-4 text-center"
                  style={{ backgroundColor: draft.theme.surfaceColor }}
                >
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: draft.theme.primaryColor,
                      opacity: draft.hero.overlayOpacity / 220,
                    }}
                  />
                  <div className="relative z-10 space-y-1.5">
                    <p
                      className="text-[10px] font-extrabold"
                      style={{ color: draft.theme.accentColor }}
                    >
                      {currentSlide.badgeAr}
                    </p>
                    <h4 className="font-display text-base font-black text-[#1A140D] leading-snug">
                      {currentSlide.titleAr}{' '}
                      <span style={{ color: draft.theme.accentColor }}>
                        {currentSlide.accentAr}
                      </span>
                    </h4>
                    <p className="text-[10.5px] leading-relaxed text-[#5C5348] line-clamp-2">
                      {currentSlide.descriptionAr}
                    </p>
                    <div className="pt-1.5 flex items-center justify-center gap-2">
                      <span
                        className="px-3 py-1 text-[10px] font-extrabold text-white"
                        style={{
                          backgroundColor: draft.theme.primaryColor,
                          borderRadius: radiusStyle,
                        }}
                      >
                        {draft.hero.primaryCtaAr}
                      </span>
                      <span
                        className="border border-[#E7E2DB] bg-white px-3 py-1 text-[10px] font-bold text-[#1A140D]"
                        style={{ borderRadius: radiusStyle }}
                      >
                        {draft.hero.secondaryCtaAr}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Categories Header Preview */}
                {draft.visibility.showCategoriesSection && (
                  <div className="rounded-xl border border-[#E7E2DB] p-3">
                    <p className="text-[9.5px] font-extrabold" style={{ color: draft.theme.accentColor }}>
                      {draft.sections.categories.eyebrowAr}
                    </p>
                    <p className="font-display text-xs font-extrabold text-[#1A140D] mt-0.5">
                      {draft.sections.categories.titleAr}
                    </p>
                  </div>
                )}

                {/* Latest Listings Header Preview */}
                {draft.visibility.showLatestListingsSection && (
                  <div className="rounded-xl border border-[#E7E2DB] p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[9.5px] font-extrabold" style={{ color: draft.theme.accentColor }}>
                          {draft.sections.latestListings.eyebrowAr}
                        </p>
                        <p className="font-display text-xs font-extrabold text-[#1A140D]">
                          {draft.sections.latestListings.titleAr}
                        </p>
                      </div>
                      <span className="text-[10px] text-[#5C5348]">
                        {draft.sections.latestListings.subtitleAr}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {['نعيمي فاخر · الرياض', 'حري مراح · الطائف'].map((title) => (
                        <div
                          key={title}
                          className="rounded-lg border border-[#E7E2DB] p-2 text-right"
                          style={{ backgroundColor: draft.theme.surfaceColor }}
                        >
                          <div className="h-10 rounded-md bg-[#E7E2DB]/70 mb-1.5" />
                          <p className="text-[10px] font-bold text-[#1A140D] truncate">{title}</p>
                          <p
                            className="text-[10px] font-extrabold tabular-nums mt-0.5"
                            style={{ color: draft.theme.primaryColor }}
                          >
                            1,950 ر.س
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {draft.visibility.showBoostSpotlight && (
                  <div
                    className="rounded-xl border border-[#E7E2DB] p-3"
                    style={{ backgroundColor: draft.theme.surfaceColor }}
                  >
                    <p className="text-[9.5px] font-extrabold" style={{ color: draft.theme.accentColor }}>
                      {draft.sections.boostSpotlight.eyebrowAr}
                    </p>
                    <p className="font-display text-xs font-extrabold text-[#1A140D] mt-0.5">
                      {draft.sections.boostSpotlight.titleAr}
                    </p>
                  </div>
                )}
              </div>
            )}

            {previewMode === 'page-banner' && (
              <div className="p-4 space-y-3">
                <div
                  className="rounded-xl border border-[#E7E2DB] p-4 space-y-2"
                  style={{ backgroundColor: draft.theme.canvasColor }}
                >
                  <div className="flex items-center gap-2 text-[10px] font-bold" style={{ color: draft.theme.primaryColor }}>
                    <span className="h-0.5 w-4" style={{ backgroundColor: draft.theme.accentColor }} />
                    <span>{currentPageBanner.eyebrowAr}</span>
                  </div>
                  <h4 className="font-display text-base font-black text-[#1A140D]">
                    {currentPageBanner.titleAr}{' '}
                    <span style={{ color: draft.theme.accentColor }}>
                      {currentPageBanner.titleAccentAr}
                    </span>
                  </h4>
                  <p className="text-[11px] leading-relaxed text-[#5C5348]">
                    {currentPageBanner.subHeadlineAr}
                  </p>
                </div>
                <p className="text-center text-[10.5px] text-[#8A7A63]">
                  الصفحة المعاينة: {EDITABLE_PAGE_BANNER_LABELS[selectedPageBanner]}
                </p>
              </div>
            )}

            {previewMode === 'footer' && (
              <div className="space-y-3 p-3.5">
                {draft.visibility.showQuickContactSection && (
                  <div
                    className="rounded-xl p-4 text-white space-y-2"
                    style={{ backgroundColor: draft.theme.primaryColor }}
                  >
                    <p className="text-[10px] font-bold" style={{ color: draft.theme.accentColor }}>
                      {draft.sections.quickContact.eyebrowAr}
                    </p>
                    <p className="font-display text-sm font-extrabold">
                      {draft.sections.quickContact.titleAr}
                    </p>
                    <p className="text-[10.5px] text-white/80 leading-relaxed">
                      {draft.sections.quickContact.descriptionAr}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] pt-1">
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span dir="ltr" className="tabular-nums">{draft.brand.contactPhone}</span>
                    </div>
                  </div>
                )}

                <div
                  className="rounded-xl p-4 text-white space-y-2"
                  style={{ backgroundColor: draft.theme.primaryColor }}
                >
                  <p className="font-display text-sm font-black">{draft.brand.nameAr}</p>
                  <p className="text-[10px] text-white/80 leading-relaxed">
                    {draft.brand.footerDescriptionAr}
                  </p>
                  <div className="border-t border-white/15 pt-2 text-[9.5px] text-white/70">
                    {draft.brand.footerCopyrightAr}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Reset Confirmation Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="استعادة الإعدادات الافتراضية"
        subtitle="إرجاع الألوان والبانرات والنصوص إلى وضع المنصة الأصلي"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#5C5348] leading-relaxed">
            سيتم إعادة جميع الألوان، شريط الإعلانات، شرائح البانر الرئيسي، ونصوص البانرات والتواصل إلى القيم الافتراضية الأصلية. هل تريد المتابعة؟
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetModalOpen(false)}
              className="min-h-[40px] rounded-xl border border-[#E7E2DB] px-4 py-2 text-xs font-bold text-[#5C5348] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleResetAll()}
              className="min-h-[40px] rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
            >
              {saving ? 'جاري الاستعادة...' : 'تأكيد الاستعادة'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
