import React, { useState } from 'react';
import { ArrowRightLeft, Minus, Pencil, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { IngredientStock, WarehouseZoneId } from '../../../types';
import { roundQty } from '../../../utils/dateTime';
import { Modal } from '../../Layout/Modal';

type StockOpMode = 'receipt' | 'writeoff' | 'production' | 'inventory' | 'transfer';

const WAREHOUSE_CODES: Record<WarehouseZoneId, string> = {
  kitchen: 'ПР',
  bar: 'БР',
  bakery: 'ВП',
  cold: 'ХК',
};

const ALL_WAREHOUSES: WarehouseZoneId[] = ['kitchen', 'bar', 'bakery', 'cold'];

export const WarehousesTab: React.FC<{ q: string }> = ({ q }) => {
  const {
    lang,
    ingredients,
    suppliers,
    currentStaff,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    adjustIngredientStock,
    transferIngredientWarehouse,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canManageStock = currentStaff.permissions.canManageInventory;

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

  // Manual Stock Operation Modal
  const [opModal, setOpModal] = useState(false);
  const [opMode, setOpMode] = useState<StockOpMode>('receipt');
  const [opIngId, setOpIngId] = useState(ingredients[0]?.id ?? '');
  const [opQty, setOpQty] = useState('5');
  const [opTargetWh, setOpTargetWh] = useState<WarehouseZoneId>('bar');
  const [opNote, setOpNote] = useState('');
  const [opSupplier, setOpSupplier] = useState(suppliers[0]?.name ?? '');
  const [opPayMethod, setOpPayMethod] = useState<'cash' | 'card' | 'transfer'>('cash');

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
    const unitLText = unitStr === 'шт.' ? { ru: 'шт.', ky: 'даана' } : { ru: unitStr, ky: unitStr };
    const payload: Omit<IngredientStock, 'id'> = {
      code: itemCode.trim() || `${WAREHOUSE_CODES[itemWhId]}-${ingredients.length + 1}`,
      name: { ru: itemNameRu.trim(), ky: itemNameKy.trim() || itemNameRu.trim() },
      unit: unitLText,
      inStock: Math.max(0, roundQty(Number(itemInStock) || 0)),
      minStock: Math.max(0, roundQty(Number(itemMinStock) || 0)),
      costPerUnit: Math.max(0, Number(itemCost) || 0),
      warehouseId: itemWhId,
      warehouse: UI.warehouseZones[itemWhId],
    };

    if (editingItem) {
      updateIngredient(editingItem.id, payload);
      notify(lang === 'ru' ? `Позиция «${itemNameRu.trim()}» обновлена` : `«${itemNameRu.trim()}» жаңыртылды`);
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

  const selectedOpItem = ingredients.find((i) => i.id === opIngId) ?? ingredients[0];
  const opQtyNum = Math.max(0, Number(opQty) || 0);
  const previewNextStock = selectedOpItem
    ? opMode === 'receipt' || opMode === 'production'
      ? roundQty(selectedOpItem.inStock + opQtyNum)
      : opMode === 'writeoff' || opMode === 'transfer'
      ? Math.max(0, roundQty(selectedOpItem.inStock - opQtyNum))
      : roundQty(opQtyNum)
    : 0;
  const opDisabled =
    !selectedOpItem ||
    (opMode !== 'inventory' && opQtyNum <= 0) ||
    (opMode === 'transfer' && (opTargetWh === selectedOpItem.warehouseId || selectedOpItem.inStock <= 0));

  const handleOpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpItem || opDisabled) return;

    if (opMode === 'transfer') {
      transferIngredientWarehouse({
        ingredientId: selectedOpItem.id,
        targetWarehouseId: opTargetWh,
        quantity: opQtyNum,
        note: opNote.trim() || undefined,
      });
      notify(
        lang === 'ru'
          ? `Перемещено: ${tx(selectedOpItem.name, 'ru')} (${Math.min(opQtyNum, selectedOpItem.inStock)} ${tx(selectedOpItem.unit, 'ru')}) → ${tx(UI.warehouseZones[opTargetWh], 'ru')}`
          : `Которулду → ${tx(UI.warehouseZones[opTargetWh], 'ky')}`
      );
    } else {
      adjustIngredientStock({
        ingredientId: selectedOpItem.id,
        mode: opMode,
        quantity: opQtyNum,
        note: opNote.trim() || undefined,
        supplierName: opMode === 'receipt' ? opSupplier.trim() || undefined : undefined,
        paymentMethod: opMode === 'receipt' ? opPayMethod : undefined,
      });
      notify(
        lang === 'ru'
          ? `${tx(UI.docTypes[opMode], 'ru')}: ${tx(selectedOpItem.name, 'ru')} проведено`
          : `${tx(UI.docTypes[opMode], 'ky')}: ${tx(selectedOpItem.name, 'ky')} өткөрүлдү`
      );
    }
    setOpModal(false);
  };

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
          <div className="kpi-sub">
            {filtered.length} {lang === 'ru' ? 'поз.' : 'поз.'}
          </div>
        </div>
      </div>

      <div className="toolbar-row">
        <div
          className={isMobile ? 'hscroll-strip' : ''}
          style={isMobile ? undefined : { display: 'flex', gap: 6, flexWrap: 'wrap' }}
        >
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
            const actualWriteoff = roundQty(Math.min(i.inStock, step));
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
                    {low ? (lang === 'ru' ? 'Требует закупа' : 'Сатып алуу керек') : lang === 'ru' ? 'В норме' : 'Жетиштүү'}
                  </span>
                </div>
                <div className="mobile-record-foot">
                  <span style={{ fontSize: 12.5 }}>
                    {lang === 'ru' ? 'Остаток' : 'Калдык'}:{' '}
                    <strong>
                      {i.inStock} {tx(i.unit, lang)}
                    </strong>{' '}
                    <span style={{ color: 'var(--ink-muted)' }}>(мин. {i.minStock})</span>
                  </span>
                  <strong>{formatSom(i.costPerUnit)}</strong>
                </div>
                {canManageStock && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 6,
                      paddingTop: 8,
                      borderTop: '1px solid var(--border)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        disabled={i.inStock <= 0}
                        aria-label={`-${actualWriteoff}`}
                        title={`-${actualWriteoff} ${tx(i.unit, lang)}`}
                        onClick={() => {
                          adjustIngredientStock({
                            ingredientId: i.id,
                            mode: 'writeoff',
                            quantity: actualWriteoff,
                            note: lang === 'ru' ? 'Быстрое списание' : 'Тез эсептен чыгаруу',
                          });
                          notify(`${tx(i.name, lang)}: -${actualWriteoff} ${tx(i.unit, lang)}`);
                        }}
                      >
                        <Minus size={12} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label={`+${step}`}
                        title={`+${step} ${tx(i.unit, lang)}`}
                        onClick={() => {
                          adjustIngredientStock({
                            ingredientId: i.id,
                            mode: 'receipt',
                            quantity: step,
                            note: lang === 'ru' ? 'Быстрый приход' : 'Тез кирим',
                          });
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
                      <button
                        type="button"
                        className="btn btn-sm"
                        aria-label={tx(UI.common.edit, lang)}
                        onClick={() => openEditItem(i)}
                      >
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
                <th>Код</th>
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
                const actualWriteoff = roundQty(Math.min(i.inStock, step));
                return (
                  <tr key={i.id}>
                    <td>
                      <span className="pill">{i.code}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{tx(i.name, lang)}</td>
                    <td>{tx(i.warehouse, lang)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {canManageStock && (
                          <button
                            type="button"
                            className="btn btn-sm btn-icon"
                            disabled={i.inStock <= 0}
                            aria-label={`-${actualWriteoff}`}
                            title={`${lang === 'ru' ? 'Списать' : 'Алуу'} -${actualWriteoff} ${tx(i.unit, lang)}`}
                            onClick={() => {
                              adjustIngredientStock({
                                ingredientId: i.id,
                                mode: 'writeoff',
                                quantity: actualWriteoff,
                                note: lang === 'ru' ? 'Быстрое списание' : 'Тез эсептен чыгаруу',
                              });
                              notify(`${tx(i.name, lang)}: -${actualWriteoff} ${tx(i.unit, lang)}`);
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
                            aria-label={`+${step}`}
                            title={`${lang === 'ru' ? 'Добавить' : 'Кошуу'} +${step} ${tx(i.unit, lang)}`}
                            onClick={() => {
                              adjustIngredientStock({
                                ingredientId: i.id,
                                mode: 'receipt',
                                quantity: step,
                                note: lang === 'ru' ? 'Быстрый приход' : 'Тез кирим',
                              });
                              notify(`${tx(i.name, lang)}: +${step} ${tx(i.unit, lang)}`);
                            }}
                          >
                            <Plus size={11} />
                          </button>
                        )}
                      </div>
                    </td>
                    <td>
                      {i.minStock} {tx(i.unit, lang)}
                    </td>
                    <td>{formatSom(i.costPerUnit)}</td>
                    <td>
                      <span className={`pill ${low ? 'pill-dark' : ''}`}>
                        {low ? (lang === 'ru' ? 'Требует закупа' : 'Сатып алуу керек') : lang === 'ru' ? 'В норме' : 'Жетиштүү'}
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
                            aria-label={lang === 'ru' ? 'Переместить на другой склад' : 'Которуу'}
                            title={lang === 'ru' ? 'Переместить на другой склад' : 'Башка кампага которуу'}
                            onClick={() => openStockOp(i, 'transfer')}
                          >
                            <ArrowRightLeft size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-icon"
                            aria-label={tx(UI.common.edit, lang)}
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
                {tx(UI.common.delete, lang)}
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
                  <option key={wz} value={wz}>
                    {tx(UI.warehouseZones[wz], lang)}
                  </option>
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
                placeholder={lang === 'ru' ? 'Молоко 3.2%' : 'Мисалы: Сүт 3.2%'}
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
            <button type="submit" form="stock-op-form" className="btn btn-primary" disabled={opDisabled}>
              {lang === 'ru' ? 'Провести операцию' : 'Операцияны өткөрүү'}
            </button>
          </>
        }
      >
        <form id="stock-op-form" className="form-grid" onSubmit={handleOpSubmit}>
          <div className="field">
            <label>{lang === 'ru' ? 'Тип операции' : 'Операция түрү'}</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(
                [
                  { id: 'receipt', label: { ru: 'Приход (+)', ky: 'Кирим (+)' } },
                  { id: 'writeoff', label: { ru: 'Списание (−)', ky: 'Эсептен чыгаруу (−)' } },
                  { id: 'production', label: { ru: 'Выпуск партии (+)', ky: 'Партия (+)' } },
                  { id: 'inventory', label: { ru: 'Инвентаризация (=)', ky: 'Инвентаризация (=)' } },
                  { id: 'transfer', label: { ru: 'Перемещение (→)', ky: 'Которуу (→)' } },
                ] as { id: StockOpMode; label: { ru: string; ky: string } }[]
              ).map((m) => (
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
              value={selectedOpItem?.id ?? ''}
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
                    <option key={wz} value={wz}>
                      {tx(UI.warehouseZones[wz], lang)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {opMode === 'receipt' && (
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Поставщик (опц.)' : 'Жеткирүүчү'}</label>
                <input
                  className="input"
                  list="inv-supplier-list"
                  value={opSupplier}
                  onChange={(e) => setOpSupplier(e.target.value)}
                  placeholder={lang === 'ru' ? 'Напр. ОсОО Фреш Маркет' : 'Аталышы'}
                />
                <datalist id="inv-supplier-list">
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Оплата расхода' : 'Төлөм түрү'}</label>
                <select
                  className="select"
                  value={opPayMethod}
                  onChange={(e) => setOpPayMethod(e.target.value as 'cash' | 'card' | 'transfer')}
                >
                  <option value="cash">{tx(UI.paymentMethods.cash, lang)}</option>
                  <option value="card">{tx(UI.paymentMethods.card, lang)}</option>
                  <option value="transfer">{lang === 'ru' ? 'Перевод / Безнал' : 'Которуу'}</option>
                </select>
              </div>
            </div>
          )}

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
                {tx(UI.common.sum, lang)}:{' '}
                <strong>
                  {formatSom(
                    Math.round(
                      (opMode === 'inventory'
                        ? Math.abs(previewNextStock - selectedOpItem.inStock)
                        : opMode === 'transfer' || opMode === 'writeoff'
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
};
