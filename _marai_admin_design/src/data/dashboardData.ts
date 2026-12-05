export type NavSectionId =
  | 'overview'
  | 'ads-review'
  | 'categories'
  | 'users'
  | 'verifications'
  | 'reports-reviews'
  | 'commissions'
  | 'messages-requests'
  | 'reports-settings';

export type ChartRange = '7d' | '30d' | '90d';

export type MirbaCategory =
  | 'الأغنام'
  | 'الإبل'
  | 'الماعز'
  | 'الأبقار'
  | 'الخيول والدواجن';

export interface ListingItem {
  id: string;
  title: string;
  category: MirbaCategory;
  breed: string;
  pedigreeCode: string;
  isSire: boolean;
  seller: string;
  city: string;
  price: number; // بالريال السعودي ر.س
  status: 'approved' | 'pending' | 'rejected';
  createdAt: string;
  views: number;
}

export interface BreederVerification {
  id: string;
  name: string;
  farmName: string;
  city: string;
  herdSize: number;
  specialty: MirbaCategory;
  licenseNumber: string;
  submittedAt: string;
  status: 'pending' | 'verified';
}

export interface OpenReport {
  id: string;
  title: string;
  targetAd: string;
  reporter: string;
  priority: 'عالية' | 'متوسطة';
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface BreederReview {
  id: string;
  breederName: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  status: 'منشور' | 'مخفي';
}

export interface PedigreeRecord {
  id: string;
  code: string;
  animalName: string;
  category: MirbaCategory;
  breed: string;
  farmName: string;
  vaccinated: boolean;
  status: 'موثق' | 'قيد الفحص';
  registeredAt: string;
}

export interface CommissionTransaction {
  id: string;
  listingTitle: string;
  breederName: string;
  city: string;
  saleAmount: number;
  commissionAmount: number;
  status: 'محصل' | 'بانتظار التحويل';
  date: string;
}

export interface AdminMessage {
  id: string;
  senderName: string;
  senderRole: string;
  subject: string;
  body: string;
  timeAgo: string;
  read: boolean;
  replies: { author: string; text: string; time: string }[];
}

export interface BreedingServiceRequest {
  id: string;
  serviceType: 'توثيق السلالة والتحصين' | 'التلقيح والتحسين الوراثي' | 'استشارة بيطرية وإرشادية';
  breederName: string;
  city: string;
  animalsCount: number;
  breed: string;
  status: 'قيد المعالجة' | 'مكتمل';
  requestedAt: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  type: 'ad' | 'check' | 'user';
}

export type PlatformUserRole =
  | 'مدير المنصة'
  | 'مشرف مراجعة'
  | 'مربي موثق'
  | 'صاحب حلال'
  | 'مشتري';

export interface PlatformUser {
  id: string;
  name: string;
  role: PlatformUserRole;
  city: string;
  adsCount: number;
  status: 'نشط' | 'معلق';
  joinedAt: string;
}

export interface RolePermissionConfig {
  role: PlatformUserRole;
  label: string;
  canApproveAds: boolean;
  canVerifyBreeders: boolean;
  canManagePayments: boolean;
  canResolveReports: boolean;
}

export interface CategoryBreed {
  id: string;
  name: MirbaCategory;
  color: string;
  breeds: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  time: string;
  read: boolean;
  targetSection: NavSectionId;
}

export interface ChartDataPoint {
  label: string;
  volumeSar: number;
  inquiries: number;
}

export const INITIAL_LISTINGS: ListingItem[] = [
  {
    id: 'MRB-212',
    title: 'فحل نعيمي صنف فاخر — مشروط ومحصن',
    category: 'الأغنام',
    breed: 'النعيمي',
    pedigreeCode: 'SA-NCM-4410',
    isSire: true,
    seller: 'مرابط الروضة',
    city: 'الرياض',
    price: 18500,
    status: 'pending',
    createdAt: 'قبل 12 دقيقة',
    views: 740,
  },
  {
    id: 'MRB-211',
    title: 'قعود وضح أصيل من إبل الصمان — سلالة طيبة',
    category: 'الإبل',
    breed: 'الوضح',
    pedigreeCode: 'SA-CML-1182',
    isSire: true,
    seller: 'عبدالله السبيعي',
    city: 'حفر الباطن',
    price: 45000,
    status: 'pending',
    createdAt: 'قبل 35 دقيقة',
    views: 920,
  },
  {
    id: 'MRB-210',
    title: 'مراح حري منتج وطيب — 12 رأس مع البهم',
    category: 'الأغنام',
    breed: 'الحري',
    pedigreeCode: 'SA-HRY-3092',
    isSire: false,
    seller: 'فهد الحربي',
    city: 'الطائف',
    price: 21600,
    status: 'approved',
    createdAt: 'قبل ساعتين',
    views: 860,
  },
  {
    id: 'MRB-209',
    title: 'فحل نجدي خصم ملكي — تربية مزرعة',
    category: 'الأغنام',
    breed: 'النجدي',
    pedigreeCode: 'SA-NJD-7721',
    isSire: true,
    seller: 'خالد الشمري',
    city: 'حائل',
    price: 14500,
    status: 'approved',
    createdAt: 'قبل 4 ساعات',
    views: 610,
  },
  {
    id: 'MRB-208',
    title: 'تيس عارضي صنف — مواصفات عرض ومشروط',
    category: 'الماعز',
    breed: 'العارضي',
    pedigreeCode: 'SA-ARD-5520',
    isSire: true,
    seller: 'سالم الدوسري',
    city: 'الخرج',
    price: 9200,
    status: 'approved',
    createdAt: 'أمس',
    views: 530,
  },
  {
    id: 'MRB-207',
    title: 'خلفة مجاهيم هدية وطيبة — حليب وافر',
    category: 'الإبل',
    breed: 'المجاهيم',
    pedigreeCode: 'SA-MJH-9014',
    isSire: false,
    seller: 'عزبة يبرين',
    city: 'الأحساء',
    price: 38000,
    status: 'approved',
    createdAt: 'أمس',
    views: 1180,
  },
  {
    id: 'MRB-206',
    title: 'بقرة هولشتاين حلوب — إنتاج 30 لتر باليوم',
    category: 'الأبقار',
    breed: 'هولشتاين',
    pedigreeCode: 'SA-BOV-2041',
    isSire: false,
    seller: 'مزارع الخرج',
    city: 'الخرج',
    price: 16800,
    status: 'approved',
    createdAt: 'قبل يومين',
    views: 495,
  },
  {
    id: 'MRB-205',
    title: 'حصان عربي أصيل مسجل (واهو) — إنتاج محلي',
    category: 'الخيول والدواجن',
    breed: 'عربي أصيل',
    pedigreeCode: 'SA-EQN-6104',
    isSire: true,
    seller: 'مربط الجنادرية',
    city: 'الرياض',
    price: 54000,
    status: 'approved',
    createdAt: 'قبل 3 أيام',
    views: 1540,
  },
  {
    id: 'MRB-204',
    title: 'معزا حجازية صنف — 5 رؤوس منتجة',
    category: 'الماعز',
    breed: 'الحجازي',
    pedigreeCode: 'SA-HJZ-3318',
    isSire: false,
    seller: 'سعود الغامدي',
    city: 'الباحة',
    price: 11500,
    status: 'approved',
    createdAt: 'قبل 3 أيام',
    views: 410,
  },
  {
    id: 'MRB-203',
    title: 'فحل شعل أصيل سن جذع — سلالة معروفة',
    category: 'الإبل',
    breed: 'الشعل',
    pedigreeCode: 'SA-SHL-3390',
    isSire: true,
    seller: 'ماجد المطيري',
    city: 'المجمعة',
    price: 34000,
    status: 'approved',
    createdAt: 'قبل 4 أيام',
    views: 685,
  },
  {
    id: 'MRB-202',
    title: 'دجاج براهما وبلدي أصيل — أزواج منتجة',
    category: 'الخيول والدواجن',
    breed: 'البراهما',
    pedigreeCode: 'SA-PLT-1140',
    isSire: false,
    seller: 'مزرعة القصيم',
    city: 'بريدة',
    price: 1450,
    status: 'approved',
    createdAt: 'قبل 5 أيام',
    views: 380,
  },
  {
    id: 'MRB-201',
    title: 'جذعان سواكني تربية مراعي — 10 رؤوس',
    category: 'الأغنام',
    breed: 'السواكني',
    pedigreeCode: 'SA-SWK-8112',
    isSire: false,
    seller: 'نايف العتيبي',
    city: 'جدة',
    price: 12800,
    status: 'approved',
    createdAt: 'قبل 6 أيام',
    views: 425,
  },
];

export const INITIAL_VERIFICATIONS: BreederVerification[] = [
  {
    id: 'VER-41',
    name: 'سلطان العتيبي',
    farmName: 'مرابط نجد للنعيمي والنجدي',
    city: 'الرياض',
    herdSize: 160,
    specialty: 'الأغنام',
    licenseNumber: 'MEWA-104829',
    submittedAt: 'قبل 40 دقيقة',
    status: 'pending',
  },
  {
    id: 'VER-40',
    name: 'محمد المنصور',
    farmName: 'مرابط الروضة',
    city: 'الرياض',
    herdSize: 240,
    specialty: 'الأغنام',
    licenseNumber: 'MEWA-093412',
    submittedAt: '12 نوفمبر',
    status: 'verified',
  },
  {
    id: 'VER-39',
    name: 'راشد المري',
    farmName: 'عزبة الصمان للإبل الأصيلة',
    city: 'الأحساء',
    herdSize: 65,
    specialty: 'الإبل',
    licenseNumber: 'MEWA-088190',
    submittedAt: '05 نوفمبر',
    status: 'verified',
  },
];

export const INITIAL_REPORTS: OpenReport[] = [
  {
    id: 'REP-19',
    title: 'التحقق من الشهادة الصحية وسلالة الفحل',
    targetAd: 'فحل نعيمي صنف فاخر — مشروط ومحصن',
    reporter: 'مربي موثق · الرياض',
    priority: 'متوسطة',
    status: 'open',
    createdAt: 'قبل 30 دقيقة',
  },
  {
    id: 'REP-18',
    title: 'تأكيد تاريخ التطعيمات المرفقة في الإعلان',
    targetAd: 'مراح حري منتج وطيب — 12 رأس مع البهم',
    reporter: 'مشرف جودة · الطائف',
    priority: 'متوسطة',
    status: 'resolved',
    createdAt: 'أمس',
  },
];

export const INITIAL_REVIEWS: BreederReview[] = [
  {
    id: 'REV-104',
    breederName: 'مرابط الروضة',
    reviewerName: 'سعد القحطاني',
    rating: 5,
    comment: 'تعامل راقٍ ومصداقية عالية في وصف الفحل والشهادة الصحية مطابقة.',
    createdAt: 'قبل 3 ساعات',
    status: 'منشور',
  },
  {
    id: 'REV-103',
    breederName: 'عزبة يبرين',
    reviewerName: 'تركي الهاجري',
    rating: 5,
    comment: 'تم الاستلام في الأحساء بحالة ممتازة وتوصيل سريع.',
    createdAt: 'أمس',
    status: 'منشور',
  },
  {
    id: 'REV-102',
    breederName: 'مزارع الخرج',
    reviewerName: 'بندر السبيعي',
    rating: 4,
    comment: 'الإنتاج ممتاز كما هو مذكور في الإعلان.',
    createdAt: 'قبل يومين',
    status: 'منشور',
  },
];

export const INITIAL_PEDIGREE_RECORDS: PedigreeRecord[] = [
  {
    id: 'PED-901',
    code: 'SA-NCM-4410',
    animalName: 'فحل نعيمي (الذهبي)',
    category: 'الأغنام',
    breed: 'النعيمي',
    farmName: 'مرابط الروضة',
    vaccinated: true,
    status: 'قيد الفحص',
    registeredAt: '2026-11-29',
  },
  {
    id: 'PED-902',
    code: 'SA-EQN-6104',
    animalName: 'حصان عربي (صقر نجد)',
    category: 'الخيول والدواجن',
    breed: 'عربي أصيل',
    farmName: 'مربط الجنادرية',
    vaccinated: true,
    status: 'موثق',
    registeredAt: '2026-11-26',
  },
  {
    id: 'PED-903',
    code: 'SA-NJD-7721',
    animalName: 'فحل نجدي خصم ملكي',
    category: 'الأغنام',
    breed: 'النجدي',
    farmName: 'خالد الشمري',
    vaccinated: true,
    status: 'موثق',
    registeredAt: '2026-11-24',
  },
  {
    id: 'PED-904',
    code: 'SA-ARD-5520',
    animalName: 'تيس عارضي صنف',
    category: 'الماعز',
    breed: 'العارضي',
    farmName: 'سالم الدوسري',
    vaccinated: true,
    status: 'موثق',
    registeredAt: '2026-11-21',
  },
];

export const INITIAL_COMMISSIONS: CommissionTransaction[] = [
  {
    id: 'TRX-8041',
    listingTitle: 'خلفة مجاهيم هدية وطيبة',
    breederName: 'عزبة يبرين',
    city: 'الأحساء',
    saleAmount: 38000,
    commissionAmount: 950,
    status: 'محصل',
    date: '2026-11-29',
  },
  {
    id: 'TRX-8040',
    listingTitle: 'حصان عربي أصيل مسجل (واهو)',
    breederName: 'مربط الجنادرية',
    city: 'الرياض',
    saleAmount: 54000,
    commissionAmount: 1350,
    status: 'محصل',
    date: '2026-11-28',
  },
  {
    id: 'TRX-8039',
    listingTitle: 'مراح حري منتج وطيب — 12 رأس',
    breederName: 'فهد الحربي',
    city: 'الطائف',
    saleAmount: 21600,
    commissionAmount: 540,
    status: 'بانتظار التحويل',
    date: '2026-11-27',
  },
  {
    id: 'TRX-8038',
    listingTitle: 'فحل نجدي خصم ملكي',
    breederName: 'خالد الشمري',
    city: 'حائل',
    saleAmount: 14500,
    commissionAmount: 363,
    status: 'محصل',
    date: '2026-11-25',
  },
];

export const INITIAL_MESSAGES: AdminMessage[] = [
  {
    id: 'MSG-21',
    senderName: 'مرابط الروضة',
    senderRole: 'مربي موثق · الرياض',
    subject: 'استفسار حول تسريع توثيق سجل الفحل SA-NCM-4410',
    body: 'السلام عليكم، تم رفع شهادة التحصين البيطرية للفحل النعيمي ونرجو مراجعتها للاعتماد اليوم.',
    timeAgo: 'قبل 18 دقيقة',
    read: false,
    replies: [],
  },
  {
    id: 'MSG-20',
    senderName: 'سعد القحطاني',
    senderRole: 'مشتري · جدة',
    subject: 'تأكيد سداد عمولة المبايعة رقم TRX-8039',
    body: 'تم تحويل مبلغ العمولة عبر الحساب البنكي للمنصة ونأمل تحديث حالة العملية.',
    timeAgo: 'قبل ساعتين',
    read: true,
    replies: [
      {
        author: 'إدارة مرباع',
        text: 'أهلاً بك أخي سعد، جاري مطابقة الحوالة مع الفريق المالي وسيتم التأكيد خلال ساعة.',
        time: 'قبل ساعة',
      },
    ],
  },
];

export const INITIAL_SERVICE_REQUESTS: BreedingServiceRequest[] = [
  {
    id: 'SRV-301',
    serviceType: 'توثيق السلالة والتحصين',
    breederName: 'مرابط الروضة',
    city: 'الرياض',
    animalsCount: 45,
    breed: 'النعيمي',
    status: 'قيد المعالجة',
    requestedAt: 'اليوم · 09:40',
  },
  {
    id: 'SRV-302',
    serviceType: 'استشارة بيطرية وإرشادية',
    breederName: 'مربط الجنادرية',
    city: 'الرياض',
    animalsCount: 14,
    breed: 'عربي أصيل',
    status: 'مكتمل',
    requestedAt: '27 نوفمبر',
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'ACT-1',
    title: 'إعلان جديد: فحل نعيمي صنف فاخر',
    detail: 'مرابط الروضة · الرياض · 18,500 ر.س',
    timeAgo: 'قبل 12 دقيقة',
    type: 'ad',
  },
  {
    id: 'ACT-2',
    title: 'تحصيل عمولة مبايعة: 950 ر.س',
    detail: 'عزبة يبرين · الأحساء · TRX-8041',
    timeAgo: 'قبل 28 دقيقة',
    type: 'check',
  },
  {
    id: 'ACT-3',
    title: 'طلب توثيق مربي أغنام جديد',
    detail: 'مرابط نجد · الرياض',
    timeAgo: 'قبل 40 دقيقة',
    type: 'user',
  },
  {
    id: 'ACT-4',
    title: 'نشر عرض قعود وضح أصيل',
    detail: 'عبدالله السبيعي · حفر الباطن',
    timeAgo: 'قبل ساعتين',
    type: 'ad',
  },
];

export const INITIAL_USERS: PlatformUser[] = [
  { id: 'U-1', name: 'خالد المنصور', role: 'مدير المنصة', city: 'الرياض', adsCount: 0, status: 'نشط', joinedAt: '2025-01-10' },
  { id: 'U-2', name: 'فيصل الدوسري', role: 'مشرف مراجعة', city: 'الرياض', adsCount: 0, status: 'نشط', joinedAt: '2025-03-18' },
  { id: 'U-3', name: 'مرابط الروضة', role: 'مربي موثق', city: 'الرياض', adsCount: 3, status: 'نشط', joinedAt: '2025-06-14' },
  { id: 'U-4', name: 'عبدالله السبيعي', role: 'صاحب حلال', city: 'حفر الباطن', adsCount: 2, status: 'نشط', joinedAt: '2025-09-02' },
  { id: 'U-5', name: 'فهد الحربي', role: 'مربي موثق', city: 'الطائف', adsCount: 2, status: 'نشط', joinedAt: '2026-01-20' },
  { id: 'U-6', name: 'مربط الجنادرية', role: 'مربي موثق', city: 'الرياض', adsCount: 1, status: 'نشط', joinedAt: '2026-03-11' },
  { id: 'U-7', name: 'سلطان العتيبي', role: 'صاحب حلال', city: 'الرياض', adsCount: 1, status: 'معلق', joinedAt: '2026-11-28' },
  { id: 'U-8', name: 'سعد القحطاني', role: 'مشتري', city: 'جدة', adsCount: 0, status: 'نشط', joinedAt: '2026-10-19' },
];

export const INITIAL_ROLE_PERMISSIONS: RolePermissionConfig[] = [
  {
    role: 'مدير المنصة',
    label: 'صلاحيات كاملة لإدارة المنصة والمدفوعات',
    canApproveAds: true,
    canVerifyBreeders: true,
    canManagePayments: true,
    canResolveReports: true,
  },
  {
    role: 'مشرف مراجعة',
    label: 'فحص الإعلانات والبلاغات وسجلات السلالات',
    canApproveAds: true,
    canVerifyBreeders: true,
    canManagePayments: false,
    canResolveReports: true,
  },
  {
    role: 'مربي موثق',
    label: 'نشر الإعلانات الموثقة وطلب شهادات الأنساب',
    canApproveAds: false,
    canVerifyBreeders: false,
    canManagePayments: false,
    canResolveReports: false,
  },
];

export const INITIAL_CATEGORIES: CategoryBreed[] = [
  {
    id: 'sheep',
    name: 'الأغنام',
    color: '#166534',
    breeds: ['النعيمي', 'الحري', 'النجدي', 'السواكني', 'الرفيدي'],
  },
  {
    id: 'camels',
    name: 'الإبل',
    color: '#F59E0B',
    breeds: ['المجاهيم', 'الوضح', 'الشعل', 'الصفر', 'الحمر'],
  },
  {
    id: 'goats',
    name: 'الماعز',
    color: '#3B82F6',
    breeds: ['العارضي', 'الحجازي', 'الشامي', 'التهامي'],
  },
  {
    id: 'cows',
    name: 'الأبقار',
    color: '#EF4444',
    breeds: ['هولشتاين', 'البلدي', 'الجيرسي'],
  },
  {
    id: 'equine-poultry',
    name: 'الخيول والدواجن',
    color: '#10B981',
    breeds: ['عربي أصيل', 'الدجاج البلدي', 'البراهما'],
  },
];

export const CHART_SERIES: Record<ChartRange, { label: string; points: ChartDataPoint[] }> = {
  '7d': {
    label: 'آخر 7 أيام',
    points: [
      { label: 'الأحد', volumeSar: 42, inquiries: 19 },
      { label: 'الإثنين', volumeSar: 56, inquiries: 26 },
      { label: 'الثلاثاء', volumeSar: 49, inquiries: 23 },
      { label: 'الأربعاء', volumeSar: 74, inquiries: 38 },
      { label: 'الخميس', volumeSar: 88, inquiries: 46 },
      { label: 'الجمعة', volumeSar: 67, inquiries: 34 },
      { label: 'السبت', volumeSar: 105, inquiries: 59 },
    ],
  },
  '30d': {
    label: 'آخر 30 يوماً',
    points: [
      { label: '1 نوفمبر', volumeSar: 36, inquiries: 22 },
      { label: '5 نوفمبر', volumeSar: 54, inquiries: 31 },
      { label: '10 نوفمبر', volumeSar: 48, inquiries: 27 },
      { label: '15 نوفمبر', volumeSar: 79, inquiries: 48 },
      { label: '20 نوفمبر', volumeSar: 71, inquiries: 42 },
      { label: '25 نوفمبر', volumeSar: 96, inquiries: 63 },
      { label: '29 نوفمبر', volumeSar: 118, inquiries: 79 },
    ],
  },
  '90d': {
    label: 'آخر 90 يوماً',
    points: [
      { label: 'الأسبوع 1', volumeSar: 40, inquiries: 24 },
      { label: 'الأسبوع 3', volumeSar: 58, inquiries: 33 },
      { label: 'الأسبوع 5', volumeSar: 69, inquiries: 41 },
      { label: 'الأسبوع 7', volumeSar: 84, inquiries: 52 },
      { label: 'الأسبوع 9', volumeSar: 92, inquiries: 59 },
      { label: 'الأسبوع 11', volumeSar: 108, inquiries: 71 },
      { label: 'الأسبوع 13', volumeSar: 126, inquiries: 86 },
    ],
  },
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'N-1', title: 'إعلانان جديدان في مرباع بانتظار المراجعة', time: 'قبل 12 دقيقة', read: false, targetSection: 'ads-review' },
  { id: 'N-2', title: 'طلب توثيق مربي جديد: سلطان العتيبي (الرياض)', time: 'قبل 40 دقيقة', read: false, targetSection: 'verifications' },
  { id: 'N-3', title: 'بلاغ مفتوح للتحقق من شهادة سلالة فحل نعيمي', time: 'قبل 30 دقيقة', read: false, targetSection: 'reports-reviews' },
];
