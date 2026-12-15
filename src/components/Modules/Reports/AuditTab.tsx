import React, { useMemo, useState } from 'react';
import { ClipboardList, ShieldAlert } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { AuditEventCategory, LText } from '../../../types';
import { compareDateDesc } from '../../../utils/dateTime';
import { FilterPillBar } from '../shared/FilterPillBar';

const CAT_LABELS: Record<'all' | AuditEventCategory, LText> = {
  all: { ru: 'Все события', ky: 'Баары' },
  check: { ru: 'Чеки', ky: 'Чектер' },
  order: { ru: 'Заказы', ky: 'Буйрутма' },
  dish: { ru: 'Блюда', ky: 'Тамактар' },
  table: { ru: 'Столы', ky: 'Столдор' },
  stock: { ru: 'Склад', ky: 'Кампа' },
  expense: { ru: 'Расходы', ky: 'Чыгымдар' },
  account: { ru: 'Аккаунты', ky: 'Аккаунттар' },
};

const CAT_ORDER: readonly ('all' | AuditEventCategory)[] = [
  'all',
  'check',
  'order',
  'dish',
  'table',
  'stock',
  'expense',
  'account',
];

export const AuditTab: React.FC = () => {
  const { lang, searchQuery, auditEvents, currentStaff } = useRestaurant();
  const isMobile = useIsMobile();

  const [auditCat, setAuditCat] = useState<'all' | AuditEventCategory>('all');
  const [auditDate, setAuditDate] = useState<string>('all');
  const q = searchQuery.trim().toLowerCase();

  const { auditDates, effectiveDate, filteredAudit } = useMemo(() => {
    const dates = Array.from(new Set(auditEvents.map((e) => e.date))).sort(compareDateDesc);
    const activeDate = auditDate !== 'all' && dates.includes(auditDate) ? auditDate : 'all';

    const list = auditEvents.filter((ev) => {
      if (auditCat !== 'all' && ev.category !== auditCat) return false;
      if (activeDate !== 'all' && ev.date !== activeDate) return false;
      if (!q) return true;
      return (
        ev.actorName.toLowerCase().includes(q) ||
        ev.targetLabel.toLowerCase().includes(q) ||
        ev.action.toLowerCase().includes(q) ||
        ev.details.toLowerCase().includes(q)
      );
    });

    return { auditDates: dates, effectiveDate: activeDate, filteredAudit: list };
  }, [auditCat, auditDate, auditEvents, q]);

  if (!currentStaff.permissions.canViewFinancials && !currentStaff.permissions.canManageAccounts) {
    return (
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ShieldAlert size={20} color="var(--warning)" />
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {lang === 'ru' ? 'Журнал аудита ограничен' : 'Аудит журналы чектелген'}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
            {lang === 'ru'
              ? 'Нет прав на просмотр системного журнала.'
              : 'Система журналын көрүү укугу жок.'}
          </div>
        </div>
      </div>
    );
  }

  const catOptions = CAT_ORDER.map((id) => ({ id, label: CAT_LABELS[id] }));
  const dateOptions = [
    { id: 'all', label: { ru: 'Все даты', ky: 'Бардык күндөр' } },
    ...auditDates.map((d) => ({ id: d, label: { ru: d, ky: d } })),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="toolbar-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ClipboardList size={17} />
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Полный журнал операций и закрытий (Аудит)' : 'Операциялар журналы'}
          </strong>
        </div>
        <span className="pill">
          {filteredAudit.length} {lang === 'ru' ? 'записей' : 'жазуу'}
        </span>
      </div>

      <FilterPillBar
        options={catOptions}
        value={auditCat}
        onChange={setAuditCat}
        lang={lang}
      />

      <FilterPillBar
        options={dateOptions}
        value={effectiveDate}
        onChange={setAuditDate}
        lang={lang}
      />

      {isMobile ? (
        <div className="mobile-record-list">
          {filteredAudit.map((ev) => (
            <div key={ev.id} className="mobile-record-card">
              <div className="mobile-record-head">
                <span className="audit-chip">{tx(CAT_LABELS[ev.category], lang)}</span>
                <strong>{ev.targetLabel}</strong>
                {typeof ev.amount === 'number' && <strong>{formatSom(ev.amount)}</strong>}
              </div>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>{ev.action}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{ev.details}</div>
              <div className="mobile-record-meta">
                <span>
                  {ev.date} {ev.time}
                </span>
                <span>
                  {ev.actorName} ({tx(UI.roles[ev.actorRole], lang)})
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Дата / Время' : 'Убактысы'}</th>
                <th>{lang === 'ru' ? 'Раздел' : 'Бөлүм'}</th>
                <th>{lang === 'ru' ? 'Объект' : 'Объект'}</th>
                <th>{lang === 'ru' ? 'Событие' : 'Окуя'}</th>
                <th>{lang === 'ru' ? 'Детали' : 'Толук'}</th>
                <th>{tx(UI.common.sum, lang)}</th>
                <th>{lang === 'ru' ? 'Сотрудник' : 'Кызматкер'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredAudit.map((ev) => (
                <tr key={ev.id}>
                  <td style={{ color: 'var(--ink-secondary)', whiteSpace: 'nowrap' }}>
                    {ev.date} {ev.time}
                  </td>
                  <td>
                    <span className="audit-chip">{tx(CAT_LABELS[ev.category], lang)}</span>
                  </td>
                  <td>
                    <strong>{ev.targetLabel}</strong>
                  </td>
                  <td style={{ fontWeight: 600 }}>{ev.action}</td>
                  <td style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{ev.details}</td>
                  <td>{typeof ev.amount === 'number' ? <strong>{formatSom(ev.amount)}</strong> : '—'}</td>
                  <td>
                    <div>{ev.actorName}</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                      {tx(UI.roles[ev.actorRole], lang)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
