import { describe, it, expect } from 'vitest';
import {
  roundQty,
  formatDisplayDate,
  toComparableIso,
  compareDateDesc,
  nextId,
} from '../src/utils/dateTime';

describe('dateTime helpers', () => {
  it('rounds quantities up to 3 decimal places and handles invalid numbers', () => {
    expect(roundQty(1.23456)).toBe(1.235);
    expect(roundQty(NaN)).toBe(0);
    expect(roundQty(Infinity)).toBe(0);
  });

  it('converts ISO dates to DD.MM.YYYY display format', () => {
    expect(formatDisplayDate('2026-12-15')).toBe('15.12.2026');
    expect(formatDisplayDate('15.12.2026')).toBe('15.12.2026');
  });

  it('converts display dates to comparable ISO strings', () => {
    expect(toComparableIso('15.12.2026')).toBe('2026-12-15');
  });

  it('sorts dates in descending order (newest first)', () => {
    const dates = ['10.12.2026', '15.12.2026', '12.12.2026'];
    expect([...dates].sort(compareDateDesc)).toEqual([
      '15.12.2026',
      '12.12.2026',
      '10.12.2026',
    ]);
  });

  it('generates unique IDs with the requested prefix', () => {
    const first = nextId('chk');
    const second = nextId('chk');
    expect(first.startsWith('chk-')).toBe(true);
    expect(second.startsWith('chk-')).toBe(true);
    expect(first).not.toBe(second);
  });
});
