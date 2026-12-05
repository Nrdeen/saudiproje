import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Search,
  ShieldCheck,
  AlertTriangle,
  Plus,
  UserCheck,
  Users,
  BarChart3,
  Settings,
  ClipboardCheck,
  Eye,
  Wallet,
  Mail,
  Star,
  Send,
  FileCheck2,
  Lock,
  Layers,
  Clock,
  MapPin,
  TrendingUp,
  BadgeCheck,
  GitFork,
} from 'lucide-react';
import {
  AdminMessage,
  BreederReview,
  BreederVerification,
  BreedingServiceRequest,
  CategoryBreed,
  CommissionTransaction,
  ListingItem,
  MirbaCategory,
  OpenReport,
  PedigreeRecord,
  PlatformUser,
  PlatformUserRole,
  RolePermissionConfig,
} from '../data/dashboardData';
import { ExportMenu } from './ExportMenu';
import { ExportFormat } from '../utils/exportReports';

const CATEGORY_COLORS: Record<MirbaCategory, string> = {
  الأغنام: '#166534',
  الإبل: '#F59E0B',
  الماعز: '#3B82F6',
  الأبقار: '#EF4444',
  'الخيول والدواجن': '#10B981',
};

const cardBase =
  'rounded-2xl border border-[#E6E9ED] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]';

/* -------------------------------------------------------------------------- */
/* Reusable Page Header & Compact Stat Card                                   */
/* -------------------------------------------------------------------------- */
interface SubPageHeaderProps {
  icon: React.ComponentType<{ className?: string }>;
  iconBg?: string;
  iconColor?: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

const SubPageHeader: React.FC<SubPageHeaderProps> = ({
  icon: Icon,
  iconBg = 'bg-[#E8F5EE]',
  iconColor = 'text-[#1D5438]',
  title,
  subtitle,
  actions,
}) => (
  <div className={`${cardBase} flex flex-wrap items-center justify-between gap-4 px-5 py-4`}>
    <div className="flex items-center gap-3.5">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <h2 className="font-display text-[19px] font-extrabold tracking-tight text-[#111827]">
          {title}
        </h2>
        <p className="text-[12.5px] text-[#6B7280]">{subtitle}</p>
      </div>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

interface MiniStatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  label: string;
  value: string | number;
  hint?: string;
  valueColor?: string;
}

const MiniStatCard: React.FC<MiniStatCardProps> = ({
  icon: Icon,
  iconBg,
  iconColor,
  label,
  value,
  hint,
  valueColor = 'text-[#111827]',
}) => (
  <div className={`${cardBase} flex items-center justify-between gap-3 p-4`}>
    <div className="min-w-0">
      <span className="block truncate text-[11.5px] font-bold text-[#6B7280]">{label}</span>
      <p className={`mt-1.5 font-display text-[22px] font-extrabold leading-none tabular-nums ${valueColor}`}>
        {value}
      </p>
      {hint && <span className="mt-1.5 block text-[10.5px] font-medium text-[#8C939D]">{hint}</span>}
    </div>
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}>
      <Icon className="h-5 w-5" />
    </span>
  </div>
);

/* -------------------------------------------------------------------------- */
/* 1. الإعلانات والمراجعة (Ads & Review)                                       */
/* -------------------------------------------------------------------------- */
interface AdsReviewSectionViewProps {
  listings: ListingItem[];
  onApproveAd: (id: string) => void;
  onRejectAd: (id: string) => void;
  onAddListing: (item: Omit<ListingItem, 'id' | 'createdAt' | 'views' | 'status'>) => void;
  onSelectListing: (item: ListingItem) => void;
}

export const AdsReviewSectionView: React.FC<AdsReviewSectionViewProps> = ({
  listings,
  onApproveAd,
  onRejectAd,
  onAddListing,
  onSelectListing,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [catFilter, setCatFilter] = useState<string>('الكل');
  const [query, setQuery] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MirbaCategory>('الأغنام');
  const [newBreed, setNewBreed] = useState('النعيمي');
  const [newSeller, setNewSeller] = useState('');
  const [newCity, setNewCity] = useState('الرياض');
  const [newPrice, setNewPrice] = useState('12500');
  const [newIsSire, setNewIsSire] = useState(true);

  const pendingAds = listings.filter((l) => l.status === 'pending');
  const approvedAds = listings.filter((l) => l.status === 'approved');
  const totalViews = listings.reduce((sum, l) => sum + l.views, 0);

  const filtered = listings.filter((item) => {
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchCat = catFilter === 'الكل' || item.category === catFilter;
    const matchQ =
      query.trim() === '' ||
      item.title.includes(query.trim()) ||
      item.breed.includes(query.trim()) ||
      item.seller.includes(query.trim()) ||
      item.city.includes(query.trim()) ||
      item.pedigreeCode.toLowerCase().includes(query.trim().toLowerCase());
    return matchStatus && matchCat && matchQ;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSeller.trim()) return;
    onAddListing({
      title: newTitle.trim(),
      category: newCategory,
      breed: newBreed.trim() || 'النعيمي',
      pedigreeCode: `SA-${Math.floor(1000 + Math.random() * 9000)}`,
      isSire: newIsSire,
      seller: newSeller.trim(),
      city: newCity.trim() || 'الرياض',
      price: Number(newPrice) || 5000,
    });
    setNewTitle('');
    setNewSeller('');
    setShowNewForm(false);
  };

  return (
    <div className="space-y-4">
      <SubPageHeader
        icon={ClipboardCheck}
        title="الإعلانات والمراجعة"
        subtitle="فحص السلالات الأصيلة واعتماد الإعلانات الجديدة وإدارة جميع عروض السوق"
        actions={
          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-[#16422B]"
          >
            <Plus className="h-3.5 w-3.5 text-[#34D399]" />
            <span>{showNewForm ? 'إغلاق النموذج' : 'إدراج إعلان جديد'}</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <MiniStatCard
          icon={Layers}
          iconBg="bg-[#EBF3FE]"
          iconColor="text-[#3B82F6]"
          label="إجمالي الإعلانات"
          value={listings.length}
          hint="جميع العروض المسجلة"
        />
        <MiniStatCard
          icon={CheckCircle2}
          iconBg="bg-[#E6F7EE]"
          iconColor="text-[#10B981]"
          label="معتمدة ونشطة"
          value={approvedAds.length}
          hint="معروضة حالياً في المنصة"
          valueColor="text-[#1D5438]"
        />
        <MiniStatCard
          icon={Clock}
          iconBg="bg-[#FEECEE]"
          iconColor="text-[#EF4444]"
          label="بانتظار المراجعة"
          value={pendingAds.length}
          hint="تتطلب قرار الاعتماد"
          valueColor={pendingAds.length > 0 ? 'text-[#DC2626]' : 'text-[#111827]'}
        />
        <MiniStatCard
          icon={Eye}
          iconBg="bg-[#FEF6E0]"
          iconColor="text-[#D97706]"
          label="إجمالي المشاهدات"
          value={totalViews.toLocaleString('en-US')}
          hint="تفاعل الزوار والمشترين"
        />
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className={`${cardBase} grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}
        >
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="عنوان الإعلان (مثال: فحل نعيمي صنف فاخر)"
            className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none sm:col-span-2"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as MirbaCategory)}
            className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs font-bold focus:border-[#1D5438] focus:outline-none"
          >
            <option value="الأغنام">الأغنام</option>
            <option value="الإبل">الإبل</option>
            <option value="الماعز">الماعز</option>
            <option value="الأبقار">الأبقار</option>
            <option value="الخيول والدواجن">الخيول والدواجن</option>
          </select>
          <input
            type="text"
            value={newBreed}
            onChange={(e) => setNewBreed(e.target.value)}
            placeholder="السلالة (النعيمي، الوضح...)"
            className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
          />
          <input
            type="text"
            required
            value={newSeller}
            onChange={(e) => setNewSeller(e.target.value)}
            placeholder="اسم المربي / المزرعة"
            className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
          />
          <input
            type="text"
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            placeholder="المنطقة / المدينة"
            className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            min="100"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="السعر (ر.س)"
            className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs tabular-nums focus:border-[#1D5438] focus:bg-white focus:outline-none"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#374151] cursor-pointer">
              <input
                type="checkbox"
                checked={newIsSire}
                onChange={(e) => setNewIsSire(e.target.checked)}
                className="accent-[#1D5438]"
              />
              <span>فحل منتج</span>
            </label>
            <button
              type="submit"
              className="rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white hover:bg-[#16422B]"
            >
              إرسال للمراجعة
            </button>
          </div>
        </form>
      )}

      {/* Pending Review Queue */}
      <div className={`${cardBase} p-5`}>
        <div className="mb-3 flex items-center justify-between border-b border-[#F1F3F5] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
            <h3 className="font-display text-[15px] font-extrabold text-[#111827]">
              قائمة الاعتماد الفوري ({pendingAds.length})
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-[#6B7280]">
            راجع المواصفات والشهادة قبل النشر
          </span>
        </div>

        {pendingAds.length === 0 ? (
          <div className="flex items-center justify-center gap-2 rounded-xl bg-[#F3F8F5] py-5 text-xs font-bold text-[#1D5438]">
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
            <span>تمت مراجعة جميع الإعلانات المعلقة بنجاح</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingAds.map((ad) => (
              <div
                key={ad.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#ECEEF1] bg-[#F9FAFB] px-4 py-3 transition-colors hover:border-[#1D5438]/30 hover:bg-white"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-code rounded-md bg-[#E8F5EE] px-2 py-0.5 text-[11px] font-bold text-[#1D5438]">
                      {ad.pedigreeCode}
                    </span>
                    <h4 className="text-[13.5px] font-bold text-[#111827]">{ad.title}</h4>
                  </div>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    {ad.category} / {ad.breed} · {ad.seller} ({ad.city}) ·{' '}
                    <span className="font-bold text-[#111827] tabular-nums">
                      {ad.price.toLocaleString('en-US')} ر.س
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectListing(ad)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-bold text-[#374151] hover:bg-[#F7F8FA]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>معاينة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveAd(ad.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D5438] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#16422B]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>اعتماد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectAd(ad.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEECEE] px-3.5 py-1.5 text-xs font-bold text-[#DC2626] transition-colors hover:bg-[#FEE2E2]"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>رفض</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className={`${cardBase} flex flex-wrap items-center justify-between gap-3 p-3.5`}>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'pending', label: 'بانتظار المراجعة' },
              { id: 'approved', label: 'معتمد' },
              { id: 'rejected', label: 'مرفوض' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                statusFilter === st.id
                  ? 'bg-[#1D5438] text-white'
                  : 'text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]'
              }`}
            >
              {st.label}
            </button>
          ))}

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-bold text-[#374151] focus:border-[#1D5438] focus:outline-none"
          >
            <option value="الكل">كل الفئات</option>
            <option value="الأغنام">الأغنام</option>
            <option value="الإبل">الإبل</option>
            <option value="الماعز">الماعز</option>
            <option value="الأبقار">الأبقار</option>
            <option value="الخيول والدواجن">الخيول والدواجن</option>
          </select>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="تصفية حسب السلالة أو المنطقة..."
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] py-1.5 pr-9 pl-3 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Full Listings Table */}
      <div className={`${cardBase} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-[13px]">
            <thead className="border-b border-[#F1F3F5] bg-[#F7F8FA] text-[11.5px] font-bold text-[#6B7280]">
              <tr>
                <th className="px-4 py-3">رمز السلالة</th>
                <th className="px-4 py-3">الإعلان</th>
                <th className="px-4 py-3">الفئة والسلالة</th>
                <th className="px-4 py-3">المربي</th>
                <th className="px-4 py-3">المدينة</th>
                <th className="px-4 py-3">السعر</th>
                <th className="px-4 py-3">المشاهدات</th>
                <th className="px-4 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-xs text-[#6B7280]">
                    لا توجد إعلانات مطابقة لخيارات التصفية الحالية
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectListing(item)}
                    className="cursor-pointer transition-colors hover:bg-[#F7F8FA]"
                  >
                    <td className="px-4 py-3 font-mono-code text-xs font-bold text-[#1D5438] tabular-nums">
                      {item.pedigreeCode}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#111827]">
                      {item.title}
                      {item.isSire && (
                        <span className="mr-2 text-[11px] font-bold text-[#D97706]">· فحل</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#4B5563]">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
                        />
                        <span>
                          {item.category} · {item.breed}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#374151]">{item.seller}</td>
                    <td className="px-4 py-3 text-[#6B7280]">{item.city}</td>
                    <td className="px-4 py-3 font-extrabold text-[#111827] tabular-nums whitespace-nowrap">
                      {item.price.toLocaleString('en-US')} ر.س
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6B7280] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5 text-[#9CA3AF]" />
                        {item.views}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-bold whitespace-nowrap">
                      {item.status === 'approved' && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-[#16A34A]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                          معتمد
                        </span>
                      )}
                      {item.status === 'pending' && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E0] px-2.5 py-0.5 text-[#D97706]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                          مراجعة
                        </span>
                      )}
                      {item.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEECEE] px-2.5 py-0.5 text-[#EF4444]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                          مرفوض
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. الفئات والسجلات (Categories & Pedigree Registries)                       */
/* -------------------------------------------------------------------------- */
interface CategoriesRecordsViewProps {
  categories: CategoryBreed[];
  listings: ListingItem[];
  pedigreeRecords: PedigreeRecord[];
  onAddBreed: (catId: string, breedName: string) => void;
  onVerifyPedigree: (id: string) => void;
  onAddPedigreeRecord: (rec: Omit<PedigreeRecord, 'id' | 'registeredAt' | 'status'>) => void;
}

export const CategoriesRecordsView: React.FC<CategoriesRecordsViewProps> = ({
  categories,
  listings,
  pedigreeRecords,
  onAddBreed,
  onVerifyPedigree,
  onAddPedigreeRecord,
}) => {
  const [tab, setTab] = useState<'categories' | 'records'>('categories');
  const [selectedCat, setSelectedCat] = useState(categories[0].id);
  const [breedInput, setBreedInput] = useState('');

  const [recCode, setRecCode] = useState('');
  const [recAnimal, setRecAnimal] = useState('');
  const [recCategory, setRecCategory] = useState<MirbaCategory>('الأغنام');
  const [recBreed, setRecBreed] = useState('النعيمي');
  const [recFarm, setRecFarm] = useState('');

  const handleAddBreed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!breedInput.trim()) return;
    onAddBreed(selectedCat, breedInput.trim());
    setBreedInput('');
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recAnimal.trim() || !recFarm.trim()) return;
    onAddPedigreeRecord({
      code: recCode.trim() || `SA-${Math.floor(1000 + Math.random() * 9000)}`,
      animalName: recAnimal.trim(),
      category: recCategory,
      breed: recBreed.trim() || 'النعيمي',
      farmName: recFarm.trim(),
      vaccinated: true,
    });
    setRecCode('');
    setRecAnimal('');
    setRecFarm('');
  };

  const totalAds = listings.length || 1;
  const totalBreedsCount = categories.reduce((sum, c) => sum + c.breeds.length, 0);

  return (
    <div className="space-y-4">
      <SubPageHeader
        icon={GitFork}
        title="الفئات والسجلات"
        subtitle="إدارة تصنيفات المواشي والسلالات الأصيلة وسجلات الأنساب والشهادات الوراثية"
        actions={
          <div className="inline-flex rounded-xl border border-[#E5E7EB] bg-[#F4F5F7] p-1">
            <button
              type="button"
              onClick={() => setTab('categories')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === 'categories'
                  ? 'bg-[#1D5438] text-white shadow-2xs'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              الفئات والسلالات
            </button>
            <button
              type="button"
              onClick={() => setTab('records')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === 'records'
                  ? 'bg-[#1D5438] text-white shadow-2xs'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              سجلات الأنساب ({pedigreeRecords.length})
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <MiniStatCard
          icon={GitFork}
          iconBg="bg-[#E8F5EE]"
          iconColor="text-[#1D5438]"
          label="التصنيفات الرئيسية"
          value={categories.length}
          hint={`${totalBreedsCount} سلالة مسجلة`}
        />
        <MiniStatCard
          icon={FileCheck2}
          iconBg="bg-[#EBF3FE]"
          iconColor="text-[#3B82F6]"
          label="سجلات الأنساب الموثقة"
          value={pedigreeRecords.filter((p) => p.status === 'موثق').length}
          hint="شهادات سلالة معتمدة"
        />
        <MiniStatCard
          icon={Clock}
          iconBg="bg-[#FEF6E0]"
          iconColor="text-[#D97706]"
          label="سجلات قيد الفحص"
          value={pedigreeRecords.filter((p) => p.status === 'قيد الفحص').length}
          hint="بانتظار المطابقة البيطرية"
        />
      </div>

      {tab === 'categories' ? (
        <>
          <form
            onSubmit={handleAddBreed}
            className={`${cardBase} flex flex-wrap items-center gap-3 p-4`}
          >
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs font-bold text-[#111827] focus:border-[#1D5438] focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={breedInput}
              onChange={(e) => setBreedInput(e.target.value)}
              placeholder="اسم السلالة الجديدة (مثال: الصفر، التهامي...)"
              className="flex-1 min-w-[220px] rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white hover:bg-[#16422B]"
            >
              <Plus className="h-3.5 w-3.5 text-[#34D399]" />
              <span>إضافة سلالة</span>
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const catItems = listings.filter((l) => l.category === cat.name);
              const count = catItems.length;
              const catValue = catItems.reduce((sum, l) => sum + l.price, 0);
              const pct = Math.round((count / totalAds) * 100);
              return (
                <div
                  key={cat.id}
                  className={`${cardBase} flex flex-col justify-between p-5 transition-colors hover:border-[#1D5438]/35`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-xl"
                          style={{ backgroundColor: `${cat.color}18` }}
                        >
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                        </span>
                        <h3 className="font-display text-[16px] font-extrabold text-[#111827]">
                          {cat.name}
                        </h3>
                      </div>
                      <span className="text-xs font-extrabold text-[#111827] tabular-nums">
                        {pct}%
                      </span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#ECEEF1]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(pct, 4)}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>

                    <p className="mt-3.5 text-xs font-medium leading-relaxed text-[#4B5563]">
                      <span className="font-bold text-[#111827]">السلالات:</span>{' '}
                      {cat.breeds.join(' · ')}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#F3F4F6] pt-3 text-[11.5px]">
                    <span className="font-bold text-[#6B7280] tabular-nums">{count} إعلانات</span>
                    <span className="font-extrabold text-[#1D5438] tabular-nums">
                      {catValue.toLocaleString('en-US')} ر.س
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <form
            onSubmit={handleAddRecord}
            className={`${cardBase} grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6`}
          >
            <input
              type="text"
              value={recCode}
              onChange={(e) => setRecCode(e.target.value)}
              placeholder="رمز السجل (اختياري)"
              className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs font-mono-code focus:border-[#1D5438] focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              required
              value={recAnimal}
              onChange={(e) => setRecAnimal(e.target.value)}
              placeholder="اسم / وصف السلالة"
              className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
            />
            <select
              value={recCategory}
              onChange={(e) => setRecCategory(e.target.value as MirbaCategory)}
              className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs font-bold focus:border-[#1D5438] focus:outline-none"
            >
              <option value="الأغنام">الأغنام</option>
              <option value="الإبل">الإبل</option>
              <option value="الماعز">الماعز</option>
              <option value="الأبقار">الأبقار</option>
              <option value="الخيول والدواجن">الخيول والدواجن</option>
            </select>
            <input
              type="text"
              value={recBreed}
              onChange={(e) => setRecBreed(e.target.value)}
              placeholder="السلالة"
              className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              required
              value={recFarm}
              onChange={(e) => setRecFarm(e.target.value)}
              placeholder="اسم المرابط / المزرعة"
              className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white hover:bg-[#16422B]"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>تسجيل شهادة</span>
            </button>
          </form>

          <div className={`${cardBase} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[13px]">
                <thead className="border-b border-[#F1F3F5] bg-[#F7F8FA] text-[11.5px] font-bold text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-3">رمز السجل</th>
                    <th className="px-4 py-3">الحيوان / الفحل</th>
                    <th className="px-4 py-3">الفئة والسلالة</th>
                    <th className="px-4 py-3">المرابط</th>
                    <th className="px-4 py-3">التحصين</th>
                    <th className="px-4 py-3">تاريخ التسجيل</th>
                    <th className="px-4 py-3">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {pedigreeRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F7F8FA]">
                      <td className="px-4 py-3 font-mono-code text-xs font-bold text-[#1D5438]">
                        {rec.code}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#111827]">{rec.animalName}</td>
                      <td className="px-4 py-3 text-[#4B5563]">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: CATEGORY_COLORS[rec.category] }}
                          />
                          {rec.category} · {rec.breed}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#374151]">{rec.farmName}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#16A34A]">
                        {rec.vaccinated ? 'محصن بالكامل' : 'غير مكتمل'}
                      </td>
                      <td className="px-4 py-3 font-mono-code text-xs text-[#6B7280] tabular-nums">
                        {rec.registeredAt}
                      </td>
                      <td className="px-4 py-3">
                        {rec.status === 'قيد الفحص' ? (
                          <button
                            type="button"
                            onClick={() => onVerifyPedigree(rec.id)}
                            className="rounded-lg bg-[#1D5438] px-3 py-1 text-xs font-bold text-white hover:bg-[#16422B]"
                          >
                            اعتماد السجل
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-xs font-bold text-[#16A34A]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                            سجل موثق
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. المستخدمون والصلاحيات (Users & Permissions)                              */
/* -------------------------------------------------------------------------- */
interface UsersPermissionsViewProps {
  users: PlatformUser[];
  permissions: RolePermissionConfig[];
  onToggleUserStatus: (id: string) => void;
  onChangeUserRole: (id: string, role: PlatformUserRole) => void;
  onTogglePermission: (
    role: PlatformUserRole,
    key: 'canApproveAds' | 'canVerifyBreeders' | 'canManagePayments' | 'canResolveReports'
  ) => void;
}

export const UsersPermissionsView: React.FC<UsersPermissionsViewProps> = ({
  users,
  permissions,
  onToggleUserStatus,
  onChangeUserRole,
  onTogglePermission,
}) => {
  const [tab, setTab] = useState<'users' | 'permissions'>('users');
  const [roleFilter, setRoleFilter] = useState<string>('الكل');

  const visibleUsers = users.filter((u) => roleFilter === 'الكل' || u.role === roleFilter);
  const activeCount = users.filter((u) => u.status === 'نشط').length;
  const verifiedBreedersCount = users.filter((u) => u.role === 'مربي موثق').length;
  const adminsCount = users.filter(
    (u) => u.role === 'مدير المنصة' || u.role === 'مشرف مراجعة'
  ).length;

  return (
    <div className="space-y-4">
      <SubPageHeader
        icon={Users}
        iconBg="bg-[#EBF3FE]"
        iconColor="text-[#3B82F6]"
        title="المستخدمون والصلاحيات"
        subtitle="إدارة حسابات المربين والمشترين وضبط مصفوفة الصلاحيات للمشرفين"
        actions={
          <div className="inline-flex rounded-xl border border-[#E5E7EB] bg-[#F4F5F7] p-1">
            <button
              type="button"
              onClick={() => setTab('users')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === 'users'
                  ? 'bg-[#1D5438] text-white shadow-2xs'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              دليل المستخدمين
            </button>
            <button
              type="button"
              onClick={() => setTab('permissions')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === 'permissions'
                  ? 'bg-[#1D5438] text-white shadow-2xs'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>مصفوفة الصلاحيات</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <MiniStatCard
          icon={Users}
          iconBg="bg-[#EBF3FE]"
          iconColor="text-[#3B82F6]"
          label="إجمالي الحسابات"
          value={users.length}
          hint="جميع الأعضاء المسجلين"
        />
        <MiniStatCard
          icon={BadgeCheck}
          iconBg="bg-[#E6F7EE]"
          iconColor="text-[#10B981]"
          label="المربون الموثقون"
          value={verifiedBreedersCount}
          hint="حسابات بمزايا التوثيق"
          valueColor="text-[#1D5438]"
        />
        <MiniStatCard
          icon={Lock}
          iconBg="bg-[#FEF6E0]"
          iconColor="text-[#D97706]"
          label="فريق الإدارة والإشراف"
          value={adminsCount}
          hint="مدراء ومشرفو مراجعة"
        />
        <MiniStatCard
          icon={CheckCircle2}
          iconBg="bg-[#E8F5EE]"
          iconColor="text-[#1D5438]"
          label="الحسابات النشطة"
          value={activeCount}
          hint={`${users.length - activeCount} حساب معلق`}
        />
      </div>

      {tab === 'users' ? (
        <>
          <div className={`${cardBase} flex flex-wrap items-center gap-1.5 p-3`}>
            {['الكل', 'مدير المنصة', 'مشرف مراجعة', 'مربي موثق', 'صاحب حلال', 'مشتري'].map(
              (r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    roleFilter === r
                      ? 'bg-[#1D5438] text-white'
                      : 'text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]'
                  }`}
                >
                  {r}
                </button>
              )
            )}
          </div>

          <div className={`${cardBase} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[13px]">
                <thead className="border-b border-[#F1F3F5] bg-[#F7F8FA] text-[11.5px] font-bold text-[#6B7280]">
                  <tr>
                    <th className="px-4 py-3">الاسم / المرابط</th>
                    <th className="px-4 py-3">الدور والصلاحية</th>
                    <th className="px-4 py-3">المدينة</th>
                    <th className="px-4 py-3">الإعلانات</th>
                    <th className="px-4 py-3">تاريخ الانضمام</th>
                    <th className="px-4 py-3">الحالة</th>
                    <th className="px-4 py-3">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4F6]">
                  {visibleUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F7F8FA]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8F5EE] text-xs font-extrabold text-[#1D5438]">
                            {u.name.trim().charAt(0)}
                          </span>
                          <span className="font-bold text-[#111827]">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {u.role === 'مدير المنصة' ? (
                          <span className="inline-flex items-center rounded-lg bg-[#E8F5EE] px-2.5 py-1 text-xs font-bold text-[#1D5438]">
                            {u.role}
                          </span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) =>
                              onChangeUserRole(u.id, e.target.value as PlatformUserRole)
                            }
                            className="rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1 text-xs font-semibold text-[#374151] focus:border-[#1D5438] focus:outline-none"
                          >
                            <option value="مشرف مراجعة">مشرف مراجعة</option>
                            <option value="مربي موثق">مربي موثق</option>
                            <option value="صاحب حلال">صاحب حلال</option>
                            <option value="مشتري">مشتري</option>
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#6B7280]">{u.city}</td>
                      <td className="px-4 py-3 font-bold tabular-nums">{u.adsCount}</td>
                      <td className="px-4 py-3 font-mono-code text-xs text-[#6B7280] tabular-nums">
                        {u.joinedAt}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold">
                        {u.status === 'نشط' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-[#16A34A]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                            نشط
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E0] px-2.5 py-0.5 text-[#D97706]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                            معلق
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {u.role !== 'مدير المنصة' && (
                          <button
                            type="button"
                            onClick={() => onToggleUserStatus(u.id)}
                            className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-bold text-[#111827] transition-colors hover:border-[#1D5438] hover:bg-[#F5F9F7]"
                          >
                            {u.status === 'نشط' ? 'تعليق' : 'تفعيل'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className={`${cardBase} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-[13px]">
              <thead className="border-b border-[#F1F3F5] bg-[#F7F8FA] text-[11.5px] font-bold text-[#6B7280]">
                <tr>
                  <th className="px-5 py-3.5">الدور الوظيفي</th>
                  <th className="px-4 py-3.5">اعتماد الإعلانات</th>
                  <th className="px-4 py-3.5">توثيق المربين</th>
                  <th className="px-4 py-3.5">إدارة المدفوعات</th>
                  <th className="px-4 py-3.5">معالجة البلاغات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {permissions.map((perm) => (
                  <tr key={perm.role} className="hover:bg-[#F7F8FA]">
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#111827]">{perm.role}</p>
                      <p className="text-[11px] text-[#6B7280]">{perm.label}</p>
                    </td>
                    {(
                      [
                        'canApproveAds',
                        'canVerifyBreeders',
                        'canManagePayments',
                        'canResolveReports',
                      ] as const
                    ).map((key) => {
                      const enabled = perm[key];
                      const locked = perm.role === 'مدير المنصة';
                      return (
                        <td key={key} className="px-4 py-4">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            disabled={locked}
                            onClick={() => onTogglePermission(perm.role, key)}
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                              enabled ? 'bg-[#1D5438]' : 'bg-[#D1D5DB]'
                            } ${locked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <span
                              className={`pointer-events-none absolute right-[3px] top-[3px] h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                                enabled ? '-translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. توثيق المربين (Breeder Verifications)                                   */
/* -------------------------------------------------------------------------- */
interface VerificationsViewProps {
  verifications: BreederVerification[];
  onVerifyBreeder: (id: string) => void;
}

export const VerificationsView: React.FC<VerificationsViewProps> = ({
  verifications,
  onVerifyBreeder,
}) => {
  const pending = verifications.filter((v) => v.status === 'pending');
  const verified = verifications.filter((v) => v.status === 'verified');
  const totalVerifiedHerd = verified.reduce((sum, v) => sum + v.herdSize, 0);

  return (
    <div className="space-y-4">
      <SubPageHeader
        icon={ShieldCheck}
        title="توثيق المربين والمرابط"
        subtitle="مراجعة التراخيص الزراعية والسجلات البيطرية ومنح شارة المربي الموثق"
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <MiniStatCard
          icon={Clock}
          iconBg="bg-[#FEF6E0]"
          iconColor="text-[#D97706]"
          label="طلبات توثيق معلقة"
          value={pending.length}
          hint="بانتظار مراجعة الترخيص"
          valueColor={pending.length > 0 ? 'text-[#D97706]' : 'text-[#111827]'}
        />
        <MiniStatCard
          icon={BadgeCheck}
          iconBg="bg-[#E6F7EE]"
          iconColor="text-[#10B981]"
          label="المربون الموثقون"
          value={verified.length}
          hint="مرابط وعزب معتمدة"
          valueColor="text-[#1D5438]"
        />
        <MiniStatCard
          icon={Layers}
          iconBg="bg-[#EBF3FE]"
          iconColor="text-[#3B82F6]"
          label="حجم القطيع الموثق"
          value={`${totalVerifiedHerd} رأس`}
          hint="إجمالي الحلال المسجل"
        />
      </div>

      <div className={`${cardBase} p-5`}>
        <h3 className="mb-3 border-b border-[#F1F3F5] pb-3 font-display text-[15px] font-extrabold text-[#111827]">
          طلبات التوثيق قيد المراجعة ({pending.length})
        </h3>
        {pending.length === 0 ? (
          <div className="flex items-center justify-center gap-2 rounded-xl bg-[#F3F8F5] py-5 text-xs font-bold text-[#1D5438]">
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
            <span>تمت معالجة جميع طلبات توثيق المربين بنجاح</span>
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#ECEEF1] bg-[#F9FAFB] p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF6E0] text-sm font-extrabold text-[#B45309]">
                    {v.name.trim().charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#111827]">
                      {v.name} — {v.farmName}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#1D5438]" />
                        {v.city}
                      </span>
                      <span>· تخصص {v.specialty}</span>
                      <span>· {v.herdSize} رأس</span>
                      <span className="font-mono-code rounded bg-[#E8F5EE] px-2 py-0.5 text-[11px] font-bold text-[#1D5438]">
                        {v.licenseNumber}
                      </span>
                      <span>· {v.submittedAt}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onVerifyBreeder(v.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white hover:bg-[#16422B]"
                >
                  <UserCheck className="h-3.5 w-3.5 text-[#34D399]" />
                  <span>اعتماد وتوثيق المربي</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={`${cardBase} overflow-hidden`}>
        <div className="border-b border-[#F1F3F5] px-5 py-3.5">
          <h3 className="font-display text-[15px] font-extrabold text-[#111827]">
            سجل المربين الموثقين ({verified.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-[13px]">
            <thead className="border-b border-[#F1F3F5] bg-[#F7F8FA] text-[11.5px] font-bold text-[#6B7280]">
              <tr>
                <th className="px-4 py-3">المربي / المرابط</th>
                <th className="px-4 py-3">المدينة</th>
                <th className="px-4 py-3">التخصص</th>
                <th className="px-4 py-3">حجم القطيع</th>
                <th className="px-4 py-3">رقم الترخيص</th>
                <th className="px-4 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {verified.map((v) => (
                <tr key={v.id} className="hover:bg-[#F7F8FA]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E6F7EE] text-xs font-extrabold text-[#1D5438]">
                        {v.farmName.trim().charAt(0)}
                      </span>
                      <div>
                        <p className="font-bold text-[#111827]">{v.farmName}</p>
                        <p className="text-[11px] text-[#6B7280]">{v.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#6B7280]">{v.city}</td>
                  <td className="px-4 py-3 text-[#374151]">{v.specialty}</td>
                  <td className="px-4 py-3 font-bold tabular-nums">{v.herdSize} رأس</td>
                  <td className="px-4 py-3 font-mono-code text-xs font-semibold text-[#1D5438]">
                    {v.licenseNumber}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-xs font-bold text-[#16A34A]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                      موثق
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. البلاغات والتقييمات (Reports & Reviews)                                  */
/* -------------------------------------------------------------------------- */
interface ReportsReviewsViewProps {
  reports: OpenReport[];
  reviews: BreederReview[];
  onResolveReport: (id: string) => void;
  onToggleReviewStatus: (id: string) => void;
}

export const ReportsReviewsView: React.FC<ReportsReviewsViewProps> = ({
  reports,
  reviews,
  onResolveReport,
  onToggleReviewStatus,
}) => {
  const [tab, setTab] = useState<'reports' | 'reviews'>('reports');

  const openCount = reports.filter((r) => r.status === 'open').length;
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  return (
    <div className="space-y-4">
      <SubPageHeader
        icon={AlertTriangle}
        iconBg="bg-[#FEECEE]"
        iconColor="text-[#EF4444]"
        title="البلاغات والتقييمات"
        subtitle="معالجة بلاغات التحقق من السلالات ومراجعة تقييمات المشترين للمربين"
        actions={
          <div className="inline-flex rounded-xl border border-[#E5E7EB] bg-[#F4F5F7] p-1">
            <button
              type="button"
              onClick={() => setTab('reports')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === 'reports'
                  ? 'bg-[#1D5438] text-white shadow-2xs'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              البلاغات ({openCount} مفتوح)
            </button>
            <button
              type="button"
              onClick={() => setTab('reviews')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === 'reviews'
                  ? 'bg-[#1D5438] text-white shadow-2xs'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              تقييمات المربين ({reviews.length})
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <MiniStatCard
          icon={AlertTriangle}
          iconBg="bg-[#FEECEE]"
          iconColor="text-[#EF4444]"
          label="بلاغات مفتوحة"
          value={openCount}
          hint="تتطلب مراجعة فورية"
          valueColor={openCount > 0 ? 'text-[#DC2626]' : 'text-[#111827]'}
        />
        <MiniStatCard
          icon={CheckCircle2}
          iconBg="bg-[#E6F7EE]"
          iconColor="text-[#10B981]"
          label="بلاغات مغلقة"
          value={resolvedCount}
          hint="تمت معالجتها بنجاح"
          valueColor="text-[#1D5438]"
        />
        <MiniStatCard
          icon={Star}
          iconBg="bg-[#FEF6E0]"
          iconColor="text-[#F59E0B]"
          label="متوسط تقييم المربين"
          value={`${avgRating} / 5`}
          hint={`من ${reviews.length} تقييمات موثقة`}
        />
      </div>

      {tab === 'reports' ? (
        <div className={`${cardBase} p-5`}>
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ECEEF1] bg-[#F9FAFB] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-code rounded bg-white px-2 py-0.5 text-xs font-bold text-[#4B5563] border border-[#E5E7EB]">
                      {r.id}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                        r.priority === 'عالية'
                          ? 'bg-[#FEECEE] text-[#EF4444]'
                          : 'bg-[#FEF6E0] text-[#D97706]'
                      }`}
                    >
                      أولوية {r.priority}
                    </span>
                    <h3 className="text-sm font-bold text-[#111827]">{r.title}</h3>
                  </div>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    الإعلان: {r.targetAd} · {r.reporter} · {r.createdAt}
                  </p>
                </div>
                {r.status === 'open' ? (
                  <button
                    type="button"
                    onClick={() => onResolveReport(r.id)}
                    className="rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white hover:bg-[#16422B]"
                  >
                    إغلاق البلاغ
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7EE] px-3 py-1 text-xs font-bold text-[#16A34A]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                    تمت المعالجة
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className={`${cardBase} flex flex-wrap items-center justify-between gap-4 p-4`}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEF6E0] text-xs font-extrabold text-[#B45309]">
                  {rev.reviewerName.trim().charAt(0)}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#111827]">{rev.breederName}</span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FEF6E0] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">
                      <Star className="h-3 w-3 fill-current text-[#F59E0B]" />
                      {rev.rating}.0
                    </span>
                    <span className="text-xs text-[#6B7280]">· بواسطة {rev.reviewerName}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#374151]">{rev.comment}</p>
                  <span className="mt-1 block text-[11px] text-[#9CA3AF]">{rev.createdAt}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    rev.status === 'منشور'
                      ? 'bg-[#E6F7EE] text-[#16A34A]'
                      : 'bg-[#F3F4F6] text-[#6B7280]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      rev.status === 'منشور' ? 'bg-[#16A34A]' : 'bg-[#9CA3AF]'
                    }`}
                  />
                  {rev.status}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleReviewStatus(rev.id)}
                  className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-bold text-[#111827] hover:border-[#1D5438] hover:bg-[#F5F9F7]"
                >
                  {rev.status === 'منشور' ? 'إخفاء' : 'نشر'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. العمولات والمدفوعات (Commissions & Payments)                            */
/* -------------------------------------------------------------------------- */
interface CommissionsViewProps {
  transactions: CommissionTransaction[];
  commissionRate: number;
  onSettleCommission: (id: string) => void;
}

export const CommissionsView: React.FC<CommissionsViewProps> = ({
  transactions,
  commissionRate,
  onSettleCommission,
}) => {
  const collected = transactions
    .filter((t) => t.status === 'محصل')
    .reduce((sum, t) => sum + t.commissionAmount, 0);
  const pending = transactions
    .filter((t) => t.status === 'بانتظار التحويل')
    .reduce((sum, t) => sum + t.commissionAmount, 0);
  const totalCommission = collected + pending || 1;
  const collectedPct = Math.round((collected / totalCommission) * 100);

  return (
    <div className="space-y-4">
      <SubPageHeader
        icon={Wallet}
        iconBg="bg-[#E6F7EE]"
        iconColor="text-[#10B981]"
        title="العمولات والمدفوعات"
        subtitle="متابعة عمولات المبايعات في منصة مرباع والحوالات البنكية بالريال السعودي"
      />

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <MiniStatCard
          icon={CheckCircle2}
          iconBg="bg-[#E6F7EE]"
          iconColor="text-[#10B981]"
          label="إجمالي العمولات المحصلة"
          value={`${collected.toLocaleString('en-US')} ر.س`}
          hint="عمولات مؤكدة ومودعة"
          valueColor="text-[#1D5438]"
        />
        <MiniStatCard
          icon={Clock}
          iconBg="bg-[#FEF6E0]"
          iconColor="text-[#D97706]"
          label="عمولات بانتظار التحويل"
          value={`${pending.toLocaleString('en-US')} ر.س`}
          hint="قيد المطابقة البنكية"
          valueColor={pending > 0 ? 'text-[#D97706]' : 'text-[#111827]'}
        />
        <MiniStatCard
          icon={TrendingUp}
          iconBg="bg-[#EBF3FE]"
          iconColor="text-[#3B82F6]"
          label="نسبة عمولة المنصة"
          value={`${commissionRate}%`}
          hint={`نسبة التحصيل الفعلي ${collectedPct}%`}
          valueColor="text-[#1D4ED8]"
        />
      </div>

      {/* Collection Progress Strip */}
      <div className={`${cardBase} p-4`}>
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[#111827]">مؤشر تحصيل العمولات للدورة الحالية</span>
          <span className="text-[#1D5438] tabular-nums">{collectedPct}% محصل</span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#ECEEF1]">
          <div
            className="h-full rounded-full bg-[#1D5438] transition-all duration-300"
            style={{ width: `${collectedPct}%` }}
          />
        </div>
      </div>

      <div className={`${cardBase} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-[13px]">
            <thead className="border-b border-[#F1F3F5] bg-[#F7F8FA] text-[11.5px] font-bold text-[#6B7280]">
              <tr>
                <th className="px-4 py-3">رقم العملية</th>
                <th className="px-4 py-3">الإعلان / المبايعة</th>
                <th className="px-4 py-3">المربي</th>
                <th className="px-4 py-3">قيمة الصفقة</th>
                <th className="px-4 py-3">العمولة ({commissionRate}%)</th>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {transactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-[#F7F8FA]">
                  <td className="px-4 py-3 font-mono-code text-xs font-bold text-[#1D5438]">
                    {trx.id}
                  </td>
                  <td className="px-4 py-3 font-bold text-[#111827]">{trx.listingTitle}</td>
                  <td className="px-4 py-3 text-[#4B5563]">
                    {trx.breederName} · {trx.city}
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {trx.saleAmount.toLocaleString('en-US')} ر.س
                  </td>
                  <td className="px-4 py-3 font-extrabold text-[#111827] tabular-nums">
                    {trx.commissionAmount.toLocaleString('en-US')} ر.س
                  </td>
                  <td className="px-4 py-3 font-mono-code text-xs text-[#6B7280] tabular-nums">
                    {trx.date}
                  </td>
                  <td className="px-4 py-3">
                    {trx.status === 'بانتظار التحويل' ? (
                      <button
                        type="button"
                        onClick={() => onSettleCommission(trx.id)}
                        className="rounded-lg bg-[#1D5438] px-3 py-1 text-xs font-bold text-white hover:bg-[#16422B]"
                      >
                        تأكيد التحصيل
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-xs font-bold text-[#16A34A]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                        محصل
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. الرسائل والطلبات (Messages & Requests)                                  */
/* -------------------------------------------------------------------------- */
interface MessagesRequestsViewProps {
  messages: AdminMessage[];
  requests: BreedingServiceRequest[];
  onReplyMessage: (id: string, replyText: string) => void;
  onMarkMessageRead: (id: string) => void;
  onCompleteService: (id: string) => void;
}

export const MessagesRequestsView: React.FC<MessagesRequestsViewProps> = ({
  messages,
  requests,
  onReplyMessage,
  onMarkMessageRead,
  onCompleteService,
}) => {
  const [selectedMsgId, setSelectedMsgId] = useState<string>(messages[0]?.id ?? '');
  const [replyText, setReplyText] = useState('');

  const activeMessage = messages.find((m) => m.id === selectedMsgId) || messages[0];
  const unreadMsgsCount = messages.filter((m) => !m.read).length;
  const openReqCount = requests.filter((r) => r.status === 'قيد المعالجة').length;

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMessage || !replyText.trim()) return;
    onReplyMessage(activeMessage.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="space-y-4">
      <SubPageHeader
        icon={Mail}
        title="الرسائل والطلبات"
        subtitle="صندوق رسائل المربين والمشترين وطلبات توثيق السلالات والاستشارات البيطرية"
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <MiniStatCard
          icon={Mail}
          iconBg="bg-[#E8F5EE]"
          iconColor="text-[#1D5438]"
          label="رسائل غير مقروءة"
          value={unreadMsgsCount}
          hint={`من أصل ${messages.length} محادثات`}
        />
        <MiniStatCard
          icon={Clock}
          iconBg="bg-[#FEF6E0]"
          iconColor="text-[#D97706]"
          label="طلبات قيد المعالجة"
          value={openReqCount}
          hint="توثيق واستشارات"
        />
        <MiniStatCard
          icon={CheckCircle2}
          iconBg="bg-[#EBF3FE]"
          iconColor="text-[#3B82F6]"
          label="طلبات منجزة"
          value={requests.length - openReqCount}
          hint="مكتملة وموثقة"
        />
      </div>

      {/* Messages Split Pane */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className={`${cardBase} p-3.5 lg:col-span-5`}>
          <h3 className="mb-2.5 px-2 text-xs font-extrabold text-[#4B5563]">
            صندوق الرسائل ({messages.length})
          </h3>
          <div className="space-y-2">
            {messages.map((m) => {
              const isSelected = activeMessage?.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSelectedMsgId(m.id);
                    if (!m.read) onMarkMessageRead(m.id);
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl p-3 text-right transition-colors ${
                    isSelected
                      ? 'border border-[#1D5438]/35 bg-[#F3F8F5]'
                      : 'border border-transparent bg-[#F7F8FA] hover:bg-[#EFF1F4]'
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D5438] text-xs font-bold text-white">
                    {m.senderName.trim().charAt(0)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[#111827]">
                        {m.senderName}
                      </span>
                      <span className="shrink-0 text-[10.5px] text-[#6B7280]">{m.timeAgo}</span>
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-[#374151]">
                      {m.subject}
                    </p>
                    {!m.read && (
                      <span className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-bold text-[#1D5438]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1D5438]" />
                        رسالة جديدة
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className={`${cardBase} flex flex-col justify-between p-5 lg:col-span-7`}>
          {activeMessage ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-[#F1F3F5] pb-3.5">
                  <div>
                    <h3 className="font-display text-[15px] font-extrabold text-[#111827]">
                      {activeMessage.subject}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      من: {activeMessage.senderName} ({activeMessage.senderRole}) ·{' '}
                      {activeMessage.timeAgo}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="max-w-[90%] rounded-2xl rounded-tr-sm bg-[#F4F5F7] p-3.5 text-xs leading-relaxed text-[#111827]">
                    {activeMessage.body}
                  </div>

                  {activeMessage.replies.map((r, i) => (
                    <div
                      key={i}
                      className="mr-auto max-w-[90%] rounded-2xl rounded-tl-sm border border-[#1D5438]/20 bg-[#E8F5EE] p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-4 text-[11px] font-bold text-[#1D5438]">
                        <span>{r.author}</span>
                        <span>{r.time}</span>
                      </div>
                      <p className="mt-1 leading-relaxed text-[#111827]">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleSendReply}
                className="mt-5 flex items-center gap-2 border-t border-[#F1F3F5] pt-3.5"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="اكتب رد الإدارة للمرسل..."
                  className="flex-1 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2 text-xs focus:border-[#1D5438] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white hover:bg-[#16422B]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>إرسال الرد</span>
                </button>
              </form>
            </>
          ) : (
            <p className="py-10 text-center text-xs text-[#6B7280]">اختر رسالة لعرض تفاصيلها</p>
          )}
        </div>
      </div>

      {/* Breeding & Inspection Service Requests Table */}
      <div className={`${cardBase} overflow-hidden`}>
        <div className="border-b border-[#F1F3F5] px-5 py-3.5">
          <h3 className="font-display text-[15px] font-extrabold text-[#111827]">
            طلبات توثيق السلالات والاستشارات ({requests.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-[13px]">
            <thead className="border-b border-[#F1F3F5] bg-[#F7F8FA] text-[11.5px] font-bold text-[#6B7280]">
              <tr>
                <th className="px-4 py-3">الرمز</th>
                <th className="px-4 py-3">الطلب</th>
                <th className="px-4 py-3">المربي</th>
                <th className="px-4 py-3">المدينة</th>
                <th className="px-4 py-3">السلالة والعدد</th>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-[#F7F8FA]">
                  <td className="px-4 py-3 font-mono-code text-xs text-[#6B7280]">{req.id}</td>
                  <td className="px-4 py-3 font-bold text-[#111827]">{req.serviceType}</td>
                  <td className="px-4 py-3 text-[#374151]">{req.breederName}</td>
                  <td className="px-4 py-3 text-[#6B7280]">{req.city}</td>
                  <td className="px-4 py-3 text-[#374151] tabular-nums">
                    {req.breed} ({req.animalsCount} رأس)
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6B7280]">{req.requestedAt}</td>
                  <td className="px-4 py-3">
                    {req.status === 'قيد المعالجة' ? (
                      <button
                        type="button"
                        onClick={() => onCompleteService(req.id)}
                        className="rounded-lg bg-[#1D5438] px-3 py-1 text-xs font-bold text-white hover:bg-[#16422B]"
                      >
                        تأكيد الإنجاز
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7EE] px-2.5 py-0.5 text-xs font-bold text-[#16A34A]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                        مكتمل
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. التقارير والإعدادات (Reports & Settings)                                */
/* -------------------------------------------------------------------------- */
interface ReportsSettingsViewProps {
  listings: ListingItem[];
  transactions: CommissionTransaction[];
  commissionRate: number;
  onChangeCommissionRate: (rate: number) => void;
  onExport: (format: ExportFormat) => void;
  onSaveToast: (msg: string) => void;
}

export const ReportsSettingsView: React.FC<ReportsSettingsViewProps> = ({
  listings,
  transactions,
  commissionRate,
  onChangeCommissionRate,
  onExport,
  onSaveToast,
}) => {
  const [tab, setTab] = useState<'reports' | 'settings'>('reports');
  const [platformName, setPlatformName] = useState('مرباع — سوق المواشي السعودية');
  const [directContactOnly, setDirectContactOnly] = useState(true);
  const [requirePedigreeCode, setRequirePedigreeCode] = useState(true);

  const totalViews = listings.reduce((sum, l) => sum + l.views, 0);
  const totalValue = listings.reduce((sum, l) => sum + l.price, 0) || 1;
  const totalCommissions = transactions.reduce((sum, t) => sum + t.commissionAmount, 0);
  const sireRatio = Math.round(
    (listings.filter((l) => l.isSire).length / (listings.length || 1)) * 100
  );

  // Regional city breakdown
  const cityStatsMap = new Map<string, { city: string; count: number; valueSar: number }>();
  listings.forEach((l) => {
    const prev = cityStatsMap.get(l.city) || { city: l.city, count: 0, valueSar: 0 };
    prev.count += 1;
    prev.valueSar += l.price;
    cityStatsMap.set(l.city, prev);
  });
  const cityStats = Array.from(cityStatsMap.values()).sort((a, b) => b.valueSar - a.valueSar);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveToast('تم حفظ إعدادات المنصة والعمولات بنجاح');
  };

  return (
    <div className="space-y-4">
      <SubPageHeader
        icon={tab === 'reports' ? BarChart3 : Settings}
        title="التقارير والإعدادات"
        subtitle="تحليلات المدن والسلالات وتصدير البيانات وضبط سياسات المنصة والعمولة"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#E5E7EB] bg-[#F4F5F7] p-1">
              <button
                type="button"
                onClick={() => setTab('reports')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  tab === 'reports'
                    ? 'bg-[#1D5438] text-white shadow-2xs'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                التقارير والتحليلات
              </button>
              <button
                type="button"
                onClick={() => setTab('settings')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  tab === 'settings'
                    ? 'bg-[#1D5438] text-white shadow-2xs'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                إعدادات المنصة
              </button>
            </div>

            <ExportMenu onExport={onExport} variant="primary" />
          </div>
        }
      />

      {tab === 'reports' ? (
        <>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <MiniStatCard
              icon={Eye}
              iconBg="bg-[#EBF3FE]"
              iconColor="text-[#3B82F6]"
              label="إجمالي مشاهدات الإعلانات"
              value={totalViews.toLocaleString('en-US')}
              hint="زيارات وتصفح العروض"
              valueColor="text-[#1D4ED8]"
            />
            <MiniStatCard
              icon={Wallet}
              iconBg="bg-[#E8F5EE]"
              iconColor="text-[#1D5438]"
              label="القيمة الإجمالية للعروض"
              value={`${totalValue.toLocaleString('en-US')} ر.س`}
              hint={`${listings.length} إعلانات مسجلة`}
              valueColor="text-[#1D5438]"
            />
            <MiniStatCard
              icon={ShieldCheck}
              iconBg="bg-[#FEF6E0]"
              iconColor="text-[#D97706]"
              label="نسبة الفحول الموثقة"
              value={`${sireRatio}%`}
              hint="من إجمالي العروض"
            />
            <MiniStatCard
              icon={TrendingUp}
              iconBg="bg-[#E6F7EE]"
              iconColor="text-[#10B981]"
              label="إجمالي العمولات المسجلة"
              value={`${totalCommissions.toLocaleString('en-US')} ر.س`}
              hint={`بمعدل ${commissionRate}%`}
            />
          </div>

          <div className={`${cardBase} p-5`}>
            <div className="mb-4 flex items-center justify-between border-b border-[#F1F3F5] pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#1D5438]" />
                <h3 className="font-display text-[15px] font-extrabold text-[#111827]">
                  توزيع العروض والقيمة السوقية حسب مناطق المملكة
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#6B7280]">{cityStats.length} مناطق</span>
            </div>

            <div className="space-y-3">
              {cityStats.map((row) => {
                const sharePct = Math.round((row.valueSar / totalValue) * 100);
                return (
                  <div key={row.city} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#111827]">
                        {row.city}{' '}
                        <span className="font-medium text-[#6B7280]">({row.count} عروض)</span>
                      </span>
                      <span className="font-extrabold text-[#1D5438] tabular-nums">
                        {row.valueSar.toLocaleString('en-US')} ر.س ({sharePct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEEF1]">
                      <div
                        className="h-full rounded-full bg-[#1D5438] transition-all duration-300"
                        style={{ width: `${Math.max(sharePct, 4)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit} className={`${cardBase} max-w-2xl space-y-5 p-6`}>
          <div>
            <h3 className="font-display text-[15px] font-extrabold text-[#111827]">
              الهوية والعمولة المالية
            </h3>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              إعدادات اسم المنصة ونسبة العمولة المطبقة على المبايعات
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#374151]">اسم المنصة</label>
              <input
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2 text-sm font-semibold focus:border-[#1D5438] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#374151]">
                نسبة عمولة المنصة (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="15"
                value={commissionRate}
                onChange={(e) => onChangeCommissionRate(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2 text-sm font-bold tabular-nums focus:border-[#1D5438] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-[#F1F3F5] pt-4">
            <h3 className="font-display text-[15px] font-extrabold text-[#111827]">
              سياسات الأمان والتحقق
            </h3>

            <div className="flex items-center justify-between rounded-xl border border-[#E8ECEF] bg-[#F7F8FA] p-4">
              <div>
                <p className="text-xs font-bold text-[#111827]">التواصل المباشر مع المربين</p>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">
                  ربط المشتري بصاحب الحلال مباشرة في جميع مناطق المملكة
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={directContactOnly}
                onClick={() => setDirectContactOnly((v) => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  directContactOnly ? 'bg-[#1D5438]' : 'bg-[#D1D5DB]'
                }`}
              >
                <span
                  className={`pointer-events-none absolute right-[3px] top-[3px] h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                    directContactOnly ? '-translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E8ECEF] bg-[#F7F8FA] p-4">
              <div>
                <p className="text-xs font-bold text-[#111827]">إلزام التحقق من السلالة والتحصين</p>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">
                  مراجعة الصور والمواصفات قبل نشر إعلانات الفحول الأصيلة
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={requirePedigreeCode}
                onClick={() => setRequirePedigreeCode((v) => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  requirePedigreeCode ? 'bg-[#1D5438]' : 'bg-[#D1D5DB]'
                }`}
              >
                <span
                  className={`pointer-events-none absolute right-[3px] top-[3px] h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                    requirePedigreeCode ? '-translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[#1D5438] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#16422B]"
          >
            حفظ التغييرات
          </button>
        </form>
      )}
    </div>
  );
};
