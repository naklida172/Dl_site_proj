import React, { useMemo, useState } from 'react';
import { BarChart3, ShieldAlert } from 'lucide-react';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { ClosedCheck, LText } from '../../../types';
import { compareDateDesc, roundQty } from '../../../utils/dateTime';
import { Modal } from '../../Layout/Modal';
import { FilterPillBar } from '../shared/FilterPillBar';

const PROCUREMENT_CATS = new Set(['procurement', 'bar_supply', 'bakery_supply']);

export const DailyStatsTab: React.FC = () => {
  const {
    lang,
    searchQuery,
    closedChecks,
    expenses,
    techCards,
    dishes,
    categories,
    currentStaff,
  } = useRestaurant();

  const [dailyDate, setDailyDate] = useState<string>('all');
  const [selectedDishStatsId, setSelectedDishStatsId] = useState<string | null>(null);
  const q = searchQuery.trim().toLowerCase();

  const {
    uniqueDates,
    effectiveDate,
    dailyRows,
    filteredChecks,
    periodRevenue,
    periodFoodCost,
    periodOpex,
    periodProcurement,
    periodComp,
    periodNet,
    dishRows,
  } = useMemo(() => {
    const validChecks = closedChecks.filter((c) => !c.refunded);
    const dates = Array.from(
      new Set([...validChecks.map((c) => c.date), ...expenses.map((ex) => ex.date)])
    ).sort(compareDateDesc);

    const activeDate = dailyDate !== 'all' && dates.includes(dailyDate) ? dailyDate : 'all';

    const getCheckFoodCost = (chk: ClosedCheck) => {
      if (typeof chk.foodCostTotal === 'number') return chk.foodCostTotal;
      return (chk.itemsSnapshot ?? []).reduce((s, line) => {
        if (typeof line.foodCost === 'number') return s + line.foodCost;
        const tc = techCards.find((t) => t.dishId === line.dishId);
        const unitCost = tc
          ? tc.ingredients.reduce((x, ing) => x + ing.grossQty * ing.costPerUnit, 0)
          : 0;
        return s + Math.round(unitCost * line.qty);
      }, 0);
    };

    const rows = dates.map((d) => {
      const dayChecks = validChecks.filter((c) => c.date === d);
      const paid = dayChecks.filter((c) => !c.isHouseComp);
      const comp = dayChecks.filter((c) => c.isHouseComp);
      const revenue = paid.reduce((s, c) => s + c.total, 0);
      const foodCost = dayChecks.reduce((s, c) => s + getCheckFoodCost(c), 0);
      const dayExpenses = expenses.filter((e) => e.date === d);
      const opexTotal = dayExpenses
        .filter((e) => !PROCUREMENT_CATS.has(e.category))
        .reduce((s, e) => s + e.amount, 0);
      const procurementTotal = dayExpenses
        .filter((e) => PROCUREMENT_CATS.has(e.category))
        .reduce((s, e) => s + e.amount, 0);
      const compNominal = comp.reduce((s, c) => s + (c.compNominalValue ?? c.subtotal), 0);
      return {
        date: d,
        checksCount: paid.length,
        compCount: comp.length,
        compNominal,
        revenue,
        foodCost,
        opexTotal,
        procurementTotal,
        netProfit: revenue - foodCost - opexTotal,
      };
    });

    const checksInPeriod = validChecks.filter(
      (c) => activeDate === 'all' || c.date === activeDate
    );
    const expensesInPeriod = expenses.filter(
      (e) => activeDate === 'all' || e.date === activeDate
    );
    const revSum = checksInPeriod
      .filter((c) => !c.isHouseComp)
      .reduce((s, c) => s + c.total, 0);
    const fcSum = checksInPeriod.reduce((s, c) => s + getCheckFoodCost(c), 0);
    const opexSum = expensesInPeriod
      .filter((e) => !PROCUREMENT_CATS.has(e.category))
      .reduce((s, e) => s + e.amount, 0);
    const procSum = expensesInPeriod
      .filter((e) => PROCUREMENT_CATS.has(e.category))
      .reduce((s, e) => s + e.amount, 0);
    const compChecks = checksInPeriod.filter((c) => c.isHouseComp);

    const dishStatsMap = new Map<
      string,
      {
        dishId: string;
        name: LText;
        categoryId: string;
        station: string;
        paidQty: number;
        compQty: number;
        revenue: number;
        foodCost: number;
        checksCount: number;
      }
    >();

    checksInPeriod.forEach((chk) => {
      const seenInCheck = new Set<string>();
      const factor = !chk.isHouseComp && chk.subtotal > 0 ? chk.total / chk.subtotal : 1;
      chk.itemsSnapshot?.forEach((line) => {
        const dishInfo = dishes.find((d) => d.id === line.dishId);
        const tc = techCards.find((t) => t.dishId === line.dishId);
        const tcUnitCost = tc
          ? tc.ingredients.reduce((sum, ing) => sum + ing.grossQty * ing.costPerUnit, 0)
          : 0;
        const lineFoodCost =
          typeof line.foodCost === 'number' ? line.foodCost : Math.round(tcUnitCost * line.qty);
        const lineRev = chk.isHouseComp ? 0 : line.lineTotal * factor;

        const prev = dishStatsMap.get(line.dishId);
        if (prev) {
          if (chk.isHouseComp) prev.compQty += line.qty;
          else prev.paidQty += line.qty;
          prev.revenue += lineRev;
          prev.foodCost += lineFoodCost;
          if (!seenInCheck.has(line.dishId)) {
            prev.checksCount += 1;
            seenInCheck.add(line.dishId);
          }
        } else {
          seenInCheck.add(line.dishId);
          dishStatsMap.set(line.dishId, {
            dishId: line.dishId,
            name: line.name,
            categoryId: line.categoryId,
            station: dishInfo?.stationId ?? 'kitchen',
            paidQty: chk.isHouseComp ? 0 : line.qty,
            compQty: chk.isHouseComp ? line.qty : 0,
            revenue: lineRev,
            foodCost: lineFoodCost,
            checksCount: 1,
          });
        }
      });
    });

    const visibleDishes = Array.from(dishStatsMap.values())
      .map((row) => ({ ...row, revenue: Math.round(row.revenue) }))
      .filter((row) => !q || tx(row.name, lang).toLowerCase().includes(q))
      .sort((a, b) => b.revenue - a.revenue || b.paidQty + b.compQty - (a.paidQty + a.compQty));

    return {
      uniqueDates: dates,
      effectiveDate: activeDate,
      dailyRows: rows,
      filteredChecks: checksInPeriod,
      periodRevenue: revSum,
      periodFoodCost: fcSum,
      periodOpex: opexSum,
      periodProcurement: procSum,
      periodComp: compChecks,
      periodNet: revSum - fcSum - opexSum,
      dishRows: visibleDishes,
    };
  }, [closedChecks, dailyDate, dishes, expenses, lang, q, techCards]);

  if (!currentStaff.permissions.canViewFinancials) {
    return (
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ShieldAlert size={20} color="var(--warning)" />
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {lang === 'ru' ? 'Доступ к P&L и статистике ограничен' : 'Күнүмдүк статистика чектелген'}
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

  const selectedDishRow = dishRows.find((r) => r.dishId === selectedDishStatsId) ?? null;
  const selectedDishTc = selectedDishRow
    ? techCards.find((t) => t.dishId === selectedDishRow.dishId)
    : undefined;

  const recordedDishIngredients = (() => {
    if (!selectedDishRow) return [];
    const targetRu = tx(selectedDishRow.name, 'ru').toLowerCase();
    const agg = new Map<
      string,
      { key: string; name: LText; unit: LText; qtyUsed: number; totalCost: number }
    >();
    filteredChecks.forEach((chk) => {
      chk.ingredientBreakdown?.forEach((ing) => {
        if (!ing.dishName) return;
        if (tx(ing.dishName, 'ru').toLowerCase() !== targetRu) return;
        const compositeKey = `${ing.ingredientId}:${ing.warehouseId}`;
        const prev = agg.get(compositeKey);
        if (prev) {
          prev.qtyUsed = roundQty(prev.qtyUsed + ing.qtyUsed);
          prev.totalCost += ing.totalCost;
        } else {
          agg.set(compositeKey, {
            key: compositeKey,
            name: ing.name,
            unit: ing.unit,
            qtyUsed: ing.qtyUsed,
            totalCost: ing.totalCost,
          });
        }
      });
    });
    return Array.from(agg.values());
  })();

  const dateFilterOptions = [
    { id: 'all', label: { ru: 'Все дни', ky: 'Бардык күндөр' } },
    ...uniqueDates.map((d) => ({ id: d, label: { ru: d, ky: d } })),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="toolbar-row">
        <FilterPillBar
          options={dateFilterOptions}
          value={effectiveDate}
          onChange={setDailyDate}
          lang={lang}
        />
        <span className="pill">
          <BarChart3 size={12} /> {filteredChecks.length} {lang === 'ru' ? 'чеков' : 'чек'}
        </span>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <div className="kpi-label">
            {lang === 'ru' ? 'Оплаченная выручка' : 'Төлөнгөн киреше'}
          </div>
          <div className="kpi-value">{formatSom(periodRevenue)}</div>
          <div className="kpi-sub">
            {filteredChecks.filter((c) => !c.isHouseComp).length}{' '}
            {lang === 'ru' ? 'оплаченных чеков' : 'чек'}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">
            {lang === 'ru' ? 'Себестоимость (Food Cost)' : 'Өздүк нарк (Food Cost)'}
          </div>
          <div className="kpi-value">{formatSom(periodFoodCost)}</div>
          <div className="kpi-sub">
            {periodRevenue > 0 ? Math.round((periodFoodCost / periodRevenue) * 100) : 0}%{' '}
            {lang === 'ru' ? 'от выручки' : 'кирешеден'}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">
            {lang === 'ru' ? 'Операц. расходы (OpEx)' : 'Операциялык чыгымдар'}
          </div>
          <div className="kpi-value">{formatSom(periodOpex)}</div>
          <div className="kpi-sub">
            {lang === 'ru'
              ? `Закуп склада: ${formatSom(periodProcurement)} · Дом: ${periodComp.length}`
              : `Сатып алуу: ${formatSom(periodProcurement)} · Үй: ${periodComp.length}`}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Чистая прибыль' : 'Таза киреше'}</div>
          <div className="kpi-value">{formatSom(periodNet)}</div>
          <div className="kpi-sub">
            {lang === 'ru' ? 'Выручка − Food Cost − OpEx' : 'Киреше − Нарк − OpEx'}
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="toolbar-row" style={{ marginBottom: 10 }}>
          <strong style={{ fontSize: 14.5 }}>
            {lang === 'ru'
              ? 'Ежедневная статистика P&L (без двойного учёта закупок)'
              : 'Күнүмдүк P&L статистикасы'}
          </strong>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{tx(UI.common.date, lang)}</th>
                <th>{lang === 'ru' ? 'Чеки (опл.)' : 'Чектер'}</th>
                <th>{lang === 'ru' ? 'Дом (0 сом)' : 'Үй (0 сом)'}</th>
                <th>{lang === 'ru' ? 'Выручка' : 'Киреше'}</th>
                <th>Food Cost</th>
                <th>OpEx</th>
                <th>{lang === 'ru' ? 'Закуп (склад)' : 'Сатып алуу'}</th>
                <th>{lang === 'ru' ? 'Чистая прибыль' : 'Таза пайда'}</th>
              </tr>
            </thead>
            <tbody>
              {dailyRows.map((row) => (
                <tr
                  key={row.date}
                  style={{
                    cursor: 'pointer',
                    background: effectiveDate === row.date ? 'var(--bg-surface-soft)' : undefined,
                  }}
                  onClick={() => setDailyDate((prev) => (prev === row.date ? 'all' : row.date))}
                >
                  <td>
                    <strong>{row.date}</strong>
                  </td>
                  <td>{row.checksCount}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>
                    {row.compCount} ({formatSom(row.compNominal)})
                  </td>
                  <td>
                    <strong>{formatSom(row.revenue)}</strong>
                  </td>
                  <td>{formatSom(row.foodCost)}</td>
                  <td>{formatSom(row.opexTotal)}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>
                    {formatSom(row.procurementTotal)}
                  </td>
                  <td>
                    <strong className={row.netProfit >= 0 ? 'movement-in' : 'movement-out'}>
                      {formatSom(row.netProfit)}
                    </strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card card-pad">
        <div className="toolbar-row" style={{ marginBottom: 10 }}>
          <strong style={{ fontSize: 14.5 }}>
            {lang === 'ru'
              ? 'Статистика по каждому блюду (продажи, себестоимость и ингредиенты)'
              : 'Ар бир тамак боюнча статистика'}
          </strong>
          <span className="pill">
            {dishRows.length} {lang === 'ru' ? 'позиций' : 'тамак'}
          </span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Блюдо' : 'Тамак'}</th>
                <th>{lang === 'ru' ? 'Категория' : 'Категория'}</th>
                <th>{lang === 'ru' ? 'Продано' : 'Сатылды'}</th>
                <th>{lang === 'ru' ? 'Дом (0 сом)' : 'Үй'}</th>
                <th>{lang === 'ru' ? 'Выручка' : 'Киреше'}</th>
                <th>Food Cost</th>
                <th>{lang === 'ru' ? 'Прибыль / Маржа' : 'Пайда'}</th>
                <th>{lang === 'ru' ? 'Состав ТТК' : 'ТТК'}</th>
              </tr>
            </thead>
            <tbody>
              {dishRows.map((row) => {
                const cat = categories.find((c) => c.id === row.categoryId);
                const profit = row.revenue - row.foodCost;
                const marginPct = row.revenue > 0 ? Math.round((profit / row.revenue) * 100) : 0;
                return (
                  <tr key={row.dishId}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{tx(row.name, lang)}</div>
                      <div style={{ fontSize: 11, color: 'var(--ink-secondary)' }}>
                        {row.checksCount} {lang === 'ru' ? 'чеков' : 'чек'}
                      </div>
                    </td>
                    <td>
                      <span className="pill">{cat ? tx(cat.name, lang) : row.categoryId}</span>
                    </td>
                    <td>
                      <strong>{row.paidQty}</strong>
                    </td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{row.compQty}</td>
                    <td>
                      <strong>{formatSom(row.revenue)}</strong>
                    </td>
                    <td>{formatSom(row.foodCost)}</td>
                    <td>
                      <strong>{formatSom(profit)}</strong>{' '}
                      <span style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                        ({marginPct}%)
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setSelectedDishStatsId(row.dishId)}
                      >
                        {lang === 'ru' ? 'Ингредиенты' : 'Азыктар'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(selectedDishRow)}
        onClose={() => setSelectedDishStatsId(null)}
        title={
          selectedDishRow
            ? `${tx(selectedDishRow.name, lang)} · ${lang === 'ru' ? 'Расход продуктов' : 'Азык чыгымы'}`
            : ''
        }
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setSelectedDishStatsId(null)}
          >
            {tx(UI.common.close, lang)}
          </button>
        }
      >
        {selectedDishRow && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="form-row-2">
              <div className="kpi-card">
                <div className="kpi-label">
                  {lang === 'ru' ? 'Всего порций (опл. + дом)' : 'Жалпы порция'}
                </div>
                <div className="kpi-value">{selectedDishRow.paidQty + selectedDishRow.compQty}</div>
                <div className="kpi-sub">
                  {selectedDishRow.paidQty} {lang === 'ru' ? 'опл.' : 'төл.'} +{' '}
                  {selectedDishRow.compQty} {lang === 'ru' ? 'дом' : 'үй'}
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">
                  {lang === 'ru' ? 'Выручка / Food Cost' : 'Киреше / Нарк'}
                </div>
                <div className="kpi-value">{formatSom(selectedDishRow.revenue)}</div>
                <div className="kpi-sub">Food Cost: {formatSom(selectedDishRow.foodCost)}</div>
              </div>
            </div>

            {recordedDishIngredients.length > 0 ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{lang === 'ru' ? 'Ингредиент (по чекам)' : 'Азык (чек боюнча)'}</th>
                      <th>{lang === 'ru' ? 'Факт списано' : 'Жалпы чыгым'}</th>
                      <th>{lang === 'ru' ? 'Стоимость' : 'Баасы'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recordedDishIngredients.map((ing) => (
                      <tr key={ing.key}>
                        <td style={{ fontWeight: 600 }}>{tx(ing.name, lang)}</td>
                        <td>
                          <strong>
                            {ing.qtyUsed} {tx(ing.unit, lang)}
                          </strong>
                        </td>
                        <td>{formatSom(ing.totalCost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : selectedDishTc ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{lang === 'ru' ? 'Ингредиент' : 'Азык'}</th>
                      <th>{lang === 'ru' ? 'На 1 порцию' : '1 порцияга'}</th>
                      <th>{lang === 'ru' ? 'Всего списано' : 'Жалпы чыгым'}</th>
                      <th>{lang === 'ru' ? 'Стоимость' : 'Баасы'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDishTc.ingredients.map((ing, idx) => {
                      const totalPortions = selectedDishRow.paidQty + selectedDishRow.compQty;
                      const totalQty = roundQty(ing.grossQty * totalPortions);
                      const totalCost = Math.round(totalQty * ing.costPerUnit);
                      return (
                        <tr key={`${ing.ingredientId}:${idx}`}>
                          <td style={{ fontWeight: 600 }}>{tx(ing.name, lang)}</td>
                          <td>
                            {ing.grossQty} {tx(ing.unit, lang)}
                          </td>
                          <td>
                            <strong>
                              {totalQty} {tx(ing.unit, lang)}
                            </strong>
                          </td>
                          <td>{formatSom(totalCost)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ color: 'var(--ink-secondary)', fontSize: 13 }}>
                {lang === 'ru'
                  ? 'Для этого блюда техкарта ещё не заполнена.'
                  : 'Бул тамак үчүн техкарта толтурула элек.'}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
