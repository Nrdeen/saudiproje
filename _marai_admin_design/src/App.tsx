import React, { useState, useMemo } from 'react';
import { CheckCircle2, X, MapPin, Eye, ShieldCheck, XCircle, Store, ArrowLeft } from 'lucide-react';
import {
  ActivityItem,
  AdminMessage,
  BreederReview,
  BreederVerification,
  BreedingServiceRequest,
  CategoryBreed,
  CommissionTransaction,
  INITIAL_ACTIVITIES,
  INITIAL_CATEGORIES,
  INITIAL_COMMISSIONS,
  INITIAL_LISTINGS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PEDIGREE_RECORDS,
  INITIAL_REPORTS,
  INITIAL_REVIEWS,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_SERVICE_REQUESTS,
  INITIAL_USERS,
  INITIAL_VERIFICATIONS,
  ListingItem,
  NavSectionId,
  NotificationItem,
  OpenReport,
  PedigreeRecord,
  PlatformUser,
  PlatformUserRole,
  RolePermissionConfig,
} from './data/dashboardData';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewDashboard } from './components/OverviewDashboard';
import {
  AdsReviewSectionView,
  CategoriesRecordsView,
  CommissionsView,
  MessagesRequestsView,
  ReportsReviewsView,
  ReportsSettingsView,
  UsersPermissionsView,
  VerificationsView,
} from './components/SecondaryViews';
import { PrintableReport } from './components/PrintableReport';
import {
  exportDataJson,
  ExportFormat,
  exportListingsCsv,
  exportWorkbookXlsx,
} from './utils/exportReports';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [showStorePreview, setShowStorePreview] = useState(false);
  const [previewCategory, setPreviewCategory] = useState<string>('الكل');
  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null);

  const [listings, setListings] = useState<ListingItem[]>(INITIAL_LISTINGS);
  const [verifications, setVerifications] = useState<BreederVerification[]>(INITIAL_VERIFICATIONS);
  const [reports, setReports] = useState<OpenReport[]>(INITIAL_REPORTS);
  const [reviews, setReviews] = useState<BreederReview[]>(INITIAL_REVIEWS);
  const [pedigreeRecords, setPedigreeRecords] =
    useState<PedigreeRecord[]>(INITIAL_PEDIGREE_RECORDS);
  const [commissions, setCommissions] = useState<CommissionTransaction[]>(INITIAL_COMMISSIONS);
  const [commissionRate, setCommissionRate] = useState<number>(2.5);
  const [messages, setMessages] = useState<AdminMessage[]>(INITIAL_MESSAGES);
  const [serviceRequests, setServiceRequests] =
    useState<BreedingServiceRequest[]>(INITIAL_SERVICE_REQUESTS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [users, setUsers] = useState<PlatformUser[]>(INITIAL_USERS);
  const [rolePermissions, setRolePermissions] =
    useState<RolePermissionConfig[]>(INITIAL_ROLE_PERMISSIONS);
  const [categories, setCategories] = useState<CategoryBreed[]>(INITIAL_CATEGORIES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const pendingAdsCount = useMemo(
    () => listings.filter((l) => l.status === 'pending').length,
    [listings]
  );

  const pendingVerificationsCount = useMemo(
    () => verifications.filter((v) => v.status === 'pending').length,
    [verifications]
  );

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'open').length,
    [reports]
  );

  const messagesAndRequestsCount = useMemo(
    () =>
      messages.filter((m) => !m.read).length +
      serviceRequests.filter((s) => s.status === 'قيد المعالجة').length,
    [messages, serviceRequests]
  );

  const totalCommissionsSar = useMemo(
    () =>
      commissions
        .filter((c) => c.status === 'محصل')
        .reduce((sum, c) => sum + c.commissionAmount, 0),
    [commissions]
  );

  const pendingPayoutsSar = useMemo(
    () =>
      commissions
        .filter((c) => c.status === 'بانتظار التحويل')
        .reduce((sum, c) => sum + c.commissionAmount, 0),
    [commissions]
  );

  const approvedListings = useMemo(
    () =>
      listings.filter(
        (l) =>
          l.status === 'approved' &&
          (previewCategory === 'الكل' || l.category === previewCategory)
      ),
    [listings, previewCategory]
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      showToast('تم تحديث بيانات منصة مرباع بنجاح');
    }, 500);
  };

  const handleAddListing = (item: Omit<ListingItem, 'id' | 'createdAt' | 'views' | 'status'>) => {
    const newItem: ListingItem = {
      ...item,
      id: `MRB-${213 + listings.length}`,
      createdAt: 'الآن',
      views: 1,
      status: 'pending',
    };
    setListings((prev) => [newItem, ...prev]);
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        title: `عرض جديد بانتظار المراجعة: ${newItem.breed}`,
        detail: `${newItem.seller} · ${newItem.city} · ${newItem.price.toLocaleString('en-US')} ر.س`,
        timeAgo: 'الآن',
        type: 'ad',
      },
      ...prev,
    ]);
    showToast(`تمت إضافة الإعلان (${newItem.pedigreeCode}) لقائمة المراجعة`);
  };

  const handleApproveAd = (id: string) => {
    const target = listings.find((l) => l.id === id);
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'approved' } : l)));
    setSelectedListing((prev) => (prev && prev.id === id ? { ...prev, status: 'approved' } : prev));
    if (target) {
      setActivities((prev) => [
        {
          id: `ACT-${Date.now()}`,
          title: `تم اعتماد إعلان: ${target.breed}`,
          detail: `${target.seller} · ${target.city}`,
          timeAgo: 'الآن',
          type: 'check',
        },
        ...prev,
      ]);
      showToast(`تم اعتماد الإعلان (${target.pedigreeCode}) ونشره في مرباع`);
    }
  };

  const handleRejectAd = (id: string) => {
    const target = listings.find((l) => l.id === id);
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'rejected' } : l)));
    setSelectedListing((prev) => (prev && prev.id === id ? { ...prev, status: 'rejected' } : prev));
    if (target) {
      showToast(`تم رفض الإعلان (${target.pedigreeCode})`);
    }
  };

  const handleVerifyBreeder = (id: string) => {
    const target = verifications.find((v) => v.id === id);
    setVerifications((prev) => prev.map((v) => (v.id === id ? { ...v, status: 'verified' } : v)));
    if (target) {
      setActivities((prev) => [
        {
          id: `ACT-${Date.now()}`,
          title: `تم توثيق المربي ${target.name}`,
          detail: `${target.farmName} · ${target.city}`,
          timeAgo: 'الآن',
          type: 'user',
        },
        ...prev,
      ]);
      showToast(`تم توثيق ${target.farmName}`);
    }
  };

  const handleResolveReport = (id: string) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r)));
    showToast('تم إغلاق البلاغ ومعالجته بنجاح');
  };

  const handleToggleReviewStatus = (id: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: r.status === 'منشور' ? 'مخفي' : 'منشور' } : r
      )
    );
    showToast('تم تحديث حالة التقييم');
  };

  const handleVerifyPedigree = (id: string) => {
    setPedigreeRecords((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'موثق' } : p))
    );
    showToast('تم اعتماد وتوثيق سجل السلالة');
  };

  const handleAddPedigreeRecord = (rec: Omit<PedigreeRecord, 'id' | 'registeredAt' | 'status'>) => {
    const newRec: PedigreeRecord = {
      ...rec,
      id: `PED-${905 + pedigreeRecords.length}`,
      registeredAt: '2026-11-29',
      status: 'موثق',
    };
    setPedigreeRecords((prev) => [newRec, ...prev]);
    showToast(`تم إصدار سجل سلالة جديد (${newRec.code})`);
  };

  const handleSettleCommission = (id: string) => {
    setCommissions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'محصل' } : c))
    );
    showToast('تم تأكيد تحصيل العمولة بنجاح');
  };

  const handleReplyMessage = (id: string, replyText: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              read: true,
              replies: [...m.replies, { author: 'إدارة مرباع', text: replyText, time: 'الآن' }],
            }
          : m
      )
    );
    showToast('تم إرسال الرد بنجاح');
  };

  const handleMarkMessageRead = (id: string) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  };

  const handleCompleteService = (id: string) => {
    setServiceRequests((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'مكتمل' } : s))
    );
    showToast('تم تأكيد إنجاز طلب التوثيق');
  };

  const handleAddBreed = (catId: string, breedName: string) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId && !c.breeds.includes(breedName)
          ? { ...c, breeds: [...c.breeds, breedName] }
          : c
      )
    );
    showToast(`تم إضافة سلالة "${breedName}" بنجاح`);
  };

  const handleToggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'نشط' ? 'معلق' : 'نشط' } : u
      )
    );
    showToast('تم تحديث حالة الحساب');
  };

  const handleChangeUserRole = (id: string, role: PlatformUserRole) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    showToast('تم تحديث دور وصلاحية المستخدم');
  };

  const handleTogglePermission = (
    role: PlatformUserRole,
    key: 'canApproveAds' | 'canVerifyBreeders' | 'canManagePayments' | 'canResolveReports'
  ) => {
    setRolePermissions((prev) =>
      prev.map((p) => (p.role === role ? { ...p, [key]: !p[key] } : p))
    );
    showToast('تم تحديث مصفوفة الصلاحيات');
  };

  const handleExport = (format: ExportFormat) => {
    if (format === 'csv') {
      exportListingsCsv(listings);
      showToast('تم تصدير التقرير بصيغة CSV');
      return;
    }
    if (format === 'xlsx') {
      exportWorkbookXlsx(listings, commissions, categories, commissionRate);
      showToast('تم تصدير مصنف إكسل (Excel .xlsx) بنجاح');
      return;
    }
    if (format === 'json') {
      exportDataJson(listings, commissions, categories, commissionRate);
      showToast('تم تصدير البيانات المنظمة بصيغة JSON');
      return;
    }
    if (format === 'pdf') {
      showToast('تم تجهيز التقرير التنفيذي للطباعة والحفظ بصيغة PDF');
      window.setTimeout(() => {
        window.print();
      }, 150);
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('تم تحديد جميع التنبيهات كمقروءة');
  };

  return (
    <>
      <div dir="rtl" className="flex min-h-screen w-full bg-[#F5F6F7] text-[#111827] print:hidden">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        pendingAdsCount={pendingAdsCount}
        pendingVerificationsCount={pendingVerificationsCount}
        openReportsCount={openReportsCount}
        messagesAndRequestsCount={messagesAndRequestsCount}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        onOpenAccount={() => setActiveSection('reports-settings')}
        onSignOutClick={() => setShowSignOutModal(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-[#F5F6F7]">
        <TopBar
          activeSection={activeSection}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onNavigate={setActiveSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenStorePreview={() => setShowStorePreview(true)}
          listings={listings}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-4 lg:px-6 lg:py-4">
          {activeSection === 'overview' && (
            <OverviewDashboard
              totalUsers={users.length}
              listings={listings}
              verifications={verifications}
              reports={reports}
              messagesAndRequestsCount={messagesAndRequestsCount}
              totalCommissionsSar={totalCommissionsSar}
              pendingPayoutsSar={pendingPayoutsSar}
              categories={categories}
              activities={activities}
              onNavigate={setActiveSection}
              onApproveAd={handleApproveAd}
              onVerifyBreeder={handleVerifyBreeder}
              onSelectListing={setSelectedListing}
              onExport={handleExport}
            />
          )}

          {activeSection === 'ads-review' && (
            <AdsReviewSectionView
              listings={listings}
              onApproveAd={handleApproveAd}
              onRejectAd={handleRejectAd}
              onAddListing={handleAddListing}
              onSelectListing={setSelectedListing}
            />
          )}

          {activeSection === 'categories' && (
            <CategoriesRecordsView
              categories={categories}
              listings={listings}
              pedigreeRecords={pedigreeRecords}
              onAddBreed={handleAddBreed}
              onVerifyPedigree={handleVerifyPedigree}
              onAddPedigreeRecord={handleAddPedigreeRecord}
            />
          )}

          {activeSection === 'users' && (
            <UsersPermissionsView
              users={users}
              permissions={rolePermissions}
              onToggleUserStatus={handleToggleUserStatus}
              onChangeUserRole={handleChangeUserRole}
              onTogglePermission={handleTogglePermission}
            />
          )}

          {activeSection === 'verifications' && (
            <VerificationsView
              verifications={verifications}
              onVerifyBreeder={handleVerifyBreeder}
            />
          )}

          {activeSection === 'reports-reviews' && (
            <ReportsReviewsView
              reports={reports}
              reviews={reviews}
              onResolveReport={handleResolveReport}
              onToggleReviewStatus={handleToggleReviewStatus}
            />
          )}

          {activeSection === 'commissions' && (
            <CommissionsView
              transactions={commissions}
              commissionRate={commissionRate}
              onSettleCommission={handleSettleCommission}
            />
          )}

          {activeSection === 'messages-requests' && (
            <MessagesRequestsView
              messages={messages}
              requests={serviceRequests}
              onReplyMessage={handleReplyMessage}
              onMarkMessageRead={handleMarkMessageRead}
              onCompleteService={handleCompleteService}
            />
          )}

          {activeSection === 'reports-settings' && (
            <ReportsSettingsView
              listings={listings}
              transactions={commissions}
              commissionRate={commissionRate}
              onChangeCommissionRate={setCommissionRate}
              onExport={handleExport}
              onSaveToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Listing Details Slide-Over Drawer */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-xs"
          onClick={() => setSelectedListing(null)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col justify-between border-r border-[#E5E7EB] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-4">
                <div>
                  <span className="font-mono-code text-xs font-bold text-[#1D5438]">
                    {selectedListing.pedigreeCode}
                  </span>
                  <h2 className="mt-1 font-display text-lg font-extrabold text-[#111827]">
                    تفاصيل الإعلان في مرباع
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedListing(null)}
                  className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]"
                  aria-label="إغلاق"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-[#111827]">{selectedListing.title}</h3>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    {selectedListing.category} · سلالة {selectedListing.breed}{' '}
                    {selectedListing.isSire ? '· فحل منتج موثق' : ''}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
                  <div>
                    <span className="text-[11px] font-semibold text-[#6B7280]">السعر المطلوب</span>
                    <p className="mt-0.5 text-lg font-extrabold text-[#1D5438] tabular-nums">
                      {selectedListing.price.toLocaleString('en-US')} ر.س
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#6B7280]">المشاهدات</span>
                    <p className="mt-0.5 flex items-center gap-1 text-lg font-extrabold text-[#111827] tabular-nums">
                      <Eye className="h-4 w-4 text-[#1D5438]" />
                      <span>{selectedListing.views}</span>
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#F3F4F6] rounded-xl border border-[#E5E7EB] px-4 text-xs">
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#6B7280]">المربي / المرابط</span>
                    <span className="font-bold text-[#111827]">{selectedListing.seller}</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#6B7280]">المنطقة / المدينة</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#111827]">
                      <MapPin className="h-3.5 w-3.5 text-[#1D5438]" />
                      <span>{selectedListing.city}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#6B7280]">تاريخ الإضافة</span>
                    <span className="font-semibold text-[#4B5563]">{selectedListing.createdAt}</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <span className="text-[#6B7280]">حالة الاعتماد</span>
                    <span className="font-bold text-[#111827]">
                      {selectedListing.status === 'approved'
                        ? 'معتمد في السوق'
                        : selectedListing.status === 'pending'
                        ? 'بانتظار المراجعة'
                        : 'مرفوض'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-t border-[#F3F4F6] pt-4">
              {selectedListing.status !== 'approved' && (
                <button
                  type="button"
                  onClick={() => handleApproveAd(selectedListing.id)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1D5438] py-2.5 text-xs font-bold text-white hover:bg-[#16422B]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>اعتماد ونشر الإعلان</span>
                </button>
              )}
              {selectedListing.status !== 'rejected' && (
                <button
                  type="button"
                  onClick={() => handleRejectAd(selectedListing.id)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEECEE] py-2.5 text-xs font-bold text-[#DC2626] hover:bg-[#FEE2E2]"
                >
                  <XCircle className="h-4 w-4" />
                  <span>رفض الإعلان</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Live Marketplace Storefront Preview Modal */}
      {showStorePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
          onClick={() => setShowStorePreview(false)}
        >
          <div
            className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E8ECEF] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8ECEF] bg-[#F7F8FA] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D5438] text-white">
                  <Store className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-extrabold text-[#111827]">
                    معاينة واجهة منصة مرباع للزوار
                  </h2>
                  <p className="text-[11.5px] text-[#6B7280]">
                    العروض المعتمدة والمنشورة حالياً في سوق المواشي السعودية ({approvedListings.length})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStorePreview(false)}
                className="rounded-lg p-1.5 text-[#6B7280] hover:bg-white hover:text-[#111827]"
                aria-label="إغلاق المعاينة"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-b border-[#F3F4F6] px-5 py-3">
              {['الكل', 'الأغنام', 'الإبل', 'الماعز', 'الأبقار', 'الخيول والدواجن'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPreviewCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    previewCategory === cat
                      ? 'bg-[#1D5438] text-white'
                      : 'bg-[#F4F5F7] text-[#4B5563] hover:bg-[#E5E7EB]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {approvedListings.length === 0 ? (
                <p className="py-10 text-center text-xs font-semibold text-[#6B7280]">
                  لا توجد عروض معتمدة في هذا التصنيف حالياً
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {approvedListings.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setShowStorePreview(false);
                        setSelectedListing(item);
                      }}
                      className="flex flex-col justify-between rounded-xl border border-[#E8ECEF] bg-white p-4 text-right transition-colors hover:border-[#1D5438] hover:bg-[#F5F9F7]/40"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-code text-[11px] font-bold text-[#1D5438]">
                            {item.pedigreeCode}
                          </span>
                          <span className="text-[11px] font-semibold text-[#6B7280]">
                            {item.category} · {item.breed}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-[13.5px] font-bold text-[#111827]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[11.5px] text-[#6B7280]">
                          {item.seller} · {item.city}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-[#F3F4F6] pt-2.5">
                        <span className="text-sm font-extrabold text-[#1D5438] tabular-nums">
                          {item.price.toLocaleString('en-US')} ر.س
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#6B7280] tabular-nums">
                          <Eye className="h-3.5 w-3.5" />
                          {item.views}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#E8ECEF] bg-[#F7F8FA] px-5 py-3.5">
              <span className="text-[11.5px] text-[#6B7280]">
                يظهر هذا العرض كما يشاهده زوار ومشترو منصة مرباع
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowStorePreview(false);
                  setActiveSection('ads-review');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white hover:bg-[#16422B]"
              >
                <span>إدارة الإعلانات والمراجعة</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 flex items-center gap-2.5 rounded-xl border border-[#2A6F4D]/40 bg-[#111E17] px-4 py-2.5 text-xs font-bold text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="mr-1 text-[#8EA398] hover:text-white"
            aria-label="إغلاق الإشعار"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Sign Out Confirmation Modal */}
      {showSignOutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xl">
            <h2 className="font-display text-base font-extrabold text-[#111827]">
              تسجيل الخروج من منصة مرباع
            </h2>
            <p className="mt-1.5 text-xs text-[#6B7280]">
              هل ترغب في إنهاء جلسة إدارة سوق المواشي السعودية لحساب خالد المنصور؟
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSignOutModal(false)}
                className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#4B5563] hover:bg-[#F9FAFB]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSignOutModal(false);
                  showToast('تم حفظ الجلسة بنجاح');
                }}
                className="rounded-xl bg-[#1D5438] px-4 py-2 text-xs font-bold text-white hover:bg-[#16422B]"
              >
                تأكيد الخروج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

    <PrintableReport
      listings={listings}
      transactions={commissions}
      totalUsers={users.length}
      commissionRate={commissionRate}
    />
  </>
  );
}
