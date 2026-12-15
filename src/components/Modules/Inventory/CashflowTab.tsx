import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Trash2, Wallet } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { ExpenseCategory, WarehouseZoneId } from '../../../types';
import { compareDateDesc } from '../../../utils/dateTime';
import { Modal } from '../../Layout/Modal';
import { FilterPillBar } from '../shared/FilterPillBar';

const ALL_WAREHOUSES: WarehouseZoneId[] = ['kitchen', 'bar', 'bakery', 'cold'];
const ALL_EXPENSE_CATS: ExpenseCategory[] = [
  'procurement',
  'bar_supply',
  'bakery_supply',
  'salary',
  'rent_utilities',
  'equipment',
  'marketing',
  'other',
];

export const CashflowTab: React.FC<{ q: string }> = ({ q }) => {
  const {
    lang,
    stockMovements,
    expenses,
    currentStaff,
    addExpenseEntry,
    deleteExpenseEntry,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canManageExpenses = currentStaff.permissions.canManageExpenses;
  const canViewFinancials = currentStaff.permissions.canViewFinancials;
  const showExpenses = canViewFinancials || canManageExpenses;

  const [cfDirection, setCfDirection] = useState<'all' | 'in' | 'out'>('all');
  const [cfWh, setCfWh] = useState<'all' | WarehouseZoneId>('all');
  const [cfDate, setCfDate] = useState<string>('all');

  const [expModal, setExpModal] = useState(false);
  const [expCat, setExpCat] = useState<ExpenseCategory>('procurement');
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expPay, setExpPay] = useState<'cash' | 'card' | 'transfer'>('cash');
  const [expRecipient, setExpRecipient] = useState('');
  const [expNote, setExpNote] = useState('');

  const uniqueDates = useMemo(
    () =>
      Array.from(new Set([...stockMovements.map((m) => m.date), ...expenses.map((ex) => ex.date)])).sort(
        compareDateDesc
      ),
    [stockMovements, expenses]
  );

  useEffect(() => {
    if (cfDate !== 'all' && !uniqueDates.includes(cfDate)) {
      setCfDate('all');
    }
  }, [cfDate, uniqueDates]);

  const dateFilteredMovements = useMemo(
    () => stockMovements.filter((m) => cfDate === 'all' || m.date === cfDate),
    [stockMovements, cfDate]
  );
  const dateFilteredExpenses = useMemo(
    () => expenses.filter((ex) => cfDate === 'all' || ex.date === cfDate),
    [expenses, cfDate]
  );

  const visibleMovements = dateFilteredMovements.filter((m) => {
    if (cfDirection !== 'all' && m.direction !== cfDirection) return false;
    if (cfWh !== 'all' && m.warehouseId !== cfWh) return false;
    if (!q) return true;
    return (
      tx(m.ingredientName, lang).toLowerCase().includes(q) ||
      (m.supplierName ?? '').toLowerCase().includes(q) ||
      (m.checkNumber ?? '').toLowerCase().includes(q) ||
      (m.dishName ? tx(m.dishName, lang) : '').toLowerCase().includes(q) ||
      m.actorName.toLowerCase().includes(q)
    );
  });

  const visibleExpenses = dateFilteredExpenses.filter((ex) => {
    if (!q) return true;
    return (
      tx(ex.title, lang).toLowerCase().includes(q) ||
      ex.supplierOrRecipient.toLowerCase().includes(q) ||
      tx(UI.expenseCategories[ex.category], lang).toLowerCase().includes(q) ||
      ex.actorName.toLowerCase().includes(q)
    );
  });

  const totalInCost = dateFilteredMovements
    .filter((m) => m.direction === 'in' && m.type !== 'transfer')
    .reduce((s, m) => s + m.totalCost, 0);
  const totalCheckDeductionCost = dateFilteredMovements
    .filter((m) => m.type === 'check_deduction')
    .reduce((s, m) => s + m.totalCost, 0);
  const totalWriteoffCost = dateFilteredMovements
    .filter((m) => m.type === 'writeoff')
    .reduce((s, m) => s + m.totalCost, 0);
  const totalExpensesMoney = dateFilteredExpenses.reduce((s, ex) => s + ex.amount, 0);

  const categoryTotals = ALL_EXPENSE_CATS.map((cat) => {
    const sum = dateFilteredExpenses
      .filter((ex) => ex.category === cat)
      .reduce((s, ex) => s + ex.amount, 0);
    return {
      cat,
      sum,
      pct: totalExpensesMoney > 0 ? Math.round((sum / totalExpensesMoney) * 100) : 0,
    };
  }).sort((a, b) => b.sum - a.sum);

  const payLabel = (m?: 'cash' | 'card' | 'transfer') =>
    m === 'card'
      ? tx(UI.paymentMethods.card, lang)
      : m === 'transfer'
      ? lang === 'ru'
        ? 'Перевод'
        : 'Которуу'
      : tx(UI.paymentMethods.cash, lang);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Math.round(Number(expAmount) || 0);
    if (!expTitle.trim() || amount <= 0) return;
    addExpenseEntry({
      category: expCat,
      title: { ru: expTitle.trim(), ky: expTitle.trim() },
      amount,
      paymentMethod: expPay,
      supplierOrRecipient:
        expRecipient.trim() || (lang === 'ru' ? 'Поставщик / Получатель' : 'Алуучу'),
      note: expNote.trim() || undefined,
    });
    setExpTitle('');
    setExpAmount('');
    setExpRecipient('');
    setExpNote('');
    setExpModal(false);
    notify(lang === 'ru' ? 'Расход зафиксирован в кассе и журнале' : 'Чыгым кассада катталды');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="toolbar-row">
        <FilterPillBar
          lang={lang}
          value={cfDate}
          onChange={setCfDate}
          options={[
            { id: 'all', label: { ru: 'Все даты', ky: 'Бардык күндөр' } },
            ...uniqueDates.map((d) => ({ id: d, label: d })),
          ]}
        />
        {canManageExpenses && (
          <button type="button" className="btn btn-primary" onClick={() => setExpModal(true)}>
            <Wallet size={15} />
            {lang === 'ru' ? 'Записать расход денег' : 'Чыгым жазуу'}
          </button>
        )}
      </div>

      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Приход товара (+)' : 'Товар кирими (+)'}</div>
          <div className="kpi-value">{formatSom(totalInCost)}</div>
          <div className="kpi-sub">
            {dateFilteredMovements.filter((m) => m.direction === 'in' && m.type !== 'transfer').length}{' '}
            {lang === 'ru' ? 'операций' : 'операция'}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Уход по чекам (−)' : 'Чек боюнча чыгым (−)'}</div>
          <div className="kpi-value">{formatSom(totalCheckDeductionCost)}</div>
          <div className="kpi-sub">
            {dateFilteredMovements.filter((m) => m.type === 'check_deduction').length}{' '}
            {lang === 'ru' ? 'списаний блюд' : 'тамак'}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Порча / списания' : 'Эсептен чыгаруу'}</div>
          <div className="kpi-value">{formatSom(totalWriteoffCost)}</div>
          <div className="kpi-sub">
            {dateFilteredMovements.filter((m) => m.type === 'writeoff').length}{' '}
            {lang === 'ru' ? 'актов' : 'акт'}
          </div>
        </div>
        {showExpenses && (
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Потрачено денег (итого)' : 'Кеткен акча (жалпы)'}</div>
            <div className="kpi-value">{formatSom(totalExpensesMoney)}</div>
            <div className="kpi-sub">
              {dateFilteredExpenses.length} {lang === 'ru' ? 'платежей' : 'төлөм'}
            </div>
          </div>
        )}
      </div>

      {showExpenses && (
        <div className="card card-pad">
          <div className="toolbar-row" style={{ marginBottom: 10 }}>
            <strong style={{ fontSize: 14.5 }}>
              {lang === 'ru' ? 'На что тратятся деньги (структура расходов)' : 'Акча эмнеге жумшалды'}
            </strong>
            <span className="pill">{formatSom(totalExpensesMoney)}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {categoryTotals
              .filter((row) => row.sum > 0)
              .map((row) => (
                <div key={row.cat} className="expense-bar-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ fontWeight: 600 }}>{tx(UI.expenseCategories[row.cat], lang)}</span>
                    <span>
                      <strong>{formatSom(row.sum)}</strong>{' '}
                      <span style={{ color: 'var(--ink-secondary)' }}>({row.pct}%)</span>
                    </span>
                  </div>
                  <div
                    style={{
                      height: 6,
                      borderRadius: 99,
                      background: 'var(--bg-surface-soft)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.max(4, row.pct)}%`,
                        height: '100%',
                        background: 'var(--ink-primary)',
                        borderRadius: 99,
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>

          {isMobile ? (
            <div className="mobile-record-list">
              {visibleExpenses.map((ex) => (
                <div key={ex.id} className="mobile-record-card">
                  <div className="mobile-record-head">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{tx(ex.title, lang)}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                        {tx(UI.expenseCategories[ex.category], lang)} · {ex.supplierOrRecipient}
                      </div>
                    </div>
                    <strong>{formatSom(ex.amount)}</strong>
                  </div>
                  <div className="mobile-record-meta">
                    <span>
                      {ex.date} {ex.time}
                    </span>
                    <span>
                      {payLabel(ex.paymentMethod)} · {ex.actorName}
                    </span>
                  </div>
                  {canManageExpenses && (
                    <div className="mobile-record-foot">
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          deleteExpenseEntry(ex.id);
                          notify(lang === 'ru' ? 'Запись расхода удалена' : 'Чыгым өчүрүлдү');
                        }}
                      >
                        <Trash2 size={12} /> {tx(UI.common.delete, lang)}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{lang === 'ru' ? 'Дата / Время' : 'Убактысы'}</th>
                    <th>{lang === 'ru' ? 'Статья расхода' : 'Чыгым беренеси'}</th>
                    <th>{lang === 'ru' ? 'Назначение' : 'Максаты'}</th>
                    <th>{lang === 'ru' ? 'Кому / Поставщик' : 'Алуучу'}</th>
                    <th>{lang === 'ru' ? 'Оплата' : 'Төлөм'}</th>
                    <th>{tx(UI.common.sum, lang)}</th>
                    <th>{lang === 'ru' ? 'Оформил' : 'Киргизди'}</th>
                    {canManageExpenses && <th />}
                  </tr>
                </thead>
                <tbody>
                  {visibleExpenses.map((ex) => (
                    <tr key={ex.id}>
                      <td style={{ color: 'var(--ink-secondary)', whiteSpace: 'nowrap' }}>
                        {ex.date} {ex.time}
                      </td>
                      <td>
                        <span className="pill">{tx(UI.expenseCategories[ex.category], lang)}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{tx(ex.title, lang)}</div>
                        {ex.note && (
                          <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{ex.note}</div>
                        )}
                      </td>
                      <td>{ex.supplierOrRecipient}</td>
                      <td>{payLabel(ex.paymentMethod)}</td>
                      <td>
                        <strong>{formatSom(ex.amount)}</strong>
                      </td>
                      <td style={{ color: 'var(--ink-secondary)' }}>{ex.actorName}</td>
                      {canManageExpenses && (
                        <td>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={tx(UI.common.delete, lang)}
                            title={tx(UI.common.delete, lang)}
                            onClick={() => {
                              deleteExpenseEntry(ex.id);
                              notify(lang === 'ru' ? 'Запись расхода удалена' : 'Чыгым өчүрүлдү');
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Stock Movements In / Out Ledger */}
      <div className="card card-pad">
        <div className="toolbar-row" style={{ marginBottom: 10 }}>
          <strong style={{ fontSize: 14.5 }}>
            {lang === 'ru' ? 'Приход и уход товара по складам (движение позиций)' : 'Товардын кирими жана чыгымы'}
          </strong>
          <FilterPillBar
            lang={lang}
            value={cfDirection}
            onChange={setCfDirection}
            options={[
              { id: 'all', label: UI.common.all },
              { id: 'in', label: { ru: 'Приход (+)', ky: 'Кирим (+)' }, icon: <ArrowDownLeft size={12} /> },
              { id: 'out', label: { ru: 'Уход (−)', ky: 'Чыгым (−)' }, icon: <ArrowUpRight size={12} /> },
            ]}
          />
        </div>

        <FilterPillBar
          lang={lang}
          value={cfWh}
          onChange={setCfWh}
          style={{ marginBottom: 10 }}
          options={[
            { id: 'all', label: { ru: 'Все склады', ky: 'Бардык кампа' } },
            ...ALL_WAREHOUSES.map((wz) => ({ id: wz, label: UI.warehouseZones[wz] })),
          ]}
        />

        {isMobile ? (
          <div className="mobile-record-list">
            {visibleMovements.map((m) => (
              <div key={m.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{tx(m.ingredientName, lang)}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                      {tx(UI.docTypes[m.type], lang)} · {tx(UI.warehouseZones[m.warehouseId], lang)}
                    </div>
                  </div>
                  <span
                    className={
                      m.direction === 'in'
                        ? 'movement-in'
                        : m.direction === 'out'
                        ? 'movement-out'
                        : ''
                    }
                    style={m.direction === 'neutral' ? { fontWeight: 700 } : undefined}
                  >
                    {m.qtyDelta > 0 ? `+${m.qtyDelta}` : m.qtyDelta} {tx(m.unit, lang)}
                  </span>
                </div>
                <div className="mobile-record-meta">
                  <span>
                    {m.stockBefore} → {m.stockAfter} {tx(m.unit, lang)}
                  </span>
                  <strong>{formatSom(m.totalCost)}</strong>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                  {m.date} {m.time} ·{' '}
                  {m.checkNumber
                    ? `Чек ${m.checkNumber}`
                    : m.supplierName ?? (m.note ? tx(m.note, lang) : m.actorName)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{tx(UI.common.time, lang)}</th>
                  <th>{lang === 'ru' ? 'Операция' : 'Операция'}</th>
                  <th>{lang === 'ru' ? 'Товар / Ингредиент' : 'Товар'}</th>
                  <th>{lang === 'ru' ? 'Склад' : 'Кампа'}</th>
                  <th>{lang === 'ru' ? 'Было → Δ → Стало' : 'Мурда → Δ → Азыр'}</th>
                  <th>{tx(UI.common.sum, lang)}</th>
                  <th>{lang === 'ru' ? 'Чек / Блюдо / Поставщик' : 'Булагы'}</th>
                  <th>{lang === 'ru' ? 'Кто провёл' : 'Ким'}</th>
                </tr>
              </thead>
              <tbody>
                {visibleMovements.map((m) => (
                  <tr key={m.id}>
                    <td style={{ color: 'var(--ink-secondary)', whiteSpace: 'nowrap' }}>
                      {m.date} {m.time}
                    </td>
                    <td>
                      <span className="pill">{tx(UI.docTypes[m.type], lang)}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{tx(m.ingredientName, lang)}</td>
                    <td>{tx(UI.warehouseZones[m.warehouseId], lang)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ color: 'var(--ink-secondary)' }}>{m.stockBefore}</span>{' '}
                      <span
                        className={
                          m.direction === 'in'
                            ? 'movement-in'
                            : m.direction === 'out'
                            ? 'movement-out'
                            : ''
                        }
                        style={m.direction === 'neutral' ? { fontWeight: 700 } : undefined}
                      >
                        ({m.qtyDelta > 0 ? `+${m.qtyDelta}` : m.qtyDelta})
                      </span>{' '}
                      → <strong>{m.stockAfter}</strong> {tx(m.unit, lang)}
                    </td>
                    <td>
                      <strong>{formatSom(m.totalCost)}</strong>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                      {m.checkNumber ? (
                        <span>
                          <strong>Чек {m.checkNumber}</strong>
                          {m.dishName ? ` · ${tx(m.dishName, lang)}` : ''}
                        </span>
                      ) : m.supplierName ? (
                        <span>{m.supplierName}</span>
                      ) : m.note ? (
                        tx(m.note, lang)
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{m.actorName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      <Modal
        open={expModal}
        onClose={() => setExpModal(false)}
        title={lang === 'ru' ? 'Новый расход ресторана' : 'Жаңы чыгым'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setExpModal(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="exp-add-form" className="btn btn-primary">
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        <form id="exp-add-form" className="form-grid" onSubmit={handleAddExpense}>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Статья расхода' : 'Берене'}</label>
              <select
                className="select"
                value={expCat}
                onChange={(e) => setExpCat(e.target.value as ExpenseCategory)}
              >
                {ALL_EXPENSE_CATS.map((cat) => (
                  <option key={cat} value={cat}>
                    {tx(UI.expenseCategories[cat], lang)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Способ оплаты' : 'Төлөм'}</label>
              <select
                className="select"
                value={expPay}
                onChange={(e) => setExpPay(e.target.value as 'cash' | 'card' | 'transfer')}
              >
                <option value="cash">{tx(UI.paymentMethods.cash, lang)}</option>
                <option value="card">{tx(UI.paymentMethods.card, lang)}</option>
                <option value="transfer">{lang === 'ru' ? 'Перевод / Безнал' : 'Которуу'}</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'На что потрачены деньги' : 'Эмнеге жумшалды'}</label>
            <input
              className="input"
              required
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              placeholder={
                lang === 'ru'
                  ? 'Закуп говядины / Аванс поварам / Хозтовары'
                  : 'Аталышы'
              }
            />
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Сумма (сом)' : 'Сумма (сом)'}</label>
              <input
                className="input"
                type="number"
                min={1}
                required
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
              />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Кому / Поставщик' : 'Алуучу'}</label>
              <input
                className="input"
                value={expRecipient}
                onChange={(e) => setExpRecipient(e.target.value)}
                placeholder={lang === 'ru' ? 'ОсОО / Сотрудник / Сервис' : 'Алуучу'}
              />
            </div>
          </div>
          <div className="field">
            <label>{tx(UI.common.comment, lang)}</label>
            <input className="input" value={expNote} onChange={(e) => setExpNote(e.target.value)} />
          </div>
        </form>
      </Modal>
    </div>
  );
};
