import React, { useMemo } from 'react';
import { GitMerge, Plus, Smartphone, Split, XCircle } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { OrderTicket } from '../../../types';
import { calcItemsTotals } from '../../../utils/orderMath';

interface PosAllOrdersTabProps {
  q: string;
  sortedOrdersByTable: OrderTicket[];
  onOpenMerge: () => void;
  onOpenSplit: (order: OrderTicket) => void;
  onOpenOrderInTerminal: (orderId: string) => void;
  onCancelOrder: (order: OrderTicket) => void;
}

export const PosAllOrdersTab: React.FC<PosAllOrdersTabProps> = ({
  q,
  sortedOrdersByTable,
  onOpenMerge,
  onOpenSplit,
  onOpenOrderInTerminal,
  onCancelOrder,
}) => {
  const { lang, orders, discounts, currentStaff, createFastOrder } = useRestaurant();
  const isMobile = useIsMobile();
  const canCancelOrder = currentStaff.permissions.canCancelOrder;

  const filteredOrders = useMemo(
    () =>
      sortedOrdersByTable.filter(
        (o) =>
          !q ||
          o.orderNumber.toLowerCase().includes(q) ||
          (o.tableNumber ?? '').toLowerCase().includes(q) ||
          o.waiter.toLowerCase().includes(q) ||
          o.createdBy.toLowerCase().includes(q)
      ),
    [sortedOrdersByTable, q]
  );

  const tableGroups = useMemo(() => {
    const map = new Map<string, { label: string; orders: OrderTicket[] }>();
    filteredOrders.forEach((o) => {
      const key = o.tableNumber ? `tbl:${o.tableNumber}` : 'fast';
      const label = o.tableNumber
        ? `${tx(UI.common.table, lang)} ${o.tableNumber}`
        : lang === 'ru'
        ? 'Быстрые чеки'
        : 'Тез чектер';
      const grp = map.get(key) ?? { label, orders: [] };
      grp.orders.push(o);
      map.set(key, grp);
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'ru', { numeric: true }));
  }, [filteredOrders, lang]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="toolbar-row">
        <strong style={{ fontSize: 15 }}>
          {lang === 'ru'
            ? 'Активные заказы (сгруппированы по столам)'
            : 'Активдүү буйрутмалар (столдор боюнча)'}{' '}
          ({filteredOrders.length})
        </strong>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {orders.length >= 2 && (
            <button type="button" className="btn" onClick={onOpenMerge}>
              <GitMerge size={14} /> {lang === 'ru' ? 'Объединить в 1 стол' : '1 столго бириктирүү'}
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => createFastOrder({ takenViaMobile: isMobile })}
          >
            <Plus size={15} /> {tx(UI.common.quickOrder, lang)}
          </button>
        </div>
      </div>

      {tableGroups.length === 0 ? (
        <div className="empty-state">{tx(UI.common.noData, lang)}</div>
      ) : (
        tableGroups.map(([key, grp]) => {
          let groupUnpaid = 0;
          let groupPaid = 0;
          const computed = grp.orders.map((o) => {
            const rule = discounts.find((d) => d.id === o.discountId);
            const { finalTotal } = calcItemsTotals(o.items, rule, o.isHouseComp);
            const paid = o.paidHistory?.reduce((ph, h) => ph + h.total, 0) ?? 0;
            groupUnpaid += finalTotal;
            groupPaid += paid;
            return { o, total: finalTotal, paid };
          });

          return (
            <div key={key} className="table-group-card">
              <div className="table-group-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 15 }}>{grp.label}</strong>
                  <span className="pill">{grp.orders.length} зак.</span>
                  {groupPaid > 0 && (
                    <span className="pill pill-mid">✓ Оплачено гостями: {formatSom(groupPaid)}</span>
                  )}
                </div>
                <strong>
                  {lang === 'ru' ? 'К оплате по столу:' : 'Төлөм:'} {formatSom(groupUnpaid)}
                </strong>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 10 }}>
                {computed.map(({ o, total, paid }) => (
                  <div
                    key={o.id}
                    style={{
                      padding: 10,
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-surface)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                        <strong>{o.orderNumber}</strong>
                        <span className="pill">
                          {lang === 'ru' ? 'Создал:' : 'Ачкан:'} {o.createdBy}
                        </span>
                        {o.mergedFromTables && o.mergedFromTables.length > 0 && (
                          <span className="pill">
                            {lang === 'ru' ? 'Объединён с:' : 'Бириктирилген:'} {o.mergedFromTables.join(', ')}
                          </span>
                        )}
                        {o.isHouseComp && <span className="pill pill-dark">ДОМ · 0</span>}
                        {o.takenViaMobile && (
                          <span className="pill" title="Mobile">
                            <Smartphone size={11} />
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 4 }}>
                        {o.openedAt} · {o.items.reduce((a, b) => a + b.qty, 0)} {lang === 'ru' ? 'поз.' : 'тамак'}
                        {paid > 0 ? ` · ✓ ${lang === 'ru' ? 'Уже оплачено:' : 'Төлөндү:'} ${formatSom(paid)}` : ''}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <strong style={{ marginRight: 6 }}>
                        {o.isHouseComp ? '0 сом' : formatSom(total)}
                      </strong>
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={o.items.length === 0}
                        onClick={() => onOpenSplit(o)}
                      >
                        <Split size={12} /> {lang === 'ru' ? 'Сплит' : 'Бөлүү'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => onOpenOrderInTerminal(o.id)}
                      >
                        {lang === 'ru' ? 'Открыть' : 'Ачуу'}
                      </button>
                      {canCancelOrder && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ color: '#b42318', borderColor: '#fecdca' }}
                          aria-label={lang === 'ru' ? 'Отменить заказ' : 'Жокко чыгаруу'}
                          onClick={() => onCancelOrder(o)}
                        >
                          <XCircle size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
