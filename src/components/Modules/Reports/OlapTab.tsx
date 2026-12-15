import React, { useMemo } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { LText } from '../../../types';

export const OlapTab: React.FC = () => {
  const {
    lang,
    searchQuery,
    closedChecks,
    stockDocs,
    categories,
    currentStaff,
  } = useRestaurant();
  const isMobile = useIsMobile();

  const q = searchQuery.trim().toLowerCase();

  const metrics = useMemo(() => {
    const validChecks = closedChecks.filter((c) => !c.refunded);
    const paidChecks = validChecks.filter((c) => !c.isHouseComp);
    const compChecks = validChecks.filter((c) => c.isHouseComp);
    const foreignChecks = paidChecks.filter((c) => c.guestOrigin === 'foreign');

    const catMap = new Map<string, number>();
    const dishMap = new Map<string, { dishId: string; name: LText; qty: number; sum: number }>();

    paidChecks.forEach((chk) => {
      const factor = chk.subtotal > 0 ? chk.total / chk.subtotal : 1;
      chk.itemsSnapshot?.forEach((line) => {
        const adjLineSum = line.lineTotal * factor;
        catMap.set(line.categoryId, (catMap.get(line.categoryId) ?? 0) + adjLineSum);
        const prev = dishMap.get(line.dishId);
        if (prev) {
          prev.qty += line.qty;
          prev.sum += adjLineSum;
        } else {
          dishMap.set(line.dishId, {
            dishId: line.dishId,
            name: line.name,
            qty: line.qty,
            sum: adjLineSum,
          });
        }
      });
    });

    const catSales = Array.from(catMap.entries())
      .map(([id, rawSum]) => ({ id, sum: Math.round(rawSum) }))
      .sort((a, b) => b.sum - a.sum);
    const maxCat = Math.max(1, ...catSales.map((c) => c.sum));
    const totalOlap = paidChecks.reduce((a, b) => a + b.total, 0);
    const avgCheck = paidChecks.length > 0 ? Math.round(totalOlap / paidChecks.length) : 0;
    const compNominalSum = compChecks.reduce(
      (a, c) => a + (c.compNominalValue ?? c.subtotal),
      0
    );
    const foreignSum = foreignChecks.reduce((a, c) => a + c.total, 0);
    const checkDeductionsCount = stockDocs.filter((d) => d.type === 'check_deduction').length;

    const sortedDishes = Array.from(dishMap.values())
      .map((row) => ({ ...row, sum: Math.round(row.sum) }))
      .sort((a, b) => b.sum - a.sum || b.qty - a.qty);

    const totalDishRevenue = sortedDishes.reduce((s, r) => s + r.sum, 0);
    let cumulative = 0;
    const rankedDishes = sortedDishes.map((row, index) => {
      cumulative += row.sum;
      const pct = totalDishRevenue > 0 ? (cumulative / totalDishRevenue) * 100 : 100;
      const abc: 'A' | 'B' | 'C' =
        index === 0 || pct <= 80 ? 'A' : pct <= 95 ? 'B' : 'C';
      return { ...row, abc };
    });

    return {
      paidChecks,
      compChecks,
      foreignChecks,
      catSales,
      maxCat,
      totalOlap,
      avgCheck,
      compNominalSum,
      foreignSum,
      checkDeductionsCount,
      rankedDishes,
    };
  }, [closedChecks, stockDocs]);

  if (!currentStaff.permissions.canViewFinancials) {
    return (
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ShieldAlert size={20} color="var(--warning)" />
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {lang === 'ru' ? 'OLAP-аналитика ограничена ролью' : 'OLAP-аналитикага кирүү чектелген'}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
            {lang === 'ru'
              ? 'Требуется право просмотра финансовой аналитики.'
              : 'Каржы аналитикасын көрүү укугу талап кылынат.'}
          </div>
        </div>
      </div>
    );
  }

  const visibleDishes = metrics.rankedDishes
    .filter((row) => !q || tx(row.name, lang).toLowerCase().includes(q))
    .slice(0, 12);

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            {lang === 'ru' ? 'Оплаченная выручка (чеки)' : 'Төлөнгөн киреше (OLAP)'}
          </div>
          <div className="kpi-value">{formatSom(metrics.totalOlap)}</div>
          <div className="kpi-sub">
            {metrics.paidChecks.length} {lang === 'ru' ? 'чеков' : 'чек'}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Средний чек' : 'Орточо чек'}</div>
          <div className="kpi-value">{formatSom(metrics.avgCheck)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">
            {lang === 'ru' ? 'Хозяева / Дом (0 сом)' : 'Үй / Ээлери (0 сом)'}
          </div>
          <div className="kpi-value">
            {metrics.compChecks.length} {lang === 'ru' ? 'чек.' : 'чек'}
          </div>
          <div className="kpi-sub">
            {lang === 'ru'
              ? `Списано по ТТК: ${formatSom(metrics.compNominalSum)}`
              : `Номинал: ${formatSom(metrics.compNominalSum)}`}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Иностранцы' : 'Чет элдиктер'}</div>
          <div className="kpi-value">{formatSom(metrics.foreignSum)}</div>
          <div className="kpi-sub">
            {metrics.foreignChecks.length}{' '}
            {lang === 'ru' ? 'чеков · Списаний: ' : 'чек · Чыгыш: '}
            {metrics.checkDeductionsCount}
          </div>
        </div>
      </div>

      <div className="form-row-2" style={{ alignItems: 'start' }}>
        <div className="card card-pad">
          <h3 style={{ margin: '0 0 14px', fontSize: 14.5 }}>
            {lang === 'ru'
              ? 'Выручка по категориям меню (с учётом скидок и наценок)'
              : 'Меню категориялары боюнча киреше'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {metrics.catSales.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                {lang === 'ru' ? 'Нет позиций в оплаченных чеках' : 'Маалымат жок'}
              </div>
            ) : (
              metrics.catSales.map((cs) => {
                const cat = categories.find((c) => c.id === cs.id);
                const pct = Math.round((cs.sum / metrics.maxCat) * 100);
                return (
                  <div key={cs.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>{cat ? tx(cat.name, lang) : cs.id}</span>
                      <strong>{formatSom(cs.sum)}</strong>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card card-pad">
          <h3 style={{ margin: '0 0 14px', fontSize: 14.5 }}>
            {lang === 'ru' ? 'ABC-рейтинг блюд (кумулятивный вклад)' : 'Тамактардын ABC-рейтинги'}
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{lang === 'ru' ? 'Блюдо' : 'Тамак'}</th>
                  <th>ABC</th>
                  <th>{lang === 'ru' ? 'Порций' : 'Даана'}</th>
                  <th>{tx(UI.common.sum, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {visibleDishes.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ color: 'var(--ink-muted)' }}>
                      {tx(UI.common.noData, lang)}
                    </td>
                  </tr>
                ) : (
                  visibleDishes.map((row) => (
                    <tr key={row.dishId}>
                      <td style={{ fontWeight: 600 }}>{tx(row.name, lang)}</td>
                      <td>
                        <span className={`pill ${row.abc === 'A' ? 'pill-dark' : 'pill-mid'}`}>
                          {row.abc}
                        </span>
                      </td>
                      <td>{row.qty}</td>
                      <td>
                        <strong>{formatSom(row.sum)}</strong>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card card-pad" style={{ marginTop: 14 }}>
        <h3 style={{ margin: '0 0 10px', fontSize: 14.5 }}>
          {lang === 'ru'
            ? 'Учёт чеков: Дом / Хозяева (0 сом) и Иностранцы'
            : 'Чек эсеби: Үй / Ээлери (0 сом) жана Чет элдиктер'}
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
            gap: 10,
          }}
        >
          <div style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
              {lang === 'ru' ? 'Чеки «Дом» (0 сом)' : '«Үй» чектери (0 сом)'}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>
              {metrics.compChecks.length} {lang === 'ru' ? 'чек.' : 'чек'} · 0 сом
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              {lang === 'ru'
                ? `Себестоимость/номинал: ${formatSom(metrics.compNominalSum)}`
                : `Номинал: ${formatSom(metrics.compNominalSum)}`}
            </div>
          </div>
          <div style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
              {lang === 'ru' ? 'Иностранные гости' : 'Чет элдик коноктор'}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>
              {formatSom(metrics.foreignSum)}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              {metrics.foreignChecks
                .map((c) => `${c.checkNumber} (${c.foreignCurrency ?? 'USD'})`)
                .join(', ') || '—'}
            </div>
          </div>
          <div style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
              {lang === 'ru' ? 'Складские списания по чекам' : 'Чек боюнча кампа чыгыштары'}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>
              {metrics.checkDeductionsCount} {lang === 'ru' ? 'док.' : 'док.'}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
              {lang === 'ru' ? 'Автосписание по техкартам' : 'ТТК боюнча автоматтык чыгыш'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
