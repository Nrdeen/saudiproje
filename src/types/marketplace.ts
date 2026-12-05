import type {
  CommissionEligibility,
  CommissionRecord,
  CommissionSettings,
} from '../lib/commission';

export type UserRole = 'buyer' | 'seller' | 'admin';
export type UserStatus = 'active' | 'suspended';
export type LivestockSex = 'ذكر' | 'أنثى' | 'قطيع مختلط';
export type ListingStatus = 'Draft' | 'Pending' | 'Published' | 'Rejected' | 'Sold' | 'Expired';
export type SellerVerificationStatus = 'Pending' | 'Verified' | 'Rejected';
export type SellerVerificationState = SellerProfile;

export type AdminSection =
  | 'overview'
  | 'listings'
  | 'catalog'
  | 'users'
  | 'verification'
  | 'moderation'
  | 'commissions'
  | 'content'
  | 'design'
  | 'inquiries'
  | 'audit';

export type InquiryStatus = 'new' | 'in_progress' | 'resolved';

export interface User {
  id: string;
  phone: string | null;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  phoneVerifiedAt?: string | null;
  isDemo?: boolean;
  googleLinked?: boolean;
  facebookLinked?: boolean;
  hasPassword?: boolean;
  needsProfileCompletion?: boolean;
}

export interface SellerProfile {
  userId: string;
  displayName: string;
  bio: string;
  regionId: string;
  city: string;
  phone?: string | null;
  whatsapp?: string | null;
  verificationStatus: SellerVerificationStatus;
  verified?: boolean;
  verifiedAt?: string | null;
  verificationNote?: string | null;
  verificationRequestedAt?: string | null;
  verificationReviewedAt?: string | null;
  contactAvailable?: boolean;
  yearsExperience: number;
  specialty: string;
  rating: number;
  ratingCount: number;
  totalSales: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  description?: string;
  keywords?: string[];
  sortOrder?: number;
}

export interface Breed {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  origin: string;
  summary: string;
  avgWeightKg: string;
  priceRangeSar: string;
  imageUrl: string;
  characteristics?: string[];
}

export interface Region {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder?: number;
}

export interface UploadedMedia {
  id: string;
  url: string;
  kind: 'image' | 'video' | 'receipt';
  mimeType: string;
  sizeBytes: number;
  originalName: string;
  createdAt?: string;
}

export interface ListingImage {
  id: string;
  mediaId?: string | null;
  url: string;
  position?: number;
}

export interface ListingVideo {
  id?: string;
  mediaId?: string;
  url: string;
  mimeType?: string;
  sizeBytes?: number;
  originalName?: string;
}

export interface Listing {
  id: string;
  sellerId: string;
  categoryId: string;
  subCategoryId?: string | null;
  breedId: string;
  regionId: string;
  city: string;
  title: string;
  slug?: string;
  description: string;
  priceAmount: number;
  expectedPrice?: number | null;
  currency?: string;
  sex: LivestockSex;
  ageMonths: number;
  weightKg: number;
  quantity: number;
  isNegotiable: boolean;
  allowPriceOffers: boolean;
  vaccinated: boolean;
  status: ListingStatus;
  rejectionReason?: string | null;
  isFeatured: boolean;
  commissionPledgeAccepted?: boolean;
  featuredRequested?: boolean;
  likesCount: number;
  viewsCount: number;
  highestBid?: number | null;
  bidsCount?: number;
  acceptedBidId?: string | null;
  images: ListingImage[];
  video?: ListingVideo | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  seller?: SellerProfile | null;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle?: string;
  listingImageUrl?: string | null;
  listingPriceAmount?: number | null;
  listingCity?: string | null;
  buyerId: string;
  sellerId: string;
  otherParticipantId?: string;
  otherParticipantName?: string;
  otherParticipantVerified?: boolean;
  otherParticipantCity?: string | null;
  otherParticipantLastReadAt?: string | null;
  updatedAt: string;
  messages: Message[];
  unreadCount?: number;
  lastReadAt?: string | null;
}

export interface PriceOffer {
  id: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  offeredPrice: number;
  quantity: number;
  note?: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface PublicListingBid {
  id: string;
  listingId: string;
  bidderDisplayName: string;
  offeredPrice: number;
  quantity: number;
  note?: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  isMine?: boolean;
  canRespond?: boolean;
}

export interface ListingOffersResponse {
  listingId: string;
  allowPriceOffers: boolean;
  highestBid: number | null;
  bidsCount: number;
  acceptedBidId: string | null;
  offers: PublicListingBid[];
}

export type NotificationType =
  | 'offer_accepted'
  | 'offer_rejected'
  | 'new_message'
  | 'new_comment'
  | 'comment_reply'
  | 'listing_liked'
  | 'listing_approved'
  | 'listing_rejected'
  | 'seller_verified'
  | 'seller_verification_rejected'
  | 'commission_due'
  | 'commission_submitted'
  | 'commission_approved'
  | 'commission_rejected'
  | 'featured_approved';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  listingId?: string | null;
  conversationId?: string | null;
  commentId?: string | null;
  read: boolean;
  createdAt: string;
}

export interface SellerReview {
  id: string;
  sellerId: string;
  reviewerId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface SellerReviewsPageResponse {
  sellerId?: string;
  reviews: SellerReview[];
  totalCount: number;
  averageRating?: number;
  ratingBreakdown?: Record<1 | 2 | 3 | 4 | 5, number>;
  myReview?: SellerReview | null;
  canReview?: boolean;
  reviewEligibilityReason?: 'unauthenticated' | 'self_review' | 'no_interaction' | null;
  rating?: number;
  ratingCount?: number;
  limit: number;
  offset: number;
  hasMore: boolean;
  nextOffset: number | null;
}

export interface IndicativePrice {
  id: string;
  breedId: string;
  breedName: string;
  categoryName: string;
  ageGroup: string;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  trend: 'up' | 'down' | 'stable';
  regionNote: string;
  updatedAt: string;
}

export interface Article {
  id: string;
  title: string;
  category: string;
  readTimeMinutes: number;
  publishedAt: string;
  excerpt: string;
  content: string;
  imageUrl: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  sortOrder?: number;
}

export interface AuditLog {
  id: string;
  actorId: string | null;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  note?: string | null;
  createdAt: string;
}

export interface ListingComment {
  id: string;
  listingId: string;
  parentId: string | null;
  authorId: string;
  authorName: string;
  body: string;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
  canDelete?: boolean;
  canEdit?: boolean;
  isSeller?: boolean;
  isVerifiedSeller?: boolean;
  isListingSeller?: boolean;
}

export interface ListingCommentThread extends ListingComment {
  replies: ListingComment[];
}

export interface GoogleAuthConfig {
  enabled: boolean;
  clientId: string | null;
  codeFlowEnabled?: boolean;
}

export interface FacebookAuthConfig {
  enabled: boolean;
  appId?: string | null;
}

export interface AdminOverviewStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  totalSellers: number;
  verifiedSellers: number;
  pendingSellers: number;
  totalListings: number;
  publishedListings: number;
  pendingListings: number;
  soldListings: number;
  openReports: number;
  totalComments: number;
}

export interface AdminUserSummary {
  id: string;
  name: string;
  phone: string | null;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  phoneVerifiedAt?: string | null;
  isDemo?: boolean;
  listingsCount: number;
  verificationStatus?: SellerVerificationStatus | null;
  suspensionReason?: string | null;
  suspendedAt?: string | null;
}

export interface AdminReportItem {
  id: string;
  targetType: 'listing' | 'comment';
  reporterId: string;
  reporterName: string;
  listingId: string;
  listingTitle: string;
  commentId: string | null;
  commentBody?: string | null;
  reason: string;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
  resolvedAt: string | null;
  resolutionNote: string | null;
}

export interface AdminCommentItem {
  id: string;
  listingId: string;
  listingTitle: string;
  parentId: string | null;
  authorId: string;
  authorName: string;
  body: string;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminInquiryItem {
  kind: 'contact' | 'service_request';
  referenceId: string;
  userId: string | null;
  name: string | null;
  email: string | null;
  contact: string | null;
  category: string | null;
  topic: string | null;
  region: string | null;
  preferredReply: string | null;
  message: string | null;
  serviceType: string | null;
  phone: string | null;
  details: string | null;
  status: InquiryStatus;
  adminNote: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  receivedAt: string;
}

export interface BootstrapPayload {
  currentUser: User | null;
  csrfToken: string | null;
  googleAuth?: GoogleAuthConfig;
  facebookAuth?: FacebookAuthConfig;
  categories: Category[];
  breeds: Breed[];
  regions: Region[];
  sellers: SellerProfile[];
  listings?: Listing[];
  allListings?: Listing[];
  favoriteIds: string[];
  likedListingIds: string[];
  conversations: Conversation[];
  priceOffers: PriceOffer[];
  notifications: AppNotification[];
  indicativePrices: IndicativePrice[];
  articles: Article[];
  faqs: FAQ[];
  reports?: AdminReportItem[];
  auditLogs: AuditLog[];
  commissionSettings?: CommissionSettings;
  commissionEligibility?: CommissionEligibility | null;
  myCommissionRecords?: CommissionRecord[];
  siteCustomization?: import('../lib/site-customization').SiteCustomizationConfig;
}

// AI Assistant client types (mirroring server/ai/types.ts)
export type AiAttachmentKind = 'image' | 'pdf';
export type AiFeedbackValue = 'up' | 'down' | null;

export interface AiAttachmentMeta {
  id: string;
  kind: AiAttachmentKind;
  mimeType: string;
  name: string;
  sizeBytes: number;
  url: string;
  createdAt: string;
}

export interface AiPageContext {
  page?: string;
  listingId?: string | null;
  sellerId?: string | null;
  locale?: 'ar' | 'en';
  filtersSummary?: string | null;
}

export interface AiMarketStats {
  count: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  medianPrice: number;
  currency: 'SAR';
  breedName?: string;
  regionName?: string;
}

export interface AiChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiListingCard {
  id: string;
  title: string;
  priceAmount: number;
  currency: 'SAR';
  city: string;
  regionName: string;
  breedName: string;
  categoryName: string;
  ageMonths: number;
  weightKg: number;
  quantity: number;
  vaccinated: boolean;
  isNegotiable: boolean;
  allowPriceOffers: boolean;
  imageUrl: string | null;
  sellerDisplayName: string;
  sellerVerified: boolean;
  likesCount: number;
}

export interface AiUsageSnapshot {
  remainingToday: number;
  dailyLimit: number;
  usedToday: number;
  resetAtIso: string;
}

export interface AiConversationSummary {
  id: string;
  title: string;
  messageCount: number;
  lastMessagePreview: string;
  createdAt: string;
  updatedAt: string;
}
