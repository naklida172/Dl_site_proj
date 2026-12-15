export const TODAY_ISO = '2026-12-15';
export const TODAY_DISPLAY = '15.12.2026';

let idSeq = 1000;

export function nextId(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${Date.now()}-${idSeq}`;
}

export function roundQty(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 1000) / 1000;
}

export function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatDisplayDate(isoOrDisplay: string): string {
  const trimmed = isoOrDisplay.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-');
    return `${d}.${m}.${y}`;
  }
  return trimmed;
}

export function toComparableIso(dateStr: string): string {
  const trimmed = dateStr.trim();
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(trimmed)) {
    const [d, m, y] = trimmed.split('.');
    return `${y}-${m}-${d}`;
  }
  return trimmed;
}

export function compareDateDesc(a: string, b: string): number {
  return toComparableIso(b).localeCompare(toComparableIso(a));
}
