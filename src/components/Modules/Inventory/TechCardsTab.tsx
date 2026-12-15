import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { Modal } from '../../Layout/Modal';

export const TechCardsTab: React.FC<{ q: string }> = ({ q }) => {
  const {
    lang,
    ingredients,
    techCards,
    currentStaff,
    addTechCardIngredient,
    removeTechCardIngredient,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canManageStock = currentStaff.permissions.canManageInventory;

  const [selectedTcId, setSelectedTcId] = useState(techCards[0]?.id ?? '');
  const [ingModal, setIngModal] = useState(false);
  const [addIngId, setAddIngId] = useState(ingredients[0]?.id ?? '');
  const [addQty, setAddQty] = useState('0.05');

  const activeTc = techCards.find((t) => t.id === selectedTcId) ?? techCards[0];
  if (!activeTc) {
    return <div className="empty-state">{tx(UI.common.noData, lang)}</div>;
  }

  const effectiveAddIng = ingredients.find((i) => i.id === addIngId) ?? ingredients[0];
  const foodCost = activeTc.ingredients.reduce((sum, i) => sum + i.grossQty * i.costPerUnit, 0);
  const margin = activeTc.sellingPrice - foodCost;
  const fcPct = activeTc.sellingPrice > 0 ? Math.round((foodCost / activeTc.sellingPrice) * 100) : 0;

  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(addQty);
    if (!effectiveAddIng || !Number.isFinite(parsed) || parsed <= 0) return;
    addTechCardIngredient(activeTc.id, effectiveAddIng.id, parsed);
    setIngModal(false);
    notify(lang === 'ru' ? 'Ингредиент добавлен в техкарту' : 'Азык техкартага кошулду');
  };

  const filteredTcs = techCards.filter((t) => !q || tx(t.dishName, lang).toLowerCase().includes(q));

  const tcDetailsPane = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Себестоимость (Food Cost)' : 'Өздүк наркы'}</div>
          <div className="kpi-value">{formatSom(foodCost)}</div>
          <div className="kpi-sub">Food Cost: {fcPct}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Цена в меню' : 'Меню баасы'}</div>
          <div className="kpi-value">{formatSom(activeTc.sellingPrice)}</div>
          <div className="kpi-sub">
            {lang === 'ru' ? 'Выход' : 'Чыгышы'}: {activeTc.outputWeight}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Валовая маржа' : 'Маржа'}</div>
          <div className="kpi-value">{formatSom(margin)}</div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="toolbar-row">
          <strong style={{ fontSize: 14 }}>
            {lang === 'ru'
              ? 'Калькуляция ингредиентов (StoreHouse · автосписание с чеков)'
              : 'Ингредиенттер калькуляциясы'}
          </strong>
          {canManageStock && (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={ingredients.length === 0}
              onClick={() => setIngModal(true)}
            >
              <Plus size={14} />
              {lang === 'ru' ? 'Добавить ингредиент' : 'Азык кошуу'}
            </button>
          )}
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {activeTc.ingredients.map((ing, idx) => (
              <div
                key={`${ing.ingredientId}-${idx}`}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-surface-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 13.5 }}>{tx(ing.name, lang)}</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <strong>{formatSom(ing.grossQty * ing.costPerUnit)}</strong>
                    {canManageStock && (
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label={tx(UI.common.delete, lang)}
                        title={lang === 'ru' ? 'Убрать из ТТК' : 'Өчүрүү'}
                        onClick={() => {
                          removeTechCardIngredient(activeTc.id, idx);
                          notify(lang === 'ru' ? 'Ингредиент удалён из техкарты' : 'Азык ТТКдан өчүрүлдү');
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mobile-record-meta">
                  <span>
                    Брутто: {ing.grossQty} {tx(ing.unit, lang)}
                  </span>
                  <span>
                    Нетто: {ing.netQty} {tx(ing.unit, lang)}
                  </span>
                  <span>
                    {formatSom(ing.costPerUnit)}/{tx(ing.unit, lang)}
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
                  <th>{lang === 'ru' ? 'Сырьё / Продукт' : 'Азык'}</th>
                  <th>Брутто</th>
                  <th>Нетто</th>
                  <th>{lang === 'ru' ? 'Цена за ед.' : 'Бирдик баасы'}</th>
                  <th>{tx(UI.common.sum, lang)}</th>
                  {canManageStock && <th style={{ width: 48 }} />}
                </tr>
              </thead>
              <tbody>
                {activeTc.ingredients.map((ing, idx) => (
                  <tr key={`${ing.ingredientId}-${idx}`}>
                    <td style={{ fontWeight: 600 }}>{tx(ing.name, lang)}</td>
                    <td>
                      {ing.grossQty} {tx(ing.unit, lang)}
                    </td>
                    <td>
                      {ing.netQty} {tx(ing.unit, lang)}
                    </td>
                    <td>{formatSom(ing.costPerUnit)}</td>
                    <td>
                      <strong>{formatSom(ing.grossQty * ing.costPerUnit)}</strong>
                    </td>
                    {canManageStock && (
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          aria-label={tx(UI.common.delete, lang)}
                          title={lang === 'ru' ? 'Убрать из ТТК' : 'Өчүрүү'}
                          onClick={() => {
                            removeTechCardIngredient(activeTc.id, idx);
                            notify(lang === 'ru' ? 'Ингредиент удалён из техкарты' : 'Азык ТТКдан өчүрүлдү');
                          }}
                        >
                          <Trash2 size={12} />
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
    </div>
  );

  return (
    <div>
      {isMobile ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="hscroll-strip">
            {filteredTcs.map((tc) => (
              <button
                key={tc.id}
                type="button"
                className={`subnav-pill ${tc.id === activeTc.id ? 'active' : ''}`}
                style={{ border: '1px solid var(--border)' }}
                onClick={() => setSelectedTcId(tc.id)}
              >
                {tx(tc.dishName, lang)} ({tc.outputWeight})
              </button>
            ))}
          </div>
          {tcDetailsPane}
        </div>
      ) : (
        <div className="split-2">
          <div className="card" style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {filteredTcs.map((tc) => (
              <button
                key={tc.id}
                type="button"
                className={`rail-item ${tc.id === activeTc.id ? 'active' : ''}`}
                onClick={() => setSelectedTcId(tc.id)}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx(tc.dishName, lang)}</span>
                <span className="pill">{tc.outputWeight}</span>
              </button>
            ))}
          </div>
          {tcDetailsPane}
        </div>
      )}

      <Modal
        open={ingModal}
        onClose={() => setIngModal(false)}
        title={lang === 'ru' ? 'Добавить продукт в ТТК' : 'ТТКга азык кошуу'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setIngModal(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="tc-ing-form" className="btn btn-primary" disabled={!effectiveAddIng}>
              {tx(UI.common.add, lang)}
            </button>
          </>
        }
      >
        <form id="tc-ing-form" className="form-grid" onSubmit={handleAddIngredient}>
          <div className="field">
            <label>{lang === 'ru' ? 'Продукт со склада' : 'Кампадагы азык'}</label>
            <select
              className="select"
              value={effectiveAddIng?.id ?? ''}
              onChange={(e) => setAddIngId(e.target.value)}
            >
              {ingredients.map((i) => (
                <option key={i.id} value={i.id}>
                  {tx(i.name, lang)} ({formatSom(i.costPerUnit)}/{tx(i.unit, lang)})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Закладка брутто' : 'Брутто саны'}</label>
            <input
              className="input"
              type="number"
              min="0.001"
              step="any"
              required
              value={addQty}
              onChange={(e) => setAddQty(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
