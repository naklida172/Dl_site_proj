import { describe, it, expect } from 'vitest';
import {
  TODAY_ISO,
  TODAY_DISPLAY,
  roundQty,
  nowHHMM,
  formatDisplayDate,
  toComparableIso,
  compareDateDesc,
  nextId,
} from '../src/utils/dateTime';

describe('roundQty', () => {
  it('rounds numbers to 3 decimal places', () => {
    expect(roundQty(1.23456)).toBe(1.235);
    expect(roundQty(2.5)).toBe(2.5);
    expect(roundQty(0)).toBe(0);
    expect(roundQty(-1.2346)).toBe(-1.235);
  });

  it('returns 0 safely for non-finite values', () => {
    expect(roundQty(NaN)).toBe(0);
    expect(roundQty(Infinity)).toBe(0);
    expect(roundQty(-Infinity)).toBe(0);
  });
});

describe('formatDisplayDate and toComparableIso', () => {
  it('converts between ISO YYYY-MM-DD and display DD.MM.YYYY formats', () => {
    expect(formatDisplayDate('2026-12-15')).toBe('15.12.2026');
    expect(formatDisplayDate('15.12.2026')).toBe('15.12.2026');
    expect(toComparableIso('15.12.2026')).toBe('2026-12-15');
    expect(toComparableIso('2026-12-15')).toBe('2026-12-15');
  });

  it('leaves non-date or empty strings unchanged and trims outer spaces', () => {
    expect(formatDisplayDate(' 2026-12-15 ')).toBe('15.12.2026');
    expect(toComparableIso(' 15.12.2026 ')).toBe('2026-12-15');
    expect(formatDisplayDate('Сегодня')).toBe('Сегодня');
    expect(formatDisplayDate('')).toBe('');
    expect(toComparableIso('custom')).toBe('custom');
  });
});

describe('compareDateDesc', () => {
  it('sorts display dates newest first', () => {
    const dates = ['10.12.2026', '15.12.2026', '12.12.2026'];
    expect([...dates].sort(compareDateDesc)).toEqual([
      '15.12.2026',
      '12.12.2026',
      '10.12.2026',
    ]);
  });

  it('handles mixed ISO/display formats across months and years', () => {
    const mixed = ['2025-12-31', '15.01.2026', '2026-01-02', '01.12.2026'];
    expect([...mixed].sort(compareDateDesc)).toEqual([
      '01.12.2026',
      '15.01.2026',
      '2026-01-02',
      '2025-12-31',
    ]);
  });

  it('returns 0 for equal dates', () => {
    expect(compareDateDesc('15.12.2026', '2026-12-15')).toBe(0);
  });
});

describe('constants and generators', () => {
  it('keeps TODAY_ISO and TODAY_DISPLAY in matching valid formats', () => {
    expect(TODAY_ISO).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(TODAY_DISPLAY).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
    expect(formatDisplayDate(TODAY_ISO)).toBe(TODAY_DISPLAY);
  });

  it('returns current time in HH:MM format', () => {
    expect(nowHHMM()).toMatch(/^\d{2}:\d{2}$/);
  });

  it('generates unique prefixed IDs across repeated calls', () => {
    const ids = new Set(Array.from({ length: 20 }, () => nextId('chk')));
    expect(ids.size).toBe(20);
    for (const id of ids) {
      expect(id.startsWith('chk-')).toBe(true);
    }
  });
});
