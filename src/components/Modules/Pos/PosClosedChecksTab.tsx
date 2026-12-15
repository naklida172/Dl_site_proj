import React, { useMemo, useState } from 'react';
import { Archive, Download, Eye, Printer, RotateCcw } from 'lucide-react';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { ClosedCheck } from '../../../types';
import { downloadArchiveBundle, downloadReceiptFile } from '../../../utils/posHardware';

type CheckFilter = 'all' | 'paid' | 'house_comp' | 'foreign';

interface PosClosedChecksTabProps {
  q: string;
  onInspectCheck: (chk: ClosedCheck) => void;
  onPrintCheck: (chk: ClosedCheck) => void;
}

export const PosClosedChecksTab: React.FC<PosClosedChecksTabProps> = ({
  q,
  onInspectCheck,
  onPrintCheck,
}) => {
  const {
    lang,
    closedChecks,
    archivedChecks,
    currentStaff,
    hardwareSettings,
    voidClosedCheck,
    notify,
  } = useRestaurant();

  const [checkFilter, setCheckFilter] = useState<CheckFilter>('all');
  const canViewFinancials = currentStaff.permissions.canViewFinancials;

  const filteredChecks = useMemo(
    () =>
      closedChecks.filter((c) => {
        const qOk =
          !q ||
          c.checkNumber.toLowerCase().includes(q) ||
          c.orderNumber.toLowerCase().includes(q) ||
          c.createdBy.toLowerCase().includes(q) ||
          c.closedBy.toLowerCase().includes(q) ||
          tx(c.tableLabel, lang).toLowerCase().includes(q);
        if (!qOk) return false;
        if (checkFilter === 'paid') return !c.isHouseComp && !c.refunded;
        if (checkFilter === 'house_comp') return Boolean(c.isHouseComp);
        if (checkFilter === 'foreign') return c.guestOrigin === 'foreign';
        return true;
      }),
    [closedChecks, checkFilter, q, lang]
  );

  const groupedChecks = useMemo(() => {
    const map = new Map<
      string,
      { label: string; checks: ClosedCheck[]; total: number; foodCost: number; profit: number }
    >();
    filteredChecks.forEach((c) => {
      const tblNum = c.tableNumber;
      const isFast = !tblNum || tblNum === 'Быстрый';
      const key = isFast ? 'яяя_fast' : `tbl:${tblNum}`;
      const label = isFast
        ? lang === 'ru'
          ? 'Быстрые чеки'
          : 'Тез чектер'
        : `${tx(UI.common.table, lang)} ${tblNum}`;
      const grp = map.get(key) ?? { label, checks: [], total: 0, foodCost: 0, profit: 0 };
      grp.checks.push(c);
      if (!c.refunded) {
        grp.total += c.total;
        grp.foodCost += c.foodCostTotal;
        grp.profit += c.grossProfit;
      }
      map.set(key, grp);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'ru', { numeric: true }));
  }, [filteredChecks, lang]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="toolbar-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Закрытые чеки по столам и архив ПК' : 'Столдор боюнча жабылган чектер'} ({filteredChecks.length})
          </strong>
          <div className="seg-control">
            {(
              [
                { id: 'all', label: `${tx(UI.common.all, lang)} (${closedChecks.length})` },
                { id: 'paid', label: lang === 'ru' ? 'Оплаченные' : 'Төлөнгөн' },
                { id: 'house_comp', label: lang === 'ru' ? 'Дом (0)' : 'Үй (0)' },
                { id: 'foreign', label: tx(UI.guestOrigin.foreign, lang) },
              ] as { id: CheckFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`seg-btn ${checkFilter === f.id ? 'active' : ''}`}
                onClick={() => setCheckFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="btn"
          disabled={archivedChecks.length === 0}
          onClick={() => {
            downloadArchiveBundle(archivedChecks, lang);
            notify(
              lang === 'ru'
                ? `Архив из ${archivedChecks.length} чеков выгружен`
                : 'Архив жүктөлдү'
            );
          }}
        >
          <Archive size={14} />{' '}
          {lang === 'ru' ? `Выгрузить архив ПК (${archivedChecks.length})` : `Архив (${archivedChecks.length})`}
        </button>
      </div>

      {groupedChecks.length === 0 ? (
        <div className="empty-state">{tx(UI.common.noData, lang)}</div>
      ) : (
        groupedChecks.map(([key, grp]) => (
          <div key={key} className="table-group-card">
            <div className="table-group-head">
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 14.5 }}>{grp.label}</strong>
                <span className="pill">{grp.checks.length} чек.</span>
              </div>
              <div style={{ display: 'flex', gap: 10, fontSize: 12.5, flexWrap: 'wrap' }}>
                <span>
                  {lang === 'ru' ? 'Выручка:' : 'Киреше:'} <strong>{formatSom(grp.total)}</strong>
                </span>
                {canViewFinancials && (
                  <>
                    <span>
                      Food Cost: <strong>{formatSom(grp.foodCost)}</strong>
                    </span>
                    <span>
                      {lang === 'ru' ? 'Прибыль:' : 'Пайда:'} <strong>{formatSom(grp.profit)}</strong>
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{lang === 'ru' ? 'Чек / Заказ' : 'Чек / Буйрутма'}</th>
                    <th>{lang === 'ru' ? 'Создал → Закрыл' : 'Ачкан → Жапкан'}</th>
                    <th>{tx(UI.common.time, lang)}</th>
                    <th>{lang === 'ru' ? 'Оплата и метки' : 'Төлөм'}</th>
                    <th>{canViewFinancials ? (lang === 'ru' ? 'Сумма / ТТК' : 'Сумма / ТТК') : tx(UI.common.sum, lang)}</th>
                    <th>{tx(UI.common.actions, lang)}</th>
                  </tr>
                </thead>
                <tbody>
                  {grp.checks.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.checkNumber}</strong>
                        <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                          {c.orderNumber} {c.splitGuestLabel ? `· ${c.splitGuestLabel}` : ''}
                        </div>
                      </td>
                      <td style={{ fontSize: 12 }}>
                        <div>
                          {lang === 'ru' ? 'Создал:' : 'Ачкан:'} <strong>{c.createdBy}</strong>
                        </div>
                        <div>
                          {lang === 'ru' ? 'Закрыл:' : 'Жапкан:'} <strong>{c.closedBy}</strong>
                        </div>
                      </td>
                      <td style={{ fontSize: 12 }}>
                        <div>{c.date}</div>
                        <div style={{ color: 'var(--ink-muted)' }}>
                          {c.openedAt ?? '—'} → {c.closedAt}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {c.payments.map((p, idx) => (
                            <span key={idx} className="pill">
                              {tx(UI.paymentMethods[p.method], lang)}: {formatSom(p.amount)}
                            </span>
                          ))}
                          {c.isHouseComp && <span className="pill pill-dark">ДОМ · 0 сом</span>}
                          {c.refunded && <span className="flag-badge">{lang === 'ru' ? 'Возврат' : 'Кайтарылган'}</span>}
                          {c.previousPaidItems && c.previousPaidItems.length > 0 && (
                            <span className="pill">
                              + {lang === 'ru' ? 'ранее опл.' : 'мурун төл.'} {formatSom(c.previousPaidTotal ?? 0)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <strong style={{ textDecoration: c.refunded ? 'line-through' : 'none' }}>
                          {formatSom(c.total)}
                        </strong>
                        {canViewFinancials && (
                          <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                            FC: {formatSom(c.foodCostTotal)} · Приб.: {formatSom(c.grossProfit)}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => onInspectCheck(c)}
                          >
                            <Eye size={12} /> {lang === 'ru' ? 'Детали' : 'Толук'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => onPrintCheck(c)}
                          >
                            <Printer size={12} /> 2 экз.
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-icon"
                            aria-label={lang === 'ru' ? 'Скачать чек' : 'Жүктөө'}
                            onClick={() => downloadReceiptFile(c, lang, hardwareSettings.printTwoCopies)}
                          >
                            <Download size={12} />
                          </button>
                          {!c.refunded && currentStaff.permissions.canVoidCheck && (
                            <button
                              type="button"
                              className="btn btn-sm btn-icon"
                              aria-label={lang === 'ru' ? 'Возврат чека' : 'Чекти кайтаруу'}
                              title={lang === 'ru' ? 'Возврат чека' : 'Чекти кайтаруу'}
                              onClick={() => {
                                voidClosedCheck(c.id);
                                notify(`${lang === 'ru' ? 'Возврат чека' : 'Кайтарылды:'} ${c.checkNumber}`);
                              }}
                            >
                              <RotateCcw size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
