import React from 'react';
import { GitMerge, Pencil, Plus, Trash2 } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { OrderTicket, RestaurantTable } from '../../../types';
import { calcItemsTotals } from '../../../utils/orderMath';

interface FloorManageTablesTabProps {
  q: string;
  ordersByTable: Map<string, OrderTicket[]>;
  onOpenMerge: () => void;
  onOpenNewTable: () => void;
  onOpenEditTable: (tbl: RestaurantTable) => void;
}

export const FloorManageTablesTab: React.FC<FloorManageTablesTabProps> = ({
  q,
  ordersByTable,
  onOpenMerge,
  onOpenNewTable,
  onOpenEditTable,
}) => {
  const { lang, tables, orders, reservations, discounts, currentStaff, deleteTable, notify } =
    useRestaurant();
  const isMobile = useIsMobile();
  const canManageTables = currentStaff.permissions.canManageTables;

  const filteredTables = tables.filter(
    (t) => !q || t.number.toLowerCase().includes(q)
  );

  const getUnpaidSum = (tblOrders: OrderTicket[]) =>
    tblOrders.reduce((s, o) => {
      const rule = discounts.find((d) => d.id === o.discountId);
      return s + calcItemsTotals(o.items, rule, o.isHouseComp).finalTotal;
    }, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="toolbar-row">
        <div>
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru'
              ? 'Менеджмент столов зала и объединение заказов'
              : 'Столдорду башкаруу жана бириктирүү'}
          </strong>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            {lang === 'ru'
              ? 'Добавление/редактирование столов, посадочных мест, зон и объединение заказов в 1 столик.'
              : 'Столдорду кошуу, өзгөртүү жана буйрутмаларды бириктирүү.'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {orders.length >= 2 && (
            <button type="button" className="btn" onClick={onOpenMerge}>
              <GitMerge size={14} />
              {lang === 'ru' ? 'Объединить заказы в 1 стол' : 'Буйрутмаларды бириктирүү'}
            </button>
          )}
          {canManageTables ? (
            <button type="button" className="btn btn-primary" onClick={onOpenNewTable}>
              <Plus size={14} />
              {lang === 'ru' ? 'Новый стол' : 'Жаңы стол'}
            </button>
          ) : (
            <span className="pill">{tx(UI.common.viewOnly, lang)}</span>
          )}
        </div>
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {filteredTables.map((tbl) => {
            const tblOrders = ordersByTable.get(tbl.id) ?? [];
            const hasConfirmedRes = reservations.some(
              (r) => r.tableId === tbl.id && r.status === 'confirmed'
            );
            const unpaid = getUnpaidSum(tblOrders);
            const deleteBlocked = tblOrders.length > 0 || hasConfirmedRes;
            return (
              <div key={tbl.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                      {tx(UI.common.table, lang)} {tbl.number}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                      {tbl.zone === 'main'
                        ? lang === 'ru'
                          ? 'Основной зал'
                          : 'Негизги зал'
                        : lang === 'ru'
                        ? 'Терраса и VIP'
                        : 'Терраса жана VIP'}{' '}
                      · {tbl.seats} {lang === 'ru' ? 'мест' : 'орун'}
                    </div>
                  </div>
                  <span className={`pill ${tbl.status === 'precheck' ? 'pill-dark' : 'pill-mid'}`}>
                    {tx(UI.tableStatus[tbl.status], lang)}
                  </span>
                </div>
                {tblOrders.length > 0 && (
                  <div style={{ fontSize: 12 }}>
                    {tblOrders.map((o) => o.orderNumber).join(', ')} ·{' '}
                    <strong>{tblOrders.every((o) => o.isHouseComp) ? '0 сом (Дом)' : formatSom(unpaid)}</strong>
                  </div>
                )}
                {canManageTables && (
                  <div className="mobile-record-foot">
                    <button type="button" className="btn btn-sm" onClick={() => onOpenEditTable(tbl)}>
                      <Pencil size={12} /> {tx(UI.common.edit, lang)}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={deleteBlocked}
                      onClick={() => {
                        const ok = deleteTable(tbl.id);
                        if (ok) {
                          notify(lang === 'ru' ? `Стол ${tbl.number} удалён` : 'Стол өчүрүлдү');
                        }
                      }}
                    >
                      <Trash2 size={12} /> {tx(UI.common.delete, lang)}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>№</th>
                <th>{lang === 'ru' ? 'Зона' : 'Зал'}</th>
                <th>{lang === 'ru' ? 'Мест' : 'Орун'}</th>
                <th>{lang === 'ru' ? 'Форма' : 'Форма'}</th>
                <th>{tx(UI.common.status, lang)}</th>
                <th>{lang === 'ru' ? 'Активные заказы' : 'Буйрутмалар'}</th>
                {canManageTables && <th>{tx(UI.common.actions, lang)}</th>}
              </tr>
            </thead>
            <tbody>
              {filteredTables.map((tbl) => {
                const tblOrders = ordersByTable.get(tbl.id) ?? [];
                const hasConfirmedRes = reservations.some(
                  (r) => r.tableId === tbl.id && r.status === 'confirmed'
                );
                const unpaid = getUnpaidSum(tblOrders);
                const deleteBlocked = tblOrders.length > 0 || hasConfirmedRes;
                return (
                  <tr key={tbl.id}>
                    <td>
                      <strong>
                        {tx(UI.common.table, lang)} {tbl.number}
                      </strong>
                    </td>
                    <td>
                      {tbl.zone === 'main'
                        ? lang === 'ru'
                          ? 'Основной зал'
                          : 'Негизги зал'
                        : lang === 'ru'
                        ? 'Терраса и VIP'
                        : 'Терраса жана VIP'}
                    </td>
                    <td>{tbl.seats}</td>
                    <td>
                      <span className="pill">{tbl.shape}</span>
                    </td>
                    <td>
                      <span className={`pill ${tbl.status === 'precheck' ? 'pill-dark' : 'pill-mid'}`}>
                        {tx(UI.tableStatus[tbl.status], lang)}
                      </span>
                    </td>
                    <td>
                      {tblOrders.length > 0
                        ? `${tblOrders.length} (${tblOrders.map((o) => o.orderNumber).join(', ')}) · ${
                            tblOrders.every((o) => o.isHouseComp) ? '0 сом (Дом)' : formatSom(unpaid)
                          }`
                        : hasConfirmedRes
                        ? lang === 'ru'
                          ? 'Есть активная бронь'
                          : 'Бронь бар'
                        : '—'}
                    </td>
                    {canManageTables && (
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-icon"
                            aria-label={tx(UI.common.edit, lang)}
                            onClick={() => onOpenEditTable(tbl)}
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-icon"
                            disabled={deleteBlocked}
                            aria-label={tx(UI.common.delete, lang)}
                            title={
                              tblOrders.length > 0
                                ? lang === 'ru'
                                  ? 'Нельзя удалить стол с открытым заказом'
                                  : 'Ачык буйрутмасы бар стол өчүрүлбөйт'
                                : hasConfirmedRes
                                ? lang === 'ru'
                                  ? 'Нельзя удалить стол с активной бронью'
                                  : 'Брондолгон стол өчүрүлбөйт'
                                : tx(UI.common.delete, lang)
                            }
                            onClick={() => {
                              const ok = deleteTable(tbl.id);
                              if (ok) {
                                notify(lang === 'ru' ? `Стол ${tbl.number} удалён` : 'Стол өчүрүлдү');
                              }
                            }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
