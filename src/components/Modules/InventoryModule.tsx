import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Minus,
  Pencil,
  Phone,
  Plus,
  ShoppingCart,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { IngredientStock, StockDocType, WarehouseZoneId } from '../../types';
import { Modal } from '../Layout/Modal';

type StockOpMode = 'receipt' | 'writeoff' | 'production' | 'inventory' | 'transfer';

const WAREHOUSE_CODES: Record<WarehouseZoneId, string> = {
  kitchen: 'ПР',
  bar: 'БР',
  bakery: 'ВП',
  cold: 'ХК',
};

const ALL_WAREHOUSES: WarehouseZoneId[] = ['kitchen', 'bar', 'bakery', 'cold'];

export const InventoryModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    ingredients,
    techCards,
    stockDocs,
    suppliers,
    currentStaff,
    activeBakeryOperator,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    adjustIngredientStock,
    transferIngredientWarehouse,
    addTechCardIngredient,
    removeTechCardIngredient,
    addStockDocument,
    toggleStockDocStatus,
    addSupplier,
    orderFromSupplier,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canManageStock = currentStaff.permissions.canManageInventory;
  const actorName =
    currentStaff.roleKey === 'bakery_cook' ? activeBakeryOperator : currentStaff.name;

  const [selectedTcId, setSelectedTcId] = useState(techCards[0]?.id ?? '');
  const [ingModal, setIngModal] = useState(false);
  const [addIngId, setAddIngId] = useState(ingredients[0]?.id ?? '');
  const [addQty, setAddQty] = useState('0.05');

  // Stock filters (Bar, Bakery, Kitchen, Cold)
  const [whFilter, setWhFilter] = useState<'all' | WarehouseZoneId>('all');

  // Create / Edit Ingredient Modal
  const [itemModal, setItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<IngredientStock | null>(null);
  const [itemCode, setItemCode] = useState('');
  const [itemNameRu, setItemNameRu] = useState('');
  const [itemNameKy, setItemNameKy] = useState('');
  const [itemWhId, setItemWhId] = useState<WarehouseZoneId>('kitchen');
  const [itemUnit, setItemUnit] = useState('кг');
  const [itemInStock, setItemInStock] = useState('10');
  const [itemMinStock, setItemMinStock] = useState('3');
  const [itemCost, setItemCost] = useState('250');

  // Manual Stock Operation Modal (Receipt / Writeoff / Production / Inventory / Transfer)
  const [opModal, setOpModal] = useState(false);
  const [opMode, setOpMode] = useState<StockOpMode>('receipt');
  const [opIngId, setOpIngId] = useState(ingredients[0]?.id ?? '');
  const [opQty, setOpQty] = useState('5');
  const [opTargetWh, setOpTargetWh] = useState<WarehouseZoneId>('bar');
  const [opNote, setOpNote] = useState('');

  // Stock Docs filter & modal
  const [docTypeFilter, setDocTypeFilter] = useState<'all' | StockDocType>('all');
  const [docModal, setDocModal] = useState(false);
  const [docType, setDocType] = useState<StockDocType>('receipt');
  const [docWh, setDocWh] = useState('Склад выпечки');
  const [docCount, setDocCount] = useState('6');
  const [docSum, setDocSum] = useState('24000');
  const [docNote, setDocNote] = useState('');

  const [supModal, setSupModal] = useState(false);
  const [spName, setSpName] = useState('');
  const [spCat, setSpCat] = useState('');
  const [spContact, setSpContact] = useState('');
  const [spPhone, setSpPhone] = useState('+996 555 ');
  const [spDays, setSpDays] = useState('Пн, Чт');

  const q = searchQuery.trim().toLowerCase();

  const getQuickStep = (ing: IngredientStock): number => {
    const unitRu = tx(ing.unit, 'ru').toLowerCase();
    return unitRu.includes('шт') || unitRu.includes('даана') ? 1 : 0.5;
  };

  const openCreateItem = () => {
    const defaultWh: WarehouseZoneId = whFilter === 'all' ? 'kitchen' : whFilter;
    const prefix = WAREHOUSE_CODES[defaultWh];
    const whCount = ingredients.filter((i) => i.warehouseId === defaultWh).length;
    setEditingItem(null);
    setItemCode(`${prefix}-${String(whCount + 1).padStart(2, '0')}`);
    setItemNameRu('');
    setItemNameKy('');
    setItemWhId(defaultWh);
    setItemUnit(defaultWh === 'bakery' ? 'шт.' : defaultWh === 'bar' ? 'л' : 'кг');
    setItemInStock('10');
    setItemMinStock('3');
    setItemCost('250');
    setItemModal(true);
  };

  const openEditItem = (item: IngredientStock) => {
    setEditingItem(item);
    setItemCode(item.code);
    setItemNameRu(tx(item.name, 'ru'));
    setItemNameKy(tx(item.name, 'ky'));
    setItemWhId(item.warehouseId);
    setItemUnit(tx(item.unit, 'ru'));
    setItemInStock(String(item.inStock));
    setItemMinStock(String(item.minStock));
    setItemCost(String(item.costPerUnit));
    setItemModal(true);
  };

  const openStockOp = (ing?: IngredientStock, mode: StockOpMode = 'receipt') => {
    const target = ing ?? ingredients[0];
    if (!target) return;
    setOpIngId(target.id);
    setOpMode(mode);
    setOpQty(mode === 'inventory' ? String(target.inStock) : String(getQuickStep(target) === 1 ? 10 : 1));
    const altWh = ALL_WAREHOUSES.find((w) => w !== target.warehouseId) ?? 'bar';
    setOpTargetWh(altWh);
    setOpNote('');
    setOpModal(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemNameRu.trim()) return;
    const unitStr = itemUnit.trim() || 'кг';
    const unitLText =
      unitStr === 'шт.'
        ? { ru: 'шт.', ky: 'даана' }
        : { ru: unitStr, ky: unitStr };
    const payload: Omit<IngredientStock, 'id'> = {
      code: itemCode.trim() || `${WAREHOUSE_CODES[itemWhId]}-${ingredients.length + 1}`,
      name: { ru: itemNameRu.trim(), ky: itemNameKy.trim() || itemNameRu.trim() },
      unit: unitLText,
      inStock: Math.max(0, Number(itemInStock) || 0),
      minStock: Math.max(0, Number(itemMinStock) || 0),
      costPerUnit: Math.max(0, Number(itemCost) || 0),
      warehouseId: itemWhId,
      warehouse: UI.warehouseZones[itemWhId],
    };

    if (editingItem) {
      updateIngredient(editingItem.id, payload);
      notify(
        lang === 'ru'
          ? `Позиция «${itemNameRu.trim()}» обновлена`
          : `«${itemNameRu.trim()}» жаңыртылды`
      );
    } else {
      addIngredient(payload);
      notify(
        lang === 'ru'
          ? `Позиция «${itemNameRu.trim()}» добавлена на ${tx(UI.warehouseZones[itemWhId], 'ru')}`
          : `«${itemNameRu.trim()}» кампага кошулду`
      );
    }
    setItemModal(false);
  };

  const handleOpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = ingredients.find((i) => i.id === opIngId);
    if (!target) return;
    const qty = Math.max(0, Number(opQty) || 0);

    if (opMode === 'transfer') {
      if (qty <= 0 || opTargetWh === target.warehouseId) return;
      transferIngredientWarehouse({
        ingredientId: target.id,
        targetWarehouseId: opTargetWh,
        quantity: qty,
        note: opNote.trim() || undefined,
      });
      notify(
        lang === 'ru'
          ? `Перемещено: ${tx(target.name, 'ru')} (${Math.min(qty, target.inStock)} ${tx(target.unit, 'ru')}) → ${tx(UI.warehouseZones[opTargetWh], 'ru')}`
          : `Которулду → ${tx(UI.warehouseZones[opTargetWh], 'ky')}`
      );
    } else {
      if (opMode !== 'inventory' && qty <= 0) return;
      adjustIngredientStock({
        ingredientId: target.id,
        mode: opMode,
        quantity: qty,
        note: opNote.trim() || undefined,
      });
      notify(
        lang === 'ru'
          ? `${tx(UI.docTypes[opMode], 'ru')}: ${tx(target.name, 'ru')} проведено`
          : `${tx(UI.docTypes[opMode], 'ky')}: ${tx(target.name, 'ky')} өткөрүлдү`
      );
    }
    setOpModal(false);
  };

  if (activeTab === 'techcards') {
    const activeTc = techCards.find((t) => t.id === selectedTcId) ?? techCards[0];
    const foodCost = activeTc.ingredients.reduce((sum, i) => sum + i.grossQty * i.costPerUnit, 0);
    const margin = activeTc.sellingPrice - foodCost;
    const fcPct = activeTc.sellingPrice > 0 ? Math.round((foodCost / activeTc.sellingPrice) * 100) : 0;

    const handleAddIngredient = (e: React.FormEvent) => {
      e.preventDefault();
      addTechCardIngredient(activeTc.id, addIngId, Number(addQty) || 0.05);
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
            <div className="kpi-sub">{lang === 'ru' ? 'Выход' : 'Чыгышы'}: {activeTc.outputWeight}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Валовая маржа' : 'Маржа'}</div>
            <div className="kpi-value">{formatSom(margin)}</div>
          </div>
        </div>

        <div className="card card-pad">
          <div className="toolbar-row">
            <strong style={{ fontSize: 14 }}>
              {lang === 'ru' ? 'Калькуляция ингредиентов (StoreHouse · автосписание с чеков)' : 'Ингредиенттер калькуляциясы'}
            </strong>
            {canManageStock && (
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setIngModal(true)}>
                <Plus size={14} />
                {lang === 'ru' ? 'Добавить ингредиент' : 'Азык кошуу'}
              </button>
            )}
          </div>
          {isMobile ? (
            <div className="mobile-record-list">
              {activeTc.ingredients.map((ing, idx) => (
                <div
                  key={idx}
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
                    <span>{lang === 'ru' ? 'Брутто' : 'Брутто'}: {ing.grossQty} {tx(ing.unit, lang)}</span>
                    <span>{lang === 'ru' ? 'Нетто' : 'Нетто'}: {ing.netQty} {tx(ing.unit, lang)}</span>
                    <span>{formatSom(ing.costPerUnit)}/{tx(ing.unit, lang)}</span>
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
                    <th>{lang === 'ru' ? 'Брутто' : 'Брутто'}</th>
                    <th>{lang === 'ru' ? 'Нетто' : 'Нетто'}</th>
                    <th>{lang === 'ru' ? 'Цена за ед.' : 'Бирдик баасы'}</th>
                    <th>{tx(UI.common.sum, lang)}</th>
                    {canManageStock && <th style={{ width: 48 }} />}
                  </tr>
                </thead>
                <tbody>
                  {activeTc.ingredients.map((ing, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600 }}>{tx(ing.name, lang)}</td>
                      <td>{ing.grossQty} {tx(ing.unit, lang)}</td>
                      <td>{ing.netQty} {tx(ing.unit, lang)}</td>
                      <td>{formatSom(ing.costPerUnit)}</td>
                      <td><strong>{formatSom(ing.grossQty * ing.costPerUnit)}</strong></td>
                      {canManageStock && (
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-icon"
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
              <button type="button" className="btn" onClick={() => setIngModal(false)}>{tx(UI.common.cancel, lang)}</button>
              <button type="submit" form="tc-ing-form" className="btn btn-primary">{tx(UI.common.add, lang)}</button>
            </>
          }
        >
          <form id="tc-ing-form" className="form-grid" onSubmit={handleAddIngredient}>
            <div className="field">
              <label>{lang === 'ru' ? 'Продукт со склада' : 'Кампадагы азык'}</label>
              <select className="select" value={addIngId} onChange={(e) => setAddIngId(e.target.value)}>
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>{tx(i.name, lang)} ({formatSom(i.costPerUnit)}/{tx(i.unit, lang)})</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Закладка брутто' : 'Брутто саны'}</label>
              <input className="input" type="number" step="0.01" value={addQty} onChange={(e) => setAddQty(e.target.value)} />
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Dedicated Warehouses: Bar, Bakery, Kitchen, Cold (Full Manual Control)
  if (activeTab === 'stocks') {
    const filtered = ingredients.filter(
      (i) =>
        (whFilter === 'all' || i.warehouseId === whFilter) &&
        (!q || tx(i.name, lang).toLowerCase().includes(q) || i.code.toLowerCase().includes(q))
    );

    const barItems = ingredients.filter((i) => i.warehouseId === 'bar');
    const bakeryItems = ingredients.filter((i) => i.warehouseId === 'bakery');
    const lowStockCount = ingredients.filter((i) => i.inStock < i.minStock).length;
    const filteredValue = filtered.reduce((s, it) => s + it.inStock * it.costPerUnit, 0);
    const barValue = barItems.reduce((s, it) => s + it.inStock * it.costPerUnit, 0);
    const bakeryValue = bakeryItems.reduce((s, it) => s + it.inStock * it.costPerUnit, 0);

    const selectedOpItem = ingredients.find((i) => i.id === opIngId) ?? ingredients[0];
    const opQtyNum = Math.max(0, Number(opQty) || 0);
    const previewNextStock = selectedOpItem
      ? opMode === 'receipt' || opMode === 'production'
        ? Number((selectedOpItem.inStock + opQtyNum).toFixed(3))
        : opMode === 'writeoff' || opMode === 'transfer'
        ? Math.max(0, Number((selectedOpItem.inStock - opQtyNum).toFixed(3)))
        : Number(opQtyNum.toFixed(3))
      : 0;
    const opDisabled =
      !selectedOpItem ||
      (opMode !== 'inventory' && opQtyNum <= 0) ||
      (opMode === 'transfer' && (opTargetWh === selectedOpItem.warehouseId || selectedOpItem.inStock <= 0));

    return (
      <div>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Склад бара' : 'Бар кампасы'}</div>
            <div className="kpi-value">{barItems.length}</div>
            <div className="kpi-sub">{formatSom(barValue)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Склад выпечки' : 'Наабайкана кампасы'}</div>
            <div className="kpi-value">{bakeryItems.length}</div>
            <div className="kpi-sub">{formatSom(bakeryValue)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Ниже минимума' : 'Аз калды'}</div>
            <div className="kpi-value">{lowStockCount}</div>
            <div className="kpi-sub">{lang === 'ru' ? 'требует закупа' : 'сатып алуу керек'}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Стоимость остатков' : 'Калдык баасы'}</div>
            <div className="kpi-value">{formatSom(filteredValue)}</div>
            <div className="kpi-sub">{filtered.length} {lang === 'ru' ? 'поз.' : 'поз.'}</div>
          </div>
        </div>

        <div className="toolbar-row">
          <div className={isMobile ? 'hscroll-strip' : ''} style={isMobile ? undefined : { display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`subnav-pill ${whFilter === 'all' ? 'active' : ''}`}
              style={{ border: '1px solid var(--border)' }}
              onClick={() => setWhFilter('all')}
            >
              {tx(UI.common.all, lang)} ({ingredients.length})
            </button>
            {ALL_WAREHOUSES.map((wz) => (
              <button
                key={wz}
                type="button"
                className={`subnav-pill ${whFilter === wz ? 'active' : ''}`}
                style={{ border: '1px solid var(--border)' }}
                onClick={() => setWhFilter(wz)}
              >
                {tx(UI.warehouseZones[wz], lang)}
              </button>
            ))}
          </div>

          {canManageStock ? (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm"
                disabled={ingredients.length === 0}
                onClick={() => openStockOp(filtered[0] ?? ingredients[0], 'receipt')}
              >
                <SlidersHorizontal size={14} />
                {lang === 'ru' ? 'Операция со складом' : 'Кампа операциясы'}
              </button>
              <button type="button" className="btn btn-sm btn-primary" onClick={openCreateItem}>
                <Plus size={14} />
                {lang === 'ru' ? 'Добавить позицию' : 'Азык кошуу'}
              </button>
            </div>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
              {lang === 'ru' ? 'Режим просмотра: управление складом ограничено вашей ролью.' : 'Көрүү режими гана.'}
            </span>
          )}
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {filtered.map((i) => {
              const low = i.inStock < i.minStock;
              const step = getQuickStep(i);
              return (
                <div key={i.id} className="mobile-record-card">
                  <div className="mobile-record-head">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                        <span className="pill">{i.code}</span>
                        <span className="pill">{tx(i.warehouse, lang)}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{tx(i.name, lang)}</div>
                    </div>
                    <span className={`pill ${low ? 'pill-dark' : ''}`}>
                      {low ? (lang === 'ru' ? 'Требует закупа' : 'Сатып алуу керек') : (lang === 'ru' ? 'В норме' : 'Жетиштүү')}
                    </span>
                  </div>
                  <div className="mobile-record-foot">
                    <span style={{ fontSize: 12.5 }}>
                      {lang === 'ru' ? 'Остаток' : 'Калдык'}: <strong>{i.inStock} {tx(i.unit, lang)}</strong>{' '}
                      <span style={{ color: 'var(--ink-muted)' }}>(мин. {i.minStock})</span>
                    </span>
                    <strong>{formatSom(i.costPerUnit)}</strong>
                  </div>
                  {canManageStock && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, paddingTop: 8, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          disabled={i.inStock <= 0}
                          title={`-${step} ${tx(i.unit, lang)}`}
                          onClick={() => {
                            adjustIngredientStock({ ingredientId: i.id, mode: 'writeoff', quantity: step, note: 'Быстрое списание' });
                            notify(`${tx(i.name, lang)}: -${step} ${tx(i.unit, lang)}`);
                          }}
                        >
                          <Minus size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          title={`+${step} ${tx(i.unit, lang)}`}
                          onClick={() => {
                            adjustIngredientStock({ ingredientId: i.id, mode: 'receipt', quantity: step, note: 'Быстрый приход' });
                            notify(`${tx(i.name, lang)}: +${step} ${tx(i.unit, lang)}`);
                          }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-sm" onClick={() => openStockOp(i, 'receipt')}>
                          <SlidersHorizontal size={12} /> {lang === 'ru' ? 'Движение' : 'Операция'}
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => openEditItem(i)}>
                          <Pencil size={12} />
                        </button>
                      </div>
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
                  <th>{lang === 'ru' ? 'Код' : 'Код'}</th>
                  <th>{lang === 'ru' ? 'Продукт / Партия' : 'Азык / Партия'}</th>
                  <th>{lang === 'ru' ? 'Склад' : 'Кампа'}</th>
                  <th>{lang === 'ru' ? 'Остаток' : 'Калдык'}</th>
                  <th>{lang === 'ru' ? 'Мин. запас' : 'Мин. чек'}</th>
                  <th>{lang === 'ru' ? 'Учётная цена' : 'Баасы'}</th>
                  <th>{tx(UI.common.status, lang)}</th>
                  {canManageStock && <th>{tx(UI.common.actions, lang)}</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => {
                  const low = i.inStock < i.minStock;
                  const step = getQuickStep(i);
                  return (
                    <tr key={i.id}>
                      <td><span className="pill">{i.code}</span></td>
                      <td style={{ fontWeight: 600 }}>{tx(i.name, lang)}</td>
                      <td>{tx(i.warehouse, lang)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {canManageStock && (
                            <button
                              type="button"
                              className="btn btn-sm btn-icon"
                              disabled={i.inStock <= 0}
                              title={`${lang === 'ru' ? 'Списать' : 'Алуу'} -${step} ${tx(i.unit, lang)}`}
                              onClick={() => {
                                adjustIngredientStock({ ingredientId: i.id, mode: 'writeoff', quantity: step, note: 'Быстрое списание' });
                                notify(`${tx(i.name, lang)}: -${step} ${tx(i.unit, lang)}`);
                              }}
                            >
                              <Minus size={11} />
                            </button>
                          )}
                          <strong style={{ minWidth: 64, textAlign: canManageStock ? 'center' : 'left' }}>
                            {i.inStock} {tx(i.unit, lang)}
                          </strong>
                          {canManageStock && (
                            <button
                              type="button"
                              className="btn btn-sm btn-icon"
                              title={`${lang === 'ru' ? 'Добавить' : 'Кошуу'} +${step} ${tx(i.unit, lang)}`}
                              onClick={() => {
                                adjustIngredientStock({ ingredientId: i.id, mode: 'receipt', quantity: step, note: 'Быстрый приход' });
                                notify(`${tx(i.name, lang)}: +${step} ${tx(i.unit, lang)}`);
                              }}
                            >
                              <Plus size={11} />
                            </button>
                          )}
                        </div>
                      </td>
                      <td>{i.minStock} {tx(i.unit, lang)}</td>
                      <td>{formatSom(i.costPerUnit)}</td>
                      <td>
                        <span className={`pill ${low ? 'pill-dark' : ''}`}>
                          {low ? (lang === 'ru' ? 'Требует закупа' : 'Сатып алуу керек') : (lang === 'ru' ? 'В норме' : 'Жетиштүү')}
                        </span>
                      </td>
                      {canManageStock && (
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button
                              type="button"
                              className="btn btn-sm"
                              title={lang === 'ru' ? 'Приход / Списание / Инвентаризация / Перемещение' : 'Кампа операциясы'}
                              onClick={() => openStockOp(i, 'receipt')}
                            >
                              <SlidersHorizontal size={12} />
                              {lang === 'ru' ? 'Упр.' : 'Башк.'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-icon"
                              title={lang === 'ru' ? 'Переместить на другой склад' : 'Башка кампага которуу'}
                              onClick={() => openStockOp(i, 'transfer')}
                            >
                              <ArrowRightLeft size={12} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-icon"
                              title={lang === 'ru' ? 'Редактировать позицию' : 'Өзгөртүү'}
                              onClick={() => openEditItem(i)}
                            >
                              <Pencil size={12} />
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

        {/* Create / Edit Warehouse Item Modal */}
        <Modal
          open={itemModal}
          onClose={() => setItemModal(false)}
          title={
            editingItem
              ? `${lang === 'ru' ? 'Редактировать позицию склада' : 'Кампа азыгын өзгөртүү'} · ${editingItem.code}`
              : lang === 'ru'
              ? 'Новая позиция на складе'
              : 'Кампага жаңы азык'
          }
          footer={
            <>
              {editingItem && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    deleteIngredient(editingItem.id);
                    setItemModal(false);
                    notify(lang === 'ru' ? 'Позиция удалена со склада' : 'Азык кампадан өчүрүлдү');
                  }}
                >
                  <Trash2 size={14} />
                  {lang === 'ru' ? 'Удалить' : 'Өчүрүү'}
                </button>
              )}
              <button type="button" className="btn" onClick={() => setItemModal(false)}>
                {tx(UI.common.cancel, lang)}
              </button>
              <button type="submit" form="stock-item-form" className="btn btn-primary">
                {tx(UI.common.save, lang)}
              </button>
            </>
          }
        >
          <form id="stock-item-form" className="form-grid" onSubmit={handleSaveItem}>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Код SKU' : 'SKU коду'}</label>
                <input className="input" value={itemCode} onChange={(e) => setItemCode(e.target.value)} required />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Склад (зона)' : 'Кампа'}</label>
                <select
                  className="select"
                  value={itemWhId}
                  onChange={(e) => setItemWhId(e.target.value as WarehouseZoneId)}
                >
                  {ALL_WAREHOUSES.map((wz) => (
                    <option key={wz} value={wz}>{tx(UI.warehouseZones[wz], lang)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Название (RU)' : 'Аталышы (RU)'}</label>
                <input
                  className="input"
                  required
                  value={itemNameRu}
                  onChange={(e) => setItemNameRu(e.target.value)}
                  placeholder="Молоко 3.2%"
                />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Название (КЫР)' : 'Аталышы (КЫР)'}</label>
                <input
                  className="input"
                  value={itemNameKy}
                  onChange={(e) => setItemNameKy(e.target.value)}
                  placeholder="Сүт 3.2%"
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Ед. измерения' : 'Өлчөм бирдиги'}</label>
                <select className="select" value={itemUnit} onChange={(e) => setItemUnit(e.target.value)}>
                  <option value="кг">кг</option>
                  <option value="л">л</option>
                  <option value="шт.">шт.</option>
                  <option value="уп.">уп.</option>
                </select>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Учётная цена (сом / ед.)' : 'Баасы (сом)'}</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  value={itemCost}
                  onChange={(e) => setItemCost(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Текущий остаток' : 'Учурдагы калдык'}</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  value={itemInStock}
                  onChange={(e) => setItemInStock(e.target.value)}
                />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Мин. запас (порог)' : 'Мин. чек'}</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  value={itemMinStock}
                  onChange={(e) => setItemMinStock(e.target.value)}
                />
              </div>
            </div>
          </form>
        </Modal>

        {/* Manual Stock Operation Modal */}
        <Modal
          open={opModal}
          onClose={() => setOpModal(false)}
          title={lang === 'ru' ? 'Ручное управление складом' : 'Кампаны кол менен башкаруу'}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setOpModal(false)}>
                {tx(UI.common.cancel, lang)}
              </button>
              <button
                type="submit"
                form="stock-op-form"
                className="btn btn-primary"
                disabled={opDisabled}
              >
                {lang === 'ru' ? 'Провести операцию' : 'Операцияны өткөрүү'}
              </button>
            </>
          }
        >
          <form id="stock-op-form" className="form-grid" onSubmit={handleOpSubmit}>
            <div className="field">
              <label>{lang === 'ru' ? 'Тип операции' : 'Операция түрү'}</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {([
                  { id: 'receipt', label: { ru: 'Приход (+)', ky: 'Кирим (+)' } },
                  { id: 'writeoff', label: { ru: 'Списание (−)', ky: 'Эсептен чыгаруу (−)' } },
                  { id: 'production', label: { ru: 'Выпуск партии (+)', ky: 'Партия (+)' } },
                  { id: 'inventory', label: { ru: 'Инвентаризация (=)', ky: 'Инвентаризация (=)' } },
                  { id: 'transfer', label: { ru: 'Перемещение (→)', ky: 'Которуу (→)' } },
                ] as { id: StockOpMode; label: { ru: string; ky: string } }[]).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`btn btn-sm ${opMode === m.id ? 'btn-primary' : ''}`}
                    onClick={() => {
                      setOpMode(m.id);
                      if (m.id === 'inventory' && selectedOpItem) {
                        setOpQty(String(selectedOpItem.inStock));
                      }
                      if (m.id === 'transfer' && selectedOpItem && opTargetWh === selectedOpItem.warehouseId) {
                        const alt = ALL_WAREHOUSES.find((w) => w !== selectedOpItem.warehouseId) ?? 'bar';
                        setOpTargetWh(alt);
                      }
                    }}
                  >
                    {tx(m.label, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>{lang === 'ru' ? 'Позиция на складе' : 'Кампадагы азык'}</label>
              <select
                className="select"
                value={opIngId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setOpIngId(nextId);
                  const found = ingredients.find((x) => x.id === nextId);
                  if (found) {
                    if (opMode === 'inventory') setOpQty(String(found.inStock));
                    if (opMode === 'transfer' && opTargetWh === found.warehouseId) {
                      const alt = ALL_WAREHOUSES.find((w) => w !== found.warehouseId) ?? 'bar';
                      setOpTargetWh(alt);
                    }
                  }
                }}
              >
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {tx(i.name, lang)} · {tx(i.warehouse, lang)} ({i.inStock} {tx(i.unit, lang)})
                  </option>
                ))}
              </select>
            </div>

            <div className={opMode === 'transfer' ? 'form-row-2' : ''}>
              <div className="field">
                <label>
                  {opMode === 'inventory'
                    ? lang === 'ru'
                      ? `Фактический остаток (${selectedOpItem ? tx(selectedOpItem.unit, lang) : ''})`
                      : 'Чыныгы калдык'
                    : lang === 'ru'
                    ? `Количество (${selectedOpItem ? tx(selectedOpItem.unit, lang) : ''})`
                    : 'Саны'}
                </label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  step="any"
                  value={opQty}
                  onChange={(e) => setOpQty(e.target.value)}
                  required
                />
              </div>

              {opMode === 'transfer' && (
                <div className="field">
                  <label>{lang === 'ru' ? 'Куда переместить (склад)' : 'Кайсы кампага'}</label>
                  <select
                    className="select"
                    value={opTargetWh}
                    onChange={(e) => setOpTargetWh(e.target.value as WarehouseZoneId)}
                  >
                    {ALL_WAREHOUSES.filter((w) => w !== selectedOpItem?.warehouseId).map((wz) => (
                      <option key={wz} value={wz}>{tx(UI.warehouseZones[wz], lang)}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="field">
              <label>{tx(UI.common.comment, lang)}</label>
              <input
                className="input"
                value={opNote}
                onChange={(e) => setOpNote(e.target.value)}
                placeholder={
                  opMode === 'writeoff'
                    ? lang === 'ru'
                      ? 'Порча / проработка / питание персонала...'
                      : 'Себеби...'
                    : opMode === 'production'
                    ? lang === 'ru'
                      ? 'Утренняя выпечка / заготовка...'
                      : 'Партия...'
                    : lang === 'ru'
                    ? 'Комментарий к накладной (опционально)'
                    : 'Түшүндүрмө'
                }
              />
            </div>

            {selectedOpItem && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--bg-surface-soft)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  fontSize: 12.5,
                }}
              >
                <div>
                  <span style={{ color: 'var(--ink-secondary)' }}>
                    {lang === 'ru' ? 'Остаток на' : 'Калдык'} {tx(selectedOpItem.warehouse, lang)}:{' '}
                  </span>
                  <strong>
                    {selectedOpItem.inStock} → {previewNextStock} {tx(selectedOpItem.unit, lang)}
                  </strong>
                </div>
                <span style={{ color: 'var(--ink-secondary)' }}>
                  {lang === 'ru' ? 'Сумма:' : 'Сумма:'}{' '}
                  <strong>
                    {formatSom(
                      Math.round(
                        (opMode === 'inventory'
                          ? Math.abs(previewNextStock - selectedOpItem.inStock)
                          : opMode === 'transfer'
                          ? Math.min(opQtyNum, selectedOpItem.inStock)
                          : opQtyNum) * selectedOpItem.costPerUnit
                      )
                    )}
                  </strong>
                </span>
              </div>
            )}
          </form>
        </Modal>
      </div>
    );
  }

  if (activeTab === 'suppliers') {
    const filteredSup = suppliers.filter(
      (s) => !q || s.name.toLowerCase().includes(q) || tx(s.category, lang).toLowerCase().includes(q)
    );
    const handleAddSup = (e: React.FormEvent) => {
      e.preventDefault();
      if (!spName.trim()) return;
      addSupplier({
        name: spName.trim(),
        category: spCat.trim() || { ru: 'Продукты питания', ky: 'Азык-түлүк' },
        contact: spContact.trim() || 'Менеджер',
        phone: spPhone.trim(),
        deliveryDays: spDays.trim(),
        leadTime: { ru: '24 часа', ky: '24 саат' },
      });
      setSpName('');
      setSpCat('');
      setSpContact('');
      setSupModal(false);
      notify(lang === 'ru' ? 'Поставщик добавлен' : 'Жеткирүүчү кошулду');
    };

    return (
      <div>
        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Поставщики продуктов и заявки на закупку' : 'Азык жеткирүүчүлөр жана буйрутмалар'}
          </strong>
          {canManageStock && (
            <button type="button" className="btn btn-primary" onClick={() => setSupModal(true)}>
              <Plus size={15} />
              {lang === 'ru' ? 'Добавить поставщика' : 'Жеткирүүчү кошуу'}
            </button>
          )}
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {filteredSup.map((s) => (
              <div key={s.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>{s.contact}</div>
                  </div>
                  <span className="pill">{tx(s.category, lang)}</span>
                </div>
                <div className="mobile-record-meta">
                  <a
                    href={`tel:${s.phone.replace(/\s+/g, '')}`}
                    style={{ color: 'var(--ink-secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <Phone size={12} /> {s.phone}
                  </a>
                  <span>{tx(s.deliveryDays, lang)} · {tx(s.leadTime, lang)}</span>
                </div>
                {canManageStock && (
                  <div className="mobile-record-foot">
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => {
                        orderFromSupplier(s.id);
                        notify(lang === 'ru' ? `Черновик прихода создан (${s.name})` : `Кирим долбоору түзүлдү (${s.name})`);
                      }}
                    >
                      <ShoppingCart size={13} />
                      {lang === 'ru' ? 'Заказать поставку' : 'Буйрутма берүү'}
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
                  <th>{lang === 'ru' ? 'Поставщик' : 'Жеткирүүчү'}</th>
                  <th>{lang === 'ru' ? 'Категория' : 'Категория'}</th>
                  <th>{lang === 'ru' ? 'Контакт' : 'Байланыш'}</th>
                  <th>{tx(UI.common.phone, lang)}</th>
                  <th>{lang === 'ru' ? 'Дни доставки' : 'Жеткирүү күндөрү'}</th>
                  <th>{lang === 'ru' ? 'Срок' : 'Мөөнөт'}</th>
                  {canManageStock && <th>{tx(UI.common.actions, lang)}</th>}
                </tr>
              </thead>
              <tbody>
                {filteredSup.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td><span className="pill">{tx(s.category, lang)}</span></td>
                    <td>{s.contact}</td>
                    <td>{s.phone}</td>
                    <td>{tx(s.deliveryDays, lang)}</td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{tx(s.leadTime, lang)}</td>
                    {canManageStock && (
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            orderFromSupplier(s.id);
                            notify(lang === 'ru' ? `Черновик прихода создан (${s.name})` : `Кирим долбоору түзүлдү (${s.name})`);
                          }}
                        >
                          <ShoppingCart size={12} />
                          {lang === 'ru' ? 'Заказать поставку' : 'Буйрутма берүү'}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          open={supModal}
          onClose={() => setSupModal(false)}
          title={lang === 'ru' ? 'Новый поставщик' : 'Жаңы жеткирүүчү'}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setSupModal(false)}>{tx(UI.common.cancel, lang)}</button>
              <button type="submit" form="sup-add-form" className="btn btn-primary">{tx(UI.common.save, lang)}</button>
            </>
          }
        >
          <form id="sup-add-form" className="form-grid" onSubmit={handleAddSup}>
            <div className="field">
              <label>{lang === 'ru' ? 'Компания' : 'Компания'}</label>
              <input className="input" required value={spName} onChange={(e) => setSpName(e.target.value)} />
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Категория товаров' : 'Товар түрү'}</label>
                <input className="input" value={spCat} onChange={(e) => setSpCat(e.target.value)} />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Дни доставки' : 'Жеткирүү күндөрү'}</label>
                <input className="input" value={spDays} onChange={(e) => setSpDays(e.target.value)} />
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Контактное лицо' : 'Байланыш адамы'}</label>
                <input className="input" value={spContact} onChange={(e) => setSpContact(e.target.value)} />
              </div>
              <div className="field">
                <label>{tx(UI.common.phone, lang)}</label>
                <input className="input" value={spPhone} onChange={(e) => setSpPhone(e.target.value)} />
              </div>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Stock Documents (All 6 types incl. Check Deductions & Productions)
  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const pref: Record<StockDocType, string> = {
      receipt: 'ПН',
      writeoff: 'СП',
      transfer: 'ПР',
      inventory: 'ИН',
      production: 'ВП',
      check_deduction: 'СЧ',
    };
    addStockDocument({
      number: `${pref[docType]}-${String(85 + stockDocs.length).padStart(4, '0')}`,
      type: docType,
      warehouse: docWh,
      date: '20.11.2026',
      itemsCount: Number(docCount) || 1,
      totalAmount: Number(docSum) || 0,
      status: 'draft',
      responsible: actorName,
      note: docNote.trim() ? docNote.trim() : undefined,
    });
    setDocNote('');
    setDocModal(false);
    notify(lang === 'ru' ? 'Складская накладная создана' : 'Кампа кагазы түзүлдү');
  };

  const visibleDocs = stockDocs.filter(
    (d) =>
      (docTypeFilter === 'all' || d.type === docTypeFilter) &&
      (!q ||
        d.number.toLowerCase().includes(q) ||
        tx(d.warehouse, lang).toLowerCase().includes(q) ||
        (d.checkNumber ?? '').toLowerCase().includes(q))
  );

  return (
    <div>
      <div className="toolbar-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Приход, списания по чекам, выпуск партий и инвентаризация' : 'Кампа документтери жана чек боюнча эсептен чыгаруу'}
          </strong>
          <div className={isMobile ? 'hscroll-strip' : ''} style={isMobile ? undefined : { display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {(['all', 'check_deduction', 'production', 'transfer', 'receipt', 'writeoff', 'inventory'] as const).map((tp) => (
              <button
                key={tp}
                type="button"
                className={`subnav-pill ${docTypeFilter === tp ? 'active' : ''}`}
                style={{ border: '1px solid var(--border)', fontSize: 11.5 }}
                onClick={() => setDocTypeFilter(tp)}
              >
                {tp === 'all' ? tx(UI.common.all, lang) : tx(UI.docTypes[tp], lang)}
              </button>
            ))}
          </div>
        </div>
        {canManageStock && (
          <button type="button" className="btn btn-primary" onClick={() => setDocModal(true)}>
            <Plus size={15} />
            {lang === 'ru' ? 'Создать накладную' : 'Кагаз түзүү'}
          </button>
        )}
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {visibleDocs.map((d) => (
            <div key={d.id} className="mobile-record-card">
              <div className="mobile-record-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 14 }}>{d.number}</strong>
                  <span className="pill">{tx(UI.docTypes[d.type], lang)}</span>
                  {d.checkNumber && <span className="pill pill-dark">{d.checkNumber}</span>}
                </div>
                <button
                  type="button"
                  className={`pill ${d.status === 'conducted' ? 'pill-dark' : 'pill-mid'}`}
                  style={{ border: 'none', cursor: canManageStock ? 'pointer' : 'default' }}
                  disabled={!canManageStock}
                  onClick={() => canManageStock && toggleStockDocStatus(d.id)}
                >
                  {tx(UI.docStatus[d.status], lang)}
                </button>
              </div>
              <div className="mobile-record-meta">
                <span>{tx(d.warehouse, lang)}</span>
                <span>{d.date}</span>
                <span>{d.itemsCount} {lang === 'ru' ? 'поз.' : 'поз.'}</span>
              </div>
              {d.note && <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{tx(d.note, lang)}</div>}
              <div className="mobile-record-foot">
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{d.responsible}</span>
                <strong style={{ fontSize: 15 }}>{formatSom(d.totalAmount)}</strong>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>№</th>
                <th>{lang === 'ru' ? 'Операция' : 'Операция'}</th>
                <th>{lang === 'ru' ? 'Склад / Комментарий' : 'Кампа / Түшүндүрмө'}</th>
                <th>{lang === 'ru' ? 'Дата' : 'Күнү'}</th>
                <th>{lang === 'ru' ? 'Позиций' : 'Позиция'}</th>
                <th>{tx(UI.common.sum, lang)}</th>
                <th>{tx(UI.common.status, lang)}</th>
              </tr>
            </thead>
            <tbody>
              {visibleDocs.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.number}</strong>
                    {d.checkNumber && <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{d.checkNumber}</div>}
                  </td>
                  <td><span className="pill">{tx(UI.docTypes[d.type], lang)}</span></td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{tx(d.warehouse, lang)}</div>
                    {d.note && <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{tx(d.note, lang)}</div>}
                  </td>
                  <td>{d.date}</td>
                  <td>{d.itemsCount}</td>
                  <td><strong>{formatSom(d.totalAmount)}</strong></td>
                  <td>
                    <button
                      type="button"
                      className={`pill ${d.status === 'conducted' ? 'pill-dark' : 'pill-mid'}`}
                      style={{ border: 'none', cursor: canManageStock ? 'pointer' : 'default' }}
                      disabled={!canManageStock}
                      onClick={() => canManageStock && toggleStockDocStatus(d.id)}
                    >
                      {tx(UI.docStatus[d.status], lang)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={docModal}
        onClose={() => setDocModal(false)}
        title={lang === 'ru' ? 'Новая накладная' : 'Жаңы коштомо кагаз'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setDocModal(false)}>{tx(UI.common.cancel, lang)}</button>
            <button type="submit" form="st-doc-form" className="btn btn-primary">{tx(UI.common.create, lang)}</button>
          </>
        }
      >
        <form id="st-doc-form" className="form-grid" onSubmit={handleAddDoc}>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Тип документа' : 'Документ түрү'}</label>
              <select className="select" value={docType} onChange={(e) => setDocType(e.target.value as StockDocType)}>
                <option value="receipt">{tx(UI.docTypes.receipt, lang)}</option>
                <option value="writeoff">{tx(UI.docTypes.writeoff, lang)}</option>
                <option value="transfer">{tx(UI.docTypes.transfer, lang)}</option>
                <option value="inventory">{tx(UI.docTypes.inventory, lang)}</option>
                <option value="production">{tx(UI.docTypes.production, lang)}</option>
              </select>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Склад' : 'Кампа'}</label>
              <select className="select" value={docWh} onChange={(e) => setDocWh(e.target.value)}>
                <option value="Основная кухня">Основная кухня</option>
                <option value="Склад бара">Склад бара</option>
                <option value="Склад выпечки">Склад выпечки</option>
                <option value="Холодильная камера">Холодильная камера</option>
              </select>
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Позиций' : 'Саны'}</label>
              <input className="input" type="number" value={docCount} onChange={(e) => setDocCount(e.target.value)} />
            </div>
            <div className="field">
              <label>{tx(UI.common.sum, lang)} (сом)</label>
              <input className="input" type="number" value={docSum} onChange={(e) => setDocSum(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>{tx(UI.common.comment, lang)}</label>
            <input
              className="input"
              value={docNote}
              onChange={(e) => setDocNote(e.target.value)}
              placeholder={lang === 'ru' ? 'Комментарий к документу...' : 'Түшүндүрмө...'}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
