import { describe, it, expect } from 'vitest';
import { RESTAURANT_MODULES, STATION_NAMES, UI, tx, formatSom } from '../src/i18n/translations';
import type { StaffRoleKey } from '../src/types';

describe('tx bilingual text resolver', () => {
  it('picks the requested language from bilingual text objects', () => {
    const label = { ru: 'Плов', ky: 'Аш' };
    expect(tx(label, 'ru')).toBe('Плов');
    expect(tx(label, 'ky')).toBe('Аш');
  });

  it('returns plain strings directly and empty string for nullish values', () => {
    expect(tx('Cafe', 'ru')).toBe('Cafe');
    expect(tx('Cafe', 'ky')).toBe('Cafe');
    expect(tx(undefined, 'ru')).toBe('');
    expect(tx(null, 'ky')).toBe('');
  });
});

describe('formatSom currency formatter', () => {
  it('formats zero, rounded decimals, thousands, and negative amounts', () => {
    expect(formatSom(0)).toBe('0 сом');
    expect(formatSom(250.6)).toBe('251 сом');
    expect(formatSom(1500).replace(/\s/g, ' ')).toBe('1 500 сом');
    expect(formatSom(-400)).toBe('-400 сом');
  });

  it('handles NaN and Infinity safely without crashing', () => {
    expect(formatSom(NaN)).toBe('0 сом');
    expect(formatSom(Infinity)).toBe('0 сом');
    expect(formatSom(-Infinity)).toBe('0 сом');
  });
});

describe('RESTAURANT_MODULES navigation catalog', () => {
  it('contains all 10 modules and 44 sub-tabs with unique IDs', () => {
    expect(RESTAURANT_MODULES).toHaveLength(10);

    const moduleIds = RESTAURANT_MODULES.map((m) => m.id);
    expect(new Set(moduleIds).size).toBe(10);

    const totalTabs = RESTAURANT_MODULES.reduce((sum, m) => sum + m.tabs.length, 0);
    expect(totalTabs).toBe(44);

    for (const mod of RESTAURANT_MODULES) {
      const tabIds = mod.tabs.map((t) => t.id);
      expect(new Set(tabIds).size).toBe(mod.tabs.length);
    }
  });

  it('provides non-empty Russian and Kyrgyz labels for every module and sub-tab', () => {
    for (const mod of RESTAURANT_MODULES) {
      expect(tx(mod.label, 'ru').trim().length).toBeGreaterThan(0);
      expect(tx(mod.label, 'ky').trim().length).toBeGreaterThan(0);
      expect(tx(mod.shortLabel, 'ru').trim().length).toBeGreaterThan(0);
      expect(tx(mod.shortLabel, 'ky').trim().length).toBeGreaterThan(0);
      for (const tab of mod.tabs) {
        expect(tx(tab.label, 'ru').trim().length).toBeGreaterThan(0);
        expect(tx(tab.label, 'ky').trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe('UI translation dictionary', () => {
  it('includes Russian and Kyrgyz labels for all 7 staff roles', () => {
    const roles: StaffRoleKey[] = [
      'owner',
      'admin',
      'cashier',
      'head_chef',
      'waiter',
      'bakery_cook',
      'loader',
    ];
    for (const role of roles) {
      expect(tx(UI.roles[role], 'ru').trim().length).toBeGreaterThan(0);
      expect(tx(UI.roles[role], 'ky').trim().length).toBeGreaterThan(0);
    }
  });

  it('includes bilingual labels for payment methods and table statuses', () => {
    for (const value of Object.values(UI.paymentMethods)) {
      expect(tx(value, 'ru').trim().length).toBeGreaterThan(0);
      expect(tx(value, 'ky').trim().length).toBeGreaterThan(0);
    }
    for (const value of Object.values(UI.tableStatus)) {
      expect(tx(value, 'ru').trim().length).toBeGreaterThan(0);
      expect(tx(value, 'ky').trim().length).toBeGreaterThan(0);
    }
  });

  it('includes Russian and Kyrgyz labels for all print stations and every UI dictionary entry', () => {
    expect(Object.keys(STATION_NAMES)).toEqual(['hot', 'cold', 'grill', 'bar', 'pastry']);
    for (const station of Object.values(STATION_NAMES)) {
      expect(station.ru.trim().length).toBeGreaterThan(0);
      expect(station.ky.trim().length).toBeGreaterThan(0);
    }

    const assertBilingualTree = (node: unknown, path: string) => {
      if (!node || typeof node !== 'object') return;
      const rec = node as Record<string, unknown>;
      if (typeof rec.ru === 'string' && typeof rec.ky === 'string') {
        expect(rec.ru.trim().length, `${path}.ru`).toBeGreaterThan(0);
        expect(rec.ky.trim().length, `${path}.ky`).toBeGreaterThan(0);
        return;
      }
      for (const [key, val] of Object.entries(rec)) {
        assertBilingualTree(val, `${path}.${key}`);
      }
    };

    assertBilingualTree(UI, 'UI');
  });
});
