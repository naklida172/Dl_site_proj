import { AccessLevel, AccountType, CrmRole, FinanceOperation, ModuleId } from '../types';

/**
 * Page 3 RBAC matrix:
 * • full — full read/write access
 * ◐ view — read-only inspection
 * — none — module hidden and blocked
 */
export const ROLE_ACCESS: Record<CrmRole, Record<ModuleId, AccessLevel>> = {
  admin: {
    dashboard: 'full',
    moderation: 'full',
    users: 'full',
    rfq: 'full',
    finance: 'full',
    support: 'full',
    account_mgr: 'full',
    content: 'full',
    system: 'full',
  },
  financier: {
    dashboard: 'view', // Finances view
    moderation: 'none',
    users: 'view', // Company requisites only; private phones masked
    rfq: 'view',
    finance: 'full', // Tariffs, payments, refunds, invoices, recon
    support: 'none',
    account_mgr: 'none',
    content: 'none',
    system: 'none',
  },
  account_manager: {
    dashboard: 'full',
    moderation: 'view',
    users: 'view', // Cannot block
    rfq: 'view',
    finance: 'view', // View invoices & balances; no refunds or tariff price edits
    support: 'view',
    account_mgr: 'full',
    content: 'none',
    system: 'none',
  },
};

export function getAccess(role: CrmRole, moduleId: ModuleId): AccessLevel {
  return ROLE_ACCESS[role]?.[moduleId] ?? 'none';
}

/**
 * Page 3 rule: Financier sees company requisites only, never raw phone numbers of private individuals.
 */
export function maskPrivatePhone(phone: string, userType: AccountType, role: CrmRole): string {
  if (role !== 'financier' || userType !== 'private') return phone;
  const trimmed = phone.trim();
  if (trimmed.length < 4) return '***';
  return `${trimmed.slice(0, 4)} *** **-${trimmed.slice(-2)}`;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escape = (val: string | number): string => {
    const s = String(val ?? '');
    if (s.includes(';') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [headers.map(escape).join(';'), ...rows.map((r) => r.map(escape).join(';'))];
  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(filename, blob);
}

export function download1CExport(filename: string, operations: FinanceOperation[]): void {
  const lines: string[] = [
    '1CClientBankExchange',
    'ВерсияФормата=1.03',
    'Кодировка=UTF-8',
    'Отправитель=admin.mebel.kg',
    `ДатаСоздания=${new Date().toISOString().slice(0, 10)}`,
    'СекцияРасчетныйСчет=1090800012345678',
  ];

  operations.forEach((op) => {
    lines.push('СекцияДокумент=ПлатежноеПоручение');
    lines.push(`Номер=${op.id.toUpperCase()}`);
    lines.push(`Дата=${op.date}`);
    lines.push(`Сумма=${Math.abs(op.amount).toFixed(2)}`);
    lines.push(`Плательщик=${op.companyName}`);
    lines.push(`ТипОперации=${op.type}`);
    lines.push(`Статус=${op.status}`);
    lines.push(`НазначениеПлатежа=${op.comment}`);
    lines.push('КонецДокумента');
  });

  lines.push('КонецФайла');
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/plain;charset=utf-8;' });
  triggerDownload(filename, blob);
}

export function downloadHtmlDoc(filename: string, htmlContent: string): void {
  const doc = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<title>${filename}</title>
<style>
  body { font-family: Arial, sans-serif; color: #181c22; padding: 32px; max-width: 780px; margin: 0 auto; }
  h1, h2 { margin: 0 0 8px; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  th, td { border: 1px solid #d0d5dd; padding: 8px 10px; text-align: left; font-size: 13px; }
  th { background: #f3f4f6; }
  .meta { color: #525b69; font-size: 13px; margin-bottom: 16px; }
  .stamp { margin-top: 28px; display: inline-block; border: 2px solid #2a313c; padding: 8px 14px; font-weight: 700; font-size: 12px; }
</style>
</head>
<body>${htmlContent}</body>
</html>`;
  const blob = new Blob([doc], { type: 'text/html;charset=utf-8;' });
  triggerDownload(filename, blob);
}

function triggerDownload(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
