import React, { createContext, useContext, useState } from 'react';
import {
  SEED_AM_TASKS,
  SEED_AUDIT_LOGS,
  SEED_BANNERS,
  SEED_BLACKLIST,
  SEED_CATEGORIES,
  SEED_DISPUTES,
  SEED_FEATURE_FLAGS,
  SEED_FINANCE_OPS,
  SEED_HELP_ARTICLES,
  SEED_HOMEPAGE_BLOCKS,
  SEED_INTEGRATIONS,
  SEED_INVOICES,
  SEED_LEAD_RULES,
  SEED_LIMITS,
  SEED_MODERATION_QUEUE,
  SEED_PROMOCODES,
  SEED_RECON_ROWS,
  SEED_REJECTION_TEMPLATES,
  SEED_REPLY_TEMPLATES,
  SEED_RFQS,
  SEED_STAFF,
  SEED_STOP_WORDS,
  SEED_SUPPORT_TICKETS,
  SEED_TARIFFS,
  SEED_USERS,
} from '../data/mockData';
import { MODULES } from '../i18n/translations';
import {
  AdBanner,
  AggregatorReconRow,
  AmPipelineStage,
  AmTask,
  AuditLogEntry,
  BlacklistEntry,
  CategoryDir,
  CrmRole,
  FeatureFlag,
  FinanceOpType,
  FinanceOperation,
  HelpArticle,
  HomepageBlockRule,
  InvoiceDoc,
  Lang,
  LeadCategoryRule,
  LeadDispute,
  ModerationQueueItem,
  ModuleId,
  PlatformIntegration,
  PlatformLimits,
  PromoCodeDef,
  RejectionTemplate,
  ReplyTemplate,
  RfqOrder,
  StaffAccount,
  SupportTicket,
  TariffDef,
  TariffPlanId,
  ToastMessage,
  UserAccount,
} from '../types';
import { getAccess } from '../utils/crmUtils';

interface AppDataContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  activeModule: ModuleId;
  setActiveModule: (m: ModuleId, tabId?: string) => void;
  activeTab: string;
  setActiveTab: (t: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toasts: ToastMessage[];
  notify: (text: string) => void;

  // Staff, Roles & Audit (Section 1)
  staff: StaffAccount[];
  currentStaffId: string;
  currentStaff: StaffAccount;
  switchStaff: (staffId: string) => void;
  addStaff: (input: { name: string; role: CrmRole; email: string; allowedIp: string; twoFaEnabled: boolean }) => void;
  toggleStaffActive: (staffId: string) => void;
  toggleStaff2fa: (staffId: string) => void;
  auditLogs: AuditLogEntry[];

  // Moderation & Directories (Section 2.2, FR-CRM-50/51, FR-CRM-83)
  moderationQueue: ModerationQueueItem[];
  categories: CategoryDir[];
  stopWords: string[];
  rejectionTemplates: RejectionTemplate[];
  limits: PlatformLimits;
  featureFlags: FeatureFlag[];
  approveModerationItem: (id: string) => void;
  rejectModerationItem: (id: string, reasonLabel: string, note?: string) => void;
  changeModerationCategory: (id: string, categoryId: string) => void;
  bulkModerateListings: (ids: string[], action: 'approve' | 'reject' | 'move', payload?: string) => void;
  fileComplaintOnListing: (id: string, reason: string) => void;
  addCategory: (ru: string, ky: string, attrs: string[]) => void;
  addStopWord: (word: string) => void;
  removeStopWord: (word: string) => void;
  addRejectionTemplate: (code: string, titleRu: string, titleKy: string, bodyRu: string, bodyKy: string) => void;
  updateLimits: (patch: Partial<PlatformLimits>) => void;
  toggleFeatureFlag: (id: string) => void;

  // Users, Companies & Blacklist (Section 2.1)
  users: UserAccount[];
  blacklist: BlacklistEntry[];
  verifyCompany: (id: string, decision: 'verified' | 'request_docs' | 'rejected' | 'remove_badge', note?: string) => void;
  blockUser: (id: string, reason: string, duration: '24h' | '7d' | 'forever') => void;
  unblockUser: (id: string) => void;
  addUserStaffNote: (id: string, text: string) => void;
  setUserTariffManual: (id: string, tariff: TariffPlanId, days: number, isFounder: boolean, comment: string) => void;

  // RFQ & Leads (Section 2.3)
  rfqs: RfqOrder[];
  leadRules: LeadCategoryRule[];
  disputes: LeadDispute[];
  reviewSuspiciousRfq: (id: string, action: 'pass' | 'reject' | 'blacklist' | 'forward', targetCompanyId?: string) => void;
  updateLeadRule: (categoryId: string, patch: Partial<LeadCategoryRule>) => void;
  resolveLeadDispute: (disputeId: string, decision: 'refund' | 'reject') => void;

  // Finance & Tariffs (Section 2.4)
  financeOps: FinanceOperation[];
  invoices: InvoiceDoc[];
  reconRows: AggregatorReconRow[];
  tariffs: TariffDef[];
  promoCodes: PromoCodeDef[];
  createManualFinanceOp: (params: { companyId: string; type: FinanceOpType; amount: number; comment: string }) => void;
  reviewPendingRefund: (opId: string, approve: boolean) => void;
  createInvoiceOrAct: (params: { companyId: string; kind: 'invoice' | 'act'; period: string; amount: number }) => void;
  emailInvoice: (id: string) => void;
  resolveReconRow: (id: string, note?: string) => void;
  updateTariffPrice: (id: TariffPlanId, monthlyPrice: number, listingLimit: number, includedLeads: number) => void;
  addPromoCode: (code: string, discountPct: number, maxUses: number, expiresAt: string) => void;

  // Support (Section 2.5)
  tickets: SupportTicket[];
  replyTemplates: ReplyTemplate[];
  replySupportTicket: (id: string, text: string, channel: 'email' | 'telegram' | 'live_chat') => void;
  setSupportStatus: (id: string, status: SupportTicket['status']) => void;
  addReplyTemplate: (titleRu: string, titleKy: string, ruText: string, kyText: string) => void;

  // Account Manager (Section 2.7)
  amTasks: AmTask[];
  updateAmPipeline: (userId: string, stage: AmPipelineStage, declineReason?: string) => void;
  addAmTask: (task: Omit<AmTask, 'id' | 'done'>) => void;
  toggleAmTask: (id: string) => void;
  generateAutoRenewalTasks: () => number;

  // Content & Integrations (Section 2.8 & Section 3)
  homepageBlocks: HomepageBlockRule[];
  helpArticles: HelpArticle[];
  banners: AdBanner[];
  integrations: PlatformIntegration[];
  updateHomepageBlock: (id: string, patch: Partial<HomepageBlockRule>) => void;
  saveHelpArticle: (article: Omit<HelpArticle, 'id' | 'updatedAt'> & { id?: string }) => void;
  saveAdBanner: (banner: Omit<AdBanner, 'id' | 'clicks' | 'impressions'> & { id?: string }) => void;
  toggleAdBanner: (id: string) => void;
  toggleIntegration: (id: string) => void;
  runMockCatalogImport: (companyId: string, format: 'Excel' | 'CSV' | 'XML') => void;
}

const AppDataContext = createContext<AppDataContextType | null>(null);

function nowTimestamp(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${d.getFullYear()} ${hh}:${min}`;
}

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>('ru');
  const [activeModule, setActiveModuleState] = useState<ModuleId>('dashboard');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [staff, setStaff] = useState<StaffAccount[]>(SEED_STAFF);
  const [currentStaffId, setCurrentStaffId] = useState<string>(SEED_STAFF[0].id);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(SEED_AUDIT_LOGS);

  const [moderationQueue, setModerationQueue] = useState<ModerationQueueItem[]>(SEED_MODERATION_QUEUE);
  const [categories, setCategories] = useState<CategoryDir[]>(SEED_CATEGORIES);
  const [stopWords, setStopWords] = useState<string[]>(SEED_STOP_WORDS);
  const [rejectionTemplates, setRejectionTemplates] = useState<RejectionTemplate[]>(SEED_REJECTION_TEMPLATES);
  const [limits, setLimits] = useState<PlatformLimits>(SEED_LIMITS);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>(SEED_FEATURE_FLAGS);

  const [users, setUsers] = useState<UserAccount[]>(SEED_USERS);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>(SEED_BLACKLIST);

  const [rfqs, setRfqs] = useState<RfqOrder[]>(SEED_RFQS);
  const [leadRules, setLeadRules] = useState<LeadCategoryRule[]>(SEED_LEAD_RULES);
  const [disputes, setDisputes] = useState<LeadDispute[]>(SEED_DISPUTES);

  const [financeOps, setFinanceOps] = useState<FinanceOperation[]>(SEED_FINANCE_OPS);
  const [invoices, setInvoices] = useState<InvoiceDoc[]>(SEED_INVOICES);
  const [reconRows, setReconRows] = useState<AggregatorReconRow[]>(SEED_RECON_ROWS);
  const [tariffs, setTariffs] = useState<TariffDef[]>(SEED_TARIFFS);
  const [promoCodes, setPromoCodes] = useState<PromoCodeDef[]>(SEED_PROMOCODES);

  const [tickets, setTickets] = useState<SupportTicket[]>(SEED_SUPPORT_TICKETS);
  const [replyTemplates, setReplyTemplates] = useState<ReplyTemplate[]>(SEED_REPLY_TEMPLATES);
  const [amTasks, setAmTasks] = useState<AmTask[]>(SEED_AM_TASKS);

  const [homepageBlocks, setHomepageBlocks] = useState<HomepageBlockRule[]>(SEED_HOMEPAGE_BLOCKS);
  const [helpArticles, setHelpArticles] = useState<HelpArticle[]>(SEED_HELP_ARTICLES);
  const [banners, setBanners] = useState<AdBanner[]>(SEED_BANNERS);
  const [integrations, setIntegrations] = useState<PlatformIntegration[]>(SEED_INTEGRATIONS);

  const currentStaff = staff.find((s) => s.id === currentStaffId) ?? staff[0];

  const notify = (text: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const appendAudit = (
    module: ModuleId,
    entityId: string,
    entityLabel: string,
    action: string,
    beforeVal: string,
    afterVal: string
  ) => {
    const entry: AuditLogEntry = {
      id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowTimestamp(),
      actorName: currentStaff.name,
      actorRole: currentStaff.role,
      module,
      entityId,
      entityLabel,
      action,
      beforeVal,
      afterVal,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const setActiveModule = (m: ModuleId, tabId?: string) => {
    if (getAccess(currentStaff.role, m) === 'none') {
      notify(lang === 'ru' ? 'Нет доступа к разделу для текущей роли' : 'Бул бөлүмгө кирүү укугу жок');
      return;
    }
    setActiveModuleState(m);
    const mod = MODULES.find((x) => x.id === m);
    if (tabId && mod?.tabs.some((t) => t.id === tabId)) {
      setActiveTab(tabId);
    } else if (mod && mod.tabs.length > 0) {
      setActiveTab(mod.tabs[0].id);
    }
    setSearchQuery('');
  };

  const switchStaff = (staffId: string) => {
    const target = staff.find((s) => s.id === staffId);
    if (!target || !target.active) {
      notify(lang === 'ru' ? 'Сотрудник отключён' : 'Кызматкер өчүрүлгөн');
      return;
    }
    setCurrentStaffId(staffId);
    if (getAccess(target.role, activeModule) === 'none') {
      const fallback = MODULES.find((m) => getAccess(target.role, m.id) !== 'none') ?? MODULES[0];
      setActiveModuleState(fallback.id);
      setActiveTab(fallback.tabs[0]?.id ?? '');
    }
    notify(`${target.name} (${target.role})`);
  };

  const addStaff: AppDataContextType['addStaff'] = (input) => {
    const initials = input.name
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0].toUpperCase())
      .join('');
    const created: StaffAccount = {
      id: `st_${Date.now()}`,
      name: input.name.trim(),
      initials: initials || 'CM',
      role: input.role,
      email: input.email.trim(),
      allowedIp: input.allowedIp.trim() || '91.213.104.50',
      twoFaEnabled: input.twoFaEnabled,
      active: true,
      lastLogin: 'Ожидает первого входа',
    };
    setStaff((prev) => [...prev, created]);
    appendAudit('system', created.id, created.name, 'Добавлен сотрудник CRM (FR-CRM-01)', '—', `${created.role} · 2FA: ${created.twoFaEnabled ? 'ON' : 'OFF'}`);
    notify(lang === 'ru' ? `Сотрудник ${created.name} добавлен` : `${created.name} кошулду`);
  };

  const toggleStaffActive = (staffId: string) => {
    if (staffId === currentStaff.id) {
      notify(lang === 'ru' ? 'Нельзя отключить собственный активный профиль' : 'Өзүңүздүн профилди өчүрө албайсыз');
      return;
    }
    const target = staff.find((s) => s.id === staffId);
    if (!target) return;
    setStaff((prev) => prev.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)));
    appendAudit('system', staffId, target.name, 'Доступ сотрудника в CRM (FR-CRM-01)', target.active ? 'active' : 'disabled', !target.active ? 'active' : 'disabled');
    notify(lang === 'ru' ? `Доступ ${target.name}: ${!target.active ? 'включён' : 'отключён'}` : 'Кирүү жаңыртылды');
  };

  const toggleStaff2fa = (staffId: string) => {
    const target = staff.find((s) => s.id === staffId);
    if (!target) return;
    setStaff((prev) => prev.map((s) => (s.id === staffId ? { ...s, twoFaEnabled: !s.twoFaEnabled } : s)));
    appendAudit('system', staffId, target.name, 'Переключена 2FA-защита', String(target.twoFaEnabled), String(!target.twoFaEnabled));
  };

  // Moderation
  const approveModerationItem = (id: string) => {
    const item = moderationQueue.find((m) => m.id === id);
    if (!item) return;
    if (item.itemType === 'company_verify') {
      verifyCompany(item.sellerId, 'verified');
    }
    setModerationQueue((prev) => prev.filter((m) => m.id !== id));
    const titleStr = typeof item.title === 'string' ? item.title : item.title.ru;
    appendAudit('moderation', id, titleStr, 'Одобрено на модерации (FR-CRM-22)', item.listingStatus ?? 'pending', 'published');
    notify(lang === 'ru' ? `Одобрено: ${titleStr}` : `Бекитилди: ${titleStr}`);
  };

  const rejectModerationItem = (id: string, reasonLabel: string, note?: string) => {
    const item = moderationQueue.find((m) => m.id === id);
    if (!item) return;
    if (item.itemType === 'company_verify') {
      verifyCompany(item.sellerId, 'rejected', reasonLabel);
    }
    setModerationQueue((prev) => prev.filter((m) => m.id !== id));
    const titleStr = typeof item.title === 'string' ? item.title : item.title.ru;
    appendAudit(
      'moderation',
      id,
      titleStr,
      `Отклонено (уведомление продавцу): ${reasonLabel}`,
      item.listingStatus ?? 'pending',
      `rejected${note ? ` (${note})` : ''}`
    );
    notify(lang === 'ru' ? `Отклонено: ${reasonLabel}` : `Четке кагылды: ${reasonLabel}`);
  };

  const changeModerationCategory = (id: string, categoryId: string) => {
    const item = moderationQueue.find((m) => m.id === id);
    if (!item) return;
    const oldCat = categories.find((c) => c.id === item.categoryId)?.name.ru ?? item.categoryId;
    const newCat = categories.find((c) => c.id === categoryId)?.name.ru ?? categoryId;
    setModerationQueue((prev) => prev.map((m) => (m.id === id ? { ...m, categoryId } : m)));
    const titleStr = typeof item.title === 'string' ? item.title : item.title.ru;
    appendAudit('moderation', id, titleStr, 'Перенос категории модератором', oldCat, newCat);
    notify(lang === 'ru' ? `Категория изменена → ${newCat}` : `Категория өзгөртүлдү → ${newCat}`);
  };

  const bulkModerateListings = (ids: string[], action: 'approve' | 'reject' | 'move', payload?: string) => {
    if (ids.length === 0) return;
    const targetIds = ids.slice(0, 100);
    if (action === 'move' && payload) {
      setModerationQueue((prev) => prev.map((m) => (targetIds.includes(m.id) ? { ...m, categoryId: payload } : m)));
      const newCat = categories.find((c) => c.id === payload)?.name.ru ?? payload;
      appendAudit('moderation', targetIds.join(','), `${targetIds.length} шт.`, 'Массовый перенос в категорию (FR-CRM-23)', 'разные', newCat);
      notify(lang === 'ru' ? `Перенесено ${targetIds.length} объявлений` : `${targetIds.length} жарыя которулду`);
      return;
    }
    setModerationQueue((prev) => prev.filter((m) => !targetIds.includes(m.id)));
    appendAudit(
      'moderation',
      targetIds.join(','),
      `Пакет (${targetIds.length} ID)`,
      action === 'approve' ? 'Массовое одобрение (FR-CRM-23)' : `Массовое отклонение: ${payload ?? 'Нарушение правил'}`,
      'pending',
      action === 'approve' ? 'published' : 'rejected'
    );
    notify(
      lang === 'ru'
        ? `${action === 'approve' ? 'Одобрено' : 'Отклонено'}: ${targetIds.length} (1 запись в журнале)`
        : `${targetIds.length} жарыя иштетилди`
    );
  };

  const fileComplaintOnListing = (id: string, reason: string) => {
    const item = moderationQueue.find((m) => m.id === id);
    if (!item) return;
    const prevCount = item.complaints?.count ?? 0;
    const nextCount = prevCount + 1;
    const threshold = limits.autoHideComplaintsCount;
    const autoHide = nextCount >= threshold;
    const isSold = reason.toLowerCase().includes('продано');
    const titleStr = typeof item.title === 'string' ? item.title : item.title.ru;

    setModerationQueue((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              itemType: 'complaint',
              listingStatus: autoHide ? 'removed' : m.listingStatus,
              autoFlags: Array.from(
                new Set([
                  ...m.autoFlags.filter((f) => !f.includes('жалоб')),
                  autoHide ? `Скрыто автоматически (${nextCount}/${threshold} жалоб)` : `${nextCount}/${threshold} жалоб`,
                  ...(isSold ? ['Жалоба «продано»: запрос актуализации 48ч'] : []),
                ])
              ),
              complaints: {
                count: nextCount,
                reasons: [...(m.complaints?.reasons ?? []), reason],
                soldPromptSentAt: isSold ? nowTimestamp() : m.complaints?.soldPromptSentAt,
                autoHideAt48h: isSold || m.complaints?.autoHideAt48h,
              },
            }
          : m
      )
    );
    appendAudit(
      'moderation',
      id,
      titleStr,
      `Жалоба: ${reason} (FR-CRM-50)`,
      `жалоб: ${prevCount}`,
      autoHide ? `жалоб: ${nextCount} → скрыто автоматически` : `жалоб: ${nextCount}`
    );
    notify(
      autoHide
        ? `Достигнут порог ${threshold} жалоб — объявление скрыто автоматически`
        : isSold
        ? 'Отправлен автозапрос актуализации (скрытие через 48ч без ответа)'
        : `Жалоба учтена (${nextCount}/${threshold})`
    );
  };

  const addCategory = (ru: string, ky: string, attrs: string[]) => {
    const id = `cat_${Date.now().toString().slice(-4)}`;
    setCategories((prev) => [...prev, { id, name: { ru, ky }, attributes: attrs, active: true, listingsCount: 0 }]);
    appendAudit('moderation', id, ru, 'Добавлена категория (без разработчика)', '—', `${ru} (${attrs.join(', ')})`);
    notify(lang === 'ru' ? `Категория «${ru}» добавлена` : `«${ru}» категориясы кошулду`);
  };

  const addStopWord = (word: string) => {
    const clean = word.trim().toLowerCase();
    if (!clean || stopWords.includes(clean)) return;
    setStopWords((prev) => [clean, ...prev]);
    appendAudit('moderation', 'dir_stopwords', clean, 'Добавлено стоп-слово (FR-CRM-24)', '—', clean);
    notify(lang === 'ru' ? `Стоп-слово «${clean}» активно сразу` : `«${clean}» кошулду`);
  };

  const removeStopWord = (word: string) => {
    setStopWords((prev) => prev.filter((w) => w !== word));
    appendAudit('moderation', 'dir_stopwords', word, 'Удалено стоп-слово', word, 'удалено');
  };

  const addRejectionTemplate = (code: string, titleRu: string, titleKy: string, bodyRu: string, bodyKy: string) => {
    const id = `rt_${Date.now()}`;
    setRejectionTemplates((prev) => [...prev, { id, code: code.toUpperCase(), title: { ru: titleRu, ky: titleKy }, body: { ru: bodyRu, ky: bodyKy } }]);
    appendAudit('moderation', id, titleRu, 'Добавлен шаблон отказа', '—', code.toUpperCase());
  };

  const updateLimits = (patch: Partial<PlatformLimits>) => {
    const oldVal = `порог=${limits.refundApprovalThreshold}, жалоб=${limits.autoHideComplaintsCount}, фри=${limits.maxFreeListingsPerUser}`;
    const next = { ...limits, ...patch };
    const newVal = `порог=${next.refundApprovalThreshold}, жалоб=${next.autoHideComplaintsCount}, фри=${next.maxFreeListingsPerUser}`;
    setLimits(next);
    appendAudit('moderation', 'dir_limits', 'Лимиты платформы', 'Обновлены пороги и лимиты (FR-CRM-24)', oldVal, newVal);
    notify(lang === 'ru' ? 'Лимиты применены на сайте без релиза' : 'Чектөөлөр сакталды');
  };

  const toggleFeatureFlag = (id: string) => {
    const flag = featureFlags.find((f) => f.id === id);
    if (!flag) return;
    setFeatureFlags((prev) => prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
    appendAudit('moderation', id, flag.key, 'Переключён флаг функций сайта', flag.enabled ? 'ON' : 'OFF', !flag.enabled ? 'ON' : 'OFF');
    notify(`${flag.key}: ${!flag.enabled ? 'ON' : 'OFF'}`);
  };

  // Users & Companies
  const verifyCompany: AppDataContextType['verifyCompany'] = (id, decision, note) => {
    const u = users.find((x) => x.id === id);
    if (!u) return;
    const prevState = `${u.status} (бейдж: ${u.verifiedBadge ? 'да' : 'нет'})`;
    let nextStatus = u.status;
    let nextBadge = u.verifiedBadge;
    let actionText = 'Верификация компании (FR-CRM-12)';

    if (decision === 'verified') {
      nextStatus = 'verified';
      nextBadge = true;
      actionText = 'Подтверждена верификация · выдан бейдж «Проверенный продавец»';
    } else if (decision === 'request_docs') {
      nextStatus = 'pending_verify';
      nextBadge = false;
      actionText = 'Запрошены дополнительные документы';
    } else if (decision === 'rejected') {
      nextStatus = 'active';
      nextBadge = false;
      actionText = `Отказ в верификации: ${note ?? 'Неполные документы'}`;
    } else if (decision === 'remove_badge') {
      nextStatus = 'active';
      nextBadge = false;
      actionText = 'Снят бейдж «Проверенный продавец»';
    }

    setUsers((prev) =>
      prev.map((x) =>
        x.id === id
          ? {
              ...x,
              status: nextStatus,
              verifiedBadge: nextBadge,
              staffNotes: note
                ? [{ id: `n_${Date.now()}`, author: currentStaff.name, time: nowTimestamp(), text: `${actionText}: ${note}` }, ...x.staffNotes]
                : x.staffNotes,
            }
          : x
      )
    );
    if (decision === 'verified' || decision === 'rejected') {
      setModerationQueue((prev) => prev.filter((m) => !(m.itemType === 'company_verify' && m.sellerId === id)));
    }
    appendAudit('users', id, u.companyName ?? u.name, actionText, prevState, `${nextStatus} (бейдж: ${nextBadge ? 'да' : 'нет'})`);
    notify(`${u.companyName ?? u.name}: ${actionText}`);
  };

  const blockUser: AppDataContextType['blockUser'] = (id, reason, duration) => {
    const u = users.find((x) => x.id === id);
    if (!u) return;
    const until = duration === '24h' ? 'На 24 часа' : duration === '7d' ? 'На 7 дней' : 'Навсегда';
    setUsers((prev) =>
      prev.map((x) =>
        x.id === id
          ? {
              ...x,
              status: 'blocked',
              verifiedBadge: false,
              blockInfo: { reason, duration, blockedUntil: until, blockedBy: currentStaff.name },
            }
          : x
      )
    );
    setModerationQueue((prev) => prev.filter((m) => m.sellerId !== id));
    setBlacklist((prev) => [
      {
        id: `bl_${Date.now()}`,
        phone: u.phone,
        deviceId: u.deviceId,
        reason,
        blockedUntil: until,
        createdAt: nowTimestamp(),
        actor: currentStaff.name,
      },
      ...prev,
    ]);
    appendAudit('users', id, u.companyName ?? u.name, `Блокировка (${until}) и скрытие объявлений (FR-CRM-13)`, u.status, `blocked · ${reason}`);
    notify(lang === 'ru' ? `${u.name} заблокирован, номер добавлен в ЧС` : `${u.name} бөгөттөлдү`);
  };

  const unblockUser = (id: string) => {
    const u = users.find((x) => x.id === id);
    if (!u) return;
    setUsers((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'active', blockInfo: undefined } : x)));
    setBlacklist((prev) => prev.filter((b) => b.phone !== u.phone));
    appendAudit('users', id, u.companyName ?? u.name, 'Разблокировка аккаунта', 'blocked', 'active');
    notify(lang === 'ru' ? `${u.name} разблокирован` : `${u.name} бөгөттөн чыгарылды`);
  };

  const addUserStaffNote = (id: string, text: string) => {
    const u = users.find((x) => x.id === id);
    if (!u || !text.trim()) return;
    setUsers((prev) =>
      prev.map((x) =>
        x.id === id
          ? { ...x, staffNotes: [{ id: `n_${Date.now()}`, author: currentStaff.name, time: nowTimestamp(), text: text.trim() }, ...x.staffNotes] }
          : x
      )
    );
    appendAudit('users', id, u.companyName ?? u.name, 'Добавлена заметка сотрудника', '—', text.trim());
    notify(lang === 'ru' ? 'Заметка сохранена' : 'Эскертүү сакталды');
  };

  const setUserTariffManual: AppDataContextType['setUserTariffManual'] = (id, tariff, days, isFounder, comment) => {
    const u = users.find((x) => x.id === id);
    if (!u) return;
    const prevVal = `тариф=${u.tariff}, основатель=${Boolean(u.isFounder)}, до=${u.tariffExpiresAt ?? '—'}`;
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + days);
    const expiresStr = `${String(targetDate.getDate()).padStart(2, '0')}.${String(targetDate.getMonth() + 1).padStart(2, '0')}.${targetDate.getFullYear()}`;
    setUsers((prev) =>
      prev.map((x) =>
        x.id === id
          ? {
              ...x,
              tariff,
              isFounder,
              bonusDays: (x.bonusDays ?? 0) + days,
              tariffExpiresAt: expiresStr,
              staffNotes: [
                { id: `n_${Date.now()}`, author: currentStaff.name, time: nowTimestamp(), text: `Тариф ${tariff} (+${days} дн.): ${comment}` },
                ...x.staffNotes,
              ],
            }
          : x
      )
    );
    appendAudit('users', id, u.companyName ?? u.name, `Ручное управление тарифом (FR-CRM-15): ${comment}`, prevVal, `тариф=${tariff}, основатель=${isFounder}, до=${expiresStr}`);
    notify(lang === 'ru' ? `Тариф обновлён (+${days} дн.)` : 'Тариф жаңыртылды');
  };

  // RFQ & Leads
  const reviewSuspiciousRfq: AppDataContextType['reviewSuspiciousRfq'] = (id, action, targetCompanyId) => {
    const r = rfqs.find((x) => x.id === id);
    if (!r) return;
    if (action === 'pass') {
      const recipients = targetCompanyId ? [targetCompanyId] : ['u_alatoo', 'u_osh'];
      setRfqs((prev) => prev.map((x) => (x.id === id ? { ...x, suspicious: false, status: 'dispatched', sentToCompanyIds: recipients } : x)));
      appendAudit('rfq', id, r.number, 'Подозрительная заявка пропущена (FR-CRM-31)', 'suspicious / new', `dispatched → ${recipients.join(', ')}`);
      notify(`${r.number}: отправлена компаниям`);
    } else if (action === 'reject') {
      setRfqs((prev) => prev.map((x) => (x.id === id ? { ...x, suspicious: false, status: 'rejected' } : x)));
      appendAudit('rfq', id, r.number, 'Подозрительная заявка отклонена', 'new', 'rejected');
      notify(`${r.number}: отклонена`);
    } else if (action === 'blacklist') {
      setRfqs((prev) => prev.map((x) => (x.id === id ? { ...x, suspicious: false, status: 'rejected' } : x)));
      setBlacklist((prev) => [
        {
          id: `bl_${Date.now()}`,
          phone: r.buyerPhone,
          deviceId: 'RFQ-SPAM',
          reason: { ru: `Спам-заявка ${r.number}`, ky: `Спам ${r.number}` },
          blockedUntil: 'Навсегда',
          createdAt: nowTimestamp(),
          actor: currentStaff.name,
        },
        ...prev,
      ]);
      appendAudit('rfq', id, r.number, 'Номер покупателя внесён в ЧС (FR-CRM-31)', r.buyerPhone, 'blacklist + rejected');
      notify(`${r.buyerPhone} внесён в ЧС`);
    } else if (action === 'forward' && targetCompanyId) {
      setRfqs((prev) =>
        prev.map((x) =>
          x.id === id
            ? {
                ...x,
                suspicious: false,
                status: 'dispatched',
                sentToCompanyIds: Array.from(new Set([...x.sentToCompanyIds, targetCompanyId])),
              }
            : x
        )
      );
      const comp = users.find((u) => u.id === targetCompanyId)?.companyName ?? targetCompanyId;
      appendAudit('rfq', id, r.number, 'Ручная пересылка заявки компании (FR-CRM-31)', r.status, `переслано → ${comp}`);
      notify(`${r.number} переслана в ${comp}`);
    }
  };

  const updateLeadRule = (categoryId: string, patch: Partial<LeadCategoryRule>) => {
    const oldRule = leadRules.find((r) => r.categoryId === categoryId);
    setLeadRules((prev) => prev.map((r) => (r.categoryId === categoryId ? { ...r, ...patch } : r)));
    const catName = categories.find((c) => c.id === categoryId)?.name.ru ?? categoryId;
    appendAudit(
      'rfq',
      categoryId,
      catName,
      'Изменено правило/цена лидов (FR-CRM-32)',
      oldRule ? `${oldRule.mode}, ${oldRule.leadPrice} сом` : '—',
      `${patch.mode ?? oldRule?.mode}, ${patch.leadPrice ?? oldRule?.leadPrice} сом`
    );
    notify(lang === 'ru' ? `Правило лидов «${catName}» обновлено` : 'Эреже жаңыртылды');
  };

  const resolveLeadDispute = (disputeId: string, decision: 'refund' | 'reject') => {
    const d = disputes.find((x) => x.id === disputeId);
    if (!d || d.status !== 'open') return;
    setDisputes((prev) => prev.map((x) => (x.id === disputeId ? { ...x, status: decision === 'refund' ? 'refunded' : 'rejected' } : x)));
    if (decision === 'refund') {
      setUsers((prev) => prev.map((u) => (u.id === d.companyId ? { ...u, balance: u.balance + d.leadPrice } : u)));
      setFinanceOps((prev) => [
        {
          id: `fin_${Date.now()}`,
          date: nowTimestamp(),
          companyId: d.companyId,
          companyName: d.companyName,
          type: 'refund_balance',
          amount: d.leadPrice,
          status: 'completed',
          comment: `Автовозврат за спорный лид ${d.rfqNumber} (FR-CRM-33)`,
          author: currentStaff.name,
        },
        ...prev,
      ]);
      appendAudit('rfq', disputeId, `${d.rfqNumber} · ${d.companyName}`, 'Спор лида: возврат на баланс (FR-CRM-33)', 'open', `refunded (+${d.leadPrice} сом)`);
      notify(lang === 'ru' ? `На баланс ${d.companyName} возвращено ${d.leadPrice} сом` : 'Баланска кайтарылды');
    } else {
      appendAudit('rfq', disputeId, `${d.rfqNumber} · ${d.companyName}`, 'Спор лида: отказ', 'open', 'rejected');
      notify(lang === 'ru' ? `В возврате по спору ${d.rfqNumber} отказано` : 'Спор четке кагылды');
    }
  };

  // Finance (FR-CRM-03 + Section 2.4)
  const createManualFinanceOp: AppDataContextType['createManualFinanceOp'] = ({ companyId, type, amount, comment }) => {
    const u = users.find((x) => x.id === companyId);
    if (!u) return;
    const absAmt = Math.abs(amount);
    const isRefund = type === 'refund_balance' || type === 'refund_card';
    const needsAdminApproval = isRefund && absAmt > limits.refundApprovalThreshold && currentStaff.role === 'financier';
    const signedAmt = type === 'refund_card' || type === 'lead' || type === 'promo' || type === 'tariff' ? -absAmt : absAmt;

    const newOp: FinanceOperation = {
      id: `fin_${Date.now()}`,
      date: nowTimestamp(),
      companyId,
      companyName: u.companyName ?? u.name,
      type,
      amount: signedAmt,
      status: needsAdminApproval ? 'pending_admin' : 'completed',
      comment: comment.trim() || 'Финансовая операция',
      author: currentStaff.name,
      approvedBy: !needsAdminApproval && isRefund ? currentStaff.name : undefined,
    };

    setFinanceOps((prev) => [newOp, ...prev]);

    if (!needsAdminApproval) {
      const oldBal = u.balance;
      const delta = type === 'refund_balance' || type === 'bank_transfer' || type === 'bonus' ? absAmt : type === 'refund_card' ? -Math.min(u.balance, absAmt) : signedAmt;
      setUsers((prev) => prev.map((x) => (x.id === companyId ? { ...x, balance: x.balance + delta } : x)));
      appendAudit('finance', newOp.id, u.companyName ?? u.name, `Финансовая операция (${type}): ${comment}`, `баланс: ${oldBal} сом`, `баланс: ${oldBal + delta} сом`);
      notify(lang === 'ru' ? 'Операция проведена с записью в журнал' : 'Операция өткөрүлдү');
    } else {
      appendAudit(
        'finance',
        newOp.id,
        u.companyName ?? u.name,
        `Создан запрос на возврат > ${limits.refundApprovalThreshold} сом (FR-CRM-03)`,
        '—',
        `pending_admin (${absAmt} сом)`
      );
      notify(lang === 'ru' ? `Сумма > ${limits.refundApprovalThreshold} сом: отправлено на подтверждение Админу` : 'Админдин бекитүүсүнө жөнөтүлдү');
    }
  };

  const reviewPendingRefund = (opId: string, approve: boolean) => {
    const op = financeOps.find((o) => o.id === opId);
    if (!op || op.status !== 'pending_admin') return;
    if (currentStaff.role !== 'admin') {
      notify(lang === 'ru' ? 'Подтверждать возврат > порога может только Администратор (FR-CRM-03)' : 'Администратор гана беките алат');
      return;
    }
    setFinanceOps((prev) =>
      prev.map((o) => (o.id === opId ? { ...o, status: approve ? 'completed' : 'rejected', approvedBy: currentStaff.name } : o))
    );
    if (approve) {
      const absAmt = Math.abs(op.amount);
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== op.companyId) return u;
          const delta = op.type === 'refund_balance' ? absAmt : -Math.min(u.balance, absAmt);
          return { ...u, balance: u.balance + delta };
        })
      );
    }
    appendAudit(
      'finance',
      opId,
      op.companyName,
      approve ? 'Админ подтвердил возврат (FR-CRM-03)' : 'Админ отклонил возврат',
      'pending_admin',
      approve ? `completed (${Math.abs(op.amount)} сом)` : 'rejected'
    );
    notify(approve ? `Возврат ${op.companyName} подтверждён` : 'Возврат отклонён');
  };

  const createInvoiceOrAct: AppDataContextType['createInvoiceOrAct'] = ({ companyId, kind, period, amount }) => {
    const u = users.find((x) => x.id === companyId);
    if (!u) return;
    const num = `${kind === 'invoice' ? 'СЧ' : 'АКТ'}-2026-${String(invoices.length + 120)}`;
    const doc: InvoiceDoc = {
      id: `inv_${Date.now()}`,
      number: num,
      kind,
      companyId,
      companyName: u.companyName ?? u.name,
      inn: u.inn ?? '—',
      requisites: u.requisites ?? 'Реквизиты не указаны',
      period,
      amount,
      status: 'draft',
    };
    setInvoices((prev) => [doc, ...prev]);
    appendAudit('finance', doc.id, num, `Сформирован ${kind === 'invoice' ? 'счёт' : 'акт'} (FR-CRM-42)`, '—', `${u.companyName ?? u.name} · ${amount} сом`);
    notify(`${num} сформирован`);
  };

  const emailInvoice = (id: string) => {
    const inv = invoices.find((x) => x.id === id);
    if (!inv) return;
    setInvoices((prev) => prev.map((x) => (x.id === id ? { ...x, status: x.status === 'draft' ? 'sent' : x.status, emailedAt: nowTimestamp() } : x)));
    appendAudit('finance', id, inv.number, 'Отправлен на e-mail компании (FR-CRM-42)', inv.status, 'sent');
    notify(`${inv.number} отправлен на e-mail`);
  };

  const resolveReconRow = (id: string, note?: string) => {
    const row = reconRows.find((r) => r.id === id);
    if (!row) return;
    setReconRows((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'resolved', note: note || 'Сверено вручную' } : r)));
    appendAudit('finance', id, row.externalId, 'Урегулировано расхождение с агрегатором (FR-CRM-43)', `${row.crmAmount} ≠ ${row.aggregatorAmount}`, 'resolved');
    notify(`${row.externalId}: расхождение отмечено как сверенное`);
  };

  const updateTariffPrice = (id: TariffPlanId, monthlyPrice: number, listingLimit: number, includedLeads: number) => {
    const oldT = tariffs.find((t) => t.id === id);
    setTariffs((prev) => prev.map((t) => (t.id === id ? { ...t, monthlyPrice, listingLimit, includedLeads } : t)));
    appendAudit('finance', id, oldT?.name.ru ?? id, 'Изменена цена тарифа (для новых покупок)', `${oldT?.monthlyPrice ?? 0} сом`, `${monthlyPrice} сом`);
    notify(lang === 'ru' ? 'Цена тарифа обновлена для новых покупок' : 'Тариф баасы жаңыртылды');
  };

  const addPromoCode = (code: string, discountPct: number, maxUses: number, expiresAt: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    const item: PromoCodeDef = { id: `pc_${Date.now()}`, code: clean, discountPct, maxUses, usedCount: 0, expiresAt, active: true };
    setPromoCodes((prev) => [item, ...prev]);
    appendAudit('finance', item.id, clean, 'Создан промокод', '—', `-${discountPct}% до ${expiresAt}`);
    notify(`Промокод ${clean} создан`);
  };

  // Support
  const replySupportTicket = (id: string, text: string, channel: 'email' | 'telegram' | 'live_chat') => {
    const t = tickets.find((x) => x.id === id);
    if (!t || !text.trim()) return;
    setTickets((prev) =>
      prev.map((x) =>
        x.id === id
          ? {
              ...x,
              status: x.status === 'new' ? 'in_work' : x.status,
              overdue: false,
              messages: [
                ...x.messages,
                { id: `sm_${Date.now()}`, sender: currentStaff.name, isStaff: true, time: nowTimestamp().slice(11), channel, text: text.trim() },
              ],
            }
          : x
      )
    );
    appendAudit('support', id, t.number, `Ответ пользователю (${channel})`, t.status, text.trim().slice(0, 60));
    notify(lang === 'ru' ? `Ответ отправлен в ${channel}` : `Жооп жөнөтүлдү`);
  };

  const setSupportStatus = (id: string, status: SupportTicket['status']) => {
    const t = tickets.find((x) => x.id === id);
    if (!t) return;
    setTickets((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
    appendAudit('support', id, t.number, 'Изменён статус обращения (FR-CRM-52)', t.status, status);
  };

  const addReplyTemplate = (titleRu: string, titleKy: string, ruText: string, kyText: string) => {
    const item: ReplyTemplate = { id: `tpl_${Date.now()}`, title: { ru: titleRu, ky: titleKy }, ruText, kyText };
    setReplyTemplates((prev) => [...prev, item]);
    appendAudit('support', item.id, titleRu, 'Добавлен шаблон ответа RU/KY (FR-CRM-54)', '—', titleRu);
  };

  // Account Manager
  const updateAmPipeline = (userId: string, stage: AmPipelineStage, declineReason?: string) => {
    const u = users.find((x) => x.id === userId);
    if (!u) return;
    setUsers((prev) =>
      prev.map((x) => (x.id === userId ? { ...x, amPipelineStage: stage, amDeclineReason: declineReason ?? x.amDeclineReason } : x))
    );
    appendAudit('account_mgr', userId, u.companyName ?? u.name, 'Статус привлечения компании (FR-CRM-72)', u.amPipelineStage ?? '—', stage);
    notify(`${u.companyName ?? u.name} → ${stage}`);
  };

  const addAmTask = (task: Omit<AmTask, 'id' | 'done'>) => {
    const item: AmTask = { ...task, id: `amt_${Date.now()}`, done: false };
    setAmTasks((prev) => [item, ...prev]);
    appendAudit('account_mgr', item.id, task.companyName, 'Создана задача AM (FR-CRM-71)', '—', `${task.type} на ${task.dueDate}`);
    notify(lang === 'ru' ? 'Задача создана' : 'Тапшырма түзүлдү');
  };

  const toggleAmTask = (id: string) => {
    const task = amTasks.find((t) => t.id === id);
    if (!task) return;
    setAmTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
    appendAudit('account_mgr', id, task.companyName, 'Статус задачи AM', task.done ? 'выполнена' : 'открыта', !task.done ? 'выполнена' : 'открыта');
  };

  const generateAutoRenewalTasks = (): number => {
    let created = 0;
    const expiring = users.filter((u) => u.type === 'company' && u.tariff !== 'free' && Boolean(u.tariffExpiresAt));
    const newTasks: AmTask[] = [];
    expiring.forEach((comp) => {
      const exists = amTasks.some((t) => t.companyId === comp.id && t.type === 'renewal' && !t.done);
      if (!exists) {
        created += 1;
        newTasks.push({
          id: `amt_auto_${comp.id}_${Date.now()}`,
          companyId: comp.id,
          companyName: comp.companyName ?? comp.name,
          type: 'renewal',
          dueDate: comp.tariffExpiresAt ?? '20.12.2026',
          note: `Авто-задача за 14 дней до конца тарифа ${comp.tariff} (FR-CRM-71)`,
          done: false,
          autoGenerated: true,
        });
      }
    });
    if (newTasks.length > 0) {
      setAmTasks((prev) => [...newTasks, ...prev]);
      appendAudit('account_mgr', 'auto_renewal', `${created} задач`, 'Автогенерация задач продления (FR-CRM-71)', '—', newTasks.map((n) => n.companyName).join(', '));
    }
    notify(created > 0 ? `Создано авто-задач продления: ${created}` : 'Все компании с истекающим тарифом уже имеют задачи');
    return created;
  };

  // Site Content
  const updateHomepageBlock = (id: string, patch: Partial<HomepageBlockRule>) => {
    const block = homepageBlocks.find((b) => b.id === id);
    if (!block) return;
    setHomepageBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    appendAudit('content', id, block.title.ru, 'Обновлён блок главной страницы (FR-CRM-80)', `лимит=${block.maxItems}`, `лимит=${patch.maxItems ?? block.maxItems}, вкл=${patch.enabled ?? block.enabled}`);
    notify(lang === 'ru' ? 'Настройка главной применена на сайте' : 'Башкы бет жаңыртылды');
  };

  const saveHelpArticle: AppDataContextType['saveHelpArticle'] = (article) => {
    const dateStr = nowTimestamp().slice(0, 10);
    if (article.id) {
      setHelpArticles((prev) => prev.map((a) => (a.id === article.id ? { ...article, id: article.id, updatedAt: dateStr } : a)));
      appendAudit('content', article.id, typeof article.title === 'string' ? article.title : article.title.ru, 'Обновлена статья FAQ/SEO (FR-CRM-81)', 'ред.', 'обновлено');
    } else {
      const id = `ha_${Date.now()}`;
      setHelpArticles((prev) => [{ ...article, id, updatedAt: dateStr }, ...prev]);
      appendAudit('content', id, article.title.ru, 'Создана статья FAQ/SEO (FR-CRM-81)', '—', article.audience);
    }
    notify(lang === 'ru' ? 'Статья сохранена' : 'Макала сакталды');
  };

  const saveAdBanner: AppDataContextType['saveAdBanner'] = (banner) => {
    if (banner.id) {
      setBanners((prev) => prev.map((b) => (b.id === banner.id ? { ...b, ...banner } : b)));
    } else {
      const id = `bn_${Date.now()}`;
      setBanners((prev) => [{ ...banner, id, clicks: 0, impressions: 0 }, ...prev]);
      appendAudit('content', id, typeof banner.title === 'string' ? banner.title : banner.title.ru, 'Добавлен рекламный баннер (FR-CRM-82)', '—', `${banner.startDate}..${banner.endDate}`);
    }
    notify(lang === 'ru' ? 'Баннер сохранён' : 'Баннер сакталды');
  };

  const toggleAdBanner = (id: string) => {
    const b = banners.find((x) => x.id === id);
    if (!b) return;
    setBanners((prev) => prev.map((x) => (x.id === id ? { ...x, active: !x.active } : x)));
    appendAudit('content', id, typeof b.title === 'string' ? b.title : b.title.ru, 'Переключён баннер (FR-CRM-82)', b.active ? 'active' : 'off', !b.active ? 'active' : 'off');
  };

  // Integrations
  const toggleIntegration = (id: string) => {
    const item = integrations.find((i) => i.id === id);
    if (!item) return;
    setIntegrations((prev) => prev.map((i) => (i.id === id ? { ...i, connected: !i.connected, lastSync: nowTimestamp() } : i)));
    appendAudit('system', id, item.name, 'Статус интеграции', item.connected ? 'ON' : 'OFF', !item.connected ? 'ON' : 'OFF');
  };

  const runMockCatalogImport = (companyId: string, format: 'Excel' | 'CSV' | 'XML') => {
    const u = users.find((x) => x.id === companyId);
    if (!u) return;
    const errors = format === 'CSV' ? 1 : 0;
    const report = {
      id: `imp_${Date.now()}`,
      date: nowTimestamp(),
      format,
      created: 14,
      updated: 28,
      errors,
      summary: {
        ru: errors > 0 ? `Импорт ${format}: 14 новых, 28 обн., ${errors} ошибка цены` : `Импорт ${format}: 14 новых, 28 обновлено`,
        ky: `${format}: 14 жаңы, 28 жаңыртылды`,
      },
    };
    setUsers((prev) => prev.map((x) => (x.id === companyId ? { ...x, importReports: [report, ...(x.importReports ?? [])] } : x)));
    appendAudit('system', companyId, u.companyName ?? u.name, `Импорт каталога (${format})`, '—', `создано=14, обновлено=28, ошибок=${errors}`);
    notify(report.summary.ru);
  };

  return (
    <AppDataContext.Provider
      value={{
        lang,
        setLang,
        activeModule,
        setActiveModule,
        activeTab,
        setActiveTab,
        sidebarOpen,
        setSidebarOpen,
        searchQuery,
        setSearchQuery,
        toasts,
        notify,
        staff,
        currentStaffId,
        currentStaff,
        switchStaff,
        addStaff,
        toggleStaffActive,
        toggleStaff2fa,
        auditLogs,
        moderationQueue,
        categories,
        stopWords,
        rejectionTemplates,
        limits,
        featureFlags,
        approveModerationItem,
        rejectModerationItem,
        changeModerationCategory,
        bulkModerateListings,
        fileComplaintOnListing,
        addCategory,
        addStopWord,
        removeStopWord,
        addRejectionTemplate,
        updateLimits,
        toggleFeatureFlag,
        users,
        blacklist,
        verifyCompany,
        blockUser,
        unblockUser,
        addUserStaffNote,
        setUserTariffManual,
        rfqs,
        leadRules,
        disputes,
        reviewSuspiciousRfq,
        updateLeadRule,
        resolveLeadDispute,
        financeOps,
        invoices,
        reconRows,
        tariffs,
        promoCodes,
        createManualFinanceOp,
        reviewPendingRefund,
        createInvoiceOrAct,
        emailInvoice,
        resolveReconRow,
        updateTariffPrice,
        addPromoCode,
        tickets,
        replyTemplates,
        replySupportTicket,
        setSupportStatus,
        addReplyTemplate,
        amTasks,
        updateAmPipeline,
        addAmTask,
        toggleAmTask,
        generateAutoRenewalTasks,
        homepageBlocks,
        helpArticles,
        banners,
        integrations,
        updateHomepageBlock,
        saveHelpArticle,
        saveAdBanner,
        toggleAdBanner,
        toggleIntegration,
        runMockCatalogImport,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export function useAppData(): AppDataContextType {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
