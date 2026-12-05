import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Breed, Category, Region } from '../types/marketplace';
import { useI18n } from '../lib/i18n';
import { useSiteCustomization } from '../lib/site-customization-context';
import {
  HERO_AUTOPLAY_INTERVAL_MS,
  resolveHeroKeyAction,
  resolveHeroSwipeDirection,
  stepHeroSlide,
} from '../lib/hero-slider';

export interface QuickFilterValues {
  q: string;
  categoryId: string;
  breedId: string;
  regionId: string;
  maxPrice: string;
}

interface HeroSearchProps {
  categories: Category[];
  breeds: Breed[];
  regions: Region[];
  theme?: 'light' | 'dark';
  onSearch: (filters: QuickFilterValues) => void;
  onBrowseAll: () => void;
  onAddListing?: () => void;
  onExploreBreeds?: () => void;
  onHowItWorks?: () => void;
}

interface HeroCopySlide {
  id: string;
  badge: string;
  title: string;
  accent: string;
  description: string;
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  darkImageSrc: string;
  darkImageWidth: number;
  darkImageHeight: number;
  imageKeyPrefix: string;
}

const HERO_SHEPHERD_FLOCK_LIGHT_SRC =
  '/assets/aistudio/G_n_Do_umunda__oban_ve_S_r__740eb794.png';
const HERO_CAMEL_LIGHT_SRC =
  '/assets/aistudio/Proud_Camel_at_Golden_Sunset_e48c0cf5.png';
const HERO_SHEPHERD_FLOCK_SUNSET_SRC =
  '/assets/aistudio/Golden-Hour_Shepherd_and_Flock_9db81f83.png';
const HERO_CAMEL_SUNSET_SRC = '/assets/aistudio/image_3b0bca2e.png';

const HERO_COPY_SLIDES_AR: HeroCopySlide[] = [
  {
    id: 'marketplace',
    badge: 'المنصة السعودية المتخصصة للثروة الحيوانية',
    title: 'سوق المواشي الموثوق',
    accent: 'من المراح إلى المشتري مباشرة',
    description:
      'تصفح إعلانات النعيمي والنجدي والحري والعارضي والإبل في جميع مناطق المملكة مع مواصفات دقيقة وتواصل مباشر وموثوق.',
    imageSrc: HERO_SHEPHERD_FLOCK_LIGHT_SRC,
    imageWidth: 2018,
    imageHeight: 779,
    darkImageSrc: HERO_SHEPHERD_FLOCK_SUNSET_SRC,
    darkImageWidth: 2019,
    darkImageHeight: 779,
    imageKeyPrefix: 'bg-shepherd-flock',
  },
  {
    id: 'munaqiya-camel',
    badge: 'من موروثنا إلى مستقبلنا',
    title: 'مِرباح — المنصة السعودية للثروة الحيوانية',
    accent: 'سوم مباشر وموثّق مع فحص السلالات والأوزان',
    description:
      'حلالك إرثك: أعرض مواشيك بمواصفات موثقة وتواصل مباشرة مع المربين والمشترين في كافة مناطق المملكة بكل ثقة وشفافية.',
    imageSrc: HERO_CAMEL_LIGHT_SRC,
    imageWidth: 2103,
    imageHeight: 748,
    darkImageSrc: HERO_CAMEL_SUNSET_SRC,
    darkImageWidth: 2005,
    darkImageHeight: 784,
    imageKeyPrefix: 'bg-camel',
  },
];

const HERO_COPY_SLIDES_EN: HeroCopySlide[] = [
  {
    id: 'marketplace',
    badge: 'Your digital destination for authentic livestock breeds in Saudi Arabia',
    title: 'Saudi Livestock Market',
    accent: 'Authentic breeds with easier selection',
    description:
      'Discover the best livestock and authentic breeds, and connect directly with breeders across all regions of the Kingdom.',
    imageSrc: HERO_SHEPHERD_FLOCK_LIGHT_SRC,
    imageWidth: 2018,
    imageHeight: 779,
    darkImageSrc: HERO_SHEPHERD_FLOCK_SUNSET_SRC,
    darkImageWidth: 2019,
    darkImageHeight: 779,
    imageKeyPrefix: 'bg-shepherd-flock',
  },
  {
    id: 'munaqiya-camel',
    badge: 'From Our Heritage to Our Future',
    title: 'Mirbah — Saudi Livestock Platform',
    accent: 'Verified direct bidding, pure breeds & clear specs',
    description:
      'Showcase your herd with verified specs and connect directly with trusted breeders and serious buyers across Saudi Arabia.',
    imageSrc: HERO_CAMEL_LIGHT_SRC,
    imageWidth: 2103,
    imageHeight: 748,
    darkImageSrc: HERO_CAMEL_SUNSET_SRC,
    darkImageWidth: 2005,
    darkImageHeight: 784,
    imageKeyPrefix: 'bg-camel',
  },
];

export function HeroSearch({
  theme,
  onBrowseAll,
  onAddListing,
}: HeroSearchProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [domIsDark, setDomIsDark] = useState<boolean>(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const { lang, isEn, dir } = useI18n();
  const { config: siteConfig } = useSiteCustomization();
  const DirArrow = isEn ? ArrowRight : ArrowLeft;
  const isDark = theme ? theme === 'dark' : domIsDark;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const syncFromDom = () => setDomIsDark(root.classList.contains('dark'));
    syncFromDom();
    const observer = new MutationObserver(syncFromDom);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const slides = useMemo<HeroCopySlide[]>(() => {
    if (isEn) return HERO_COPY_SLIDES_EN;
    const first = siteConfig.hero.slides[0];
    const second = siteConfig.hero.slides[1];
    return [
      {
        ...HERO_COPY_SLIDES_AR[0],
        ...(first
          ? {
              id: first.id || HERO_COPY_SLIDES_AR[0].id,
              badge: first.badgeAr || HERO_COPY_SLIDES_AR[0].badge,
              title: first.titleAr || HERO_COPY_SLIDES_AR[0].title,
              accent: first.accentAr || HERO_COPY_SLIDES_AR[0].accent,
              description: first.descriptionAr || HERO_COPY_SLIDES_AR[0].description,
            }
          : {}),
      },
      {
        ...HERO_COPY_SLIDES_AR[1],
        title: second?.titleAr
          ? `مِرباح — ${second.titleAr}`
          : HERO_COPY_SLIDES_AR[1].title,
        accent: second?.accentAr || HERO_COPY_SLIDES_AR[1].accent,
        description: second?.descriptionAr || HERO_COPY_SLIDES_AR[1].description,
      },
    ];
  }, [isEn, siteConfig.hero.slides]);

  const slideCount = slides.length;
  const safeSlide = ((activeSlide % slideCount) + slideCount) % slideCount;

  useEffect(() => {
    setActiveSlide(0);
  }, [lang]);

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveSlide((prev) => stepHeroSlide(prev, slideCount, 'next'));
    }, HERO_AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [slideCount, isPaused, safeSlide]);

  const goToSlide = (index: number) => {
    setActiveSlide(((index % slideCount) + slideCount) % slideCount);
  };

  const handleStep = (direction: 'next' | 'prev') => {
    setActiveSlide((prev) => stepHeroSlide(prev, slideCount, direction));
  };

  const handleHeroKeyDown = (e: React.KeyboardEvent) => {
    const action = resolveHeroKeyAction(e.key, dir);
    if (!action) return;
    e.preventDefault();
    if (action === 'next') goToSlide(stepHeroSlide(safeSlide, slideCount, 'next'));
    else if (action === 'prev') goToSlide(stepHeroSlide(safeSlide, slideCount, 'prev'));
    else if (action === 'first') goToSlide(0);
    else if (action === 'last') goToSlide(slideCount - 1);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;
    const swipe = resolveHeroSwipeDirection(touch.clientX - start.x, touch.clientY - start.y);
    if (!swipe) return;
    goToSlide(stepHeroSlide(safeSlide, slideCount, swipe));
  };

  const browseLabel = isEn ? 'Browse Listings' : siteConfig.hero.secondaryCtaAr || 'تصفح السوق';
  const addLabel = isEn ? 'Add your listing' : siteConfig.hero.primaryCtaAr || 'أضف إعلان حلالك';

  return (
    <div className="bg-[var(--color-canvas)] transition-colors">
      <section
        aria-label={isEn ? 'Saudi Livestock Market' : 'سوق المواشي السعودية'}
        data-testid="home-hero-carousel"
        className="relative isolate overflow-hidden bg-[#1B1209] transition-colors"
        style={{ ['--hero-autoplay-ms' as string]: `${HERO_AUTOPLAY_INTERVAL_MS}ms` }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsPaused(false);
          }
        }}
        onKeyDown={handleHeroKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative min-h-[345px] sm:min-h-[395px] lg:h-[clamp(400px,31vw,465px)] w-full">
          {slides.map((slide, index) => {
            const isActive = safeSlide === index;
            const HeadingTag = index === 0 ? 'h1' : 'h2';

            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 bg-[#1B1209] transition-opacity duration-700 ease-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                }`}
              >
                {/* Full-width panoramic desert livestock backdrop (bright light-mode default, golden-sunset dark mode) */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <img
                    key={`${slide.imageKeyPrefix}-${isDark ? 'dark' : 'light'}`}
                    src={isDark ? slide.darkImageSrc : slide.imageSrc}
                    alt=""
                    width={isDark ? slide.darkImageWidth : slide.imageWidth}
                    height={isDark ? slide.darkImageHeight : slide.imageHeight}
                    decoding={index === 0 ? 'sync' : 'async'}
                    fetchPriority={index === 0 ? 'high' : 'low'}
                    className={`absolute inset-0 h-full w-full object-cover brightness-[1.03] contrast-[1.05] saturate-[1.07] ${
                      dir === 'rtl' ? 'object-[left_20%]' : 'object-[right_20%] -scale-x-100'
                    }`}
                  />

                  {/* Subtle warm sunset rim glow */}
                  <div
                    className={`pointer-events-none absolute -top-24 h-[420px] w-[420px] rounded-full opacity-70 blur-3xl mix-blend-screen ${
                      dir === 'rtl' ? '-left-16' : '-right-16'
                    }`}
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,212,135,0.45) 0%, rgba(236,169,74,0.18) 45%, transparent 74%)',
                    }}
                  />

                  {/* Static warm golden sunbeam accent across the sky */}
                  <div
                    className={`pointer-events-none absolute -top-20 h-[140%] w-[260px] -rotate-12 opacity-40 blur-2xl mix-blend-screen ${
                      dir === 'rtl' ? 'left-[14%]' : 'right-[14%]'
                    }`}
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,222,162,0.34) 0%, rgba(242,181,88,0.12) 55%, transparent 100%)',
                    }}
                  />

                  {/* Soft warm amber-espresso readability gradient keeping sky & livestock visible */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        dir === 'rtl'
                          ? 'linear-gradient(to right, rgba(22,14,7,0.03) 0%, rgba(24,15,8,0.22) 42%, rgba(20,12,6,0.70) 68%, rgba(16,10,5,0.88) 100%)'
                          : 'linear-gradient(to left, rgba(22,14,7,0.03) 0%, rgba(24,15,8,0.22) 42%, rgba(20,12,6,0.70) 68%, rgba(16,10,5,0.88) 100%)',
                    }}
                  />

                  {/* Mobile readability boost over full-bleed photo */}
                  <div className="sm:hidden absolute inset-0 bg-[#140D07]/45" />

                  {/* Subtle bottom golden-shadow edge & top rim highlight */}
                  <div className="absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-[#160F08]/75 via-[#160F08]/20 to-transparent" />
                  <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#F6D38D]/45 to-transparent" />
                </div>

                {/* Right-Aligned (RTL) / Start-Aligned Content Block */}
                <div className="relative z-10 mx-auto flex h-full min-h-[345px] w-full max-w-[1280px] items-center px-5 pb-11 pt-6 sm:min-h-[395px] sm:px-8 sm:pb-12 sm:pt-7 lg:min-h-0 lg:px-10">
                  <div
                    key={isActive ? `copy-${index}-${safeSlide}` : `copy-${index}-hidden`}
                    className={`w-full max-w-[560px] text-start ${
                      isActive ? 'mirbah-hero-headline-enter' : ''
                    }`}
                    aria-live={isActive ? 'polite' : undefined}
                    data-testid={isActive ? 'home-hero-slide-copy' : undefined}
                    data-slide-id={isActive ? slide.id : undefined}
                  >
                    {/* Kicker + Gold Rule Divider */}
                    <div className="mb-2.5 flex items-center gap-3.5 max-w-full">
                      <span className="font-display text-[15px] sm:text-[18px] font-bold text-[#F3D393] tracking-wide truncate sm:whitespace-nowrap drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                        {slide.badge}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-[1.5px] flex-1 max-w-[110px] shrink-0 bg-gradient-to-l rtl:bg-gradient-to-l ltr:bg-gradient-to-r from-[#E6BD6E]/80 to-transparent"
                      />
                    </div>

                    {/* Editorial Display Headline */}
                    <HeadingTag className="font-display text-[26px] sm:text-[34px] lg:text-[39px] font-black leading-[1.2] text-[#F8DFAA] drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]">
                      {slide.title}
                    </HeadingTag>

                    <p className="mt-1.5 font-display text-[17px] sm:text-[21px] font-extrabold leading-[1.35] text-[#FFF9EE] drop-shadow-[0_2px_10px_rgba(0,0,0,0.68)]">
                      {slide.accent}
                    </p>

                    <p className="mt-2.5 max-w-[500px] text-[13.5px] sm:text-[15px] leading-[1.75] text-[#FDF6EA]/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.82)]">
                      {slide.description}
                    </p>

                    {/* Gold + Ghost CTAs */}
                    <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => onAddListing?.()}
                        className="inline-flex h-[42px] sm:h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#E0B76E] to-[#BF8E40] hover:from-[#ECC580] hover:to-[#CE9D4E] px-5 sm:px-7 text-[14px] sm:text-[15px] font-extrabold text-[#16100A] shadow-[0_10px_26px_-8px_rgba(224,183,110,0.62)] transition-all cursor-pointer"
                      >
                        <span>{addLabel}</span>
                        <span className="text-[16px] leading-none font-black" aria-hidden="true">
                          +
                        </span>
                      </button>

                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={onBrowseAll}
                        className="inline-flex h-[42px] sm:h-[46px] items-center justify-center gap-2 rounded-xl border border-[#F3D393]/55 bg-black/25 hover:bg-black/40 backdrop-blur-sm px-5 sm:px-6 text-[14px] sm:text-[15px] font-bold text-[#FFF9EE] transition-colors cursor-pointer"
                      >
                        <span>{browseLabel}</span>
                        <DirArrow size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Edge Stepper Arrows (Desktop/Tablet) */}
          <button
            type="button"
            onClick={() => handleStep('prev')}
            aria-label={isEn ? 'Previous banner' : 'البانر السابق'}
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full absolute top-1/2 -translate-y-1/2 start-3 lg:start-5 z-20 transition-all cursor-pointer border bg-black/45 hover:bg-black/65 border-[#DFC082]/35 text-[#F7F4EE] shadow-sm backdrop-blur-xs"
          >
            {dir === 'rtl' ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          <button
            type="button"
            onClick={() => handleStep('next')}
            aria-label={isEn ? 'Next banner' : 'البانر التالي'}
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full absolute top-1/2 -translate-y-1/2 end-3 lg:end-5 z-20 transition-all cursor-pointer border bg-black/45 hover:bg-black/65 border-[#DFC082]/35 text-[#F7F4EE] shadow-sm backdrop-blur-xs"
          >
            {dir === 'rtl' ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>

          {/* Bottom Slide Switcher Pills with Gold Autoplay Progress */}
          <div
            role="tablist"
            aria-label={isEn ? 'Hero banners' : 'شرائح البانر الرئيسي'}
            className="absolute bottom-3 inset-x-0 z-20 flex items-center justify-center gap-2 px-4"
          >
            {slides.map((slide, index) => {
              const selected = index === safeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={
                    isEn
                      ? `Show banner ${index + 1}`
                      : `عرض البانر ${index + 1}`
                  }
                  onClick={() => goToSlide(index)}
                  className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 cursor-pointer ${
                    selected
                      ? 'w-10 bg-[#C79A54]/30 ring-1 ring-[#C79A54]/60'
                      : 'w-4 bg-white/35 hover:bg-white/60'
                  }`}
                >
                  {selected && (
                    <span
                      key={`progress-${safeSlide}-${isPaused ? 'p' : 'r'}`}
                      className={`absolute inset-0 rounded-full bg-[#C79A54] ${
                        isPaused ? 'w-full' : 'hero-progress-bar'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
