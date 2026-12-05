import { useEffect, useRef, useState } from 'react';
import {
  BadgePercent,
  Bell,
  BellRing,
  BookOpen,
  Calculator,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  CreditCard,
  Crown,
  Globe,
  Heart,
  HelpCircle,
  LayoutGrid,
  LogOut,
  MapPin,
  MessageCircle,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Sun,
  Tag,
  ThumbsUp,
  TrendingUp,
  User as UserIcon,
  UserCircle,
  UserRound,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import type { AppNotification, User } from '../types/marketplace';
import { api, type SiteSearchResult } from '../lib/api';
import { formatRelativeArabicTime } from '../lib/format';
import { LANGUAGE_OPTIONS, useI18n } from '../lib/i18n';
import { useSiteCustomization } from '../lib/site-customization-context';
import type { DirectoryFilters } from '../lib/listing-search';
import { getRoleAwareNavItems } from '../lib/marketplace-helpers';
import type { AuthMode, DashboardTab, PageView } from '../lib/router';
import { OCCASION_BY_SLUG, type OccasionSlug } from '../lib/occasions';
import {
  SAUDI_CATEGORY_TREE,
  getSaudiCategoryText,
} from '../lib/saudi-categories';
import { MedallionLivestockIcon } from './HomeCategoriesSection';

const ALL_MAIN_CATEGORY_IDS = new Set([
  'cat_sheep',
  'cat_goats',
  'cat_camels',
  'cat_cattle',
  'cat_breeding',
]);

export type { PageView };

interface HeaderProps {
  currentPage: PageView;
  activeDashboardTab?: DashboardTab | null;
  activeListingFilters?: Partial<DirectoryFilters>;
  onNavigate: (
    page: PageView,
    options?: {
      authMode?: AuthMode;
      dashboardTab?: DashboardTab;
      hash?: string;
      listingId?: string | null;
      sellerId?: string | null;
      listingFilters?: Partial<DirectoryFilters>;
      occasionSlug?: OccasionSlug | null;
    }
  ) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  notifications: AppNotification[];
  onOpenNotification: (notification: AppNotification) => void;
  onMarkAllNotificationsRead: () => void;
  unreadMessagesCount?: number;
  currentUser: User | null;
  onLogout: () => void;
}

function getUserInitials(name: string | undefined): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 1);
  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`;
}

type EditorialMegaMenuKey = 'listings' | 'breeders' | 'services' | 'about';
type MegaMenuKey = 'categories' | EditorialMegaMenuKey;

interface MegaNavTarget {
  page: PageView;
  hash?: string;
  dashboardTab?: DashboardTab;
  listingFilters?: Partial<DirectoryFilters>;
  occasionSlug?: OccasionSlug | null;
}

interface MegaMenuItem extends MegaNavTarget {
  key: string;
  labelAr: string;
  labelEn: string;
}

interface MegaMenuTab extends MegaNavTarget {
  id: string;
  nameAr: string;
  nameEn: string;
  image?: string;
  items: MegaMenuItem[];
}

interface MegaMenuFeature extends MegaNavTarget {
  eyebrowAr: string;
  eyebrowEn: string;
  titleAr: string;
  titleEn: string;
  textAr: string;
  textEn: string;
  ctaAr: string;
  ctaEn: string;
}

interface MegaMenuConfig {
  key: MegaMenuKey;
  id: string;
  labelAr: string;
  labelEn: string;
  primaryPage: PageView;
  allPrefixAr?: string;
  allPrefixEn?: string;
  feature?: MegaMenuFeature;
  tabs: MegaMenuTab[];
}

const CATEGORY_TAB_IMAGES: Record<string, string> = {
  cat_sheep: '/assets/aistudio/image_49b44baa.png',
  cat_goats: '/src/assets/images/breed_ardhi_goat_1794608169786.jpg',
  cat_camels: '/src/assets/images/cat_maghateer_camels_1795789306949.jpg',
  cat_cattle: '/src/assets/images/cat_dairy_cattle_1795789307147.jpg',
  cat_breeding: '/src/assets/images/hero_breeds_discovery_1795031278390.jpg',
};

function occasionMenuItem(slug: OccasionSlug): MegaMenuItem {
  const occasion = OCCASION_BY_SLUG[slug];
  return {
    key: `occ-${slug}`,
    labelAr: occasion.navLabelAr,
    labelEn: occasion.navLabelEn,
    page: 'occasions',
    occasionSlug: slug,
  };
}

const EDITORIAL_MENUS: Record<EditorialMegaMenuKey, MegaMenuConfig> = {
  listings: {
    key: 'listings',
    id: 'drop-listings',
    labelAr: 'الإعلانات',
    labelEn: 'Listings',
    primaryPage: 'listings',
    feature: {
      eyebrowAr: 'السوق المباشر',
      eyebrowEn: 'Marketplace',
      titleAr: 'إعلانات المواشي',
      titleEn: 'Livestock Listings',
      textAr: 'تصفح الإعلانات حسب الغرض أو الموسم.',
      textEn: 'Browse listings by purpose or season.',
      ctaAr: 'جميع الإعلانات',
      ctaEn: 'All Listings',
      page: 'listings',
    },
    tabs: [
      {
        id: 'purpose',
        nameAr: 'حسب الغرض',
        nameEn: 'Browse by Purpose',
        page: 'listings',
        items: [
          {
            key: 'all-listings',
            labelAr: 'جميع الإعلانات المتاحة',
            labelEn: 'All Active Listings',
            page: 'listings',
          },
          {
            key: 'slaughter-purpose',
            labelAr: 'ذبائح وهرفي للولائم',
            labelEn: 'Slaughter & Feasts',
            page: 'listings',
            listingFilters: { subCategoryId: 'sub_slaughter' },
          },
          {
            key: 'breeding-purpose',
            labelAr: 'مواشي للتربية والإنتاج',
            labelEn: 'Breeding & Herd Stock',
            page: 'listings',
            listingFilters: { subCategoryId: 'sub_breeding' },
          },
          {
            key: 'show-purpose',
            labelAr: 'فحول وإعلانات الصنف',
            labelEn: 'Show & Pedigree Sires',
            page: 'listings',
            listingFilters: { subCategoryId: 'sub_show' },
          },
        ],
      },
      {
        id: 'seasons',
        nameAr: 'المناسبات والمواسم',
        nameEn: 'Occasions & Seasons',
        page: 'occasions',
        occasionSlug: null,
        items: [
          occasionMenuItem('ramadan-eid'),
          occasionMenuItem('aqiqa'),
          occasionMenuItem('hospitality'),
          {
            key: 'all-occasions',
            labelAr: 'جميع المناسبات والمواسم',
            labelEn: 'All Occasions & Seasons',
            page: 'occasions',
            occasionSlug: null,
          },
        ],
      },
      {
        id: 'quick',
        nameAr: 'تصفح سريع',
        nameEn: 'Quick Discovery',
        page: 'listings',
        listingFilters: { verifiedOnly: true },
        items: [
          {
            key: 'verified-listings-shortcut',
            labelAr: 'إعلانات المربين الموثقين',
            labelEn: 'Verified Breeder Listings',
            page: 'listings',
            listingFilters: { verifiedOnly: true },
          },
          {
            key: 'breeds-prices-shortcut',
            labelAr: 'دليل السلالات والأسعار',
            labelEn: 'Breeds & Price Index',
            page: 'breeds',
          },
          {
            key: 'post-listing-shortcut',
            labelAr: 'نشر إعلان ماشية جديد',
            labelEn: 'Post a New Listing',
            page: 'add',
          },
        ],
      },
    ],
  },
  breeders: {
    key: 'breeders',
    id: 'drop-breeders',
    labelAr: 'المربون',
    labelEn: 'Breeders',
    primaryPage: 'breeders',
    feature: {
      eyebrowAr: 'المراحات السعودية',
      eyebrowEn: 'Saudi Ranches',
      titleAr: 'المربون الموثقون',
      titleEn: 'Verified Breeders',
      textAr: 'تقييمات المشترين وتخصصات السلالات.',
      textEn: 'Buyer ratings and breed specialties.',
      ctaAr: 'دليل المربين',
      ctaEn: 'Breeders Directory',
      page: 'breeders',
    },
    tabs: [
      {
        id: 'directory',
        nameAr: 'المربون والمراحات',
        nameEn: 'Breeders & Ranches',
        page: 'breeders',
        items: [
          {
            key: 'breeders-dir',
            labelAr: 'دليل المربين الكامل',
            labelEn: 'All Breeders Directory',
            page: 'breeders',
          },
          {
            key: 'breeders-verified',
            labelAr: 'إعلانات المربين الموثقين',
            labelEn: 'Verified Ranch Listings',
            page: 'listings',
            listingFilters: { verifiedOnly: true },
          },
          {
            key: 'breeder-verify-request',
            labelAr: 'توثيق حساب المربي',
            labelEn: 'Verify Breeder Account',
            page: 'dashboard',
            dashboardTab: 'profile',
          },
        ],
      },
      {
        id: 'specialties',
        nameAr: 'تخصصات السلالات',
        nameEn: 'Breed Specialties',
        page: 'listings',
        listingFilters: { categoryId: 'cat_sheep' },
        items: [
          {
            key: 'breeders-naimi',
            labelAr: 'مربو النعيمي والنجدي',
            labelEn: 'Naimi & Najdi Breeders',
            page: 'listings',
            listingFilters: { categoryId: 'cat_sheep' },
          },
          {
            key: 'breeders-goats',
            labelAr: 'مربو الماعز العارضي',
            labelEn: 'Ardhi Goat Breeders',
            page: 'listings',
            listingFilters: { categoryId: 'cat_goats', breedId: 'brd_ardhi' },
          },
          {
            key: 'breeders-camels',
            labelAr: 'مراحات الإبل والأبقار',
            labelEn: 'Camel & Cattle Ranches',
            page: 'listings',
            listingFilters: { categoryId: 'cat_camels' },
          },
        ],
      },
    ],
  },
  services: {
    key: 'services',
    id: 'drop-services',
    labelAr: 'أدواتنا',
    labelEn: 'Our Tools',
    primaryPage: 'services',
    feature: {
      eyebrowAr: 'الأدوات والخدمات',
      eyebrowEn: 'Tools & Services',
      titleAr: 'الحاسبات والخدمات',
      titleEn: 'Smart Calculators',
      textAr: 'تقدير الأوزان والولائم والنقل والأعلاف.',
      textEn: 'Weights, feasts, transport, and feed.',
      ctaAr: 'مركز الأدوات',
      ctaEn: 'All Tools',
      page: 'services',
    },
    tabs: [
      {
        id: 'estimators',
        nameAr: 'حاسبات التقدير',
        nameEn: 'Estimators',
        page: 'services',
        items: [
          {
            key: 'feast',
            labelAr: 'حاسبة الولائم الذكية',
            labelEn: 'Feast Calculator',
            page: 'feast',
          },
          {
            key: 'weights',
            labelAr: 'حاسبة الوزن والتصافي',
            labelEn: 'Weight & Yield',
            page: 'weights',
          },
          {
            key: 'gestation',
            labelAr: 'حاسبة الحمل والولادة',
            labelEn: 'Gestation Calculator',
            page: 'gestation',
          },
        ],
      },
      {
        id: 'logistics',
        nameAr: 'النقل والأعلاف والرسوم',
        nameEn: 'Transport, Feed & Fees',
        page: 'transport',
        items: [
          {
            key: 'transport',
            labelAr: 'حاسبة تكلفة النقل',
            labelEn: 'Transport Estimator',
            page: 'transport',
          },
          {
            key: 'feed',
            labelAr: 'مخطط الأعلاف والقطيع',
            labelEn: 'Herd & Feed Planner',
            page: 'feed',
          },
          {
            key: 'commission-calc',
            labelAr: 'حاسبة وسداد الرسوم',
            labelEn: 'Fee & IBAN Payment',
            page: 'commission',
          },
        ],
      },
      {
        id: 'support',
        nameAr: 'الأسعار والخدمات',
        nameEn: 'Prices & Support',
        page: 'breeds',
        items: [
          {
            key: 'breeds-guide-link',
            labelAr: 'مؤشر الأسعار الموسمي',
            labelEn: 'Seasonal Price Index',
            page: 'breeds',
          },
          {
            key: 'services-hub',
            labelAr: 'طلب خدمات مساندة',
            labelEn: 'Request Support Services',
            page: 'services',
            hash: 'service-request',
          },
          {
            key: 'pricing-link',
            labelAr: 'باقات المنصة',
            labelEn: 'Platform Packages',
            page: 'pricing',
          },
        ],
      },
    ],
  },
  about: {
    key: 'about',
    id: 'drop-about',
    labelAr: 'من نحن',
    labelEn: 'About Us',
    primaryPage: 'about',
    feature: {
      eyebrowAr: 'عن مِرباح',
      eyebrowEn: 'Platform',
      titleAr: 'منصة مِرباح السعودية',
      titleEn: 'Mirbah Marketplace',
      textAr: 'آلية البيع الآمن والدعم وضوابط النشر.',
      textEn: 'Safe trading, help center, and policies.',
      ctaAr: 'عن مِرباح',
      ctaEn: 'About Mirbah',
      page: 'about',
    },
    tabs: [
      {
        id: 'platform',
        nameAr: 'عن المنصة وآلية السوق',
        nameEn: 'Platform & Workflow',
        page: 'about',
        items: [
          {
            key: 'about-page',
            labelAr: 'عن مِرباح',
            labelEn: 'About Mirbah',
            page: 'about',
          },
          {
            key: 'how',
            labelAr: 'كيف يعمل السوق؟',
            labelEn: 'How It Works',
            page: 'how',
          },
        ],
      },
      {
        id: 'support',
        nameAr: 'الدعم وضوابط النشر',
        nameEn: 'Support & Guidelines',
        page: 'help',
        items: [
          {
            key: 'help',
            labelAr: 'مركز المساعدة والأسئلة',
            labelEn: 'Help Center & FAQ',
            page: 'help',
          },
          {
            key: 'rules',
            labelAr: 'شروط النشر والسياسات',
            labelEn: 'Listing Rules & Policies',
            page: 'rules',
          },
          {
            key: 'privacy',
            labelAr: 'سياسة الخصوصية',
            labelEn: 'Privacy Policy',
            page: 'privacy',
          },
        ],
      },
    ],
  },
};

export function Header({
  currentPage,
  activeDashboardTab,
  activeListingFilters,
  onNavigate,
  theme,
  onToggleTheme,
  notifications,
  onOpenNotification,
  onMarkAllNotificationsRead,
  unreadMessagesCount = 0,
  currentUser,
  onLogout,
}: HeaderProps) {
  const { lang, dir, setLanguage, t } = useI18n();
  const { config: siteConfig } = useSiteCustomization();
  const isEn = lang === 'en';

  const [openMenu, setOpenMenu] = useState<MegaMenuKey | null>(null);
  const [activeTabs, setActiveTabs] = useState<Record<MegaMenuKey, string>>({
    categories: 'cat_sheep',
    listings: 'purpose',
    breeders: 'directory',
    services: 'estimators',
    about: 'platform',
  });
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [mobileExpandedCategoryId, setMobileExpandedCategoryId] = useState<string | null>(null);
  const [mobileExpandedMenu, setMobileExpandedMenu] = useState<MegaMenuKey | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<SiteSearchResult | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchSeqRef = useRef(0);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);
  const accountContainerRef = useRef<HTMLDivElement | null>(null);
  const langContainerRef = useRef<HTMLDivElement | null>(null);
  const menuPinnedRef = useRef(false);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>('mouse');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const roleNavItems = getRoleAwareNavItems(currentUser?.role ?? null);
  const hasAdminNav = roleNavItems.some((item) => item.page === 'admin');
  const userInitials = getUserInitials(currentUser?.name);

  const formatRoleLabel = (role: User['role']) => {
    if (role === 'admin') return t.roleAdmin;
    return t.roleMemberShort;
  };

  const userTierLabel =
    currentUser?.role === 'admin'
      ? isEn
        ? 'Admin'
        : 'مشرف'
      : t.tierBaseLabel;

  const accountMenuItems: Array<{
    key: string;
    label: string;
    dashboardTab: DashboardTab;
    page?: PageView;
    icon: typeof UserIcon;
    iconColorClass: string;
    iconBoxClass?: string;
    badge?: number;
  }> = currentUser
    ? [
        {
          key: 'profile',
          label: t.menuProfile,
          dashboardTab: 'profile',
          icon: UserCircle,
          iconColorClass: 'text-[#6E6254] dark:text-[#C9BFB2]',
        },
        {
          key: 'command',
          label: t.menuCommandCenter,
          dashboardTab: 'command',
          icon: Crown,
          iconColorClass: 'text-[#B0883E] dark:text-[#D4AA68]',
        },
        {
          key: 'my-listings',
          label: t.menuSellerDashboard,
          dashboardTab: 'my-listings',
          icon: Store,
          iconColorClass: 'text-[#16A34A] dark:text-emerald-400',
        },
        {
          key: 'analytics',
          label: t.menuReports,
          dashboardTab: 'analytics',
          icon: TrendingUp,
          iconColorClass: 'text-[#0284C7] dark:text-sky-400',
          iconBoxClass: 'bg-[#E0F2FE] dark:bg-sky-950/60 border border-[#BAE6FD] dark:border-sky-800/60',
        },
        {
          key: 'messages',
          label: isEn ? 'Private Messages' : 'الرسائل الخاصة',
          dashboardTab: 'messages',
          page: 'messages',
          icon: MessageCircle,
          iconColorClass: 'text-[#C79A54] dark:text-[#D4AA68]',
          badge: unreadMessagesCount,
        },
        {
          key: 'subscription',
          label: `${t.menuSubscriptionShort} (${userTierLabel})`,
          dashboardTab: 'subscription',
          icon: Crown,
          iconColorClass: 'text-[#B0883E] dark:text-[#D4AA68]',
        },
        ...(hasAdminNav
          ? [
              {
                key: 'admin',
                label: isEn ? 'Admin Control Portal' : 'لوحة الإدارة',
                dashboardTab: 'admin' as DashboardTab,
                page: 'admin' as PageView,
                icon: ShieldCheck,
                iconColorClass: 'text-[#16A34A] dark:text-emerald-400',
              },
            ]
          : []),
      ]
    : [];

  const cancelHoverClose = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const dismissDesktopMenu = () => {
    cancelHoverClose();
    menuPinnedRef.current = false;
    setOpenMenu(null);
  };

  const closeAll = () => {
    dismissDesktopMenu();
    setMobileCategoriesOpen(false);
    setMobileExpandedCategoryId(null);
    setMobileExpandedMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
    setNotifOpen(false);
    setAccountOpen(false);
    setLangOpen(false);
  };

  const handleNav = (
    page: PageView,
    options?: {
      authMode?: AuthMode;
      dashboardTab?: DashboardTab;
      hash?: string;
      listingId?: string | null;
      sellerId?: string | null;
      listingFilters?: Partial<DirectoryFilters>;
      occasionSlug?: OccasionSlug | null;
    }
  ) => {
    if (page === 'dashboard' && !currentUser) {
      onNavigate('login', { authMode: 'login' });
      closeAll();
      return;
    }
    onNavigate(page, options);
    closeAll();
  };

  useEffect(() => {
    if (!currentUser) {
      setNotifOpen(false);
      setAccountOpen(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (searchOpen) {
      window.requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!searchOpen || !trimmed) {
      setSearchLoading(false);
      setSearchResults(null);
      return;
    }

    const seq = ++searchSeqRef.current;
    const controller = new AbortController();
    setSearchLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const res = await api.searchSite(trimmed, { signal: controller.signal });
        if (searchSeqRef.current === seq) {
          setSearchResults(res);
          setSearchLoading(false);
        }
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
        if (searchSeqRef.current === seq) {
          setSearchResults(null);
          setSearchLoading(false);
        }
      }
    }, 160);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchOpen, searchQuery]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleDocumentPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (headerRef.current && !headerRef.current.contains(target)) {
        menuPinnedRef.current = false;
        setOpenMenu(null);
        setMobileOpen(false);
        setSearchOpen(false);
        setNotifOpen(false);
        setAccountOpen(false);
        setLangOpen(false);
        return;
      }
      if (notifContainerRef.current && !notifContainerRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (accountContainerRef.current && !accountContainerRef.current.contains(target)) {
        setAccountOpen(false);
      }
      if (langContainerRef.current && !langContainerRef.current.contains(target)) {
        setLangOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAll();
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 1080) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleDocumentPointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      cancelHoverClose();
      document.removeEventListener('mousedown', handleDocumentPointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const hasCategoryFilter = Boolean(
    activeListingFilters?.categoryId || activeListingFilters?.breedId
  );

  const isMenuActive = (key: MegaMenuKey) => {
    if (key === 'categories') {
      return (currentPage === 'listings' && hasCategoryFilter) || currentPage === 'breeds';
    }
    if (key === 'listings') {
      return (
        (currentPage === 'listings' && !hasCategoryFilter) ||
        currentPage === 'detail' ||
        currentPage === 'occasions'
      );
    }
    if (key === 'breeders') {
      return currentPage === 'breeders' || currentPage === 'seller';
    }
    if (key === 'services') {
      return (
        currentPage === 'services' ||
        currentPage === 'commission' ||
        currentPage === 'weights' ||
        currentPage === 'gestation' ||
        currentPage === 'feast' ||
        currentPage === 'transport' ||
        currentPage === 'feed'
      );
    }
    if (key === 'about') {
      return (
        currentPage === 'about' ||
        currentPage === 'how' ||
        currentPage === 'help' ||
        currentPage === 'rules' ||
        currentPage === 'privacy' ||
        currentPage === 'terms'
      );
    }
    return false;
  };

  const desktopCategories = SAUDI_CATEGORY_TREE.filter((cat) =>
    ALL_MAIN_CATEGORY_IDS.has(cat.id)
  );

  const categoriesMenuConfig: MegaMenuConfig = {
    key: 'categories',
    id: 'drop-categories',
    labelAr: t.navCategories,
    labelEn: t.navCategories,
    primaryPage: 'listings',
    allPrefixAr: 'عرض كل إعلانات ',
    allPrefixEn: 'View all ',
    tabs: desktopCategories.map((cat) => ({
      id: cat.id,
      nameAr: cat.nameAr,
      nameEn: cat.nameEn,
      image: CATEGORY_TAB_IMAGES[cat.id],
      page: 'listings' as PageView,
      listingFilters: cat.filterPatch,
      items: cat.subBranches
        .filter((sub) => !sub.isViewAll)
        .map((sub) => ({
          key: sub.id,
          labelAr: sub.nameAr,
          labelEn: sub.nameEn,
          page: 'listings' as PageView,
          listingFilters: sub.filterPatch,
        })),
    })),
  };

  const DirArrow = isEn ? ChevronRight : ChevronLeft;

  const setMenuActiveTab = (menuKey: MegaMenuKey, tabId: string) => {
    setActiveTabs((prev) => (prev[menuKey] === tabId ? prev : { ...prev, [menuKey]: tabId }));
  };

  const handleDesktopMenuHover = (key: MegaMenuKey) => {
    cancelHoverClose();
    if (typeof window !== 'undefined' && window.innerWidth > 1080) {
      if (menuPinnedRef.current && openMenu === key) return;
      menuPinnedRef.current = false;
      setOpenMenu(key);
      setNotifOpen(false);
      setAccountOpen(false);
      setLangOpen(false);
    }
  };

  const scheduleHoverClose = (key?: MegaMenuKey) => {
    if (menuPinnedRef.current) return;
    cancelHoverClose();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setOpenMenu((prev) => {
        if (!key || prev === key) return null;
        return prev;
      });
      hoverCloseTimerRef.current = null;
    }, 160);
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    key: MegaMenuKey,
    menuId: string
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      cancelHoverClose();
      menuPinnedRef.current = true;
      setOpenMenu(key);
      window.requestAnimationFrame(() => {
        const panel = document.getElementById(menuId);
        const firstFocusable = panel?.querySelector<HTMLElement>(
          '.mm__tab, .mm__item, .mm__all, .mm__cta, button'
        );
        firstFocusable?.focus();
      });
    } else if (event.key === 'Escape') {
      dismissDesktopMenu();
    }
  };

  const handleDesktopMenuClick = (menu: MegaMenuConfig) => {
    if (lastPointerTypeRef.current === 'touch') {
      cancelHoverClose();
      if (openMenu !== menu.key) {
        menuPinnedRef.current = true;
        setOpenMenu(menu.key);
        setNotifOpen(false);
        setAccountOpen(false);
        setLangOpen(false);
        return;
      }
    }
    if (menu.key === 'categories') {
      cancelHoverClose();
      setNotifOpen(false);
      setAccountOpen(false);
      setLangOpen(false);
      setSearchOpen(false);
      setOpenMenu((prev) => {
        const next = prev === 'categories' && menuPinnedRef.current ? null : 'categories';
        menuPinnedRef.current = next === 'categories';
        return next;
      });
      return;
    }
    handleNav(menu.primaryPage);
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (
      trimmed &&
      searchResults &&
      searchResults.query === trimmed &&
      searchResults.listings.length === 0
    ) {
      if (searchResults.catalog[0]) {
        const cat = searchResults.catalog[0];
        handleNav(cat.page as PageView, {
          listingFilters: cat.listingFilters as Partial<DirectoryFilters> | undefined,
          occasionSlug: (cat.occasionSlug as OccasionSlug | undefined) || undefined,
        });
        setSearchQuery('');
        return;
      }
      if (searchResults.breeders[0]) {
        handleNav('seller', { sellerId: searchResults.breeders[0].userId });
        setSearchQuery('');
        return;
      }
      if (searchResults.resources[0]) {
        handleNav(searchResults.resources[0].page as PageView);
        setSearchQuery('');
        return;
      }
    }
    handleNav('listings', {
      listingFilters: trimmed ? { q: trimmed } : undefined,
    });
    setSearchQuery('');
  };

  const renderTabbedMegaMenu = (menu: MegaMenuConfig, triggerId?: string) => {
    const isOpen = openMenu === menu.key;
    const isActive = isMenuActive(menu.key);
    const activeTab =
      menu.tabs.find((tab) => tab.id === activeTabs[menu.key]) || menu.tabs[0];
    const activeTabName = isEn ? activeTab.nameEn : activeTab.nameAr;
    const hasAllLink = Boolean(menu.allPrefixAr);
    const showVisualImage = Boolean(
      activeTab.image && !failedImages[`${menu.key}:${activeTab.id}`]
    );

    return (
      <div
        key={menu.key}
        className={`mm ${isOpen ? 'open' : ''}`}
        dir={dir}
        onPointerEnter={(e) => {
          lastPointerTypeRef.current = e.pointerType || 'mouse';
          if (e.pointerType !== 'touch') {
            handleDesktopMenuHover(menu.key);
          }
        }}
        onMouseEnter={() => handleDesktopMenuHover(menu.key)}
        onMouseLeave={() => scheduleHoverClose(menu.key)}
      >
        <button
          type="button"
          id={triggerId}
          aria-expanded={isOpen}
          aria-controls={menu.id}
          aria-current={
            menu.key !== 'categories' && currentPage === menu.primaryPage ? 'page' : undefined
          }
          onPointerDown={(e) => {
            lastPointerTypeRef.current = e.pointerType || 'mouse';
          }}
          onFocus={() => handleDesktopMenuHover(menu.key)}
          onKeyDown={(e) => handleTriggerKeyDown(e, menu.key, menu.id)}
          onClick={() => handleDesktopMenuClick(menu)}
          className={`mm__trigger ${isOpen ? 'is-open' : ''} ${isActive ? 'is-route-active' : ''}`}
        >
          <span>{isEn ? menu.labelEn : menu.labelAr}</span>
          <ChevronDown className="mm__chev" size={14} strokeWidth={2} aria-hidden="true" />
        </button>

        <nav
          id={menu.id}
          className="mm__panel"
          aria-label={isEn ? menu.labelEn : menu.labelAr}
          hidden={!isOpen}
          onMouseEnter={() => handleDesktopMenuHover(menu.key)}
          onMouseLeave={() => scheduleHoverClose(menu.key)}
        >
          <div className="mm__main">
            <ul className="mm__tabs">
              {menu.tabs.map((tab) => {
                const tabActive = tab.id === activeTab.id;
                const tabName = isEn ? tab.nameEn : tab.nameAr;
                return (
                  <li key={tab.id}>
                    <button
                      type="button"
                      className={`mm__tab ${tabActive ? 'is-active' : ''}`}
                      onMouseEnter={() => setMenuActiveTab(menu.key, tab.id)}
                      onFocus={() => setMenuActiveTab(menu.key, tab.id)}
                      onClick={() =>
                        handleNav(tab.page, {
                          hash: tab.hash,
                          dashboardTab: tab.dashboardTab,
                          listingFilters: tab.listingFilters,
                          occasionSlug: tab.occasionSlug,
                        })
                      }
                    >
                      <span>{tabName}</span>
                      <ChevronDown
                        className="mm__tab-arrow"
                        size={14}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mm__content">
              <header className="mm__head">
                <h3>{activeTabName}</h3>
                {hasAllLink && (
                  <button
                    type="button"
                    className="mm__all"
                    onClick={() =>
                      handleNav(activeTab.page, {
                        hash: activeTab.hash,
                        dashboardTab: activeTab.dashboardTab,
                        listingFilters: activeTab.listingFilters,
                        occasionSlug: activeTab.occasionSlug,
                      })
                    }
                  >
                    {isEn
                      ? `${menu.allPrefixEn || 'View all '}${activeTabName}`
                      : `${menu.allPrefixAr}${activeTabName}`}
                  </button>
                )}
              </header>

              <ul className="mm__grid">
                {activeTab.items.map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      className="mm__item"
                      onClick={() =>
                        handleNav(item.page, {
                          hash: item.hash,
                          dashboardTab: item.dashboardTab,
                          listingFilters: item.listingFilters,
                          occasionSlug: item.occasionSlug,
                        })
                      }
                    >
                      {isEn ? item.labelEn : item.labelAr}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {menu.feature ? (
            <aside className="mm__visual mm__visual--feature">
              <span className="mm__eyebrow">
                {isEn ? menu.feature.eyebrowEn : menu.feature.eyebrowAr}
              </span>
              <h3>{isEn ? menu.feature.titleEn : menu.feature.titleAr}</h3>
              <p>{isEn ? menu.feature.textEn : menu.feature.textAr}</p>
              <button
                type="button"
                className="mm__cta"
                onClick={() =>
                  handleNav(menu.feature!.page, {
                    hash: menu.feature!.hash,
                    listingFilters: menu.feature!.listingFilters,
                  })
                }
              >
                {isEn ? menu.feature.ctaEn : menu.feature.ctaAr}
              </button>
            </aside>
          ) : (
            <div className="mm__visual" aria-hidden="true">
              <span>{activeTabName}</span>
              {showVisualImage && (
                <img
                  src={activeTab.image}
                  alt=""
                  decoding="async"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [`${menu.key}:${activeTab.id}`]: true,
                    }))
                  }
                />
              )}
            </div>
          )}
        </nav>
      </div>
    );
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="mm__backdrop"
        hidden={openMenu === null}
        onClick={dismissDesktopMenu}
      />
      <header
        ref={headerRef}
        id="header"
        dir={dir}
        className={`souq-header ${openMenu !== null ? 'is-menu-open' : ''}`}
        onMouseLeave={() => scheduleHoverClose()}
      >
        <div className="souq-header-inner">
          {/* Refined Saudi Heritage Brand Lockup */}
          <button
            type="button"
            className="souq-brand"
            aria-label={isEn ? 'Mirbah - Home' : 'مِرباح - الرئيسية'}
            onClick={() => handleNav('home')}
          >
            <span className="souq-brand-mark" aria-hidden="true">
              <img
                src="/assets/aistudio/Golden_Livestock_Heritage_Emblem_ec8c3c44.png"
                alt=""
                width={1312}
                height={1199}
                decoding="async"
                className="h-full w-full object-cover object-[49.1%_50.4%] scale-[1.04]"
              />
            </span>
            <span className="souq-brand-copy">
              <span className="souq-brand-title">
                {isEn ? t.brandName : siteConfig.brand.nameAr || t.brandName}
              </span>
            </span>
          </button>

          <span className="souq-brand-divider" aria-hidden="true" />

          {/* Organized Saudi Marketplace Navigation */}
          <nav className="souq-desktop-nav" aria-label={t.navAriaLabel}>
            {/* 1. الرئيسية */}
            <button
              type="button"
              onClick={() => handleNav('home')}
              aria-current={currentPage === 'home' ? 'page' : undefined}
              className={`souq-nav-link ${currentPage === 'home' ? 'active' : ''}`}
            >
              {t.navHome}
            </button>

            {/* 2. الفئات */}
            {renderTabbedMegaMenu(categoriesMenuConfig, 'allCategoriesToggle')}

            {/* 3. الإعلانات */}
            {renderTabbedMegaMenu(EDITORIAL_MENUS.listings)}

            {/* 4. المربون */}
            {renderTabbedMegaMenu(EDITORIAL_MENUS.breeders)}

            {/* 5. أدواتنا */}
            {renderTabbedMegaMenu(EDITORIAL_MENUS.services)}

            {/* 6. باقاتنا */}
            <button
              type="button"
              onClick={() => handleNav('pricing')}
              aria-current={currentPage === 'pricing' ? 'page' : undefined}
              className={`souq-nav-link ${currentPage === 'pricing' ? 'active' : ''}`}
            >
              {t.navPricing}
            </button>

            {/* 7. من نحن */}
            {renderTabbedMegaMenu(EDITORIAL_MENUS.about)}

            {/* 8. تواصل معنا */}
            <button
              type="button"
              onClick={() => handleNav('contact')}
              aria-current={currentPage === 'contact' ? 'page' : undefined}
              className={`souq-nav-link ${currentPage === 'contact' ? 'active' : ''}`}
            >
              {t.navContact}
            </button>
          </nav>

          {/* End Utility Controls & Auth Actions */}
          <div className="souq-actions">
            <div className="souq-utility-group">
              <button
                type="button"
                id="searchToggle"
                className={`souq-icon-btn ${searchOpen ? 'is-active' : ''}`}
                aria-label={isEn ? 'Search' : 'البحث'}
                title={isEn ? 'Search' : 'البحث'}
                aria-expanded={searchOpen}
                aria-controls="searchOverlay"
                onClick={() => {
                  dismissDesktopMenu();
                  setMobileOpen(false);
                  setNotifOpen(false);
                  setAccountOpen(false);
                  setLangOpen(false);
                  setSearchOpen((prev) => !prev);
                }}
              >
                <Search size={16} strokeWidth={1.9} aria-hidden="true" />
              </button>

              {/* Globe + Active Language + Chevron */}
              <div className="relative" ref={langContainerRef}>
                <button
                  type="button"
                  id="languageToggle"
                  className={`souq-lang-trigger ${langOpen ? 'is-active' : ''}`}
                  aria-label={t.langMenuLabel}
                  title={t.langMenuLabel}
                  aria-expanded={langOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    dismissDesktopMenu();
                    setSearchOpen(false);
                    setNotifOpen(false);
                    setAccountOpen(false);
                    setLangOpen((prev) => !prev);
                  }}
                >
                  <Globe size={15} strokeWidth={1.9} className="souq-lang-globe" aria-hidden="true" />
                  <span className="souq-language">{isEn ? 'EN' : 'ع'}</span>
                  <ChevronDown
                    size={12}
                    strokeWidth={2}
                    className={`souq-lang-chevron transition-transform duration-150 ${langOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {langOpen && (
                  <div
                    role="menu"
                    aria-label={t.langMenuLabel}
                    className="header-dropdown-enter absolute end-0 top-full mt-2 w-40 rounded-xl bg-[var(--nav-surface)] border border-[var(--nav-border)] shadow-[0_18px_40px_rgba(61,46,32,0.18)] p-1.5 z-50 space-y-0.5 text-[var(--nav-text)]"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => {
                      const active = lang === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            setLanguage(opt.code);
                            setLangOpen(false);
                          }}
                          className={`w-full text-start px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--nav-hover)] text-[var(--nav-gold)] font-bold'
                              : 'hover:bg-[var(--nav-hover)]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <Check size={14} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                id="themeToggle"
                className="souq-icon-btn"
                aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
                title={theme === 'dark' ? t.themeLight : t.themeDark}
                aria-pressed={theme === 'dark'}
                onClick={onToggleTheme}
              >
                {theme === 'dark' ? (
                  <Sun size={16} strokeWidth={1.9} aria-hidden="true" />
                ) : (
                  <Moon size={16} strokeWidth={1.9} aria-hidden="true" />
                )}
              </button>

              {currentUser && (
                <button
                  type="button"
                  id="headerMessagesBtn"
                  onClick={() => handleNav('messages')}
                  aria-label={
                    unreadMessagesCount > 0
                      ? `${isEn ? 'Private Messages' : 'الرسائل الخاصة'} (${unreadMessagesCount})`
                      : isEn
                      ? 'Private Messages'
                      : 'الرسائل الخاصة'
                  }
                  aria-current={currentPage === 'messages' ? 'page' : undefined}
                  title={isEn ? 'Private Messages' : 'الرسائل الخاصة'}
                  className={`souq-icon-btn ${currentPage === 'messages' ? 'is-active' : ''}`}
                >
                  <MessageCircle
                    size={16}
                    strokeWidth={1.9}
                    style={
                      unreadMessagesCount > 0 || currentPage === 'messages'
                        ? { color: 'var(--nav-gold)' }
                        : undefined
                    }
                    aria-hidden="true"
                  />
                  {unreadMessagesCount > 0 && (
                    <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--nav-gold)] text-[#1A140D] text-[10px] font-extrabold tabular-nums flex items-center justify-center ring-2 ring-[var(--nav-head)]">
                      {unreadMessagesCount > 99 ? '+99' : unreadMessagesCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            <span className="souq-separator" aria-hidden="true" />

            {currentUser ? (
              <>
                <div className="relative" ref={notifContainerRef}>
                  <button
                    type="button"
                    onClick={() => {
                      dismissDesktopMenu();
                      setSearchOpen(false);
                      setAccountOpen(false);
                      setLangOpen(false);
                      setNotifOpen((prev) => !prev);
                    }}
                    aria-label={`${t.notificationsTitle}${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
                    aria-expanded={notifOpen}
                    aria-haspopup="true"
                    className={`souq-icon-btn ${notifOpen ? 'is-active' : ''}`}
                  >
                    {unreadCount > 0 ? (
                      <BellRing size={16} strokeWidth={1.85} style={{ color: 'var(--nav-gold)' }} aria-hidden="true" />
                    ) : (
                      <Bell size={16} strokeWidth={1.85} aria-hidden="true" />
                    )}
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--nav-gold)] text-[#1A140D] text-[10px] font-extrabold tabular-nums flex items-center justify-center ring-2 ring-[var(--nav-head)]">
                        {unreadCount > 99 ? '+99' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div
                      role="region"
                      aria-label={t.notificationsTitle}
                      className="header-dropdown-enter fixed inset-x-3 top-[82px] w-auto sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-[380px] max-w-[calc(100vw-1.5rem)] bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_20px_48px_-12px_rgba(61,46,32,0.28)] overflow-hidden z-50 text-[var(--color-ink)]"
                    >
                      <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center justify-between gap-2">
                        <span className="font-display text-sm sm:text-base font-extrabold text-[var(--color-ink)]">
                          {t.notificationsTitle}
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={onMarkAllNotificationsRead}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-green-ink)] hover:underline cursor-pointer"
                          >
                            <CheckCheck size={14} aria-hidden="true" />
                            <span>{t.markAllRead}</span>
                          </button>
                        )}
                      </div>

                      <div className="max-h-[65vh] sm:max-h-[400px] overflow-y-auto divide-y divide-[var(--color-border)]/70 p-1">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center space-y-2">
                            <Bell
                              size={28}
                              className="mx-auto text-[var(--color-muted)]/70"
                              aria-hidden="true"
                            />
                            <p className="text-sm font-medium text-[var(--color-muted)]">
                              {t.notificationsEmpty}
                            </p>
                          </div>
                        ) : (
                          notifications.slice(0, 10).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                onOpenNotification(item);
                                setNotifOpen(false);
                              }}
                              className={`w-full text-start rounded-xl p-3 transition-colors flex items-start gap-3 cursor-pointer ${
                                item.read
                                  ? 'bg-[var(--color-surface)] hover:bg-[var(--color-cream)]/50'
                                  : 'bg-[var(--color-cream)]/85 hover:bg-[var(--color-cream)]'
                              }`}
                            >
                              <div className="w-9 h-9 rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] flex items-center justify-center mt-0.5 shrink-0">
                                {item.type === 'listing_approved' ||
                                item.type === 'commission_approved' ? (
                                  <CheckCircle2
                                    size={16}
                                    className="text-[var(--color-green-ink)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'featured_approved' ? (
                                  <Sparkles
                                    size={16}
                                    className="text-[var(--color-gold)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'commission_due' ||
                                  item.type === 'commission_submitted' ? (
                                  <BadgePercent
                                    size={16}
                                    className="text-[var(--color-green-ink)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'listing_rejected' ||
                                  item.type === 'commission_rejected' ? (
                                  <XCircle
                                    size={16}
                                    className="text-red-700 dark:text-red-400"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'seller_verified' ? (
                                  <ShieldCheck
                                    size={16}
                                    className="text-[var(--color-green-ink)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'seller_verification_rejected' ? (
                                  <ShieldAlert
                                    size={16}
                                    className="text-red-700 dark:text-red-400"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'new_comment' ||
                                  item.type === 'comment_reply' ? (
                                  <MessageCircle
                                    size={16}
                                    className="text-[var(--color-green-ink)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'listing_liked' ? (
                                  <ThumbsUp
                                    size={16}
                                    className="text-[var(--color-gold)]"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <MessageSquare
                                    size={16}
                                    className="text-[var(--color-gold)]"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-[13px] font-bold text-[var(--color-ink)] line-clamp-1">
                                    {item.title}
                                  </p>
                                  {!item.read && (
                                    <span className="px-1.5 py-0.5 rounded bg-[var(--color-gold-soft)] text-[var(--color-ink)] text-[10px] font-bold shrink-0">
                                      {t.newBadge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[var(--color-muted)] mt-0.5 line-clamp-2 leading-5">
                                  {item.body}
                                </p>
                                <p className="text-[11px] text-[var(--color-muted)]/80 mt-1 tabular-nums">
                                  {formatRelativeArabicTime(item.createdAt, undefined, lang)}
                                </p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>

                      <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
                        <button
                          type="button"
                          onClick={() => handleNav('dashboard', { dashboardTab: 'notifications' })}
                          className="w-full px-4 py-3 text-center text-xs sm:text-sm font-bold text-[var(--color-green-ink)] hover:bg-[var(--color-cream)]/60 transition-colors cursor-pointer"
                        >
                          {t.viewAllNotifications}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative souq-login-wrap" ref={accountContainerRef}>
                  <button
                    type="button"
                    onClick={() => {
                      dismissDesktopMenu();
                      setSearchOpen(false);
                      setNotifOpen(false);
                      setLangOpen(false);
                      setAccountOpen((prev) => !prev);
                    }}
                    aria-label={`${t.myAccount}: ${currentUser.name}`}
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    title={`${currentUser.name} — ${formatRoleLabel(currentUser.role)}`}
                    className="souq-login souq-avatar-trigger"
                  >
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full bg-[#F7F1DF] dark:bg-[#2F2619] border border-[#E6D6AE] dark:border-[#C79A54]/40 flex items-center justify-center text-[11px] font-extrabold text-[#9A7426] dark:text-[#E4D1AB] shrink-0"
                    >
                      {userInitials || <UserIcon size={13} />}
                    </span>
                    <span className="text-[12.5px] font-bold truncate max-w-[82px]">
                      {currentUser.name.trim().split(/\s+/)[0] || currentUser.name}
                    </span>
                    <ChevronDown
                      size={13}
                      strokeWidth={2.2}
                      className={`shrink-0 opacity-70 transition-transform duration-150 ${
                        accountOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span className="sr-only">
                      <span>{t.myAccount}</span>
                    </span>
                  </button>

                  {accountOpen && (
                    <div
                      role="menu"
                      aria-label={t.myAccount}
                      className="header-dropdown-enter absolute end-0 top-full mt-2.5 w-[264px] sm:w-[276px] rounded-2xl bg-[var(--color-surface)] border border-[#EAE3D5] dark:border-[var(--color-border)] shadow-[0_18px_44px_-14px_rgba(61,46,32,0.18)] overflow-hidden z-50 text-[var(--color-ink)]"
                    >
                      <div className="px-4 pt-4 pb-3.5 border-b border-[#EFEAE0] dark:border-[var(--color-border)] flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <p className="text-[15px] font-extrabold text-[var(--color-ink)] truncate leading-tight">
                            {currentUser.name}
                          </p>
                          <span className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EBF3FB] dark:bg-sky-950/50 border border-[#C6DDF4] dark:border-sky-800/60 text-[#2B6CB0] dark:text-sky-300">
                            {formatRoleLabel(currentUser.role)}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-bold bg-[#F7F1DF] dark:bg-[#2F2619] border border-[#E6D6AE] dark:border-[#C79A54]/40 text-[#9A7426] dark:text-[#E4D1AB] shrink-0">
                          <Crown size={13} className="shrink-0" aria-hidden="true" />
                          <span>{userTierLabel}</span>
                        </span>
                      </div>

                      <div className="p-2 space-y-1">
                        {accountMenuItems.map((item) => {
                          const Icon = item.icon;
                          const isAdminEntry = item.key === 'admin';
                          const isMessagesEntry = item.key === 'messages';
                          const active = isAdminEntry
                            ? currentPage === 'admin' ||
                              (currentPage === 'dashboard' && activeDashboardTab === 'admin')
                            : isMessagesEntry
                            ? currentPage === 'messages' ||
                              (currentPage === 'dashboard' && activeDashboardTab === 'messages')
                            : currentPage === 'dashboard' &&
                              (activeDashboardTab === item.dashboardTab ||
                                (!activeDashboardTab && item.key === 'profile'));
                          return (
                            <button
                              key={item.key}
                              type="button"
                              role="menuitem"
                              onClick={() =>
                                isAdminEntry
                                  ? handleNav('admin')
                                  : isMessagesEntry
                                  ? handleNav('messages')
                                  : handleNav('dashboard', { dashboardTab: item.dashboardTab })
                              }
                              className={`w-full text-start px-3 py-2.5 rounded-xl text-[14px] flex items-center gap-3 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#FAF7F2] dark:bg-[var(--color-cream)] text-[var(--color-ink)] font-bold'
                                  : isAdminEntry
                                  ? 'mt-1 border-t border-[#EFEAE0] dark:border-[var(--color-border)] pt-2.5 text-[var(--color-green-ink)] font-bold hover:bg-[#FAF7F2] dark:hover:bg-[var(--color-cream)]/70'
                                  : 'text-[var(--color-ink)]/90 font-medium hover:bg-[#FAF7F2] dark:hover:bg-[var(--color-cream)]/70'
                              }`}
                            >
                              {item.iconBoxClass ? (
                                <span
                                  className={`w-5 h-5 rounded-md inline-flex items-center justify-center shrink-0 ${item.iconBoxClass}`}
                                  aria-hidden="true"
                                >
                                  <Icon size={13} className={item.iconColorClass} />
                                </span>
                              ) : (
                                <Icon
                                  size={17}
                                  className={`${item.iconColorClass} shrink-0`}
                                  aria-hidden="true"
                                />
                              )}
                              <span className="flex-1 truncate">{item.label}</span>
                              {typeof item.badge === 'number' && item.badge > 0 && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[var(--color-gold-soft)] text-[var(--color-ink)] text-[11px] font-bold tabular-nums shrink-0">
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="p-2 border-t border-[#EFEAE0] dark:border-[var(--color-border)]">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onLogout();
                            closeAll();
                          }}
                          className="w-full text-start px-3 py-2.5 rounded-xl text-[14px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <LogOut size={17} className="shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
                          <span>{t.menuLogout}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="souq-post"
                  onClick={() => handleNav('add')}
                >
                  <Plus size={14} strokeWidth={2.5} className="souq-post-plus" aria-hidden="true" />
                  <span>{t.addListing}</span>
                </button>
              </>
            ) : (
              <>
                <div className="souq-login-wrap">
                  <button
                    type="button"
                    className="souq-login"
                    onClick={() => handleNav('login', { authMode: 'login' })}
                  >
                    <UserRound size={14} strokeWidth={1.9} className="souq-login-icon" aria-hidden="true" />
                    <span>{t.signIn}</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="souq-post"
                  onClick={() => handleNav('add')}
                >
                  <Plus size={14} strokeWidth={2.5} className="souq-post-plus" aria-hidden="true" />
                  <span>{t.addListing}</span>
                </button>
              </>
            )}

            <button
              type="button"
              id="mobileToggle"
              className="souq-icon-btn souq-mobile-toggle"
              aria-label={mobileOpen ? t.mobileMenuClose : t.mobileMenuOpen}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => {
                dismissDesktopMenu();
                setSearchOpen(false);
                setNotifOpen(false);
                setAccountOpen(false);
                setLangOpen(false);
                setMobileOpen((prev) => !prev);
              }}
            >
              {mobileOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Search Overlay (White background + Live Full-Site Backend Results) */}
        <div className={`souq-search-overlay ${searchOpen ? 'open' : ''}`} id="searchOverlay">
          <form className="souq-search-form" onSubmit={handleSearchSubmit}>
            <div className="souq-search-input-wrap">
              <input
                ref={searchInputRef}
                name="q"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={isEn ? 'Search across Mirbah' : 'ابحث في كامل منصة مِرباح'}
                placeholder={
                  isEn
                    ? 'Search listings, breeders, breeds, tools, or help...'
                    : 'ابحث عن إعلان، سلالة، مدينة، مربي، حاسبة أو صفحة...'
                }
                required
              />
              {searchQuery && (
                <button
                  type="button"
                  className="souq-search-clear"
                  aria-label={isEn ? 'Clear search' : 'مسح البحث'}
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults(null);
                    searchInputRef.current?.focus();
                  }}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>
            <button type="submit">{isEn ? 'Search' : 'بحث'}</button>
          </form>

          {searchQuery.trim().length > 0 && (
            <div className="souq-search-results-wrap p-3 sm:p-4 text-[var(--nav-text)]">
              {searchLoading && !searchResults ? (
                <div className="py-6 text-center text-xs font-semibold text-[var(--nav-muted)]">
                  {isEn ? 'Searching across Mirbah...' : 'جارٍ البحث في جميع أقسام المنصة...'}
                </div>
              ) : searchResults && searchResults.total === 0 ? (
                <div className="py-6 px-3 text-center space-y-3">
                  <p className="text-sm font-bold text-[var(--nav-text)]">
                    {isEn
                      ? `No exact matches found for "${searchQuery.trim()}"`
                      : `لم يتم العثور على نتائج مطابقة لـ «${searchQuery.trim()}»`}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleNav('listings')}
                      className="px-3 py-1.5 rounded-lg border border-[var(--nav-border)] bg-[var(--nav-bg)] hover:border-[var(--nav-gold)] text-xs font-bold cursor-pointer"
                    >
                      {isEn ? 'Browse All Listings' : 'تصفح جميع الإعلانات'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('breeds')}
                      className="px-3 py-1.5 rounded-lg border border-[var(--nav-border)] bg-[var(--nav-bg)] hover:border-[var(--nav-gold)] text-xs font-bold cursor-pointer"
                    >
                      {isEn ? 'Seasonal Price Index' : 'مؤشر الأسعار الموسمي'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('breeders')}
                      className="px-3 py-1.5 rounded-lg border border-[var(--nav-border)] bg-[var(--nav-bg)] hover:border-[var(--nav-gold)] text-xs font-bold cursor-pointer"
                    >
                      {isEn ? 'Breeders Directory' : 'دليل المربين'}
                    </button>
                  </div>
                </div>
              ) : searchResults ? (
                <div className="space-y-4">
                  {/* 1. Listings */}
                  {searchResults.listings.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-1 pb-2 border-b border-[var(--nav-border)]">
                        <span className="text-[11px] font-extrabold text-[var(--nav-muted)]">
                          {isEn
                            ? `Listings (${searchResults.counts.listings})`
                            : `الإعلانات (${searchResults.counts.listings})`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const q = searchQuery.trim();
                            setSearchQuery('');
                            handleNav('listings', { listingFilters: q ? { q } : undefined });
                          }}
                          className="text-[11px] font-bold text-[#7A582B] dark:text-[#D4AA68] hover:underline cursor-pointer"
                        >
                          {isEn ? 'View all in directory →' : 'عرض جميع نتائج الإعلانات ←'}
                        </button>
                      </div>
                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {searchResults.listings.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              handleNav('detail', { listingId: item.id });
                            }}
                            className="flex items-center gap-2.5 p-2 rounded-xl border border-[var(--nav-border)] bg-[var(--nav-bg)] hover:border-[var(--nav-gold)] text-start transition-colors cursor-pointer"
                          >
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[var(--nav-border)]"
                              />
                            ) : (
                              <span className="w-12 h-12 rounded-lg bg-[#FAF6EE] dark:bg-[#2A2119] border border-[var(--nav-border)] flex items-center justify-center shrink-0">
                                <Tag size={16} className="text-[var(--nav-gold)]" aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-extrabold text-[var(--nav-text)] truncate">
                                {item.title}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--nav-muted)] truncate">
                                <MapPin size={11} className="shrink-0" aria-hidden="true" />
                                <span className="truncate">
                                  {item.city || item.regionName}
                                  {item.breedName ? ` · ${item.breedName}` : ''}
                                </span>
                              </div>
                              <div className="mt-0.5 text-[11.5px] font-extrabold text-[#7A582B] dark:text-[#D4AA68] tabular-nums">
                                {item.priceAmount.toLocaleString('en-US')} {isEn ? 'SAR' : 'ر.س'}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. Catalog: Breeds, Categories & Occasions */}
                  {searchResults.catalog.length > 0 && (
                    <div>
                      <div className="px-1 pb-2 border-b border-[var(--nav-border)] text-[11px] font-extrabold text-[var(--nav-muted)]">
                        {isEn
                          ? `Categories, Breeds & Occasions (${searchResults.counts.catalog})`
                          : `الأقسام والسلالات والمناسبات (${searchResults.counts.catalog})`}
                      </div>
                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {searchResults.catalog.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              handleNav(cat.page as PageView, {
                                listingFilters: cat.listingFilters as
                                  | Partial<DirectoryFilters>
                                  | undefined,
                                occasionSlug:
                                  (cat.occasionSlug as OccasionSlug | undefined) || undefined,
                              });
                            }}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[var(--nav-border)] bg-[var(--nav-bg)] hover:border-[var(--nav-gold)] text-start transition-colors cursor-pointer"
                          >
                            <Compass
                              size={15}
                              className="text-[var(--nav-gold)] shrink-0"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[var(--nav-text)] truncate">
                                {isEn ? cat.titleEn : cat.titleAr}
                              </div>
                              <div className="text-[11px] text-[var(--nav-muted)] truncate">
                                {isEn ? cat.subtitleEn : cat.subtitleAr}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. Breeders */}
                  {searchResults.breeders.length > 0 && (
                    <div>
                      <div className="px-1 pb-2 border-b border-[var(--nav-border)] text-[11px] font-extrabold text-[var(--nav-muted)]">
                        {isEn
                          ? `Breeders (${searchResults.counts.breeders})`
                          : `المربّون والمراحات (${searchResults.counts.breeders})`}
                      </div>
                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {searchResults.breeders.map((breeder) => (
                          <button
                            key={breeder.userId}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              handleNav('seller', { sellerId: breeder.userId });
                            }}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[var(--nav-border)] bg-[var(--nav-bg)] hover:border-[var(--nav-gold)] text-start transition-colors cursor-pointer"
                          >
                            <Store
                              size={15}
                              className="text-[#7A582B] dark:text-[#D4AA68] shrink-0"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1 text-xs font-bold text-[var(--nav-text)] truncate">
                                <span className="truncate">{breeder.displayName}</span>
                                {breeder.verified && (
                                  <ShieldCheck
                                    size={13}
                                    className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <div className="text-[11px] text-[var(--nav-muted)] truncate">
                                {breeder.city || breeder.regionName}
                                {breeder.specialty ? ` · ${breeder.specialty}` : ''}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. Tools, Pages, Guides & FAQs */}
                  {searchResults.resources.length > 0 && (
                    <div>
                      <div className="px-1 pb-2 border-b border-[var(--nav-border)] text-[11px] font-extrabold text-[var(--nav-muted)]">
                        {isEn
                          ? `Tools, Pages & Help (${searchResults.counts.resources})`
                          : `الأدوات والصفحات والمساعدة (${searchResults.counts.resources})`}
                      </div>
                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {searchResults.resources.map((resItem) => {
                          const ResIcon =
                            resItem.kind === 'tool'
                              ? Calculator
                              : resItem.kind === 'article'
                              ? BookOpen
                              : resItem.kind === 'faq'
                              ? HelpCircle
                              : Sparkles;
                          return (
                            <button
                              key={resItem.id}
                              type="button"
                              onClick={() => {
                                setSearchQuery('');
                                handleNav(resItem.page as PageView);
                              }}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[var(--nav-border)] bg-[var(--nav-bg)] hover:border-[var(--nav-gold)] text-start transition-colors cursor-pointer"
                            >
                              <ResIcon
                                size={15}
                                className="text-[var(--nav-gold)] shrink-0"
                                aria-hidden="true"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-[var(--nav-text)] truncate">
                                  {isEn ? resItem.titleEn : resItem.titleAr}
                                </div>
                                <div className="text-[11px] text-[var(--nav-muted)] truncate">
                                  {isEn ? resItem.subtitleEn : resItem.subtitleAr}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Mobile Drawer Backdrop */}
        {mobileOpen && (
          <div
            aria-hidden="true"
            className="souq-mobile-backdrop"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Mobile Drawer Panel (Zero horizontal overflow, structured Categories & Unified Submenus) */}
        <nav
          id="mobile-nav-drawer"
          className={`souq-mobile-panel ${mobileOpen ? 'open' : ''}`}
          aria-label={isEn ? 'Mobile navigation' : 'القائمة على الجوال'}
        >
          <button
            type="button"
            className={`souq-mobile-link ${currentPage === 'home' ? 'is-active' : ''}`}
            onClick={() => handleNav('home')}
          >
            {t.navHome}
          </button>

          {/* Mobile "الفئات" Cascading Accordion */}
          <div className="souq-mobile-details">
            <div className={`souq-mobile-summary ${isMenuActive('categories') ? 'is-active' : ''}`}>
              <button
                type="button"
                onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                className="flex-1 text-start bg-transparent border-0 text-inherit font-inherit cursor-pointer"
              >
                {t.navCategories}
              </button>
              <button
                type="button"
                aria-expanded={mobileCategoriesOpen}
                aria-label={isEn ? 'Toggle Categories' : 'عرض الفئات'}
                onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--nav-hover)] cursor-pointer shrink-0"
              >
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${mobileCategoriesOpen ? 'rotate-180 text-[var(--nav-gold)]' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {mobileCategoriesOpen && (
              <div className="py-1 divide-y divide-[var(--nav-border)]">
                <button
                  type="button"
                  onClick={() => handleNav('listings')}
                  className="w-full flex items-center justify-between px-2 py-2 text-xs font-semibold text-[var(--color-green-ink)] hover:bg-[var(--nav-hover)] rounded-lg transition-colors cursor-pointer"
                >
                  <span>{t.navAllLivestock}</span>
                  <DirArrow size={14} aria-hidden="true" />
                </button>

                {SAUDI_CATEGORY_TREE.map((cat) => {
                  const catExpanded = mobileExpandedCategoryId === cat.id;
                  const catText = getSaudiCategoryText(cat, lang);
                  return (
                    <div key={`mob-cat-${cat.id}`} className="py-0.5">
                      <button
                        type="button"
                        aria-expanded={catExpanded}
                        onClick={() =>
                          setMobileExpandedCategoryId((prev) => (prev === cat.id ? null : cat.id))
                        }
                        className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 text-start rounded-lg transition-colors cursor-pointer ${
                          catExpanded
                            ? 'bg-[#C79A54]/12 border border-[#C79A54]/45'
                            : 'hover:bg-[var(--nav-hover)] border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2 flex-1 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
                              catExpanded
                                ? 'bg-[#C79A54]/15 border-[#C79A54]/50 text-[#9A7440] dark:text-[var(--nav-gold)]'
                                : 'bg-[var(--nav-panel)] border-[var(--nav-border)] text-[#7A582B] dark:text-[var(--nav-gold)]'
                            }`}
                            aria-hidden="true"
                          >
                            <MedallionLivestockIcon kind={cat.emblem} className="w-4 h-4" />
                          </span>
                          <span
                            className={`text-[13px] font-semibold truncate ${
                              catExpanded
                                ? 'text-[#7A582B] dark:text-[var(--nav-gold)]'
                                : 'text-[var(--nav-text)]'
                            }`}
                          >
                            {catText.name}
                          </span>
                        </span>
                        <ChevronDown
                          size={14}
                          className={`shrink-0 transition-transform duration-150 ${
                            catExpanded ? 'rotate-180 text-[var(--nav-gold)]' : 'text-[var(--nav-muted)]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {catExpanded && (
                        <div className="ps-2 pt-1.5 pb-1 grid grid-cols-2 gap-1.5 souq-cat-panel-animate">
                          {cat.subBranches.map((sub) => (
                            <button
                              key={`mob-sub-${sub.id}`}
                              type="button"
                              onClick={() => handleNav('listings', { listingFilters: sub.filterPatch })}
                              className="w-full flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--nav-border)] bg-[var(--nav-panel)] hover:border-[#C79A54]/55 text-start transition-colors cursor-pointer"
                            >
                              <span className="text-[12px] font-semibold text-[var(--nav-text)] truncate">
                                {isEn ? sub.nameEn : sub.nameAr}
                              </span>
                              <DirArrow
                                size={11}
                                className="text-[var(--nav-muted)] shrink-0"
                                aria-hidden="true"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {(['listings', 'breeders', 'services'] as EditorialMegaMenuKey[]).map((menuKey) => {
            const menu = EDITORIAL_MENUS[menuKey];
            const isExpanded = mobileExpandedMenu === menu.key;

            return (
              <div key={menu.key} className="souq-mobile-details">
                <div className={`souq-mobile-summary ${isMenuActive(menu.key) ? 'is-active' : ''}`}>
                  <button
                    type="button"
                    onClick={() => handleNav(menu.primaryPage)}
                    className="flex-1 text-start bg-transparent border-0 text-inherit font-inherit cursor-pointer"
                  >
                    {isEn ? menu.labelEn : menu.labelAr}
                  </button>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={
                      isEn
                        ? `Toggle ${menu.labelEn} submenu`
                        : `عرض القائمة الفرعية لـ ${menu.labelAr}`
                    }
                    onClick={() =>
                      setMobileExpandedMenu((prev) => (prev === menu.key ? null : menu.key))
                    }
                    className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--nav-hover)] cursor-pointer shrink-0"
                  >
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-150 ${isExpanded ? 'rotate-180 text-[var(--nav-gold)]' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {isExpanded && (
                  <div className="souq-mobile-sub-groups souq-cat-panel-animate">
                    {menu.tabs.map((tab) => (
                      <div key={`mob-col-${menu.key}-${tab.id}`} className="souq-mobile-sub-group">
                        <p className="souq-mobile-sub-heading">
                          {isEn ? tab.nameEn : tab.nameAr}
                        </p>
                        <div className="souq-mobile-sub">
                          {tab.items.map((item) => (
                            <button
                              key={`mob-row-${item.key}`}
                              type="button"
                              onClick={() =>
                                handleNav(item.page, {
                                  hash: item.hash,
                                  dashboardTab: item.dashboardTab,
                                  listingFilters: item.listingFilters,
                                  occasionSlug: item.occasionSlug,
                                })
                              }
                            >
                              {isEn ? item.labelEn : item.labelAr}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            className={`souq-mobile-link ${currentPage === 'pricing' ? 'is-active' : ''}`}
            onClick={() => handleNav('pricing')}
          >
            {t.navPricing}
          </button>

          {(() => {
            const menu = EDITORIAL_MENUS.about;
            const isExpanded = mobileExpandedMenu === 'about';
            return (
              <div className="souq-mobile-details">
                <div className={`souq-mobile-summary ${isMenuActive('about') ? 'is-active' : ''}`}>
                  <button
                    type="button"
                    onClick={() => handleNav('about')}
                    className="flex-1 text-start bg-transparent border-0 text-inherit font-inherit cursor-pointer"
                  >
                    {t.navAbout}
                  </button>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={isEn ? 'Toggle About submenu' : 'عرض القائمة الفرعية لمن نحن'}
                    onClick={() =>
                      setMobileExpandedMenu((prev) => (prev === 'about' ? null : 'about'))
                    }
                    className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--nav-hover)] cursor-pointer shrink-0"
                  >
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-150 ${isExpanded ? 'rotate-180 text-[var(--nav-gold)]' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {isExpanded && (
                  <div className="souq-mobile-sub-groups souq-cat-panel-animate">
                    {menu.tabs.map((tab) => (
                      <div key={`mob-col-about-${tab.id}`} className="souq-mobile-sub-group">
                        <p className="souq-mobile-sub-heading">
                          {isEn ? tab.nameEn : tab.nameAr}
                        </p>
                        <div className="souq-mobile-sub">
                          {tab.items.map((item) => (
                            <button
                              key={`mob-row-${item.key}`}
                              type="button"
                              onClick={() =>
                                handleNav(item.page, {
                                  hash: item.hash,
                                  dashboardTab: item.dashboardTab,
                                  listingFilters: item.listingFilters,
                                  occasionSlug: item.occasionSlug,
                                })
                              }
                            >
                              {isEn ? item.labelEn : item.labelAr}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          <button
            type="button"
            className={`souq-mobile-link ${currentPage === 'contact' ? 'is-active' : ''}`}
            onClick={() => handleNav('contact')}
          >
            {t.navContact}
          </button>

          {currentUser && (
            <div className="mt-4 pt-3 border-t border-[var(--nav-border)]">
              <p className="px-2 pb-2 text-[11px] font-bold text-[var(--nav-muted)]">
                {t.myAccount}
              </p>
              <div className="space-y-1">
                {accountMenuItems.map((item) => {
                  const Icon = item.icon;
                  const isAdminEntry = item.key === 'admin';
                  const isMessagesEntry = item.key === 'messages';
                  const active = isAdminEntry
                    ? currentPage === 'admin' ||
                      (currentPage === 'dashboard' && activeDashboardTab === 'admin')
                    : isMessagesEntry
                    ? currentPage === 'messages' ||
                      (currentPage === 'dashboard' && activeDashboardTab === 'messages')
                    : currentPage === 'dashboard' && activeDashboardTab === item.dashboardTab;
                  return (
                    <button
                      key={`mob-${item.key}`}
                      type="button"
                      onClick={() =>
                        isAdminEntry
                          ? handleNav('admin')
                          : isMessagesEntry
                          ? handleNav('messages')
                          : handleNav('dashboard', { dashboardTab: item.dashboardTab })
                      }
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--nav-hover)] text-[var(--nav-ink)] font-bold'
                          : isAdminEntry
                          ? 'text-[var(--color-green-ink)] font-bold hover:bg-[var(--nav-hover)]'
                          : 'text-[var(--nav-text)] font-medium hover:bg-[var(--nav-hover)]'
                      }`}
                    >
                      <Icon size={17} className={`${item.iconColorClass} shrink-0`} aria-hidden="true" />
                      <span className="flex-1 text-start">{item.label}</span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-[var(--nav-gold)]/20 text-[var(--nav-gold)] text-[11px] font-bold tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="souq-mobile-actions">
            {!currentUser && (
              <button
                type="button"
                className="souq-mobile-login"
                onClick={() => handleNav('login', { authMode: 'login' })}
              >
                <UserRound size={16} strokeWidth={1.9} className="souq-login-icon" aria-hidden="true" />
                <span>{t.signIn}</span>
              </button>
            )}
            <button
              type="button"
              className="souq-post"
              onClick={() => handleNav('add')}
            >
              <Plus size={16} strokeWidth={2.5} className="souq-post-plus" aria-hidden="true" />
              <span>{t.addListing}</span>
            </button>
          </div>

          {currentUser && (
            <div className="mt-4 pt-3 border-t border-[var(--nav-border)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-10 h-10 rounded-full bg-[#F7F1DF] dark:bg-[#2F2619] border border-[#E6D6AE] dark:border-[#C79A54]/40 text-[#9A7426] dark:text-[#E4D1AB] text-xs font-extrabold flex items-center justify-center shrink-0">
                  {userInitials || <UserIcon size={15} />}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--nav-text)] truncate">
                    {currentUser.name}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EBF3FB] dark:bg-sky-950/50 border border-[#C6DDF4] dark:border-sky-800/60 text-[#2B6CB0] dark:text-sky-300">
                      {formatRoleLabel(currentUser.role)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7F1DF] dark:bg-[#2F2619] border border-[#E6D6AE] dark:border-[#C79A54]/40 text-[#9A7426] dark:text-[#E4D1AB]">
                      <Crown size={10} aria-hidden="true" />
                      <span>{userTierLabel}</span>
                    </span>
                    <span className="sr-only">{t.memberBadge}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  closeAll();
                }}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <LogOut size={14} aria-hidden="true" />
                <span>{t.menuLogout}</span>
              </button>
            </div>
          )}
        </nav>
      </header>
    </>
  );
}
