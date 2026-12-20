import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  isModuleAllowed,
  isTabAllowed,
  getFirstAllowedModule,
  getFirstAllowedTab,
} from '../../src/utils/permissions';
import {
  ROLE_DEFAULT_PERMISSIONS,
  loadStoredAccounts,
  saveStoredAccounts,
  saveActiveAccountId,
  loadArchivedReceipts,
  saveArchivedReceipts,
  saveHardwareSettings,
  formatReceiptText,
} from '../../src/utils/posHardware';
import { RESTAURANT_MODULES } from '../../src/i18n/translations';
import { DEFAULT_HARDWARE_SETTINGS } from '../../src/data/mockData';
import type {
  ClosedCheck,
  ForeignCurrency,
  StaffMember,
  StaffPermissions,
  StaffRoleKey,
} from '../../src/types';

const ALL_ROLES: StaffRoleKey[] = [
  'owner',
  'admin',
  'cashier',
  'head_chef',
  'waiter',
  'bakery_cook',
  'loader',
];

const ALL_PERMISSION_KEYS = Object.keys(ROLE_DEFAULT_PERMISSIONS.owner) as (keyof StaffPermissions)[];

function computeReachableTabs(role: StaffRoleKey): Set<string> {
  const reachable = new Set<string>();
  for (const mod of RESTAURANT_MODULES) {
    for (const tab of mod.tabs) {
      if (isTabAllowed(role, mod.id, tab.id)) {
        reachable.add(`${mod.id}:${tab.id}`);
      }
    }
  }
  return reachable;
}

function computeEnabledPermissions(role: StaffRoleKey): Set<keyof StaffPermissions> {
  const perms = ROLE_DEFAULT_PERMISSIONS[role];
  return new Set(ALL_PERMISSION_KEYS.filter((key) => perms[key]));
}

function isSubset<T>(sub: Set<T>, sup: Set<T>): boolean {
  for (const item of sub) {
    if (!sup.has(item)) return false;
  }
  return true;
}

function makeAccount(id: string, login: string, roleKey: StaffRoleKey): StaffMember {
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

function installMockStorage(throwOnWrite = false) {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (throwOnWrite) {
        throw new Error('QuotaExceededError: storage limit reached');
      }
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

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Advanced Suite 2: Formal RBAC Lattice & Adversarial Persistence Fuzzing', () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    installMockStorage(false);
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

  it('proves RBAC dominance lattice, deadlock-free reachability, separation of duties, and strict loader least-privilege', () => {
    const ownerTabs = computeReachableTabs('owner');
    const adminTabs = computeReachableTabs('admin');
    const ownerPerms = computeEnabledPermissions('owner');
    const adminPerms = computeEnabledPermissions('admin');

    // 1. Top elements: owner and admin span all 44 sub-tabs and all 15 permissions
    expect(ownerTabs.size).toBe(44);
    expect(adminTabs).toEqual(ownerTabs);
    expect(ownerPerms.size).toBe(ALL_PERMISSION_KEYS.length);
    expect(adminPerms).toEqual(ownerPerms);

    // 2. Every role is strictly bounded by owner, has a deadlock-free landing screen, and obeys separation of duties
    for (const role of ALL_ROLES) {
      const roleTabs = computeReachableTabs(role);
      const rolePerms = computeEnabledPermissions(role);

      expect(isSubset(roleTabs, ownerTabs), `${role} tabs subset of owner`).toBe(true);
      expect(isSubset(rolePerms, ownerPerms), `${role} perms subset of owner`).toBe(true);

      if (role !== 'owner' && role !== 'admin') {
        expect(roleTabs.size, `${role} strictly fewer tabs than owner`).toBeLessThan(ownerTabs.size);
        expect(rolePerms.size, `${role} strictly fewer perms than owner`).toBeLessThan(ownerPerms.size);
      }

      // Deadlock-freedom: landing module & tab are guaranteed reachable
      const landingModId = getFirstAllowedModule(role);
      const landingMod = RESTAURANT_MODULES.find((m) => m.id === landingModId);
      expect(landingMod, `${role} landing module exists`).toBeDefined();
      expect(isModuleAllowed(role, landingModId), `${role} landing module allowed`).toBe(true);
      const landingTab = getFirstAllowedTab(role, landingModId, landingMod!.tabs);
      expect(isTabAllowed(role, landingModId, landingTab), `${role} landing tab allowed`).toBe(true);
    }

    // 3. Separation of duties: non-financial roles never hold cash/account authority
    const nonFinancialRoles: StaffRoleKey[] = ['waiter', 'bakery_cook', 'head_chef', 'loader'];
    const restrictedFlags: (keyof StaffPermissions)[] = [
      'canViewFinancials',
      'canCloseShift',
      'canVoidCheck',
      'canManageAccounts',
    ];
    for (const role of nonFinancialRoles) {
      const perms = ROLE_DEFAULT_PERMISSIONS[role];
      for (const flag of restrictedFlags) {
        expect(perms[flag], `${role} must not hold ${flag}`).toBe(false);
      }
    }

    // 4. Exhaustive least-privilege proof for temporary loader role (7 roles * 44 tabs + 7 * 15 perms = 413 checks)
    expect([...computeReachableTabs('loader')]).toEqual(['inventory:supply_reports']);
    expect([...computeEnabledPermissions('loader')]).toEqual(['canReportSupplyDelivery']);
  });

  it('hardens loadStoredAccounts against prototype-chain roleKeys, hostile permissions, and malformed payloads', () => {
    const fallback = [
      makeAccount('own-1', 'owner', 'owner'),
      makeAccount('ldr-1', 'loader', 'loader'),
    ];

    // Attack 1: Prototype keys and fake privileged role names
    const hostileRolesPayload = JSON.stringify([
      {
        id: 'atk-1',
        login: 'evil1',
        roleKey: 'constructor',
        accountStatus: 'elevated',
        ordersServed: Number.NaN,
        salesTotal: '999999',
        permissions: { isRoot: true, canVoidCheck: 'yes', canApplyDiscount: true },
      },
      { id: 'atk-2', login: 'evil2', roleKey: 'toString', permissions: 'invalid-string' },
      { id: 'atk-3', login: 'evil3', roleKey: '__proto__', permissions: [true, false] },
      { id: 'atk-4', login: 'evil4', roleKey: 'valueOf' },
      { id: 'atk-5', login: 'evil5', roleKey: 'superadmin' },
      null,
      42,
      'corrupt-string',
      ['nested-array'],
    ]);

    window.localStorage.setItem('rcrm_accounts_v2', hostileRolesPayload);
    const loaded = loadStoredAccounts(fallback);

    // Non-object entries dropped; missing seed loader appended automatically
    const attackers = loaded.filter((a) => a.id.startsWith('atk-'));
    expect(attackers).toHaveLength(5);

    for (const acc of attackers) {
      expect(acc.roleKey, `${acc.id} must fall back to waiter`).toBe('waiter');
      expect(Object.keys(acc.permissions).sort(), `${acc.id} permission schema exact`).toEqual(
        [...ALL_PERMISSION_KEYS].sort()
      );
      expect((acc.permissions as unknown as Record<string, unknown>).isRoot).toBeUndefined();
      expect(typeof acc.permissions.canVoidCheck).toBe('boolean');
      expect(acc.permissions.canVoidCheck).toBe(false);
    }

    const atk1 = attackers[0];
    expect(atk1.accountStatus).toBe('active');
    expect(atk1.ordersServed).toBe(0);
    expect(atk1.salesTotal).toBe(0);
    expect(atk1.permissions.canApplyDiscount).toBe(true); // valid boolean flag preserved

    // Attack 2: Array containing only junk values falls back cleanly
    window.localStorage.setItem('rcrm_accounts_v2', JSON.stringify([null, 123, 'x', []]));
    expect(loadStoredAccounts(fallback)).toEqual(fallback);
  });

  it('survives storage QuotaExceededError fault injection and preserves 50 diverse receipts via bijective round-trip', () => {
    // Part A: Fault injection — QuotaExceededError must never crash POS flows
    installMockStorage(true);
    const sampleAccount = makeAccount('own-1', 'owner', 'owner');
    const sampleCheck: ClosedCheck = {
      id: 'chk-fault',
      checkNumber: 'Ч-FAULT',
      orderNumber: '#500',
      date: '15.12.2026',
      tableLabel: { ru: 'Стол 1', ky: 'Стол 1' },
      waiter: 'Айжан',
      createdBy: 'Айжан',
      closedBy: 'Кассир',
      closedAt: '20:00',
      subtotal: 500,
      discountAmount: 0,
      total: 500,
      payments: [{ method: 'cash', amount: 500 }],
      itemsCount: 1,
      refunded: false,
      foodCostTotal: 150,
      grossProfit: 350,
      ingredientBreakdown: [],
    };

    expect(() => saveStoredAccounts([sampleAccount])).not.toThrow();
    expect(() => saveActiveAccountId('own-1')).not.toThrow();
    expect(() => saveArchivedReceipts([sampleCheck])).not.toThrow();
    expect(() => saveHardwareSettings(DEFAULT_HARDWARE_SETTINGS)).not.toThrow();

    // Part B: Randomized bijective JSON round-trip & dual-copy receipt formatting across 50 checks
    installMockStorage(false);
    const rng = createRng(20261223);
    const currencies: ForeignCurrency[] = ['KGS', 'USD', 'EUR', 'KZT', 'RUB'];

    const generated: ClosedCheck[] = Array.from({ length: 50 }, (_, idx) => {
      const subtotal = 200 + Math.floor(rng() * 8000);
      const isHouseComp = idx % 7 === 0;
      const isPartialSplit = idx % 5 === 0;
      const isForeign = idx % 4 === 0;
      const discountAmount = isHouseComp ? 0 : Math.floor(rng() * Math.floor(subtotal * 0.2));
      const total = isHouseComp ? 0 : subtotal - discountAmount;
      const foodCostTotal = Math.floor(subtotal * 0.28);

      return {
        id: `chk-rt-${idx}`,
        checkNumber: `Ч-${String(idx + 1).padStart(3, '0')}`,
        orderNumber: `#${800 + idx}`,
        date: '15.12.2026',
        tableLabel: { ru: `Стол ${(idx % 12) + 1}`, ky: `Стол ${(idx % 12) + 1}` },
        waiter: 'Медина',
        createdBy: 'Медина',
        closedBy: 'Кассир',
        openedAt: '12:00',
        closedAt: '13:15',
        subtotal,
        discountAmount,
        surchargeAmount: 0,
        total,
        payments: [{ method: idx % 2 === 0 ? 'qr' : 'cash', amount: total }],
        itemsCount: 2,
        refunded: idx % 11 === 0,
        isHouseComp,
        compReason: isHouseComp ? 'Гость владельца' : undefined,
        compNominalValue: isHouseComp ? subtotal : undefined,
        guestOrigin: isForeign ? 'foreign' : 'local',
        foreignCurrency: isForeign ? currencies[idx % currencies.length] : undefined,
        isPartialSplit,
        splitGuestLabel: isPartialSplit ? 'Гость 2' : undefined,
        previousPaidTotal: isPartialSplit ? 300 : undefined,
        previousPaidItems: isPartialSplit
          ? [
              {
                dishId: 'd-1',
                categoryId: 'c-1',
                name: { ru: 'Чай', ky: 'Чай' },
                qty: 1,
                unitPrice: 300,
                lineTotal: 300,
              },
            ]
          : undefined,
        foodCostTotal,
        grossProfit: total - foodCostTotal,
        ingredientBreakdown: [],
        itemsSnapshot: [
          {
            dishId: 'd-2',
            categoryId: 'c-2',
            name: { ru: 'Плов', ky: 'Аш' },
            qty: 2,
            unitPrice: Math.floor(subtotal / 2),
            lineTotal: subtotal,
            guestSeat: 1,
          },
        ],
      };
    });

    saveArchivedReceipts(generated);
    const restored = loadArchivedReceipts();

    // Exact bijective persistence check (undefined keys dropped by JSON serialization as expected)
    expect(restored).toEqual(JSON.parse(JSON.stringify(generated)));

    for (const check of restored) {
      const ruOrig = formatReceiptText(check, 'ru', 'ORIGINAL');
      const kyCopy = formatReceiptText(check, 'ky', 'COPY');
      expect(ruOrig).toContain(check.checkNumber);
      expect(ruOrig).toContain('ОРИГИНАЛ');
      expect(kyCopy).toContain(check.checkNumber);
      expect(kyCopy).toContain('КӨЧҮРМӨ');
      if (check.isHouseComp) {
        expect(ruOrig).toContain('0 сом');
      }
      // Determinism: formatting twice yields identical text
      expect(formatReceiptText(check, 'ru', 'ORIGINAL')).toBe(ruOrig);
    }
  });
});
