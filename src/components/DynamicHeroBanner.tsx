import type { ReactNode } from 'react';
import { useI18n } from '../lib/i18n';
import type { EditablePageBannerKey } from '../lib/site-customization';
import { useSiteCustomization } from '../lib/site-customization-context';
import { SafeImage } from './SafeImage';

export type DynamicHeroPageKey =
  | 'breeders'
  | 'services'
  | 'how-it-works'
  | 'breeds'
  | 'pricing'
  | 'commission'
  | 'weights'
  | 'feast'
  | 'transport'
  | 'feed'
  | 'occasions'
  | 'guides'
  | 'help'
  | 'about'
  | 'rules'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'listings'
  | 'detail'
  | 'seller'
  | 'add'
  | 'dashboard'
  | 'auth'
  | 'fallback';

export type DynamicHeroVariant =
  | 'emerald-royal'
  | 'night-vault'
  | 'sand-ivory'
  | 'oasis-horizon';

export type DynamicHeroStyle = 'auto' | 'showcase' | 'compact';

export interface DynamicHeroBreadcrumb {
  label: string;
  onClick?: () => void;
}

export interface DynamicHeroStat {
  label: string;
  value: string;
  accent?: boolean;
}

interface SecondaryBannerPreset {
  defaultStyle: 'showcase' | 'compact';
  illustrationSrc: string;
  illustrationAltAr: string;
  illustrationAltEn: string;
  eyebrowAr: string;
  eyebrowEn: string;
  titleAr: string;
  titleEn: string;
  titleAccentAr?: string;
  titleAccentEn?: string;
  subHeadlineAr: string;
  subHeadlineEn: string;
  sceneCaptionAr: string;
  sceneCaptionEn: string;
  objectPositionClass: string;
}

const PHOTO_RANCH = '/src/assets/images/hero_seller_ranch_1795031279075.jpg';
const PHOTO_TRANSPORT = '/src/assets/images/hero_livestock_transport_1795288735598.jpg';
const PHOTO_HOWTO = '/src/assets/images/hero_photo_howto_1795297964183.jpg';
const PHOTO_BREEDS = '/src/assets/images/hero_breeds_discovery_1795031278390.jpg';
const PHOTO_FINANCE = '/src/assets/images/hero_photo_finance_1795297964123.jpg';
const PHOTO_ARCH = '/src/assets/images/hero_market_heritage_arch_1795288734346.jpg';
const PHOTO_WEIGHTS = '/src/assets/images/hero_photo_weights_1795297964240.jpg';
const PHOTO_FEAST = '/src/assets/images/hero_feast_hospitality_1795288734921.jpg';
const PHOTO_OCCASIONS = '/src/assets/images/hero_photo_occasions_1795297964259.jpg';
const PHOTO_LISTINGS = '/src/assets/images/hero_saudi_livestock_1794608168927.jpg';
const PHOTO_SUNRISE = '/src/assets/images/hero_photo_ranch_sunrise_1795297964222.jpg';
const PHOTO_PASTURE = '/src/assets/images/hero_green_pasture_sunset_1795288735497.jpg';

export const SECONDARY_BANNER_PRESETS: Record<DynamicHeroPageKey, SecondaryBannerPreset> = {
  breeders: {
    defaultStyle: 'showcase',
    illustrationSrc: PHOTO_RANCH,
    illustrationAltAr: 'مراح أغنام سعودي منظم وسط النخيل والحظائر الحجرية النظيفة في إضاءة الصباح',
    illustrationAltEn: 'Organized Saudi sheep ranch surrounded by date palms and clean stone pens in morning sunlight',
    eyebrowAr: 'مراحات ومربون معتمدون ومفحوصون',
    eyebrowEn: 'Verified Saudi Ranches & Breeders',
    titleAr: 'المربون الموثقون',
    titleEn: 'Verified Livestock Breeders',
    titleAccentAr: 'في المملكة',
    titleAccentEn: 'Across Saudi Arabia',
    subHeadlineAr:
      'نخبة من المربين وأصحاب المراحات المعتمدة في المملكة بعد التحقق من بياناتهم، مع تقييمات المشترين السابقين.',
    subHeadlineEn:
      'Explore vetted Saudi ranches and verified breeders across the Kingdom, complete with buyer reviews and direct access.',
    sceneCaptionAr: 'مراحات السعودية الموثقة',
    sceneCaptionEn: 'Verified Saudi Ranches',
    objectPositionClass: 'object-[34%_54%] sm:object-[28%_52%]',
  },
  services: {
    defaultStyle: 'showcase',
    illustrationSrc: PHOTO_TRANSPORT,
    illustrationAltAr: 'شاحنة نقل مواشي حديثة مجهزة أمام مراح سعودي في ضوء الصباح الذهبي',
    illustrationAltEn: 'Modern equipped livestock transport carrier beside an organized Saudi mountain ranch',
    eyebrowAr: 'منظومة الخدمات والأدوات المساندة',
    eyebrowEn: 'Integrated Livestock Support Services',
    titleAr: 'خدمات مِرباح',
    titleEn: 'Marketplace Services',
    titleAccentAr: 'للمشترين والمربين',
    titleAccentEn: 'Across All 13 Regions',
    subHeadlineAr:
      'من حاسبات الأوزان والولائم والنقل والأعلاف إلى طلبات النقل المجهّز والفحص البيطري في جميع مناطق المملكة.',
    subHeadlineEn:
      'Smart calculators plus equipped livestock transport, veterinary inspection, and feed logistics across 13 regions.',
    sceneCaptionAr: 'النقل المجهز والرعاية الميدانية',
    sceneCaptionEn: 'Equipped Transport & Field Care',
    objectPositionClass: 'object-[34%_54%] sm:object-[28%_52%]',
  },
  'how-it-works': {
    defaultStyle: 'showcase',
    illustrationSrc: PHOTO_HOWTO,
    illustrationAltAr: 'مربي أغنام سعودي يستعرض قطيع النعيمي مع المشتري داخل المراح الحجري في ضوء الصباح',
    illustrationAltEn: 'Saudi breeder inspecting healthy Naimi sheep with a buyer at a sunlit stone ranch pen',
    eyebrowAr: 'دليل الاستخدام الواضح والآمن',
    eyebrowEn: 'Clear & Trusted Marketplace Guide',
    titleAr: 'كيف يعمل',
    titleEn: 'How Mirbah',
    titleAccentAr: 'مِرباح؟',
    titleAccentEn: 'Works Step by Step',
    subHeadlineAr:
      'رحلة منظمة وواضحة من البحث وحتى الاستلام سواء كنت مشترياً تبحث عن ذبيحة أو مربياً يعرض إنتاجه مباشرة.',
    subHeadlineEn:
      'A transparent 4-step journey from breed comparison and direct communication to verified inspection and safe delivery.',
    sceneCaptionAr: 'خطوات الشراء والبيع الآمن',
    sceneCaptionEn: 'Safe Buying & Selling Steps',
    objectPositionClass: 'object-[46%_36%] sm:object-[42%_34%]',
  },
  breeds: {
    defaultStyle: 'showcase',
    illustrationSrc: PHOTO_BREEDS,
    illustrationAltAr: 'أغنام النعيمي والنجدي السعودية الأصيلة أمام جبال طويق في مرعى ذهبي دافئ',
    illustrationAltEn: 'Authentic Saudi Naimi and Najdi sheep standing in a golden desert pasture before Tuwaiq cliffs',
    eyebrowAr: 'المرصد اليومي والموسمي لأسعار السوق السعودي',
    eyebrowEn: 'Daily & Seasonal Saudi Market Tracker',
    titleAr: 'مؤشر الأسعار',
    titleEn: 'Seasonal',
    titleAccentAr: 'الموسمي',
    titleAccentEn: 'Price Index',
    subHeadlineAr:
      'تابع متوسطات أسعار الأغنام والماعز والإبل والأبقار والأعلاف يومياً وعلى مدار العام في جميع مناطق المملكة مع تنبيهات الأسعار.',
    subHeadlineEn:
      'Track daily and seasonal SAR benchmarks for sheep, goats, camels, cattle, and feed across all 13 Saudi regions.',
    sceneCaptionAr: 'مؤشر الأسعار وتنبيهات السوق',
    sceneCaptionEn: 'Price Index & Market Alerts',
    objectPositionClass: 'object-[36%_50%] sm:object-[28%_52%]',
  },
  occasions: {
    defaultStyle: 'showcase',
    illustrationSrc: PHOTO_OCCASIONS,
    illustrationAltAr: 'قطيع من الأغنام والرخال الحرية البيضاء داخل مراح حجري مظلل بالنخيل في الطائف',
    illustrationAltEn: 'Flock of pure white Saudi Harri sheep and lambs resting in a palm-shaded stone ranch courtyard',
    eyebrowAr: 'إعلانات المناسبات والمواسم',
    eyebrowEn: 'Occasion & Seasonal Livestock Listings',
    titleAr: 'إعلانات ومواسم',
    titleEn: 'Occasion & Seasonal',
    titleAccentAr: 'المناسبات والعقيقة',
    titleAccentEn: 'Livestock Listings',
    subHeadlineAr:
      'تصفح إعلانات الذبائح المهيأة للعقيقة والأضاحي والولائم مباشرة من المربين الموثقين مع مقارنة الأسعار والأوزان.',
    subHeadlineEn:
      'Browse livestock listings tailored for Aqiqa, Eid Al-Adha, weddings, and hospitality directly from verified breeders.',
    sceneCaptionAr: 'إعلانات العقيقة والأضاحي والولائم',
    sceneCaptionEn: 'Aqiqa, Eid & Banquet Listings',
    objectPositionClass: 'object-[45%_54%]',
  },
  guides: {
    defaultStyle: 'showcase',
    illustrationSrc: PHOTO_PASTURE,
    illustrationAltAr: 'مراعي مرتفعات الطائف الخضراء عند الغروب مع قطيع أغنام تحت الجبال',
    illustrationAltEn: 'Lush Saudi highland pastures at golden sunset with grazing sheep',
    eyebrowAr: 'المعرفة والإرشاد العملي',
    eyebrowEn: 'Practical Livestock Knowledge Hub',
    titleAr: 'مقالات وأدلة',
    titleEn: 'Livestock Guides',
    titleAccentAr: 'المربين والمشترين',
    titleAccentEn: '& Field Checklists',
    subHeadlineAr:
      'أدلة عملية للفحص البيطري، تغذية القطيع، اختيار الأضاحي والولائم، وإدارة المراح باحترافية في بيئة المملكة.',
    subHeadlineEn:
      'Practical guides covering veterinary inspection, herd nutrition, seasonal pricing, and ranch management.',
    sceneCaptionAr: 'معرفة موثوقة للسوق',
    sceneCaptionEn: 'Trusted Field Guides',
    objectPositionClass: 'object-[45%_56%]',
  },
  pricing: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_FINANCE,
    illustrationAltAr: 'فناء معماري نجدي حديث مضاء بإضاءة دافئة يطل على واحة النخيل عند الغسق',
    illustrationAltEn: 'Refined Najdi limestone architectural terrace overlooking illuminated date palm groves at twilight',
    eyebrowAr: 'خطط مرنة للأفراد والمربين المحترفين',
    eyebrowEn: 'Flexible Plans for Breeders & Merchants',
    titleAr: 'الباقات',
    titleEn: 'Plans &',
    titleAccentAr: 'والأسعار',
    titleAccentEn: 'Pricing',
    subHeadlineAr:
      'ابدأ بنشر إعلاناتك مجاناً أو فعّل باقات الإعلان المميز والتاجر لتصدر البحث وتضاعف وصولك.',
    subHeadlineEn:
      'Publish standard listings free or unlock featured placement and merchant analytics across Saudi Arabia.',
    sceneCaptionAr: 'باقات التمييز والتوثيق',
    sceneCaptionEn: 'Breeder & Merchant Tiers',
    objectPositionClass: 'object-center',
  },
  commission: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_ARCH,
    illustrationAltAr: 'قوس معماري نجدي تراثي يطل على واحة النخيل في المملكة وقت الغروب',
    illustrationAltEn: 'Traditional Najdi mudbrick heritage archway overlooking lush Saudi palm oasis at sunset',
    eyebrowAr: 'نظام السداد الشفاف بعد إتمام البيع',
    eyebrowEn: 'Transparent Post-Sale Commission',
    titleAr: 'عمولة الموقع (1%)',
    titleEn: 'Platform Commission (1%)',
    titleAccentAr: 'وحاسبة السداد',
    titleAccentEn: '& Bank Settlement',
    subHeadlineAr:
      'احسب عمولة المنصة بدقة بعد إتمام البيعة عن طريق الموقع، وراجع بيانات الآيبان أو أرفق إيصال الحوالة.',
    subHeadlineEn:
      'Calculate post-sale 1% commission, review launch exemptions, and submit bank transfer receipts.',
    sceneCaptionAr: 'شفافية السداد والعمولة',
    sceneCaptionEn: 'Commission & Bank Settlement',
    objectPositionClass: 'object-center',
  },
  weights: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_WEIGHTS,
    illustrationAltAr: 'فحل نعيمي سعودي أصيل في ضوء الشروق الذهبي',
    illustrationAltEn: 'Purebred Saudi Naimi ram in golden sunrise light',
    eyebrowAr: 'أداة حساب التصافي واللحم الصافي',
    eyebrowEn: 'Livestock Weight & Yield Tool',
    titleAr: 'حاسبة الأوزان',
    titleEn: 'Weights & Carcass',
    titleAccentAr: 'وتقدير التصافي',
    titleAccentEn: 'Yield Calculator',
    subHeadlineAr:
      'قدّر صافي الذبيحة واللحم الصافي والقيمة الاسترشادية للرأس والقطيع قبل الشراء.',
    subHeadlineEn:
      'Estimate dressed carcass weight, clean meat yield, and per-head SAR value across Saudi breeds.',
    sceneCaptionAr: 'مؤشر التصافي والأوزان',
    sceneCaptionEn: 'Carcass Yield Modeling',
    objectPositionClass: 'object-[64%_38%] sm:object-[58%_38%]',
  },
  feast: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_FEAST,
    illustrationAltAr: 'مجلس ضيافة سعودي تقليدي بإضاءة الغسق الدافئة',
    illustrationAltEn: 'Traditional Saudi courtyard majlis at twilight',
    eyebrowAr: 'أداة تقدير الذبائح والميزانية',
    eyebrowEn: 'Smart Feast & Hospitality Planner',
    titleAr: 'حاسبة الولائم',
    titleEn: 'Smart Feast',
    titleAccentAr: 'والمناسبات الذكية',
    titleAccentEn: '& Budget Calculator',
    subHeadlineAr:
      'احسب عدد الرؤوس المناسب وكمية اللحم والأرز والتكلفة التقديرية بالريال حسب عدد ضيوفك.',
    subHeadlineEn:
      'Calculate recommended head count, meat, rice, and estimated SAR budget for your guests.',
    sceneCaptionAr: 'تقدير الولائم والضيافة',
    sceneCaptionEn: 'Feast & Majlis Planning',
    objectPositionClass: 'object-center sm:object-[42%_52%]',
  },
  transport: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_TRANSPORT,
    illustrationAltAr: 'شاحنة نقل مواشي حديثة مجهزة',
    illustrationAltEn: 'Equipped livestock transport carrier',
    eyebrowAr: 'تقدير الشحن بين مدن ومناطق المملكة',
    eyebrowEn: 'Inter-Region Livestock Logistics',
    titleAr: 'حاسبة تكلفة',
    titleEn: 'Livestock Transport',
    titleAccentAr: 'نقل المواشي',
    titleAccentEn: 'Cost Estimator',
    subHeadlineAr:
      'قدّر تكلفة النقل التقديرية بالريال السعودي حسب المسافة، عدد الرؤوس، نوع الناقلة، وخدمات الرعاية.',
    subHeadlineEn:
      'Estimate regional transport cost in SAR based on route distance, head count, carrier class, and care stops.',
    sceneCaptionAr: 'حاسبة النقل اللوجستي',
    sceneCaptionEn: 'Transport Cost Modeling',
    objectPositionClass: 'object-[34%_54%]',
  },
  feed: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_RANCH,
    illustrationAltAr: 'مراح أغنام سعودي منظم',
    illustrationAltEn: 'Organized Saudi livestock ranch',
    eyebrowAr: 'تخطيط تغذية القطيع والتسمين',
    eyebrowEn: 'Herd Nutrition & Budget Planner',
    titleAr: 'مخطط تكلفة',
    titleEn: 'Herd & Feed',
    titleAccentAr: 'الأعلاف والقطيع',
    titleAccentEn: 'Budget Planner',
    subHeadlineAr:
      'احسب الاحتياج اليومي والشهري من الشعير والبرسيم والمكملات مع متوسط التكلفة لكل رأس في قطيعك.',
    subHeadlineEn:
      'Calculate daily and monthly barley, alfalfa hay, and mineral costs per head and for your full flock.',
    sceneCaptionAr: 'تخطيط الأعلاف والتسمين',
    sceneCaptionEn: 'Feed & Herd Economics',
    objectPositionClass: 'object-[34%_54%]',
  },
  help: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_HOWTO,
    illustrationAltAr: 'دعم المربين والمشترين في مِرباح',
    illustrationAltEn: 'Support for Saudi livestock breeders and buyers',
    eyebrowAr: 'مركز المساعدة السريع',
    eyebrowEn: 'Marketplace Help Center',
    titleAr: 'مركز المساعدة',
    titleEn: 'Help Center',
    titleAccentAr: 'والأسئلة الشائعة',
    titleAccentEn: '& Common Questions',
    subHeadlineAr:
      'إجابات مباشرة حول النشر، توثيق المربين، التواصل المباشر، المعاينة الآمنة، وسداد العمولة.',
    subHeadlineEn:
      'Clear answers covering listing publishing, breeder verification, direct messaging, safe inspection, and commission.',
    sceneCaptionAr: 'إجابات السوق المعتمدة',
    sceneCaptionEn: 'Help & Answers',
    objectPositionClass: 'object-[46%_36%]',
  },
  about: {
    defaultStyle: 'showcase',
    illustrationSrc: PHOTO_SUNRISE,
    illustrationAltAr: 'مزرعة مواشي سعودية حديثة عند الشروق',
    illustrationAltEn: 'Modern Saudi livestock ranch at sunrise',
    eyebrowAr: 'هوية سعودية وتنظيم رقمي موثوق',
    eyebrowEn: 'Authentic Saudi Livestock Platform',
    titleAr: 'عن مِرباح',
    titleEn: 'About Mirbah',
    titleAccentAr: 'ومعاييرنا في المملكة',
    titleAccentEn: '& Our Standards',
    subHeadlineAr:
      'منصة سعودية متخصصة تربط المربين بالمشترين بشفافية عالية وبيانات منظمة وأسعار واضحة بالريال السعودي.',
    subHeadlineEn:
      'A specialized Saudi digital marketplace built for transparent livestock trading, verified ranches, and fair pricing.',
    sceneCaptionAr: 'رسالة مِرباح',
    sceneCaptionEn: 'Marketplace Mission',
    objectPositionClass: 'object-[44%_50%]',
  },
  rules: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_ARCH,
    illustrationAltAr: 'عمارة نجدية تراثية',
    illustrationAltEn: 'Traditional Saudi Najdi architecture',
    eyebrowAr: 'حوكمة السوق ومراجعة المحتوى',
    eyebrowEn: 'Marketplace Governance & Moderation',
    titleAr: 'شروط النشر',
    titleEn: 'Listing Rules',
    titleAccentAr: 'ومعايير المراجعة',
    titleAccentEn: '& Quality Policy',
    subHeadlineAr:
      'الضوابط التي تحكم جودة الإعلانات ومصداقية المواصفات والعمر والوزن والتحصين لضمان ثقة الجميع.',
    subHeadlineEn:
      'Standards governing listing accuracy, photo quality, honest pricing, and moderation review.',
    sceneCaptionAr: 'ضوابط جودة الإعلانات',
    sceneCaptionEn: 'Listing Quality Rules',
    objectPositionClass: 'object-center',
  },
  privacy: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_FINANCE,
    illustrationAltAr: 'بوابة حماية البيانات والخصوصية',
    illustrationAltEn: 'Privacy and data protection',
    eyebrowAr: 'حماية البيانات والخصوصية',
    eyebrowEn: 'Data Security & Member Privacy',
    titleAr: 'سياسة الخصوصية',
    titleEn: 'Privacy Policy',
    titleAccentAr: 'وحماية البيانات',
    titleAccentEn: '& Data Protection',
    subHeadlineAr:
      'كيف نحفظ بيانات حسابات المربين والمشترين، وندير كشف أرقام التواصل، ونصون سرية المراسلات.',
    subHeadlineEn:
      'How member accounts, phone reveal controls, and platform conversations are secured and handled.',
    sceneCaptionAr: 'حماية خصوصية الأعضاء',
    sceneCaptionEn: 'Member Data Protection',
    objectPositionClass: 'object-center',
  },
  terms: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_ARCH,
    illustrationAltAr: 'الشروط والأحكام',
    illustrationAltEn: 'Terms of use',
    eyebrowAr: 'الإطار النظامي واتفاقية الاستخدام',
    eyebrowEn: 'Terms of Use & Service Agreement',
    titleAr: 'الشروط والأحكام',
    titleEn: 'Terms of Use',
    titleAccentAr: 'واتفاقية الخدمة',
    titleAccentEn: '& Service Agreement',
    subHeadlineAr:
      'الأحكام التنظيمية لاستخدام مِرباح، وحقوق المشتري والبائع، وآلية الوساطة والعمولة.',
    subHeadlineEn:
      'Platform terms governing direct breeder-buyer communication, moderation, and the 1% post-sale fee.',
    sceneCaptionAr: 'شروط الاستخدام والخدمة',
    sceneCaptionEn: 'Terms & Service Agreement',
    objectPositionClass: 'object-center',
  },
  contact: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_ARCH,
    illustrationAltAr: 'فناء وأقواس نجدية تراثية مضاءة بالفوانيس تطل على واحة النخيل',
    illustrationAltEn: 'Traditional Saudi architectural archway illuminated by warm lanterns overlooking date palms',
    eyebrowAr: 'مركز خدمة العملاء والدعم المباشر',
    eyebrowEn: 'Direct Marketplace Support Desk',
    titleAr: 'تواصل معنا',
    titleEn: 'Contact Support',
    titleAccentAr: 'وفريق المساندة',
    titleAccentEn: '& Marketplace Team',
    subHeadlineAr:
      'أرسل استفسارك أو بلاغك أو مقترحك مباشرة إلى فريق مِرباح مع رقم متابعة مرجعي فوري.',
    subHeadlineEn:
      'Send inquiries, account questions, or partnership requests directly to our support team with a reference ID.',
    sceneCaptionAr: 'الدعم المباشر والمتابعة',
    sceneCaptionEn: 'Customer Care & Routing',
    objectPositionClass: 'object-center',
  },
  listings: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_LISTINGS,
    illustrationAltAr: 'راعي أغنام سعودي مع قطيع من الأغنام وسط الجبال والنخيل عند الغروب',
    illustrationAltEn: 'Saudi shepherd with sheep herd amid mountains and palms at golden sunset',
    eyebrowAr: 'سوق المواشي الموثوق في المملكة',
    eyebrowEn: 'Verified Saudi Livestock Directory',
    titleAr: 'دليل إعلانات المواشي',
    titleEn: 'Livestock Listings',
    titleAccentAr: 'المتاح الآن',
    titleAccentEn: 'Directory',
    subHeadlineAr:
      'تصفّح إعلانات المربين مع تصفية فورية حسب السلالة والمنطقة والسعر وحالة التحصين والتوفر.',
    subHeadlineEn:
      'Filter verified breeder listings across Saudi regions by breed, age, weight, vaccination, and SAR price.',
    sceneCaptionAr: 'تصفح إعلانات السوق النشطة',
    sceneCaptionEn: 'Active Saudi Livestock Market',
    objectPositionClass: 'object-[28%_48%] sm:object-[36%_50%]',
  },
  detail: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_WEIGHTS,
    illustrationAltAr: 'رأس نعيمي سعودي أصيل في ضوء الشروق الذهبي',
    illustrationAltEn: 'Close-up portrait of a prime Saudi Naimi ram in golden morning sunlight',
    eyebrowAr: 'عرض مواشي مباشر في السوق',
    eyebrowEn: 'Verified Livestock Listing',
    titleAr: 'تفاصيل العرض والمواصفات',
    titleEn: 'Listing Specifications',
    subHeadlineAr:
      'راجع العمر والوزن والكمية والتحصين، وتواصل مباشرة مع المربي أو اطرح استفسارك في التعليقات.',
    subHeadlineEn:
      'Inspect age, weight, head count, and vaccination details, then message the breeder directly.',
    sceneCaptionAr: 'بطاقة مواصفات العرض',
    sceneCaptionEn: 'Listing Details',
    objectPositionClass: 'object-[64%_38%] sm:object-[58%_38%]',
  },
  seller: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_HOWTO,
    illustrationAltAr: 'مربي سعودي في المراح الحجري يستعرض قطيع الأغنام الأصيلة',
    illustrationAltEn: 'Saudi livestock breeder beside healthy sheep inside a traditional stone ranch',
    eyebrowAr: 'ملف المربي والمراح',
    eyebrowEn: 'Breeder & Ranch Profile',
    titleAr: 'ملف المربي المعتمد',
    titleEn: 'Verified Ranch Profile',
    subHeadlineAr:
      'استعرض تخصص المراح وخبرة المربي وسجل المبيعات وتقييمات المشترين السابقين.',
    subHeadlineEn:
      'Review ranch experience, regional coverage, verified buyer ratings, and active listings.',
    sceneCaptionAr: 'سجل المراح والتقييمات',
    sceneCaptionEn: 'Ranch Record & Reviews',
    objectPositionClass: 'object-[46%_36%] sm:object-[42%_34%]',
  },
  add: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_SUNRISE,
    illustrationAltAr: 'مزرعة مواشي سعودية حديثة ومنظمة في القصيم',
    illustrationAltEn: 'Organized modern Saudi livestock farm in Al-Qassim',
    eyebrowAr: 'نموذج النشر الاحترافي',
    eyebrowEn: 'Professional Listing Publisher',
    titleAr: 'إضافة',
    titleEn: 'Publish a New',
    titleAccentAr: 'إعلان جديد',
    titleAccentEn: 'Livestock Listing',
    subHeadlineAr:
      'أدخل البيانات المنظمة بدقة وأرفق صوراً واضحة؛ يمر الإعلان بمراجعة المشرفين قبل الظهور.',
    subHeadlineEn:
      'Provide structured breed, weight, age, and vaccination specs with clear photos for moderation review.',
    sceneCaptionAr: 'نشر وتوثيق الإعلان',
    sceneCaptionEn: 'Structured Listing Setup',
    objectPositionClass: 'object-[44%_50%]',
  },
  dashboard: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_SUNRISE,
    illustrationAltAr: 'إطلالة بانورامية على مراح مواشي منظم',
    illustrationAltEn: 'Panoramic view over an organized Saudi livestock ranch',
    eyebrowAr: 'مركز إدارة الحساب والإعلانات',
    eyebrowEn: 'Account Command Center',
    titleAr: 'لوحة حسابي',
    titleEn: 'My Account',
    titleAccentAr: 'وإدارة الإعلانات',
    titleAccentEn: 'Dashboard',
    subHeadlineAr:
      'تابع إعلاناتك، محادثات المشترين، المفضلة، وطلبات التوثيق في مكان واحد.',
    subHeadlineEn:
      'Manage your listings, buyer conversations, favorites, and verification status.',
    sceneCaptionAr: 'إدارة الإعلانات والمحادثات',
    sceneCaptionEn: 'Listings, Chats & Analytics',
    objectPositionClass: 'object-[44%_50%]',
  },
  auth: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_FINANCE,
    illustrationAltAr: 'فناء معماري نجدي أنيق',
    illustrationAltEn: 'Refined Arabian architectural courtyard',
    eyebrowAr: 'عضوية مِرباح',
    eyebrowEn: 'Mirbah Membership',
    titleAr: 'بوابة الدخول',
    titleEn: 'Secure Member',
    titleAccentAr: 'والتسجيل الآمن',
    titleAccentEn: 'Sign In & Registration',
    subHeadlineAr:
      'ادخل برقم الجوال السعودي وكلمة المرور أو عبر Google لإدارة إعلاناتك والمحادثات والمفضلة.',
    subHeadlineEn:
      'Sign in with your Saudi mobile number or Google account to manage listings, chats, and favorites.',
    sceneCaptionAr: 'الدخول الآمن للمنصة',
    sceneCaptionEn: 'Secure Account Access',
    objectPositionClass: 'object-center',
  },
  fallback: {
    defaultStyle: 'compact',
    illustrationSrc: PHOTO_PASTURE,
    illustrationAltAr: 'مراعي مرتفعات الطائف الخضراء عند الغروب',
    illustrationAltEn: 'Lush Saudi highland pastures in Taif at golden sunset',
    eyebrowAr: 'توجيه سريع في مِرباح',
    eyebrowEn: 'Quick Marketplace Navigation',
    titleAr: 'استكشف الإعلانات النشطة',
    titleEn: 'Explore Active Listings',
    titleAccentAr: 'في السوق الآن',
    titleAccentEn: 'Across Saudi Arabia',
    subHeadlineAr:
      'تعذر العثور على العنصر المطلوب؛ اختر إحدى السلالات أو المناطق للانتقال الفوري إلى الإعلانات المتاحة.',
    subHeadlineEn:
      'The requested item could not be found. Browse active breeds or regions below to continue exploring.',
    sceneCaptionAr: 'الانتقال السريع للإعلانات',
    sceneCaptionEn: 'Quick Discovery Shortcuts',
    objectPositionClass: 'object-[45%_56%]',
  },
};

export interface DynamicHeroBannerProps {
  pageKey: DynamicHeroPageKey;
  eyebrow?: string;
  title?: string;
  titleAccent?: string;
  /** Primary sub-headline text rendered beneath the banner title */
  subHeadline?: string;
  /** Alias for subHeadline so callers can migrate seamlessly */
  description?: string;
  variant?: DynamicHeroVariant;
  heroStyle?: DynamicHeroStyle;
  breadcrumbs?: DynamicHeroBreadcrumb[];
  contextLabel?: string;
  stats?: DynamicHeroStat[];
  actions?: ReactNode;
  visual?: ReactNode;
  interactiveDock?: ReactNode;
  headingId?: string;
  headingAs?: 'h1' | 'h2';
  compact?: boolean;
  className?: string;
  animateScene?: boolean;
}

export function DynamicHeroBanner({
  pageKey,
  eyebrow,
  title,
  titleAccent,
  subHeadline,
  description,
  variant: _variant = 'emerald-royal',
  heroStyle = 'auto',
  breadcrumbs: _breadcrumbs,
  contextLabel,
  stats,
  actions,
  visual: _visual,
  interactiveDock,
  headingId,
  headingAs = 'h1',
  compact = false,
  className = '',
  animateScene: _animateScene = true,
}: DynamicHeroBannerProps) {
  const { isEn, dir } = useI18n();
  const { config: siteConfig } = useSiteCustomization();
  const HeadingTag = headingAs;

  const preset = SECONDARY_BANNER_PRESETS[pageKey] || SECONDARY_BANNER_PRESETS.fallback;
  const customPageBanner =
    !isEn && pageKey in siteConfig.pageBanners
      ? siteConfig.pageBanners[pageKey as EditablePageBannerKey]
      : undefined;
  const effectiveStyle: 'showcase' | 'compact' =
    compact ? 'compact' : heroStyle === 'auto' ? preset.defaultStyle : heroStyle;

  const resolvedEyebrow = eyebrow ?? customPageBanner?.eyebrowAr ?? (isEn ? preset.eyebrowEn : preset.eyebrowAr);
  const resolvedTitle = title ?? customPageBanner?.titleAr ?? (isEn ? preset.titleEn : preset.titleAr);
  const resolvedTitleAccent =
    titleAccent !== undefined
      ? titleAccent
      : title !== undefined
      ? undefined
      : isEn
      ? preset.titleAccentEn
      : customPageBanner?.titleAccentAr ?? preset.titleAccentAr;
  const resolvedSubHeadline =
    subHeadline ?? description ?? customPageBanner?.subHeadlineAr ?? (isEn ? preset.subHeadlineEn : preset.subHeadlineAr);
  const resolvedAlt = isEn ? preset.illustrationAltEn : preset.illustrationAltAr;

  const hasStats = Boolean(stats && stats.length > 0);
  const hasInteractiveDock = Boolean(interactiveDock);
  const isCompactPadding = Boolean(compact || effectiveStyle === 'compact');

  return (
    <div dir={dir} className={`w-full ${className}`}>
      {/* Open-Canvas Hero Banner (Matches Smart Weight & Gestation Calculator Hero Style) */}
      <header
        aria-label={resolvedTitle}
        className={`relative overflow-hidden bg-[var(--color-surface-warm)] dark:bg-[#17110C] border-b border-[var(--color-border)] flex flex-col justify-center transition-colors ${
          isCompactPadding
            ? 'py-5 sm:py-7 min-[980px]:py-8 min-h-0 sm:min-h-[205px] min-[980px]:min-h-[230px]'
            : 'py-5 sm:py-8 min-[980px]:py-10 min-h-0 sm:min-h-[225px] min-[980px]:min-h-[255px]'
        }`}
      >
        {/* Subtle Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 right-1/4 h-[320px] w-[320px] rounded-full bg-[var(--color-gold)]/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-[240px] w-[240px] rounded-full bg-[var(--color-green)]/12 blur-3xl" />

        {/* Masked End-Side Background Photograph */}
        <div
          className={`pointer-events-none absolute top-0 h-full w-[85%] sm:w-[65%] min-[980px]:w-[52%] max-w-[660px] overflow-hidden select-none ${
            isEn ? 'right-0' : 'left-0'
          }`}
          style={{
            WebkitMaskImage: isEn
              ? 'linear-gradient(to left, black 0%, black 48%, transparent 95%), radial-gradient(ellipse 95% 85% at 80% 50%, black 45%, transparent 95%)'
              : 'linear-gradient(to right, black 0%, black 48%, transparent 95%), radial-gradient(ellipse 95% 85% at 20% 50%, black 45%, transparent 95%)',
            maskImage: isEn
              ? 'linear-gradient(to left, black 0%, black 48%, transparent 95%), radial-gradient(ellipse 95% 85% at 80% 50%, black 45%, transparent 95%)'
              : 'linear-gradient(to right, black 0%, black 48%, transparent 95%), radial-gradient(ellipse 95% 85% at 20% 50%, black 45%, transparent 95%)',
            WebkitMaskComposite: 'destination-in',
            maskComposite: 'intersect',
          }}
        >
          <SafeImage
            src={preset.illustrationSrc}
            alt={resolvedAlt}
            width={1376}
            height={768}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className={`w-full h-full object-cover ${preset.objectPositionClass} opacity-25 min-[980px]:opacity-85 dark:opacity-35 dark:min-[980px]:opacity-60 contrast-105 saturate-105 ${
              isEn ? '-scale-x-100' : ''
            }`}
          />
          <div className="absolute inset-0 bg-[var(--color-surface-warm)]/75 dark:bg-[#17110C]/80 min-[980px]:hidden" />
          <div
            className={`absolute inset-0 ${
              isEn
                ? 'bg-gradient-to-l from-transparent via-[var(--color-surface-warm)]/48 to-[var(--color-surface-warm)] dark:via-[#17110C]/60 dark:to-[#17110C]'
                : 'bg-gradient-to-r from-transparent via-[var(--color-surface-warm)]/48 to-[var(--color-surface-warm)] dark:via-[#17110C]/60 dark:to-[#17110C]'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface-warm)]/90 dark:from-[#17110C]/90 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-surface-warm)]/80 dark:from-[#17110C]/80 via-transparent to-transparent" />
        </div>

        {/* Hero Foreground Container */}
        <div className="relative z-[1] max-w-7xl mx-auto w-full flex flex-col gap-2.5 sm:gap-3 px-4 sm:px-6 lg:px-8">
          {/* Context / Eyebrow */}
          {(contextLabel || resolvedEyebrow) && (
            <div className="inline-flex items-center gap-2 text-[11.5px] font-bold tracking-wide text-[var(--color-green-ink)] dark:text-[#C79A54] tabular-nums">
              <span className="w-5 h-[1.5px] bg-[var(--color-gold)] shrink-0" aria-hidden="true" />
              <span>{contextLabel || resolvedEyebrow}</span>
            </div>
          )}

          {/* Main Heading, Description & Action Buttons */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
            <div className="flex flex-col gap-1.5 sm:gap-2 min-[980px]:max-w-[660px]">
              <HeadingTag
                id={headingId}
                className="font-display text-[21px] sm:text-[30px] min-[980px]:text-[35px] font-extrabold leading-snug sm:leading-[1.24] text-[var(--color-ink)] tracking-normal"
              >
                <span>{resolvedTitle}</span>
                {resolvedTitleAccent && (
                  <>
                    {' '}
                    <span className="text-[var(--color-green-ink)] dark:text-[#C79A54]">
                      {resolvedTitleAccent}
                    </span>
                  </>
                )}
              </HeadingTag>

              <p className="text-[12.5px] sm:text-[14.5px] leading-relaxed text-[var(--color-muted)] font-normal max-w-[620px]">
                {resolvedSubHeadline}
              </p>
            </div>

            {actions && (
              <div className="self-start lg:self-center shrink-0 flex flex-wrap items-center gap-2.5">
                {actions}
              </div>
            )}
          </div>

          {/* Clean Inline Stat Row */}
          {hasStats && stats && (
            <dl className="mt-1 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-[12px] sm:text-[12.5px] text-[var(--color-muted)]">
              {stats.map((stat, idx) => (
                <div key={`${stat.label}-${idx}`} className="inline-flex items-center gap-3.5">
                  {idx > 0 && (
                    <span className="h-3.5 w-px bg-[var(--color-border)]" aria-hidden="true" />
                  )}
                  <div className="inline-flex items-center gap-1.5">
                    <dd
                      className={`font-extrabold tabular-nums ${
                        stat.accent
                          ? 'text-[var(--color-green-ink)] dark:text-[#C79A54]'
                          : 'text-[var(--color-ink)]'
                      }`}
                    >
                      {stat.value}
                    </dd>
                    <dt>{stat.label}</dt>
                  </div>
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>

      {/* Clean Light-Surface Quick Controls Dock (Below Open-Canvas Hero) */}
      {hasInteractiveDock && (
        <div className="relative z-20 -mt-5 sm:-mt-6 pb-3 sm:pb-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-[var(--color-surface)]/95 backdrop-blur-md rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 border border-[var(--color-border)] shadow-sm text-[var(--color-ink)]">
              {interactiveDock}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
