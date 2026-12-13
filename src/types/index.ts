export type Lang = 'ru' | 'ky';

export type LText =
  | {
      ru: string;
      ky: string;
    }
  | string;

export type StageTag = 'M1' | 'M2' | 'Э2';

export type ModuleId =
  | 'dashboard'
  | 'moderation'
  | 'users'
  | 'rfq'
  | 'finance'
  | 'support'
  | 'account_mgr'
  | 'content'
  | 'system';

export interface TabDef {
  id: string;
  label: { ru: string; ky: string };
}

export interface ModuleDef {
  id: ModuleId;
  label: { ru: string; ky: string };
  shortLabel?: { ru: string; ky: string };
  icon: string;
  tabs: TabDef[];
}

// Section 1: Roles & RBAC
export type CrmRole = 'admin' | 'financier' | 'account_manager';
export type AccessLevel = 'full' | 'view' | 'none';

export interface StaffAccount {
  id: string;
  name: string;
  initials: string;
  role: CrmRole;
  email: string;
  twoFaEnabled: boolean;
  allowedIp: string;
  active: boolean;
  lastLogin: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: CrmRole;
  module: ModuleId;
  entityId: string;
  entityLabel: string;
  action: string;
  beforeVal: string;
  afterVal: string;
}

// Section 2.1: Users & Companies
export type AccountType = 'company' | 'private';
export type AccountStatus = 'active' | 'pending_verify' | 'verified' | 'blocked';
export type TariffPlanId = 'free' | 'start' | 'business' | 'premium';
export type AmPipelineStage = 'contact' | 'negotiation' | 'connected' | 'declined';

export interface ImportReportEntry {
  id: string;
  date: string;
  format: 'Excel' | 'CSV' | 'XML';
  created: number;
  updated: number;
  errors: number;
  summary: LText;
}

export interface CallLogEntry {
  id: string;
  time: string;
  callerPhone: string;
  durationSec: number;
  status: 'answered' | 'missed';
  recordingNote?: LText;
}

export interface StaffNoteEntry {
  id: string;
  author: string;
  time: string;
  text: string;
}

export interface BlockInfo {
  reason: LText;
  duration: '24h' | '7d' | 'forever';
  blockedUntil: string;
  blockedBy: string;
}

export interface UserAccount {
  id: string;
  type: AccountType;
  name: string;
  companyName?: string;
  inn?: string;
  requisites?: string;
  phone: string;
  email: string;
  city: string;
  registeredAt: string;
  status: AccountStatus;
  verifiedBadge: boolean;
  docPreviewTitle?: string;
  docNumber?: string;
  tariff: TariffPlanId;
  tariffExpiresAt?: string;
  isFounder?: boolean;
  bonusDays?: number;
  balance: number;
  contacts30d: number;
  rfq30d: number;
  complaintsCount: number;
  blockInfo?: BlockInfo;
  deviceId: string;
  linkedAccountIds: string[];
  staffNotes: StaffNoteEntry[];
  assignedAmId?: string;
  amPipelineStage?: AmPipelineStage;
  amDeclineReason?: string;
  importReports?: ImportReportEntry[];
  callLogs?: CallLogEntry[];
}

export interface BlacklistEntry {
  id: string;
  phone: string;
  deviceId: string;
  reason: LText;
  blockedUntil: string;
  createdAt: string;
  actor: string;
}

// Section 2.2, 2.5 (FR-CRM-50/51), 2.8 (FR-CRM-83): Moderation & Directories
export type ListingStatus =
  | 'pending'
  | 'published'
  | 'rejected'
  | 'removed'
  | 'sold'
  | 'expired'
  | 'blocked';

export type ModerationItemType = 'listing' | 'company_verify' | 'complaint' | 'qa';

export interface ComplaintMeta {
  count: number;
  reasons: string[];
  soldPromptSentAt?: string;
  autoHideAt48h?: boolean;
}

export interface ModerationQueueItem {
  id: string;
  itemType: ModerationItemType;
  stageTag: StageTag;
  slaMinutesLeft: number;
  slaLimitMinutes: number;
  createdAt: string;
  categoryId: string;
  city: string;
  title: LText;
  description: LText;
  price?: number;
  sellerId: string;
  sellerName: string;
  photos: string[];
  attributes: Record<string, string>;
  autoFlags: string[];
  listingStatus?: ListingStatus;
  sellerHistory: string[];
  complaints?: ComplaintMeta;
  qaQuestion?: LText;
  qaListingTitle?: LText;
  companyDocInfo?: {
    inn: string;
    docTitle: string;
    docNumber: string;
  };
}

export interface CategoryDir {
  id: string;
  name: { ru: string; ky: string };
  attributes: string[];
  active: boolean;
  listingsCount: number;
}

export interface RejectionTemplate {
  id: string;
  code: string;
  title: { ru: string; ky: string };
  body: { ru: string; ky: string };
}

export interface PlatformLimits {
  refundApprovalThreshold: number;
  autoHideComplaintsCount: number;
  duplicatePriceAnomalyPct: number;
  maxFreeListingsPerUser: number;
  monetizationTargets: {
    listings: number;
    companies: number;
    rfqMonth: number;
  };
}

export interface FeatureFlag {
  id: string;
  key: string;
  label: { ru: string; ky: string };
  stageTag: StageTag;
  enabled: boolean;
  description: { ru: string; ky: string };
}

// Section 2.3: RFQ & Leads
export type RfqStatus = 'new' | 'dispatched' | 'claimed' | 'closed' | 'rejected';

export interface RfqOrder {
  id: string;
  number: string;
  createdAt: string;
  city: string;
  categoryId: string;
  buyerName: string;
  buyerPhone: string;
  summary: LText;
  budget: number;
  status: RfqStatus;
  suspicious: boolean;
  suspiciousReason?: LText;
  sentToCompanyIds: string[];
  claimedByCompanyId?: string;
  buyerSurveyAnswer?: LText;
}

export interface LeadCategoryRule {
  categoryId: string;
  mode: 'auction' | 'queue' | 'broadcast';
  maxRecipients: number;
  leadPrice: number;
}

export interface LeadDispute {
  id: string;
  rfqId: string;
  rfqNumber: string;
  companyId: string;
  companyName: string;
  leadPrice: number;
  companyReason: LText;
  buyerSurvey: LText;
  slaHoursLeft: number;
  status: 'open' | 'refunded' | 'rejected';
}

// Section 2.4: Finance & Tariffs
export type FinanceOpType =
  | 'tariff'
  | 'promo'
  | 'lead'
  | 'bank_transfer'
  | 'bonus'
  | 'refund_balance'
  | 'refund_card';

export interface FinanceOperation {
  id: string;
  date: string;
  companyId: string;
  companyName: string;
  type: FinanceOpType;
  amount: number;
  status: 'completed' | 'pending_admin' | 'rejected';
  comment: string;
  author: string;
  approvedBy?: string;
}

export interface InvoiceDoc {
  id: string;
  number: string;
  kind: 'invoice' | 'act';
  companyId: string;
  companyName: string;
  inn: string;
  requisites: string;
  period: string;
  amount: number;
  status: 'sent' | 'paid' | 'draft';
  emailedAt?: string;
}

export interface AggregatorReconRow {
  id: string;
  date: string;
  externalId: string;
  companyName: string;
  crmAmount: number;
  aggregatorAmount: number;
  status: 'matched' | 'mismatch' | 'resolved';
  note?: string;
}

export interface TariffDef {
  id: TariffPlanId;
  name: { ru: string; ky: string };
  monthlyPrice: number;
  listingLimit: number;
  includedLeads: number;
  active: boolean;
}

export interface PromoCodeDef {
  id: string;
  code: string;
  discountPct: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

// Section 2.5: Support & Complaints
export interface SupportMessage {
  id: string;
  sender: string;
  isStaff: boolean;
  time: string;
  channel: 'form' | 'email' | 'telegram' | 'live_chat';
  text: string;
}

export interface SupportTicket {
  id: string;
  number: string;
  channel: 'form' | 'email' | 'telegram' | 'live_chat';
  status: 'new' | 'in_work' | 'resolved';
  createdAt: string;
  overdue: boolean;
  slaBadge: string;
  userId: string;
  userName: string;
  linkedEntityType?: 'listing' | 'rfq' | 'account';
  linkedEntityId?: string;
  linkedEntityLabel?: string;
  subject: LText;
  messages: SupportMessage[];
}

export interface ReplyTemplate {
  id: string;
  title: { ru: string; ky: string };
  ruText: string;
  kyText: string;
}

// Section 2.7: Account Manager
export interface AmTask {
  id: string;
  companyId: string;
  companyName: string;
  type: 'call' | 'meeting' | 'renewal';
  dueDate: string;
  note: string;
  done: boolean;
  autoGenerated?: boolean;
}

// Section 2.8: Site Content
export interface HomepageBlockRule {
  id: string;
  key: 'popular_cats' | 'new_arrivals' | 'best_deals' | 'top_makers' | 'promos';
  title: { ru: string; ky: string };
  enabled: boolean;
  maxItems: number;
  sortRule: string;
  categoryIds: string[];
}

export interface HelpArticle {
  id: string;
  audience: 'buyer' | 'seller' | 'seo';
  title: { ru: string; ky: string };
  body: { ru: string; ky: string };
  published: boolean;
  updatedAt: string;
}

export interface AdBanner {
  id: string;
  title: LText;
  slot: 'home_top' | 'catalog_mid' | 'listing_side';
  targetUrl: string;
  startDate: string;
  endDate: string;
  clicks: number;
  impressions: number;
  isAdMarked: boolean;
  active: boolean;
}

// Section 3: Integrations
export interface PlatformIntegration {
  id: string;
  name: string;
  purpose: { ru: string; ky: string };
  stageTag: StageTag;
  connected: boolean;
  lastSync: string;
  statusNote: { ru: string; ky: string };
}

export interface ToastMessage {
  id: string;
  text: string;
}
