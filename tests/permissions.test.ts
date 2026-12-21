import { describe, it, expect } from 'vitest';
import {
  ROLE_ALLOWED_MODULES,
  ROLE_ALLOWED_TABS,
  isModuleAllowed,
  isTabAllowed,
  getFirstAllowedModule,
  getFirstAllowedTab,
} from '../src/utils/permissions';
import { RESTAURANT_MODULES } from '../src/i18n/translations';
import { ROLE_DEFAULT_PERMISSIONS } from '../src/utils/posHardware';
import type { RestaurantModuleId, StaffPermissions, StaffRoleKey } from '../src/types';

const ALL_MODULES: RestaurantModuleId[] = [
  'floor',
  'pos',
  'kitchen',
  'delivery',
  'comms',
  'menu',
  'inventory',
  'guests',
  'operations',
  'reports',
];

const ALL_ROLES: StaffRoleKey[] = [
  'owner',
  'admin',
  'cashier',
  'head_chef',
  'waiter',
  'bakery_cook',
  'loader',
];

describe('module access (isModuleAllowed)', () => {
  it('grants full access to all 10 modules for owner and admin', () => {
    for (const moduleId of ALL_MODULES) {
      expect(isModuleAllowed('owner', moduleId)).toBe(true);
      expect(isModuleAllowed('admin', moduleId)).toBe(true);
    }
  });

  it('limits cashier, head_chef, waiter, and bakery_cook to their own modules', () => {
    expect(isModuleAllowed('cashier', 'pos')).toBe(true);
    expect(isModuleAllowed('cashier', 'reports')).toBe(true);
    expect(isModuleAllowed('cashier', 'kitchen')).toBe(false);
    expect(isModuleAllowed('cashier', 'operations')).toBe(false);

    expect(isModuleAllowed('head_chef', 'kitchen')).toBe(true);
    expect(isModuleAllowed('head_chef', 'menu')).toBe(true);
    expect(isModuleAllowed('head_chef', 'guests')).toBe(false);

    expect(isModuleAllowed('waiter', 'floor')).toBe(true);
    expect(isModuleAllowed('waiter', 'pos')).toBe(true);
    expect(isModuleAllowed('waiter', 'reports')).toBe(false);
    expect(isModuleAllowed('waiter', 'inventory')).toBe(false);

    expect(isModuleAllowed('bakery_cook', 'kitchen')).toBe(true);
    expect(isModuleAllowed('bakery_cook', 'inventory')).toBe(true);
    expect(isModuleAllowed('bakery_cook', 'pos')).toBe(false);
    expect(isModuleAllowed('bakery_cook', 'reports')).toBe(false);
  });

  it('restricts temporary loader role strictly to inventory only', () => {
    expect(isModuleAllowed('loader', 'inventory')).toBe(true);
    for (const moduleId of ALL_MODULES) {
      if (moduleId !== 'inventory') {
        expect(isModuleAllowed('loader', moduleId)).toBe(false);
      }
    }
  });

  it('defines allowed module rules for every role', () => {
    for (const role of ALL_ROLES) {
      expect(ROLE_ALLOWED_MODULES[role]).toBeDefined();
    }
  });
});

describe('tab-level restrictions (isTabAllowed, getFirstAllowedTab)', () => {
  const inventoryTabs = [
    { id: 'techcards' },
    { id: 'stocks' },
    { id: 'cashflow' },
    { id: 'docs' },
    { id: 'suppliers' },
    { id: 'supply_reports' },
  ];

  it('locks loader strictly to inventory -> supply_reports', () => {
    expect(isTabAllowed('loader', 'inventory', 'supply_reports')).toBe(true);
    expect(isTabAllowed('loader', 'inventory', 'stocks')).toBe(false);
    expect(isTabAllowed('loader', 'inventory', 'cashflow')).toBe(false);
    expect(isTabAllowed('loader', 'inventory', 'docs')).toBe(false);
    expect(isTabAllowed('loader', 'inventory', 'suppliers')).toBe(false);
    expect(isTabAllowed('loader', 'inventory', 'techcards')).toBe(false);
    expect(isTabAllowed('loader', 'pos', 'terminal')).toBe(false);
    expect(getFirstAllowedTab('loader', 'inventory', inventoryTabs)).toBe('supply_reports');
  });

  it('allows normal tabs inside permitted modules for other roles', () => {
    expect(isTabAllowed('owner', 'inventory', 'cashflow')).toBe(true);
    expect(isTabAllowed('bakery_cook', 'inventory', 'stocks')).toBe(true);
    expect(isTabAllowed('waiter', 'pos', 'terminal')).toBe(true);
    expect(isTabAllowed('waiter', 'inventory', 'stocks')).toBe(false);
    expect(getFirstAllowedTab('owner', 'inventory', inventoryTabs)).toBe('techcards');
  });

  it('returns empty string safely when tab list is empty', () => {
    expect(getFirstAllowedTab('owner', 'inventory', [])).toBe('');
  });

  it('references only real modules and real tab IDs in ROLE_ALLOWED_MODULES and ROLE_ALLOWED_TABS', () => {
    const moduleMap = new Map(RESTAURANT_MODULES.map((m) => [m.id, new Set(m.tabs.map((t) => t.id))]));

    for (const role of ALL_ROLES) {
      const allowed = ROLE_ALLOWED_MODULES[role];
      if (allowed !== 'all') {
        for (const modId of allowed) {
          expect(moduleMap.has(modId)).toBe(true);
        }
      }
      const tabLocks = ROLE_ALLOWED_TABS[role];
      if (tabLocks) {
        for (const [modId, tabIds] of Object.entries(tabLocks)) {
          const validTabs = moduleMap.get(modId as RestaurantModuleId);
          expect(validTabs).toBeDefined();
          for (const tabId of tabIds ?? []) {
            expect(validTabs?.has(tabId)).toBe(true);
          }
        }
      }
    }
  });

  it('falls back to the first tab ID when a role is blocked from a module', () => {
    expect(getFirstAllowedTab('loader', 'pos', [{ id: 'terminal' }, { id: 'all_orders' }])).toBe(
      'terminal'
    );
  });
});

describe('default landing module (getFirstAllowedModule)', () => {
  it('picks the expected landing module for every role', () => {
    expect(getFirstAllowedModule('owner')).toBe('floor');
    expect(getFirstAllowedModule('admin')).toBe('floor');
    expect(getFirstAllowedModule('cashier')).toBe('floor');
    expect(getFirstAllowedModule('head_chef')).toBe('floor');
    expect(getFirstAllowedModule('waiter')).toBe('floor');
    expect(getFirstAllowedModule('bakery_cook')).toBe('kitchen');
    expect(getFirstAllowedModule('loader')).toBe('inventory');
  });
});

describe('default role permission presets (ROLE_DEFAULT_PERMISSIONS)', () => {
  it('gives owner and admin every permission flag enabled', () => {
    const ownerFlags = Object.values(ROLE_DEFAULT_PERMISSIONS.owner);
    const adminFlags = Object.values(ROLE_DEFAULT_PERMISSIONS.admin);
    expect(ownerFlags.every(Boolean)).toBe(true);
    expect(adminFlags.every(Boolean)).toBe(true);
  });

  it('gives temporary loader only canReportSupplyDelivery', () => {
    const loaderPerms = ROLE_DEFAULT_PERMISSIONS.loader;
    const enabledKeys = (Object.keys(loaderPerms) as (keyof StaffPermissions)[]).filter(
      (key) => loaderPerms[key]
    );
    expect(enabledKeys).toEqual(['canReportSupplyDelivery']);
  });

  it('blocks waiter and bakery_cook from sensitive financial and account actions', () => {
    expect(ROLE_DEFAULT_PERMISSIONS.waiter.canVoidCheck).toBe(false);
    expect(ROLE_DEFAULT_PERMISSIONS.waiter.canCloseShift).toBe(false);
    expect(ROLE_DEFAULT_PERMISSIONS.waiter.canViewFinancials).toBe(false);
    expect(ROLE_DEFAULT_PERMISSIONS.waiter.canManageAccounts).toBe(false);

    expect(ROLE_DEFAULT_PERMISSIONS.bakery_cook.canEditStopList).toBe(true);
    expect(ROLE_DEFAULT_PERMISSIONS.bakery_cook.canManageInventory).toBe(true);
    expect(ROLE_DEFAULT_PERMISSIONS.bakery_cook.canReportSupplyDelivery).toBe(true);
    expect(ROLE_DEFAULT_PERMISSIONS.bakery_cook.canVoidCheck).toBe(false);
    expect(ROLE_DEFAULT_PERMISSIONS.bakery_cook.canManageAccounts).toBe(false);
  });
});
