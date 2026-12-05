import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  GitFork,
  History,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Palette,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  User as UserIcon,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AdminCommentItem,
  AdminInquiryItem,
  AdminOverviewStats,
  AdminReportItem,
  AdminSection,
  AdminUserSummary,
  Article,
  AuditLog,
  Breed,
  Category,
  FAQ,
  IndicativePrice,
  InquiryStatus,
  Listing,
  Region,
  SellerProfile,
  SellerVerificationStatus,
  User,
  UserRole,
} from '../../../types/marketplace';
import type { CommissionAdminSummary, CommissionRecord } from '../../../lib/commission';
import { api } from '../../../lib/api';
import { formatPriceSar, formatRelativeArabicTime } from '../../../lib/format';
import { Modal } from '../../Modal';
import {
  AdminKpiCard,
  AdminPaginationFooter,
  useDebouncedValue,
  userRoleLabel,
} from '../AdminShared';
import { AdminAuditSection } from '../AdminAuditSection';
import { AdminCatalogSection } from '../AdminCatalogSection';
import { AdminCommissionsSection } from '../AdminCommissionsSection';
import { AdminContentSection } from '../AdminContentSection';
import { AdminDesignStudioSection } from '../AdminDesignStudioSection';
import { AdminInquiriesSection } from '../AdminInquiriesSection';
import { AdminListingsSection } from '../AdminListingsSection';

interface MaraiAdminShellProps {
  activeSection: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  currentUser: User;
  allListings: Listing[];
  categories: Category[];
  breeds: Breed[];
  regions: Region[];
  sellers: SellerProfile[];
  adminSellers: AdminUserSummary[];
  auditLogs: AuditLog[];
  overview: AdminOverviewStats | null;
  adminUsers: AdminUserSummary[];
  adminReports: AdminReportItem[];
  adminInquiries: AdminInquiryItem[];
  commissions: CommissionRecord[];
  commissionSummary: CommissionAdminSummary | null;
  articles: Article[];
  faqs: FAQ[];
  indicativePrices: IndicativePrice[];
  onRefreshData?: () => Promise<void>;
  onNavigateAccount?: () => void;
  onNavigateMarketplace?: () => void;
  onLogout?: () => void;
  onSelectListing: (listing: Listing) => void;
  onApproveListing: (listingId: string) => Promise<void>;
  onRejectListing: (listingId: string, reason: string) => Promise<void>;
  onNotify?: (message: string) => void;
  onCreateBreed: (payload: {
    name: string;
    categoryId: string;
    origin: string;
    summary: string;
    avgWeightKg: string;
    priceRangeSar: string;
  }) => Promise<void>;
}

const NAV_ITEMS: Array<{
  id: AdminSection;
  label: string;
  group: string;
  icon: typeof LayoutGrid;
}> = [
  { id: 'overview', label: 'النظرة العامة', group: 'العمليات الرئيسية', icon: LayoutGrid },
  { id: 'listings', label: 'الإعلانات والمراجعة', group: 'العمليات الرئيسية', icon: ClipboardCheck },
  { id: 'catalog', label: 'التصنيفات والسلالات', group: 'العمليات الرئيسية', icon: GitFork },
  { id: 'users', label: 'المستخدمون والصلاحيات', group: 'العمليات الرئيسية', icon: Users },
  { id: 'verification', label: 'توثيق المربين', group: 'الثقة والرقابة', icon: ShieldCheck },
  { id: 'moderation', label: 'البلاغات والتعليقات', group: 'الثقة والرقابة', icon: AlertTriangle },
  { id: 'commissions', label: 'العمولات والحوالات', group: 'المالية والمحتوى', icon: Wallet },
  { id: 'inquiries', label: 'الرسائل والطلبات', group: 'المالية والمحتوى', icon: Mail },
  { id: 'content', label: 'المقالات والأسئلة', group: 'المالية والمحتوى', icon: BookOpen },
  { id: 'design', label: 'استوديو التصميم', group: 'النظام والهوية', icon: Palette },
  { id: 'audit', label: 'سجل التدقيق والرقابة', group: 'النظام والهوية', icon: History },
];

export function MaraiAdminShell({
  activeSection,
  onSectionChange,
  currentUser,
  allListings,
  categories,
  breeds,
  regions,
  sellers,
  adminSellers: propAdminSellers,
  auditLogs: propAuditLogs,
  overview,
  adminUsers: propAdminUsers,
  adminReports: propAdminReports,
  adminInquiries: propAdminInquiries,
  commissions: propCommissions,
  commissionSummary: propCommissionSummary,
  articles,
  faqs,
  indicativePrices,
  onRefreshData,
  onNavigateAccount,
  onNavigateMarketplace,
  onLogout,
  onSelectListing,
  onApproveListing,
  onRejectListing,
  onNotify,
  onCreateBreed,
}: MaraiAdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [listingBusyId, setListingBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Listing | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Users local management state
  const [users, setUsers] = useState<AdminUserSummary[]>(propAdminUsers);
  const [usersTotal, setUsersTotal] = useState(propAdminUsers.length);
  const [usersHasMore, setUsersHasMore] = useState(false);
  const [usersNextOffset, setUsersNextOffset] = useState<number | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingMoreUsers, setLoadingMoreUsers] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const debouncedUserSearch = useDebouncedValue(userSearch, 250);
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [userBusyId, setUserBusyId] = useState<string | null>(null);

  // Seller verifications local management state
  const [verifSellers, setVerifSellers] = useState<AdminUserSummary[]>(propAdminSellers);
  const [verifTotal, setVerifTotal] = useState(propAdminSellers.length);
  const [verifHasMore, setVerifHasMore] = useState(false);
  const [verifNextOffset, setVerifNextOffset] = useState<number | null>(null);
  const [loadingVerifs, setLoadingVerifs] = useState(false);
  const [loadingMoreVerifs, setLoadingMoreVerifs] = useState(false);
  const [verifStatusFilter, setVerifStatusFilter] = useState<'all' | SellerVerificationStatus>('Pending');
  const [verifSearch, setVerifSearch] = useState('');
  const debouncedVerifSearch = useDebouncedValue(verifSearch, 250);
  const [verifBusyId, setVerifBusyId] = useState<string | null>(null);

  // Reports & comments state
  const [reports, setReports] = useState<AdminReportItem[]>(propAdminReports);
  const [reportsTotal, setReportsTotal] = useState(propAdminReports.length);
  const [reportsHasMore, setReportsHasMore] = useState(false);
  const [reportsNextOffset, setReportsNextOffset] = useState<number | null>(null);
  const [loadingReports, setLoadingReports] = useState(false);
  const [loadingMoreReports, setLoadingMoreReports] = useState(false);
  const [reportStatusFilter, setReportStatusFilter] = useState<'open' | 'resolved' | 'dismissed' | 'all'>('open');
  const [reportBusyId, setReportBusyId] = useState<string | null>(null);

  const [comments, setComments] = useState<AdminCommentItem[]>([]);
  const [commentsTotal, setCommentsTotal] = useState(0);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentSearch, setCommentSearch] = useState('');
  const debouncedCommentSearch = useDebouncedValue(commentSearch, 250);

  // Commissions state
  const [commSummary, setCommSummary] = useState<CommissionAdminSummary | null>(propCommissionSummary);
  const [commRecords, setCommRecords] = useState<CommissionRecord[]>(propCommissions);
  const [commTotal, setCommTotal] = useState(propCommissions.length);
  const [commHasMore, setCommHasMore] = useState(false);
  const [commNextOffset, setCommNextOffset] = useState<number | null>(null);
  const [loadingComm, setLoadingComm] = useState(false);
  const [loadingMoreComm, setLoadingMoreComm] = useState(false);
  const [commError, setCommError] = useState('');
  const [commStatusFilter, setCommStatusFilter] = useState('all');
  const [commKindFilter, setCommKindFilter] = useState('all');
  const [commSearch, setCommSearch] = useState('');
  const debouncedCommSearch = useDebouncedValue(commSearch, 250);
  const [rateInput, setRateInput] = useState('1');
  const [promoEnabledInput, setPromoEnabledInput] = useState(true);
  const [promoDaysInput, setPromoDaysInput] = useState('30');
  const [promoCountInput, setPromoCountInput] = useState('2');
  const [featuredPriceInput, setFeaturedPriceInput] = useState('35');
  const [bankNameInput, setBankNameInput] = useState('');
  const [accountHolderInput, setAccountHolderInput] = useState('');
  const [ibanInput, setIbanInput] = useState('');

  // Inquiries state
  const [inquiries, setInquiries] = useState<AdminInquiryItem[]>(propAdminInquiries);
  const [inquirySummary, setInquirySummary] = useState<{
    total: number;
    newCount: number;
    inProgressCount: number;
    resolvedCount: number;
  } | null>(null);
  const [inquiriesTotal, setInquiriesTotal] = useState(propAdminInquiries.length);
  const [inquiriesHasMore, setInquiriesHasMore] = useState(false);
  const [inquiriesNextOffset, setInquiriesNextOffset] = useState<number | null>(null);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [loadingMoreInquiries, setLoadingMoreInquiries] = useState(false);
  const [inquiriesError, setInquiriesError] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [inquiryKindFilter, setInquiryKindFilter] = useState<'all' | 'contact' | 'service_request'>('all');
  const [inquirySearch, setInquirySearch] = useState('');
  const debouncedInquirySearch = useDebouncedValue(inquirySearch, 250);
  const [inquiryBusyRefId, setInquiryBusyRefId] = useState<string | null>(null);
  const [inquiryNoteDrafts, setInquiryNoteDrafts] = useState<Record<string, string>>({});

  // Audit state
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(propAuditLogs);
  const [auditTotal, setAuditTotal] = useState(propAuditLogs.length);
  const [auditHasMore, setAuditHasMore] = useState(false);
  const [auditNextOffset, setAuditNextOffset] = useState<number | null>(null);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [loadingMoreAudit, setLoadingMoreAudit] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [auditTypeFilter, setAuditTypeFilter] = useState('all');
  const [auditSearch, setAuditSearch] = useState('');
  const debouncedAuditSearch = useDebouncedValue(auditSearch, 250);

  // Sync incoming initial props when parent refreshes
  useEffect(() => {
    if (propAdminUsers.length > 0 && users.length === 0) {
      setUsers(propAdminUsers);
      setUsersTotal(propAdminUsers.length);
    }
  }, [propAdminUsers, users.length]);

  useEffect(() => {
    if (propAdminSellers.length > 0 && verifSellers.length === 0) {
      setVerifSellers(propAdminSellers);
      setVerifTotal(propAdminSellers.length);
    }
  }, [propAdminSellers, verifSellers.length]);

  useEffect(() => {
    if (propAdminReports.length > 0 && reports.length === 0) {
      setReports(propAdminReports);
      setReportsTotal(propAdminReports.length);
    }
  }, [propAdminReports, reports.length]);

  useEffect(() => {
    if (propCommissions.length > 0 && commRecords.length === 0) {
      setCommRecords(propCommissions);
      setCommTotal(propCommissions.length);
    }
    if (propCommissionSummary && !commSummary) {
      setCommSummary(propCommissionSummary);
    }
  }, [propCommissions, propCommissionSummary, commRecords.length, commSummary]);

  useEffect(() => {
    if (propAdminInquiries.length > 0 && inquiries.length === 0) {
      setInquiries(propAdminInquiries);
      setInquiriesTotal(propAdminInquiries.length);
    }
  }, [propAdminInquiries, inquiries.length]);

  useEffect(() => {
    if (propAuditLogs.length > 0 && auditLogs.length === 0) {
      setAuditLogs(propAuditLogs);
      setAuditTotal(propAuditLogs.length);
    }
  }, [propAuditLogs, auditLogs.length]);

  const loadUsers = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreUsers(true);
      else setLoadingUsers(true);
      try {
        const res = await api.getAdminUsers({
          q: debouncedUserSearch,
          role: userRoleFilter,
          status: userStatusFilter,
          limit: 20,
          offset,
        });
        setUsers((prev) =>
          append
            ? [...prev, ...res.users.filter((u) => !prev.some((p) => p.id === u.id))]
            : res.users
        );
        setUsersTotal(res.totalCount ?? res.users.length);
        setUsersHasMore(Boolean(res.hasMore));
        setUsersNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        onNotify?.(err?.message || 'تعذر تحميل المستخدمين');
      } finally {
        setLoadingUsers(false);
        setLoadingMoreUsers(false);
      }
    },
    [debouncedUserSearch, userRoleFilter, userStatusFilter, onNotify]
  );

  const loadVerifs = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreVerifs(true);
      else setLoadingVerifs(true);
      try {
        const res = await api.getAdminSellers({
          status: verifStatusFilter,
          q: debouncedVerifSearch,
          limit: 20,
          offset,
        });
        setVerifSellers((prev) =>
          append
            ? [...prev, ...res.sellers.filter((s) => !prev.some((p) => p.id === s.id))]
            : res.sellers
        );
        setVerifTotal(res.totalCount ?? res.sellers.length);
        setVerifHasMore(Boolean(res.hasMore));
        setVerifNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        onNotify?.(err?.message || 'تعذر تحميل طلبات التوثيق');
      } finally {
        setLoadingVerifs(false);
        setLoadingMoreVerifs(false);
      }
    },
    [verifStatusFilter, debouncedVerifSearch, onNotify]
  );

  const loadReports = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreReports(true);
      else setLoadingReports(true);
      try {
        const res = await api.getAdminReports({
          status: reportStatusFilter,
          q: '',
          limit: 20,
          offset,
        });
        setReports((prev) =>
          append
            ? [...prev, ...res.reports.filter((r) => !prev.some((p) => p.id === r.id))]
            : res.reports
        );
        setReportsTotal(res.totalCount ?? res.reports.length);
        setReportsHasMore(Boolean(res.hasMore));
        setReportsNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        onNotify?.(err?.message || 'تعذر تحميل البلاغات');
      } finally {
        setLoadingReports(false);
        setLoadingMoreReports(false);
      }
    },
    [reportStatusFilter, onNotify]
  );

  const loadComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const res = await api.getAdminComments({ q: debouncedCommentSearch, limit: 25, offset: 0 });
      setComments(res.comments);
      setCommentsTotal(res.totalCount ?? res.comments.length);
    } catch {
      // ignore silent failure
    } finally {
      setLoadingComments(false);
    }
  }, [debouncedCommentSearch]);

  const loadCommissions = useCallback(
    async (offset = 0, append = false, syncSettings = false) => {
      if (append) setLoadingMoreComm(true);
      else setLoadingComm(true);
      setCommError('');
      try {
        const res = await api.getAdminCommissions({
          status: commStatusFilter,
          kind: commKindFilter,
          q: debouncedCommSearch,
          limit: 20,
          offset,
        });
        setCommSummary(res.summary);
        if (syncSettings && res.settings) {
          setRateInput(String(res.settings.commissionRatePercent ?? 1));
          setPromoEnabledInput(Boolean(res.settings.promoEnabled));
          setPromoDaysInput(String(res.settings.promoFreeDays ?? 30));
          setPromoCountInput(String(res.settings.promoFreeListingsCount ?? 2));
          setFeaturedPriceInput(String(res.settings.featuredWeeklyPriceSar ?? 35));
          setBankNameInput(res.settings.bankName || '');
          setAccountHolderInput(res.settings.accountHolderName || '');
          setIbanInput(res.settings.iban || '');
        }
        setCommRecords((prev) =>
          append
            ? [...prev, ...res.records.filter((r) => !prev.some((p) => p.id === r.id))]
            : res.records
        );
        setCommTotal(res.totalCount ?? res.records.length);
        setCommHasMore(Boolean(res.hasMore));
        setCommNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setCommError(err?.message || 'تعذر تحميل العمولات');
      } finally {
        setLoadingComm(false);
        setLoadingMoreComm(false);
      }
    },
    [commStatusFilter, commKindFilter, debouncedCommSearch]
  );

  const loadInquiries = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreInquiries(true);
      else setLoadingInquiries(true);
      setInquiriesError('');
      try {
        const res = await api.getAdminInquiries({
          status: inquiryStatusFilter,
          kind: inquiryKindFilter,
          q: debouncedInquirySearch,
          limit: 25,
          offset,
        });
        setInquirySummary(res.summary);
        setInquiries((prev) =>
          append
            ? [
                ...prev,
                ...res.inquiries.filter((i) => !prev.some((p) => p.referenceId === i.referenceId)),
              ]
            : res.inquiries
        );
        setInquiriesTotal(res.totalCount ?? res.inquiries.length);
        setInquiriesHasMore(Boolean(res.hasMore));
        setInquiriesNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setInquiriesError(err?.message || 'تعذر تحميل رسائل التواصل');
      } finally {
        setLoadingInquiries(false);
        setLoadingMoreInquiries(false);
      }
    },
    [inquiryStatusFilter, inquiryKindFilter, debouncedInquirySearch]
  );

  const loadAuditLogs = useCallback(
    async (offset = 0, append = false) => {
      if (append) setLoadingMoreAudit(true);
      else setLoadingAudit(true);
      setAuditError('');
      try {
        const res = await api.getAdminAuditLogs({
          targetType: auditTypeFilter,
          q: debouncedAuditSearch,
          limit: 25,
          offset,
        });
        setAuditLogs((prev) =>
          append
            ? [...prev, ...res.auditLogs.filter((a) => !prev.some((p) => p.id === a.id))]
            : res.auditLogs
        );
        setAuditTotal(res.totalCount ?? res.auditLogs.length);
        setAuditHasMore(Boolean(res.hasMore));
        setAuditNextOffset(res.nextOffset ?? null);
      } catch (err: any) {
        setAuditError(err?.message || 'تعذر تحميل سجل التدقيق');
      } finally {
        setLoadingAudit(false);
        setLoadingMoreAudit(false);
      }
    },
    [auditTypeFilter, debouncedAuditSearch]
  );

  useEffect(() => {
    if (activeSection === 'users') void loadUsers(0, false);
    if (activeSection === 'verification') void loadVerifs(0, false);
    if (activeSection === 'moderation') {
      void loadReports(0, false);
      void loadComments();
    }
    if (activeSection === 'commissions') void loadCommissions(0, false, true);
    if (activeSection === 'inquiries') void loadInquiries(0, false);
    if (activeSection === 'audit') void loadAuditLogs(0, false);
  }, [
    activeSection,
    loadUsers,
    loadVerifs,
    loadReports,
    loadComments,
    loadCommissions,
    loadInquiries,
    loadAuditLogs,
  ]);

  const handleGlobalRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await Promise.all([
        onRefreshData?.(),
        loadUsers(0, false),
        loadVerifs(0, false),
        loadReports(0, false),
        loadCommissions(0, false, true),
        loadInquiries(0, false),
        loadAuditLogs(0, false),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleApproveInline = async (listingId: string) => {
    setListingBusyId(listingId);
    try {
      await onApproveListing(listingId);
    } finally {
      setListingBusyId(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget || rejectReason.trim().length < 5) return;
    setListingBusyId(rejectTarget.id);
    try {
      await onRejectListing(rejectTarget.id, rejectReason.trim());
      setRejectTarget(null);
      setRejectReason('');
    } finally {
      setListingBusyId(null);
    }
  };

  const handleCreateSubCategory = async (payload: {
    name: string;
    parentId: string;
    description: string;
    keywords: string;
  }) => {
    await api.createSubCategory(payload);
    await onRefreshData?.();
    onNotify?.(`تمت إضافة الفئة الفرعية «${payload.name}»`);
  };

  const handleUpdateSubCategory = async (
    id: string,
    payload: { name: string; parentId: string; description: string; keywords: string }
  ) => {
    await api.updateSubCategory(id, payload);
    await onRefreshData?.();
    onNotify?.(`تم تحديث الفئة الفرعية «${payload.name}»`);
  };

  const handleDeleteSubCategory = async (id: string) => {
    await api.deleteSubCategory(id);
    await onRefreshData?.();
    onNotify?.('تم حذف الفئة الفرعية');
  };

  const handleAutoCategorize = async (payload?: { listingId?: string; subCategoryId?: string }) => {
    const res = await api.autoCategorizeListings(payload);
    await onRefreshData?.();
    onNotify?.(`تم تصنيف ${res.updatedCount} إعلان تلقائياً`);
  };

  const handleSuspendOrReactivate = async (user: AdminUserSummary) => {
    if (userBusyId) return;
    setUserBusyId(user.id);
    try {
      if (user.status === 'active') {
        await api.suspendUser(user.id, 'إيقاف إداري من لوحة التحكم');
        onNotify?.(`تم إيقاف حساب ${user.name}`);
      } else {
        await api.reactivateUser(user.id, 'إعادة تفعيل من لوحة التحكم');
        onNotify?.(`تم إعادة تفعيل حساب ${user.name}`);
      }
      await loadUsers(0, false);
      await onRefreshData?.();
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر تحديث حالة الحساب');
    } finally {
      setUserBusyId(null);
    }
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    if (userBusyId) return;
    setUserBusyId(userId);
    try {
      await api.changeUserRole(userId, role);
      onNotify?.('تم تحديث صلاحية المستخدم بنجاح');
      await loadUsers(0, false);
      await onRefreshData?.();
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر تغيير الصلاحية');
    } finally {
      setUserBusyId(null);
    }
  };

  const handleReviewSellerVerif = async (
    userId: string,
    status: SellerVerificationStatus,
    reason?: string
  ) => {
    if (verifBusyId) return;
    setVerifBusyId(userId);
    try {
      await api.reviewSellerVerification(userId, status, reason);
      onNotify?.(status === 'Verified' ? 'تم توثيق حساب المربي بنجاح' : 'تم تحديث حالة التوثيق');
      await loadVerifs(0, false);
      await onRefreshData?.();
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر تحديث حالة التوثيق');
    } finally {
      setVerifBusyId(null);
    }
  };

  const handleResolveReport = async (
    reportId: string,
    status: 'resolved' | 'dismissed'
  ) => {
    if (reportBusyId) return;
    setReportBusyId(reportId);
    try {
      await api.resolveReport(
        reportId,
        status,
        status === 'resolved' ? 'تمت المعالجة الإدارية' : 'تم رفض البلاغ بعد المراجعة'
      );
      onNotify?.(status === 'resolved' ? 'تم إغلاق البلاغ كـ معالج' : 'تم تجاهل البلاغ');
      await loadReports(0, false);
      await onRefreshData?.();
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر تحديث البلاغ');
    } finally {
      setReportBusyId(null);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await api.deleteListingComment(commentId, 'حذف إداري للمخالفة');
      onNotify?.('تم حذف التعليق بنجاح');
      await loadComments();
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر حذف التعليق');
    }
  };

  const pendingListings = useMemo(
    () => allListings.filter((l) => l.status === 'Pending'),
    [allListings]
  );

  const badgeCount = (id: AdminSection): number => {
    if (id === 'listings') return pendingListings.length;
    if (id === 'verification') return overview?.pendingSellers ?? verifSellers.length;
    if (id === 'moderation') return overview?.openReports ?? reports.filter((r) => r.status === 'open').length;
    if (id === 'inquiries') return inquirySummary?.newCount ?? 0;
    return 0;
  };

  const activeNavMeta = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];
  const groups = Array.from(new Set(NAV_ITEMS.map((i) => i.group)));

  return (
    <div dir="rtl" className="min-h-screen flex bg-[var(--color-canvas)] text-[var(--color-ink)]">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Dark Emerald Forest Sidebar */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-[264px] shrink-0 flex-col justify-between bg-gradient-to-b from-[#111E17] via-[#0F1B15] to-[#0B140F] text-[#F3F6F4] shadow-xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="قائمة لوحة الإدارة"
      >
        <div className="flex min-h-0 flex-1 flex-col px-3.5 pt-4">
          <div className="mb-4 flex items-center justify-between px-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                onSectionChange('overview');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2.5 text-right cursor-pointer"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full p-0.5 bg-gradient-to-br from-[#F7EFE0] to-[#EAD8B8] border border-[#C79A54]/60">
                <img
                  src="/assets/aistudio/Golden_Livestock_Heritage_Emblem_ec8c3c44.png"
                  alt=""
                  width={1312}
                  height={1199}
                  className="h-full w-full object-cover object-[49.1%_50.4%] scale-[1.04] mix-blend-multiply"
                />
              </span>
              <div>
                <p className="font-display text-sm font-black text-white leading-tight">
                  إدارة مِرباح
                </p>
                <p className="text-[11px] text-[#A2B8AA]">مركز الرقابة والتشغيل</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="إغلاق القائمة"
              className="lg:hidden h-8 w-8 rounded-lg flex items-center justify-center text-[#A2B8AA] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto space-y-4 pb-4 souq-thin-scrollbar">
            {groups.map((group) => (
              <div key={group} className="space-y-1">
                <p className="px-2.5 text-[10.5px] font-bold text-[#7F9A89]">{group}</p>
                {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  const badge = badgeCount(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSectionChange(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1D4A34] text-white border border-[#2F7552]'
                          : 'text-[#C8D7CE] hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon size={15} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {badge > 0 && (
                        <span className="shrink-0 rounded-full bg-[#C79A54] px-2 py-0.5 text-[10px] font-extrabold text-[#1A140D] tabular-nums">
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/10 p-3 space-y-1.5 shrink-0">
          {onNavigateMarketplace && (
            <button
              type="button"
              onClick={onNavigateMarketplace}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#C8D7CE] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <Store size={14} aria-hidden="true" />
              <span>العودة إلى السوق</span>
            </button>
          )}
          {onNavigateAccount && (
            <button
              type="button"
              onClick={onNavigateAccount}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#C8D7CE] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <UserIcon size={14} aria-hidden="true" />
              <span>حسابي الشخصي</span>
            </button>
          )}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-300 hover:bg-red-500/15 hover:text-red-200 cursor-pointer"
            >
              <LogOut size={14} aria-hidden="true" />
              <span>تسجيل الخروج</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[var(--color-surface)]/95 backdrop-blur border-b border-[var(--color-border)] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح قائمة الإدارة"
              className="lg:hidden h-10 w-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] flex items-center justify-center cursor-pointer"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-extrabold text-[var(--color-ink)] truncate">
                {activeNavMeta.label}
              </h1>
              <p className="text-[11px] text-[var(--color-muted)] truncate">
                المشرف: {currentUser.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleGlobalRefresh}
              disabled={refreshing}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] hover:bg-[var(--color-cream)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
              <span className="hidden sm:inline">{refreshing ? 'جاري التحديث...' : 'تحديث'}</span>
            </button>
            {onNavigateMarketplace && (
              <button
                type="button"
                onClick={onNavigateMarketplace}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Store size={13} aria-hidden="true" />
                <span>واجهة السوق</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-6">
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <AdminKpiCard
                  label="إجمالي الإعلانات"
                  value={overview?.totalListings ?? allListings.length}
                  meta={`${pendingListings.length} بانتظار المراجعة`}
                  accentClass="text-[var(--color-green-ink)]"
                />
                <AdminKpiCard
                  label="المستخدمون والمربون"
                  value={overview?.totalUsers ?? users.length}
                  meta={`${overview?.verifiedSellers ?? sellers.filter((s) => s.verificationStatus === 'Verified').length} مربي موثق`}
                />
                <AdminKpiCard
                  label="العمولات المحصلة"
                  value={formatPriceSar(commSummary?.totalApprovedSar ?? 0)}
                  meta={`${commSummary?.pendingReviewCount ?? 0} حوالة بانتظار المراجعة`}
                  accentClass="text-[var(--color-gold)]"
                />
                <AdminKpiCard
                  label="البلاغات المفتوحة"
                  value={overview?.openReports ?? reports.filter((r) => r.status === 'open').length}
                  meta={`${overview?.totalComments ?? 0} تعليق عام`}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Pending listings quick queue */}
                <section className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-extrabold">
                      إعلانات بانتظار الاعتماد ({pendingListings.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => onSectionChange('listings')}
                      className="text-xs font-bold text-[var(--color-green-ink)] hover:underline cursor-pointer"
                    >
                      عرض الكل
                    </button>
                  </div>
                  {pendingListings.length === 0 ? (
                    <p className="text-xs text-[var(--color-muted)] py-6 text-center">
                      لا توجد إعلانات معلقة حالياً.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {pendingListings.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-sm truncate">{item.title}</p>
                            <p className="text-xs text-[var(--color-muted)] truncate">
                              {item.city} · {formatPriceSar(item.priceAmount)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onSelectListing(item)}
                              className="h-8 px-2.5 rounded-lg border border-[var(--color-border)] text-xs font-semibold hover:bg-[var(--color-cream)] cursor-pointer"
                            >
                              معاينة
                            </button>
                            <button
                              type="button"
                              disabled={listingBusyId === item.id}
                              onClick={() => handleApproveInline(item.id)}
                              className="h-8 px-2.5 rounded-lg bg-[var(--color-green)] text-white text-xs font-bold hover:bg-[var(--color-green-hover)] disabled:opacity-50 cursor-pointer"
                            >
                              اعتماد
                            </button>
                            <button
                              type="button"
                              disabled={listingBusyId === item.id}
                              onClick={() => {
                                setRejectTarget(item);
                                setRejectReason('');
                              }}
                              className="h-8 px-2.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                            >
                              رفض
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Recent Audit Logs */}
                <section className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-extrabold">أحدث إجراءات الرقابة</h2>
                    <button
                      type="button"
                      onClick={() => onSectionChange('audit')}
                      className="text-xs font-bold text-[var(--color-green-ink)] hover:underline cursor-pointer"
                    >
                      السجل الكامل
                    </button>
                  </div>
                  {auditLogs.length === 0 ? (
                    <p className="text-xs text-[var(--color-muted)] py-6 text-center">
                      لا توجد أحداث مسجلة بعد.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {auditLogs.slice(0, 6).map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 flex items-start justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[var(--color-ink)]">
                              {entry.actorName} · {entry.action}
                            </p>
                            {entry.note && (
                              <p className="text-[var(--color-muted)] mt-0.5 truncate">{entry.note}</p>
                            )}
                          </div>
                          <span className="shrink-0 text-[11px] text-[var(--color-muted)] tabular-nums">
                            {formatRelativeArabicTime(entry.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {activeSection === 'listings' && (
            <AdminListingsSection
              allListings={allListings}
              categories={categories}
              breeds={breeds}
              regions={regions}
              sellers={sellers}
              listingBusyId={listingBusyId}
              onSelectListing={onSelectListing}
              onApproveListing={handleApproveInline}
              onOpenRejectListing={(item) => {
                setRejectTarget(item);
                setRejectReason('');
              }}
              onRefreshData={onRefreshData}
              onNotify={onNotify}
            />
          )}

          {activeSection === 'catalog' && (
            <AdminCatalogSection
              categories={categories}
              breeds={breeds}
              indicativePrices={indicativePrices}
              onCreateBreed={onCreateBreed}
              onCreateSubCategory={handleCreateSubCategory}
              onUpdateSubCategory={handleUpdateSubCategory}
              onDeleteSubCategory={handleDeleteSubCategory}
              onAutoCategorizeListings={handleAutoCategorize}
              onRefreshData={onRefreshData}
              onNotify={onNotify}
            />
          )}

          {activeSection === 'users' && (
            <div className="space-y-4">
              <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-6 relative">
                  <Search
                    size={15}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
                  />
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="بحث بالاسم، رقم الجوال، أو البريد الإلكتروني..."
                    className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
                  />
                </div>
                <div className="md:col-span-3">
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
                  >
                    <option value="all">كل الأدوار</option>
                    <option value="seller">البائعون والمربون</option>
                    <option value="buyer">المشترون</option>
                    <option value="admin">المشرفون</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <select
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
                  >
                    <option value="all">كل الحالات</option>
                    <option value="active">نشط</option>
                    <option value="suspended">موقوف</option>
                  </select>
                </div>
              </div>

              <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4">
                {loadingUsers && users.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--color-muted)]">
                    جاري تحميل المستخدمين...
                  </p>
                ) : users.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--color-muted)]">
                    لا توجد حسابات مطابقة.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {users.map((u) => (
                      <div
                        key={u.id}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm">{u.name}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)]">
                              {userRoleLabel(u.role)}
                            </span>
                            <span
                              className={`text-xs font-bold ${
                                u.status === 'active'
                                  ? 'text-[var(--color-green-ink)]'
                                  : 'text-red-600'
                              }`}
                            >
                              {u.status === 'active' ? 'نشط' : 'موقوف'}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--color-muted)] tabular-nums">
                            {u.phone || 'بدون جوال'} · {u.email || 'بدون بريد'} · {u.listingsCount}{' '}
                            إعلان
                          </p>
                        </div>

                        {u.id !== currentUser.id && (
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={u.role}
                              disabled={userBusyId === u.id}
                              onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                              className="h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-semibold"
                            >
                              <option value="buyer">مشتري</option>
                              <option value="seller">بائع ومربي</option>
                              <option value="admin">مشرف</option>
                            </select>
                            <button
                              type="button"
                              disabled={userBusyId === u.id}
                              onClick={() => handleSuspendOrReactivate(u)}
                              className={`h-9 px-3 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50 ${
                                u.status === 'active'
                                  ? 'bg-red-600 hover:bg-red-700 text-white'
                                  : 'bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white'
                              }`}
                            >
                              {u.status === 'active' ? 'إيقاف الحساب' : 'إعادة تفعيل'}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <AdminPaginationFooter
                  shownCount={users.length}
                  totalCount={usersTotal}
                  hasMore={usersHasMore}
                  loadingMore={loadingMoreUsers}
                  onLoadMore={() => {
                    if (usersNextOffset !== null) void loadUsers(usersNextOffset, true);
                  }}
                  itemLabel="حساب"
                />
              </div>
            </div>
          )}

          {activeSection === 'verification' && (
            <div className="space-y-4">
              <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-8 relative">
                  <Search
                    size={15}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
                  />
                  <input
                    type="search"
                    value={verifSearch}
                    onChange={(e) => setVerifSearch(e.target.value)}
                    placeholder="بحث باسم المربي أو الجوال..."
                    className="w-full h-11 pr-9 pl-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
                  />
                </div>
                <div className="md:col-span-4">
                  <select
                    value={verifStatusFilter}
                    onChange={(e) =>
                      setVerifStatusFilter(e.target.value as 'all' | SellerVerificationStatus)
                    }
                    className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
                  >
                    <option value="Pending">قيد المراجعة</option>
                    <option value="Verified">موثق</option>
                    <option value="Rejected">مرفوض</option>
                    <option value="all">الكل</option>
                  </select>
                </div>
              </div>

              <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-3">
                {loadingVerifs && verifSellers.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--color-muted)]">
                    جاري تحميل طلبات التوثيق...
                  </p>
                ) : verifSellers.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--color-muted)]">
                    لا توجد طلبات توثيق مطابقة.
                  </p>
                ) : (
                  verifSellers.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm">{s.name}</p>
                        <p className="text-xs text-[var(--color-muted)] tabular-nums">
                          {s.phone || 'بدون جوال'} · {s.listingsCount} إعلان · الحالة:{' '}
                          <strong>{s.verificationStatus || 'Pending'}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={verifBusyId === s.id}
                          onClick={() => handleReviewSellerVerif(s.id, 'Verified')}
                          className="h-9 px-3 rounded-lg bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 size={13} />
                          <span>اعتماد التوثيق</span>
                        </button>
                        <button
                          type="button"
                          disabled={verifBusyId === s.id}
                          onClick={() =>
                            handleReviewSellerVerif(
                              s.id,
                              'Rejected',
                              'يرجى استكمال بيانات المربي قبل التوثيق'
                            )
                          }
                          className="h-9 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle size={13} />
                          <span>رفض</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}

                <AdminPaginationFooter
                  shownCount={verifSellers.length}
                  totalCount={verifTotal}
                  hasMore={verifHasMore}
                  loadingMore={loadingMoreVerifs}
                  onLoadMore={() => {
                    if (verifNextOffset !== null) void loadVerifs(verifNextOffset, true);
                  }}
                  itemLabel="طلب توثيق"
                />
              </div>
            </div>
          )}

          {activeSection === 'moderation' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-extrabold">البلاغات</h2>
                  <select
                    value={reportStatusFilter}
                    onChange={(e) => setReportStatusFilter(e.target.value as any)}
                    className="h-9 px-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs font-semibold"
                  >
                    <option value="open">مفتوح</option>
                    <option value="resolved">تمت المعالجة</option>
                    <option value="dismissed">مرفوض</option>
                    <option value="all">الكل</option>
                  </select>
                </div>

                {loadingReports && reports.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[var(--color-muted)]">
                    جاري التحميل...
                  </p>
                ) : reports.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[var(--color-muted)]">
                    لا توجد بلاغات مطابقة.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reports.map((rep) => (
                      <div
                        key={rep.id}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold">{rep.listingTitle}</span>
                          <span className="text-[var(--color-muted)]">
                            {formatRelativeArabicTime(rep.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-red-700 dark:text-red-300">
                          السبب: {rep.reason}
                        </p>
                        {rep.details && (
                          <p className="text-xs text-[var(--color-muted)]">{rep.details}</p>
                        )}
                        {rep.status === 'open' && (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              disabled={reportBusyId === rep.id}
                              onClick={() => handleResolveReport(rep.id, 'resolved')}
                              className="h-8 px-3 rounded-lg bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              تمت المعالجة
                            </button>
                            <button
                              type="button"
                              disabled={reportBusyId === rep.id}
                              onClick={() => handleResolveReport(rep.id, 'dismissed')}
                              className="h-8 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-semibold cursor-pointer disabled:opacity-50"
                            >
                              تجاهل
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <AdminPaginationFooter
                  shownCount={reports.length}
                  totalCount={reportsTotal}
                  hasMore={reportsHasMore}
                  loadingMore={loadingMoreReports}
                  onLoadMore={() => {
                    if (reportsNextOffset !== null) void loadReports(reportsNextOffset, true);
                  }}
                  itemLabel="بلاغ"
                />
              </div>

              <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-extrabold flex items-center gap-1.5">
                    <MessageSquare size={16} />
                    <span>مراقبة التعليقات ({commentsTotal})</span>
                  </h2>
                  <input
                    type="search"
                    value={commentSearch}
                    onChange={(e) => setCommentSearch(e.target.value)}
                    placeholder="بحث في التعليقات..."
                    className="h-9 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] text-xs"
                  />
                </div>
                {loadingComments && comments.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[var(--color-muted)]">
                    جاري التحميل...
                  </p>
                ) : comments.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[var(--color-muted)]">
                    لا توجد تعليقات مطابقة.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[520px] overflow-y-auto souq-thin-scrollbar">
                    {comments.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold">
                            {c.authorName} · {c.listingTitle}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(c.id)}
                            className="text-red-600 hover:underline font-bold cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                        <p className="text-xs text-[var(--color-ink)]">{c.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'commissions' && (
            <AdminCommissionsSection
              summary={commSummary}
              records={commRecords}
              commTotal={commTotal}
              commHasMore={commHasMore}
              loadingComm={loadingComm}
              loadingMoreComm={loadingMoreComm}
              commError={commError}
              commStatusFilter={commStatusFilter}
              commKindFilter={commKindFilter}
              commSearch={commSearch}
              onStatusFilterChange={setCommStatusFilter}
              onKindFilterChange={setCommKindFilter}
              onSearchChange={setCommSearch}
              onLoadMore={() => {
                if (commNextOffset !== null) void loadCommissions(commNextOffset, true, false);
              }}
              rateInput={rateInput}
              promoEnabledInput={promoEnabledInput}
              promoDaysInput={promoDaysInput}
              promoCountInput={promoCountInput}
              featuredPriceInput={featuredPriceInput}
              bankNameInput={bankNameInput}
              accountHolderInput={accountHolderInput}
              ibanInput={ibanInput}
              onRateChange={setRateInput}
              onPromoEnabledChange={setPromoEnabledInput}
              onPromoDaysChange={setPromoDaysInput}
              onPromoCountChange={setPromoCountInput}
              onFeaturedPriceChange={setFeaturedPriceInput}
              onBankNameChange={setBankNameInput}
              onAccountHolderChange={setAccountHolderInput}
              onIbanChange={setIbanInput}
              onReloadCommissions={loadCommissions}
              onRefreshData={onRefreshData}
              onNotify={onNotify}
            />
          )}

          {activeSection === 'inquiries' && (
            <AdminInquiriesSection
              inquiries={inquiries}
              summary={inquirySummary}
              inquiriesTotal={inquiriesTotal}
              inquiriesHasMore={inquiriesHasMore}
              loadingInquiries={loadingInquiries}
              loadingMoreInquiries={loadingMoreInquiries}
              inquiriesError={inquiriesError}
              statusFilter={inquiryStatusFilter}
              kindFilter={inquiryKindFilter}
              search={inquirySearch}
              noteDrafts={inquiryNoteDrafts}
              busyRefId={inquiryBusyRefId}
              onStatusFilterChange={setInquiryStatusFilter}
              onKindFilterChange={setInquiryKindFilter}
              onSearchChange={setInquirySearch}
              onNoteDraftChange={(refId, note) =>
                setInquiryNoteDrafts((prev) => ({ ...prev, [refId]: note }))
              }
              onBusyChange={setInquiryBusyRefId}
              onLoadMore={() => {
                if (inquiriesNextOffset !== null) void loadInquiries(inquiriesNextOffset, true);
              }}
              onReload={() => loadInquiries(0, false)}
              onNotify={onNotify}
            />
          )}

          {activeSection === 'content' && (
            <AdminContentSection
              articles={articles}
              faqs={faqs}
              onRefreshData={onRefreshData}
              onNotify={onNotify}
            />
          )}

          {activeSection === 'design' && (
            <AdminDesignStudioSection onRefreshData={onRefreshData} onNotify={onNotify} />
          )}

          {activeSection === 'audit' && (
            <AdminAuditSection
              auditLogs={auditLogs}
              auditTotal={auditTotal}
              auditHasMore={auditHasMore}
              loadingAudit={loadingAudit}
              loadingMoreAudit={loadingMoreAudit}
              auditError={auditError}
              auditTypeFilter={auditTypeFilter}
              auditSearch={auditSearch}
              onTypeFilterChange={setAuditTypeFilter}
              onSearchChange={setAuditSearch}
              onLoadMore={() => {
                if (auditNextOffset !== null) void loadAuditLogs(auditNextOffset, true);
              }}
              onNotify={onNotify}
            />
          )}
        </main>
      </div>

      {/* Reject Listing Reason Modal */}
      {rejectTarget && (
        <Modal
          open={Boolean(rejectTarget)}
          onClose={() => setRejectTarget(null)}
          title="رفض الإعلان وتوثيق السبب"
          size="md"
        >
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <p className="text-xs text-[var(--color-muted)]">
              الإعلان: <strong className="text-[var(--color-ink)]">{rejectTarget.title}</strong>
            </p>
            <div>
              <label className="block text-xs font-bold mb-1.5">سبب الرفض للمعلن</label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="اكتب السبب بوضوح (5 أحرف على الأقل)..."
                className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-sm"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={rejectReason.trim().length < 5 || listingBusyId === rejectTarget.id}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <ExternalLink size={13} className="hidden" />
                <span>تأكيد الرفض</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
