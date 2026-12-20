import {
  ClosedCheck,
  ForeignCurrency,
  HardwareSettings,
  Lang,
  StaffMember,
  StaffPermissions,
  StaffRoleKey,
} from '../types';
import { UI, formatSom, tx } from '../i18n/translations';

const ARCHIVE_STORAGE_KEY = 'rcrm_receipt_archive_v1';
const HARDWARE_STORAGE_KEY = 'rcrm_hardware_settings_v1';
const ACCOUNTS_STORAGE_KEY = 'rcrm_accounts_v2';
const ACTIVE_ACCOUNT_KEY = 'rcrm_active_account_v2';

export const ROLE_DEFAULT_PERMISSIONS: Record<StaffRoleKey, StaffPermissions> = {
  owner: {
    canVoidCheck: true,
    canCancelOrder: true,
    canEditSentItems: true,
    canApplyDiscount: true,
    canEditStopList: true,
    canCloseShift: true,
    canViewFlaggedDishes: true,
    canManageOnlineMenu: true,
    canManageInventory: true,
    canManageExpenses: true,
    canManageTables: true,
    canManageAccounts: true,
    canViewFinancials: true,
    canUseHouseComp: true,
    canReportSupplyDelivery: true,
  },
  admin: {
    canVoidCheck: true,
    canCancelOrder: true,
    canEditSentItems: true,
    canApplyDiscount: true,
    canEditStopList: true,
    canCloseShift: true,
    canViewFlaggedDishes: true,
    canManageOnlineMenu: true,
    canManageInventory: true,
    canManageExpenses: true,
    canManageTables: true,
    canManageAccounts: true,
    canViewFinancials: true,
    canUseHouseComp: true,
    canReportSupplyDelivery: true,
  },
  cashier: {
    canVoidCheck: true,
    canCancelOrder: true,
    canEditSentItems: false,
    canApplyDiscount: true,
    canEditStopList: false,
    canCloseShift: true,
    canViewFlaggedDishes: false,
    canManageOnlineMenu: false,
    canManageInventory: false,
    canManageExpenses: true,
    canManageTables: false,
    canManageAccounts: false,
    canViewFinancials: true,
    canUseHouseComp: true,
    canReportSupplyDelivery: false,
  },
  head_chef: {
    canVoidCheck: false,
    canCancelOrder: true,
    canEditSentItems: true,
    canApplyDiscount: false,
    canEditStopList: true,
    canCloseShift: false,
    canViewFlaggedDishes: true,
    canManageOnlineMenu: true,
    canManageInventory: true,
    canManageExpenses: false,
    canManageTables: false,
    canManageAccounts: false,
    canViewFinancials: false,
    canUseHouseComp: false,
    canReportSupplyDelivery: true,
  },
  waiter: {
    canVoidCheck: false,
    canCancelOrder: true,
    canEditSentItems: false,
    canApplyDiscount: false,
    canEditStopList: false,
    canCloseShift: false,
    canViewFlaggedDishes: false,
    canManageOnlineMenu: false,
    canManageInventory: false,
    canManageExpenses: false,
    canManageTables: false,
    canManageAccounts: false,
    canViewFinancials: false,
    canUseHouseComp: false,
    canReportSupplyDelivery: false,
  },
  bakery_cook: {
    canVoidCheck: false,
    canCancelOrder: false,
    canEditSentItems: false,
    canApplyDiscount: false,
    canEditStopList: true,
    canCloseShift: false,
    canViewFlaggedDishes: false,
    canManageOnlineMenu: false,
    canManageInventory: true,
    canManageExpenses: false,
    canManageTables: false,
    canManageAccounts: false,
    canViewFinancials: false,
    canUseHouseComp: false,
    canReportSupplyDelivery: true,
  },
  loader: {
    canVoidCheck: false,
    canCancelOrder: false,
    canEditSentItems: false,
    canApplyDiscount: false,
    canEditStopList: false,
    canCloseShift: false,
    canViewFlaggedDishes: false,
    canManageOnlineMenu: false,
    canManageInventory: false,
    canManageExpenses: false,
    canManageTables: false,
    canManageAccounts: false,
    canViewFinancials: false,
    canUseHouseComp: false,
    canReportSupplyDelivery: true,
  },
};

export function loadStoredAccounts(fallback: StaffMember[]): StaffMember[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    const mapped = parsed
      .filter(
        (item): item is Partial<StaffMember> =>
          Boolean(item && typeof item === 'object' && !Array.isArray(item))
      )
      .map((m, idx) => {
        const rawRole = m.roleKey;
        const roleKey: StaffRoleKey =
          typeof rawRole === 'string' &&
          Object.prototype.hasOwnProperty.call(ROLE_DEFAULT_PERMISSIONS, rawRole)
            ? (rawRole as StaffRoleKey)
            : 'waiter';
        const defaults = ROLE_DEFAULT_PERMISSIONS[roleKey];
        const sanitizedPermissions: StaffPermissions = { ...defaults };
        if (m.permissions && typeof m.permissions === 'object' && !Array.isArray(m.permissions)) {
          const rawPerms = m.permissions as unknown as Record<string, unknown>;
          for (const key of Object.keys(defaults) as (keyof StaffPermissions)[]) {
            if (typeof rawPerms[key] === 'boolean') {
              sanitizedPermissions[key] = rawPerms[key] as boolean;
            }
          }
        }
        return {
          id: typeof m.id === 'string' && m.id ? m.id : `st_${idx}`,
          name: typeof m.name === 'string' && m.name ? m.name : 'Сотрудник',
          initials: typeof m.initials === 'string' && m.initials ? m.initials : 'СТ',
          login: typeof m.login === 'string' && m.login ? m.login : typeof m.id === 'string' ? m.id : `user_${idx}`,
          role: m.role ?? UI.roles[roleKey],
          roleKey,
          accountStatus:
            m.accountStatus === 'active' || m.accountStatus === 'pending' || m.accountStatus === 'blocked'
              ? m.accountStatus
              : 'active',
          registeredAt: typeof m.registeredAt === 'string' && m.registeredAt ? m.registeredAt : '2026-12-01',
          lastLoginAt: typeof m.lastLoginAt === 'string' ? m.lastLoginAt : undefined,
          sharedPairNames: Array.isArray(m.sharedPairNames) ? m.sharedPairNames : undefined,
          pinCode: typeof m.pinCode === 'string' && m.pinCode ? m.pinCode : '0000',
          onShift: typeof m.onShift === 'boolean' ? m.onShift : false,
          ordersServed: Number.isFinite(m.ordersServed) ? Number(m.ordersServed) : 0,
          checksClosed: Number.isFinite(m.checksClosed) ? Number(m.checksClosed) : 0,
          salesTotal: Number.isFinite(m.salesTotal) ? Number(m.salesTotal) : 0,
          permissions: sanitizedPermissions,
        };
      });
    if (mapped.length === 0) return fallback;
    const missingSeedLoaders = fallback.filter(
      (f) =>
        f.roleKey === 'loader' &&
        !mapped.some((m) => m.id === f.id || m.login.toLowerCase() === f.login.toLowerCase())
    );
    return [...mapped, ...missingSeedLoaders];
  } catch {
    return fallback;
  }
}

export function saveStoredAccounts(accounts: StaffMember[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveAccountId(fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  try {
    return window.localStorage.getItem(ACTIVE_ACCOUNT_KEY) || fallback;
  } catch {
    return fallback;
  }
}

export function saveActiveAccountId(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_ACCOUNT_KEY, id);
  } catch {
    // Ignore storage quota errors
  }
}

export const CURRENCY_RATES: Record<ForeignCurrency, number> = {
  KGS: 1,
  USD: 87.5,
  EUR: 94.5,
  KZT: 0.18,
  RUB: 0.92,
};

export function formatForeignAmount(som: number, currency: ForeignCurrency): string {
  const rate = CURRENCY_RATES[currency] || 1;
  const converted = som / rate;
  if (currency === 'KGS') return formatSom(som);
  const symbolMap: Record<ForeignCurrency, string> = {
    KGS: 'сом',
    USD: '$',
    EUR: '€',
    KZT: '₸',
    RUB: '₽',
  };
  if (currency === 'USD' || currency === 'EUR') {
    return `${symbolMap[currency]}${converted.toFixed(2)}`;
  }
  return `${Math.round(converted).toLocaleString('ru-RU')} ${symbolMap[currency]}`;
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

export function playPosChime(muted: boolean, kind: 'print' | 'kitchen' | 'alert' = 'print'): void {
  if (muted || typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'alert' ? 'triangle' : 'sine';
    osc.frequency.value = kind === 'kitchen' ? 740 : kind === 'alert' ? 520 : 880;
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    // Ignore audio context errors when autoplay is blocked
  }
}

export function formatReceiptText(
  check: ClosedCheck,
  lang: Lang,
  copyLabel: 'ORIGINAL' | 'COPY'
): string {
  const copyTitle =
    copyLabel === 'ORIGINAL'
      ? lang === 'ru'
        ? 'ЭКЗЕМПЛЯР 1 · ОРИГИНАЛ (КЛИЕНТУ)'
        : 'НУСКА 1 · ОРИГИНАЛ (КАРДАРГА)'
      : lang === 'ru'
      ? 'ЭКЗЕМПЛЯР 2 · КОПИЯ (В КАССУ / АРХИВ)'
      : 'НУСКА 2 · КӨЧҮРМӨ (КАССАГА / АРХИВ)';

  const lines: string[] = [
    '========================================',
    '           RESTAURANT CRM 24',
    `  ${copyTitle}`,
    '========================================',
    `Чек №: ${check.checkNumber} (${check.orderNumber})`,
    `${lang === 'ru' ? 'Дата' : 'Күнү'}: ${check.date}`,
    `Стол: ${tx(check.tableLabel, lang)}`,
    `${lang === 'ru' ? 'Создал заказ' : 'Ачкан'}: ${check.createdBy}`,
    `${lang === 'ru' ? 'Закрыл чек' : 'Жапкан'}: ${check.closedBy}`,
    `${lang === 'ru' ? 'Открыт / Закрыт' : 'Ачылды / Жабылды'}: ${check.openedAt ?? '—'} → ${check.closedAt}`,
  ];

  if (check.isPartialSplit && check.splitGuestLabel) {
    lines.push(`${lang === 'ru' ? 'Частичный чек (сплит)' : 'Бөлүнгөн чек'}: ${check.splitGuestLabel}`);
  }
  if (check.guestOrigin === 'foreign') {
    lines.push(
      `${lang === 'ru' ? 'Категория гостя' : 'Конок түрү'}: ${tx(UI.guestOrigin.foreign, lang)} (${check.foreignCurrency ?? 'USD'})`
    );
  }
  if (check.isHouseComp) {
    lines.push(
      `${lang === 'ru' ? 'СТАТУС' : 'АБАЛЫ'}: ${lang === 'ru' ? 'ХОЗЯЕВА / ДОМ · ПО НУЛЯМ (0 СОМ)' : 'ЭЭЛЕР / ҮЙ · НӨЛ БОЮНЧА (0 СОМ)'}`
    );
    if (check.compReason) {
      lines.push(`${lang === 'ru' ? 'Основание' : 'Себеби'}: ${check.compReason}`);
    }
  }

  lines.push('----------------------------------------');
  if (check.itemsSnapshot && check.itemsSnapshot.length > 0) {
    check.itemsSnapshot.forEach((item) => {
      const seatTag = item.guestSeat ? ` [Г${item.guestSeat}]` : '';
      lines.push(`${tx(item.name, lang)}${seatTag} x${item.qty}  ...  ${formatSom(item.lineTotal)}`);
      if (item.modifiersText) lines.push(`   + ${item.modifiersText}`);
      if (item.note) lines.push(`   (${item.note})`);
    });
  } else {
    lines.push(`${lang === 'ru' ? 'Позиций в чеке' : 'Тамактар саны'}: ${check.itemsCount}`);
  }

  if (check.previousPaidItems && check.previousPaidItems.length > 0) {
    lines.push('----------------------------------------');
    lines.push(lang === 'ru' ? 'Ранее оплачено по столу:' : 'Мурун төлөнгөн тамактар:');
    check.previousPaidItems.forEach((pi) => {
      lines.push(`  ✓ ${tx(pi.name, lang)} x${pi.qty} ... ${formatSom(pi.lineTotal)}`);
    });
    if (check.previousPaidTotal !== undefined) {
      lines.push(
        `  ${lang === 'ru' ? 'Итого ранее оплачено' : 'Мурун төлөнгөнү'}: ${formatSom(check.previousPaidTotal)}`
      );
    }
  }

  lines.push('----------------------------------------');
  lines.push(`${lang === 'ru' ? 'Подытог' : 'Аралык жыйынтык'}: ${formatSom(check.subtotal)}`);
  if (check.discountAmount > 0) {
    lines.push(`${lang === 'ru' ? 'Скидка' : 'Арзандатуу'}: -${formatSom(check.discountAmount)}`);
  }
  if ((check.surchargeAmount ?? 0) > 0) {
    lines.push(
      `${lang === 'ru' ? 'Надбавка / Сервис' : 'Кошумча / Сервис'}: +${formatSom(check.surchargeAmount ?? 0)}`
    );
  }
  if (check.isHouseComp) {
    lines.push(`${lang === 'ru' ? 'Номинал (в учёт)' : 'Номинал (эсепке)'}: ${formatSom(check.compNominalValue ?? check.subtotal)}`);
    lines.push(`${lang === 'ru' ? 'ИТОГО К ОПЛАТЕ' : 'ТӨЛӨМ СУММАСЫ'}: 0 сом`);
  } else {
    lines.push(`${lang === 'ru' ? 'ИТОГО К ОПЛАТЕ' : 'ТӨЛӨМ СУММАСЫ'}: ${formatSom(check.total)}`);
    if (check.guestOrigin === 'foreign' && check.foreignCurrency && check.foreignCurrency !== 'KGS') {
      lines.push(`≈ ${formatForeignAmount(check.total, check.foreignCurrency)} (${check.foreignCurrency})`);
    }
  }

  lines.push(lang === 'ru' ? 'Оплата:' : 'Төлөм:');
  check.payments.forEach((p) => {
    lines.push(`  - ${tx(UI.paymentMethods[p.method], lang)}: ${formatSom(p.amount)}`);
  });
  lines.push('----------------------------------------');
  lines.push(
    `${lang === 'ru' ? 'Food Cost (сырьё ТТК)' : 'Food Cost'}: ${formatSom(check.foodCostTotal)} | ${lang === 'ru' ? 'Маржа' : 'Маржа'}: ${formatSom(check.grossProfit)}`
  );
  lines.push('========================================');
  return lines.join('\n');
}

export function loadArchivedReceipts(): ClosedCheck[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClosedCheck[]) : [];
  } catch {
    return [];
  }
}

export function saveArchivedReceipts(checks: ClosedCheck[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(checks));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHardwareSettings(fallback: HardwareSettings): HardwareSettings {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(HARDWARE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HardwareSettings>;
    return {
      ...fallback,
      ...parsed,
      whatsappAutoNotify: {
        ...fallback.whatsappAutoNotify,
        ...(parsed.whatsappAutoNotify ?? {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function saveHardwareSettings(settings: HardwareSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HARDWARE_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

function triggerTextDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadReceiptFile(check: ClosedCheck, lang: Lang, dualCopy = true): void {
  const safeNum = check.checkNumber.replace(/[^\wа-яА-ЯёЁ-]+/g, '_');
  const part1 = formatReceiptText(check, lang, 'ORIGINAL');
  const content = dualCopy ? `${part1}\n\n${formatReceiptText(check, lang, 'COPY')}` : part1;
  triggerTextDownload(`receipt_${safeNum}.txt`, content);
}

export function downloadArchiveBundle(checks: ClosedCheck[], lang: Lang): void {
  if (checks.length === 0) return;
  const payload = checks.map((c) => formatReceiptText(c, lang, 'COPY')).join('\n\n');
  triggerTextDownload(`receipts_archive_${new Date().toISOString().slice(0, 10)}.txt`, payload);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}
