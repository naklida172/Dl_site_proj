import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  formatForeignAmount,
  formatReceiptText,
  loadStoredAccounts,
  saveStoredAccounts,
  loadActiveAccountId,
  saveActiveAccountId,
  loadArchivedReceipts,
  saveArchivedReceipts,
  loadHardwareSettings,
  saveHardwareSettings,
  playPosChime,
  ROLE_DEFAULT_PERMISSIONS,
} from '../src/utils/posHardware';
import { DEFAULT_HARDWARE_SETTINGS } from '../src/data/mockData';
import type { ClosedCheck, StaffMember } from '../src/types';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage },
    configurable: true,
    writable: true,
  });
  return store;
}

function makeSampleCheck(overrides: Partial<ClosedCheck> = {}): ClosedCheck {
  return {
    id: 'chk-1',
    checkNumber: 'Ч-042',
    orderNumber: '#104',
    date: '15.12.2026',
    tableLabel: { ru: 'Стол 4', ky: 'Стол 4' },
    waiter: 'Айжан',
    createdBy: 'Айжан',
    closedBy: 'Кассир',
    openedAt: '13:10',
    closedAt: '14:05',
    subtotal: 1000,
    discountAmount: 100,
    surchargeAmount: 0,
    total: 900,
    payments: [{ method: 'qr', amount: 900 }],
    itemsCount: 2,
    refunded: false,
    foodCostTotal: 270,
    grossProfit: 630,
    ingredientBreakdown: [],
    itemsSnapshot: [
      {
        dishId: 'd-lagman',
        categoryId: 'cat-hot',
        name: { ru: 'Лагман', ky: 'Лагман' },
        qty: 2,
        unitPrice: 500,
        lineTotal: 1000,
        guestSeat: 1,
        modifiersText: 'Острый',
        note: 'Без кинзы',
      },
    ],
    ...overrides,
  };
}

function makeAccount(id: string, login: string, roleKey: StaffMember['roleKey']): StaffMember {
  return {
    id,
    name: `User ${id}`,
    initials: 'UT',
    login,
    role: { ru: roleKey, ky: roleKey },
    roleKey,
    accountStatus: 'active',
    registeredAt: '2026-12-01',
    pinCode: '1234',
    onShift: true,
    ordersServed: 0,
    checksClosed: 0,
    salesTotal: 0,
    permissions: { ...ROLE_DEFAULT_PERMISSIONS[roleKey] },
  };
}

describe('foreign currency conversion (formatForeignAmount)', () => {
  it('formats KGS, USD, EUR, KZT, and RUB amounts with proper symbols', () => {
    expect(formatForeignAmount(1000, 'KGS').replace(/\s/g, ' ')).toBe('1 000 сом');
    expect(formatForeignAmount(875, 'USD')).toBe('$10.00');
    expect(formatForeignAmount(945, 'EUR')).toBe('€10.00');
    expect(formatForeignAmount(180, 'KZT').replace(/\s/g, ' ')).toBe('1 000 ₸');
    expect(formatForeignAmount(920, 'RUB').replace(/\s/g, ' ')).toBe('1 000 ₽');
  });
});

describe('dual-copy receipt formatting (formatReceiptText)', () => {
  it('prints ORIGINAL and COPY headers in both Russian and Kyrgyz', () => {
    const check = makeSampleCheck();

    const ruOriginal = formatReceiptText(check, 'ru', 'ORIGINAL');
    const ruCopy = formatReceiptText(check, 'ru', 'COPY');
    const kyCopy = formatReceiptText(check, 'ky', 'COPY');

    expect(ruOriginal).toContain('ОРИГИНАЛ (КЛИЕНТУ)');
    expect(ruCopy).toContain('КОПИЯ (В КАССУ / АРХИВ)');
    expect(kyCopy).toContain('КӨЧҮРМӨ (КАССАГА / АРХИВ)');
    expect(ruOriginal).toContain('Лагман [Г1] x2');
    expect(ruOriginal).toContain('+ Острый');
    expect(ruOriginal).toContain('(Без кинзы)');
    expect(ruOriginal).toContain('Food Cost');
  });

  it('includes partial split summary, House Comp 0 сом label, and foreign currency line', () => {
    const splitCheck = makeSampleCheck({
      isPartialSplit: true,
      splitGuestLabel: 'Гость 2',
      previousPaidTotal: 500,
      previousPaidItems: [
        {
          dishId: 'd-tea',
          categoryId: 'cat-drinks',
          name: { ru: 'Чай', ky: 'Чай' },
          qty: 1,
          unitPrice: 500,
          lineTotal: 500,
        },
      ],
      guestOrigin: 'foreign',
      foreignCurrency: 'USD',
    });

    const splitText = formatReceiptText(splitCheck, 'ru', 'ORIGINAL');
    expect(splitText).toContain('Ранее оплачено по столу:');
    expect(splitText).toContain('Чай x1');
    expect(splitText).toContain('USD');
    expect(splitText).toContain('$');

    const compCheck = makeSampleCheck({
      isHouseComp: true,
      compReason: 'Для гостей владельца',
      compNominalValue: 1000,
      total: 0,
      discountAmount: 0,
      payments: [{ method: 'cash', amount: 0 }],
    });

    const compText = formatReceiptText(compCheck, 'ru', 'ORIGINAL');
    expect(compText).toContain('0 СОМ');
    expect(compText).toContain('Для гостей владельца');
    expect(compText).toContain('ИТОГО К ОПЛАТЕ: 0 сом');
  });

  it('handles empty itemsSnapshot and positive surchargeAmount cleanly', () => {
    const check = makeSampleCheck({
      itemsSnapshot: [],
      itemsCount: 4,
      discountAmount: 0,
      surchargeAmount: 100,
      total: 1100,
      payments: [{ method: 'cash', amount: 1100 }],
    });

    const ruText = formatReceiptText(check, 'ru', 'ORIGINAL');
    const kyText = formatReceiptText(check, 'ky', 'ORIGINAL');

    expect(ruText).toContain('Позиций в чеке: 4');
    expect(kyText).toContain('Тамактар саны: 4');
    expect(ruText).toContain('Надбавка / Сервис: +100 сом');
  });
});

describe('audio chime safety (playPosChime)', () => {
  it('never throws when muted or when AudioContext is missing', () => {
    expect(() => playPosChime(true, 'print')).not.toThrow();
    expect(() => playPosChime(false, 'kitchen')).not.toThrow();
    expect(() => playPosChime(false, 'alert')).not.toThrow();
  });
});

describe('localStorage persistence and fallback recovery', () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    installMockLocalStorage();
  });

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      Object.defineProperty(globalThis, 'window', {
        value: originalWindow,
        configurable: true,
        writable: true,
      });
    }
  });

  it('round-trips staff accounts and recovers safely from invalid JSON', () => {
    const fallback = [makeAccount('own', 'owner', 'owner')];
    expect(loadStoredAccounts(fallback)).toEqual(fallback);

    const saved = [makeAccount('c1', 'cashier', 'cashier')];
    saveStoredAccounts(saved);
    expect(loadStoredAccounts(fallback)[0].login).toBe('cashier');

    window.localStorage.setItem('rcrm_accounts_v2', '{broken-json');
    expect(loadStoredAccounts(fallback)).toEqual(fallback);
  });

  it('auto-adds missing seed loader account when loading older saved accounts', () => {
    const oldSaved = [makeAccount('own', 'owner', 'owner')];
    saveStoredAccounts(oldSaved);

    const fallbackWithLoader = [
      makeAccount('own', 'owner', 'owner'),
      makeAccount('ldr', 'loader', 'loader'),
    ];
    const loaded = loadStoredAccounts(fallbackWithLoader);
    expect(loaded.map((a) => a.roleKey)).toEqual(['owner', 'loader']);
  });

  it('persists active account ID and archived receipts', () => {
    expect(loadActiveAccountId('default-id')).toBe('default-id');
    saveActiveAccountId('staff-7');
    expect(loadActiveAccountId('default-id')).toBe('staff-7');

    expect(loadArchivedReceipts()).toEqual([]);
    const check = makeSampleCheck();
    saveArchivedReceipts([check]);
    expect(loadArchivedReceipts()).toHaveLength(1);
    expect(loadArchivedReceipts()[0].checkNumber).toBe('Ч-042');
  });

  it('merges partial hardware settings including nested whatsappAutoNotify flags', () => {
    saveHardwareSettings({
      ...DEFAULT_HARDWARE_SETTINGS,
      mutePrintSounds: true,
      whatsappAutoNotify: {
        ...DEFAULT_HARDWARE_SETTINGS.whatsappAutoNotify,
        flaggedDish: true,
      },
    });

    const loaded = loadHardwareSettings(DEFAULT_HARDWARE_SETTINGS);
    expect(loaded.mutePrintSounds).toBe(true);
    expect(loaded.whatsappAutoNotify.flaggedDish).toBe(true);
    expect(loaded.whatsappAutoNotify.shiftClose).toBe(true);
  });

  it('sanitizes malformed account entries and recovers from corrupt archive/settings JSON', () => {
    const fallback = [makeAccount('own', 'owner', 'owner')];

    // Empty array falls back
    window.localStorage.setItem('rcrm_accounts_v2', '[]');
    expect(loadStoredAccounts(fallback)).toEqual(fallback);

    // Malformed entry fields are sanitized to safe defaults
    window.localStorage.setItem(
      'rcrm_accounts_v2',
      JSON.stringify([
        {
          id: 'bad-1',
          roleKey: 'nonexistent_role',
          accountStatus: 'weird_status',
          ordersServed: 'not-a-number',
        },
      ])
    );
    const sanitized = loadStoredAccounts(fallback);
    expect(sanitized[0].roleKey).toBe('waiter');
    expect(sanitized[0].accountStatus).toBe('active');
    expect(sanitized[0].pinCode).toBe('0000');
    expect(sanitized[0].ordersServed).toBe(0);

    // Corrupt receipt archive & hardware settings recover cleanly
    window.localStorage.setItem('rcrm_receipt_archive_v1', '"not-an-array"');
    expect(loadArchivedReceipts()).toEqual([]);
    window.localStorage.setItem('rcrm_hardware_settings_v1', '{broken');
    expect(loadHardwareSettings(DEFAULT_HARDWARE_SETTINGS)).toEqual(DEFAULT_HARDWARE_SETTINGS);
  });

  it('stays safe when window is undefined (SSR / Node environment)', () => {
    delete (globalThis as { window?: unknown }).window;
    const fallback = [makeAccount('own', 'owner', 'owner')];

    expect(loadStoredAccounts(fallback)).toEqual(fallback);
    expect(() => saveStoredAccounts(fallback)).not.toThrow();
    expect(loadActiveAccountId('fallback-id')).toBe('fallback-id');
    expect(loadArchivedReceipts()).toEqual([]);
    expect(loadHardwareSettings(DEFAULT_HARDWARE_SETTINGS)).toEqual(DEFAULT_HARDWARE_SETTINGS);
  });
});
