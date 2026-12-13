import { ClosedCheck, ForeignCurrency, HardwareSettings, Lang } from '../types';
import { UI, formatSom, tx } from '../i18n/translations';

const ARCHIVE_STORAGE_KEY = 'rcrm_receipt_archive_v1';
const HARDWARE_STORAGE_KEY = 'rcrm_hardware_settings_v1';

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

export function playPosChime(muted: boolean, kind: 'print' | 'kitchen' | 'alert' = 'print'): void {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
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
    setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 220);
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
    `${lang === 'ru' ? 'Чек №' : 'Чек №'}: ${check.checkNumber} (${check.orderNumber})`,
    `${lang === 'ru' ? 'Стол' : 'Стол'}: ${tx(check.tableLabel, lang)}`,
    `${lang === 'ru' ? 'Официант' : 'Официант'}: ${check.waiter}`,
    `${lang === 'ru' ? 'Время закрытия' : 'Жабылган убактысы'}: ${check.closedAt}`,
  ];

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
      lines.push(`${tx(item.name, lang)} x${item.qty}  ...  ${formatSom(item.lineTotal)}`);
    });
  } else {
    lines.push(`${lang === 'ru' ? 'Позиций в чеке' : 'Тамактар саны'}: ${check.itemsCount}`);
  }
  lines.push('----------------------------------------');
  lines.push(`${lang === 'ru' ? 'Подытог' : 'Аралык жыйынтык'}: ${formatSom(check.subtotal)}`);
  if (check.discountAmount > 0) {
    lines.push(`${lang === 'ru' ? 'Скидка' : 'Арзандатуу'}: -${formatSom(check.discountAmount)}`);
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
  const payload = checks.map((c) => formatReceiptText(c, lang, 'COPY')).join('\n\n');
  triggerTextDownload(`receipts_archive_${new Date().toISOString().slice(0, 10)}.txt`, payload);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}
