import React, { useState } from 'react';
import { ArrowRight, Building2, MessageCircle, PackagePlus, Phone, Plus, ShoppingCart } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { BranchId, StockDocType, WarehouseZoneId } from '../../types';
import { Modal } from '../Layout/Modal';

export const InventoryModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    branches,
    ingredients,
    techCards,
    stockDocs,
    suppliers,
    dispatchWhatsApp,
    addTechCardIngredient,
    addStockDocument,
    toggleStockDocStatus,
    produceAndTransferBatch,
    addSupplier,
    orderFromSupplier,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const [selectedTcId, setSelectedTcId] = useState(techCards[0]?.id ?? '');
  const [ingModal, setIngModal] = useState(false);
  const [addIngId, setAddIngId] = useState(ingredients[0]?.id ?? '');
  const [addQty, setAddQty] = useState('0.05');

  // Stock filters (Bar, Bakery, Kitchen, Cold + Branch)
  const [whFilter, setWhFilter] = useState<'all' | WarehouseZoneId>('all');
  const [branchFilter, setBranchFilter] = useState<'all' | BranchId>('all');

  // Batch production & inter-branch transfer modal/state
  const mainBakeryDefault =
    ingredients.find((i) => i.branchId === 'br_main' && i.warehouseId === 'bakery')?.id ?? ingredients[0]?.id ?? '';
  const [batchModal, setBatchModal] = useState(false);
  const [batchIngId, setBatchIngId] = useState(mainBakeryDefault);
  const [batchSourceBranch, setBatchSourceBranch] = useState<BranchId>('br_main');
  const [batchTargetBranch, setBatchTargetBranch] = useState<BranchId>('br_south');
  const [batchProduced, setBatchProduced] = useState('100');
  const [batchTransfer, setBatchTransfer] = useState('50');
  const [batchNote, setBatchNote] = useState('');

  // Stock Docs filter & modal
  const [docTypeFilter, setDocTypeFilter] = useState<'all' | StockDocType>('all');
  const [docModal, setDocModal] = useState(false);
  const [docType, setDocType] = useState<StockDocType>('receipt');
  const [docWh, setDocWh] = useState('Склад выпечки');
  const [docCount, setDocCount] = useState('6');
  const [docSum, setDocSum] = useState('24000');

  const [supModal, setSupModal] = useState(false);
  const [spName, setSpName] = useState('');
  const [spCat, setSpCat] = useState('');
  const [spContact, setSpContact] = useState('');
  const [spPhone, setSpPhone] = useState('+996 555 ');
  const [spDays, setSpDays] = useState('Пн, Чт');

  const q = searchQuery.trim().toLowerCase();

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
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setIngModal(true)}>
              <Plus size={14} />
              {lang === 'ru' ? 'Добавить ингредиент' : 'Азык кошуу'}
            </button>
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
                    <strong>{formatSom(ing.grossQty * ing.costPerUnit)}</strong>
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

  // Dedicated Warehouses: Bar, Bakery, Kitchen, Cold + Branch Filter
  if (activeTab === 'stocks') {
    const filtered = ingredients.filter(
      (i) =>
        (whFilter === 'all' || i.warehouseId === whFilter) &&
        (branchFilter === 'all' || i.branchId === branchFilter) &&
        (!q || tx(i.name, lang).toLowerCase().includes(q) || i.code.toLowerCase().includes(q))
    );

    const barCount = ingredients.filter((i) => i.warehouseId === 'bar').length;
    const bakeryCount = ingredients.filter((i) => i.warehouseId === 'bakery').length;
    const lowStockCount = ingredients.filter((i) => i.inStock < i.minStock).length;

    return (
      <div>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Склад бара' : 'Бар кампасы'}</div>
            <div className="kpi-value">{barCount}</div>
            <div className="kpi-sub">{lang === 'ru' ? 'позиций в учёте' : 'позиция'}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Склад выпечки' : 'Наабайкана кампасы'}</div>
            <div className="kpi-value">{bakeryCount}</div>
            <div className="kpi-sub">{lang === 'ru' ? 'партии и сырьё' : 'партиялар'}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Ниже минимума' : 'Аз калды'}</div>
            <div className="kpi-value">{lowStockCount}</div>
            <div className="kpi-sub">{lang === 'ru' ? 'требует закупа/передачи' : 'сатып алуу керек'}</div>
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
            {(['kitchen', 'bar', 'bakery', 'cold'] as WarehouseZoneId[]).map((wz) => (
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

          <select
            className="select"
            style={isMobile ? { width: '100%' } : { width: 220 }}
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value as 'all' | BranchId)}
          >
            <option value="all">{lang === 'ru' ? 'Все филиалы' : 'Бардык филиалдар'}</option>
            {branches.map((br) => (
              <option key={br.id} value={br.id}>{tx(br.name, lang)}</option>
            ))}
          </select>
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {filtered.map((i) => {
              const low = i.inStock < i.minStock;
              const br = branches.find((b) => b.id === i.branchId);
              return (
                <div key={i.id} className="mobile-record-card">
                  <div className="mobile-record-head">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                        <span className="pill">{i.code}</span>
                        <span className="pill">{tx(i.warehouse, lang)}</span>
                        {br && <span className="pill">{tx(br.name, lang)}</span>}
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
                  <th>{lang === 'ru' ? 'Филиал' : 'Филиал'}</th>
                  <th>{lang === 'ru' ? 'Остаток' : 'Калдык'}</th>
                  <th>{lang === 'ru' ? 'Мин. запас' : 'Мин. чек'}</th>
                  <th>{lang === 'ru' ? 'Учётная цена' : 'Баасы'}</th>
                  <th>{tx(UI.common.status, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => {
                  const low = i.inStock < i.minStock;
                  const br = branches.find((b) => b.id === i.branchId);
                  return (
                    <tr key={i.id}>
                      <td><span className="pill">{i.code}</span></td>
                      <td style={{ fontWeight: 600 }}>{tx(i.name, lang)}</td>
                      <td>{tx(i.warehouse, lang)}</td>
                      <td style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{br ? tx(br.name, lang) : '—'}</td>
                      <td><strong>{i.inStock} {tx(i.unit, lang)}</strong></td>
                      <td>{i.minStock} {tx(i.unit, lang)}</td>
                      <td>{formatSom(i.costPerUnit)}</td>
                      <td>
                        <span className={`pill ${low ? 'pill-dark' : ''}`}>
                          {low ? (lang === 'ru' ? 'Требует закупа' : 'Сатып алуу керек') : (lang === 'ru' ? 'В норме' : 'Жетиштүү')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Branches & Batch Production / Transfer (e.g. 100 baked -> 50 sent to branch)
  if (activeTab === 'branches') {
    const handleBatchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const prod = Math.max(0, Number(batchProduced) || 0);
      const tr = Math.max(0, Number(batchTransfer) || 0);
      produceAndTransferBatch({
        ingredientId: batchIngId,
        sourceBranchId: batchSourceBranch,
        targetBranchId: batchTargetBranch,
        producedQty: prod,
        transferQty: tr,
        note: batchNote.trim() || undefined,
      });
      setBatchNote('');
      setBatchModal(false);
      notify(
        lang === 'ru'
          ? `Партия проведена: выпуск +${prod}, передано в филиал ${tr}`
          : `Партия өткөрүлдү: +${prod}, филиалга ${tr}`
      );
    };

    const transferDocs = stockDocs.filter((d) => d.type === 'production' || d.type === 'transfer');

    return (
      <div>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Склады филиалов, партии выпечки и перемещения' : 'Филиал кампалары жана партия которуу'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
              {lang === 'ru'
                ? 'Пример: выпекли партию 100 шт. в Центре → 50 шт. отправили на другой филиал'
                : 'Мисалы: 100 даана бышырып → 50 даананы башка филиалга жөнөтүү'}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setBatchProduced('100');
              setBatchTransfer('50');
              setBatchModal(true);
            }}
          >
            <PackagePlus size={15} />
            {lang === 'ru' ? 'Выпуск партии и передача' : 'Партия чыгаруу жана которуу'}
          </button>
        </div>

        <div className="cards-grid" style={{ marginBottom: 16 }}>
          {branches.map((br) => {
            const brItems = ingredients.filter((i) => i.branchId === br.id);
            const totalVal = brItems.reduce((s, it) => s + it.inStock * it.costPerUnit, 0);
            const bakeryQty = brItems
              .filter((i) => i.warehouseId === 'bakery')
              .reduce((s, it) => s + it.inStock, 0);
            return (
              <div key={br.id} className="card card-pad">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className={`pill ${br.isMain ? 'pill-dark' : ''}`}>
                    <Building2 size={12} /> {br.isMain ? (lang === 'ru' ? 'Головной' : 'Негизги') : (lang === 'ru' ? 'Филиал' : 'Филиал')}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{brItems.length} SKU</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{tx(br.name, lang)}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 10 }}>{tx(br.address, lang)}</div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 }}>
                  {brItems.slice(0, 4).map((it) => (
                    <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--ink-secondary)' }}>{tx(it.name, lang)}</span>
                      <strong>{it.inStock} {tx(it.unit, lang)}</strong>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 12 }}>
                  <span>{lang === 'ru' ? 'Выпечка:' : 'Наабайкана:'} <strong>{bakeryQty}</strong></span>
                  <span>{lang === 'ru' ? 'Оценка:' : 'Баасы:'} <strong>{formatSom(totalVal)}</strong></span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card card-pad">
          <div className="toolbar-row">
            <strong style={{ fontSize: 14 }}>
              {lang === 'ru' ? 'Последние выпуски партий и передачи филиалам' : 'Акыркы партиялар жана которуулар'}
            </strong>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                const msg = transferDocs
                  .slice(0, 3)
                  .map((d) => `${d.number}: ${d.note ? tx(d.note, 'ru') : tx(d.warehouse, 'ru')}`)
                  .join('\n');
                const url = dispatchWhatsApp('Филиалы', msg || 'Обновление остатков филиалов');
                window.open(url, '_blank', 'noopener,noreferrer');
                notify(lang === 'ru' ? 'Отчёт по филиалам отправлен в WhatsApp' : 'Филиал отчёту WhatsAppка жөнөтүлдү');
              }}
            >
              <MessageCircle size={13} />
              {lang === 'ru' ? 'Уведомить в WhatsApp' : 'WhatsAppка жөнөтүү'}
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {transferDocs.map((d) => (
              <div
                key={d.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  padding: '8px 10px',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  background: 'var(--bg-surface-soft)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong>{d.number}</strong>
                    <span className="pill pill-dark">{tx(UI.docTypes[d.type], lang)}</span>
                    <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{d.responsible} · {d.date}</span>
                  </div>
                  <div style={{ fontSize: 12.5, marginTop: 3 }}>
                    {d.note ? tx(d.note, lang) : tx(d.warehouse, lang)}
                  </div>
                </div>
                <strong>{formatSom(d.totalAmount)}</strong>
              </div>
            ))}
          </div>
        </div>

        <Modal
          open={batchModal}
          onClose={() => setBatchModal(false)}
          title={lang === 'ru' ? 'Выпуск партии и передача в филиал' : 'Партия чыгаруу жана филиалга которуу'}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setBatchModal(false)}>{tx(UI.common.cancel, lang)}</button>
              <button type="submit" form="batch-transfer-form" className="btn btn-primary">
                <ArrowRight size={14} /> {lang === 'ru' ? 'Провести партию' : 'Партияны өткөрүү'}
              </button>
            </>
          }
        >
          <form id="batch-transfer-form" className="form-grid" onSubmit={handleBatchSubmit}>
            <div className="field">
              <label>{lang === 'ru' ? 'Позиция (Склад выпечки / Бар / Кухня)' : 'Позиция'}</label>
              <select className="select" value={batchIngId} onChange={(e) => setBatchIngId(e.target.value)}>
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {tx(i.name, lang)} ({tx(i.warehouse, lang)} · ост. {i.inStock} {tx(i.unit, lang)})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Произведено / добавлено' : 'Өндүрүлдү (+)'}</label>
                <input className="input" type="number" min={0} value={batchProduced} onChange={(e) => setBatchProduced(e.target.value)} />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Отправить в филиал' : 'Филиалга жөнөтүү'}</label>
                <input className="input" type="number" min={0} value={batchTransfer} onChange={(e) => setBatchTransfer(e.target.value)} />
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Откуда (филиал)' : 'Кайсы филиалдан'}</label>
                <select className="select" value={batchSourceBranch} onChange={(e) => setBatchSourceBranch(e.target.value as BranchId)}>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>{tx(b.name, lang)}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Куда (филиал)' : 'Кайсы филиалга'}</label>
                <select className="select" value={batchTargetBranch} onChange={(e) => setBatchTargetBranch(e.target.value as BranchId)}>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>{tx(b.name, lang)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label>{tx(UI.common.comment, lang)}</label>
              <input className="input" value={batchNote} onChange={(e) => setBatchNote(e.target.value)} placeholder={lang === 'ru' ? 'Утренняя смена выпечки: 100 сделали, 50 в Юг' : ''} />
            </div>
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
          <button type="button" className="btn btn-primary" onClick={() => setSupModal(true)}>
            <Plus size={15} />
            {lang === 'ru' ? 'Добавить поставщика' : 'Жеткирүүчү кошуу'}
          </button>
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
                  <th>{tx(UI.common.actions, lang)}</th>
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
      branchId: 'br_main',
      date: '20.11.2026',
      itemsCount: Number(docCount) || 1,
      totalAmount: Number(docSum) || 0,
      status: 'draft',
      responsible: 'Марат Э.',
    });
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
        <button type="button" className="btn btn-primary" onClick={() => setDocModal(true)}>
          <Plus size={15} />
          {lang === 'ru' ? 'Создать накладную' : 'Кагаз түзүү'}
        </button>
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
                  style={{ border: 'none', cursor: 'pointer' }}
                  onClick={() => toggleStockDocStatus(d.id)}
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
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => toggleStockDocStatus(d.id)}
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
        </form>
      </Modal>
    </div>
  );
};
