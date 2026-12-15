import { describe, it, expect } from 'vitest';
import { tx, formatSom } from '../src/i18n/translations';

describe('translations and currency formatting', () => {
  it('picks the requested language from bilingual text objects', () => {
    const label = { ru: 'Плов', ky: 'Аш' };
    expect(tx(label, 'ru')).toBe('Плов');
    expect(tx(label, 'ky')).toBe('Аш');
  });

  it('returns plain strings directly and empty string for nullish values', () => {
    expect(tx('Cafe', 'ru')).toBe('Cafe');
    expect(tx(undefined, 'ru')).toBe('');
    expect(tx(null, 'ky')).toBe('');
  });

  it('formats numbers as rounded Kyrgyz som strings safely', () => {
    expect(formatSom(0)).toBe('0 сом');
    expect(formatSom(250.6)).toBe('251 сом');
    expect(formatSom(NaN)).toBe('0 сом');
    expect(formatSom(Infinity)).toBe('0 сом');
    expect(formatSom(1500).replace(/\s/g, ' ')).toBe('1 500 сом');
  });
});
