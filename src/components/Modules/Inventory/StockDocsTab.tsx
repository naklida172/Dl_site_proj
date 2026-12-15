import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { StockDocType, WarehouseZoneId } from '../../../types';
import { TODAY_DISPLAY } from '../../../utils/dateTime';
import { Modal } from '../../Layout/Modal';

const ALL_WAREHOUSES: WarehouseZoneId[] = ['kitchen', 'bar', 'bakery', 'cold'];

export const StockDocsTab: React.FC<{ q: string }> = ({ q }) => {
  const {
    lang,
    stockDocs,
    currentStaff,
    activeBakeryOperator,
    addStockDocument,
    toggleStockDocStatus,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canManageStock = currentStaff.permissions.canManageInventory;
  const actorName =
    currentStaff.roleKey === 'bakery_cook' ? activeBakeryOperator : currentStaff.name;

  const [docTypeFilter, setDocTypeFilter] = useState<'all' | StockDocType>('all');
  const [docModal, setDocModal] = useState(false);
  const [docType, setDocType] = useState<StockDocType>('receipt');
  const [docWhId, setDocWhId] = useState<WarehouseZoneId>('bakery');
  const [docCount, setDocCount] = useState('6');
  const [docSum, setDocSum] = useState('24000');
  const [docNote, setDocNote] = useState('');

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
      number: `${pref[docType]}-${String(101 + stockDocs.length).padStart(4, '0')}`,
      type: docType,
      warehouse: UI.warehouseZones[docWhId],
      date: TODAY_DISPLAY,
      itemsCount: Math.max(1, Math.round(Number(docCount) || 1)),
      totalAmount: Math.max(0, Math.round(Number(docSum) || 0)),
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Складские накладные, партии и автосписания' : 'Кампа документтери'}
          </strong>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['all', 'receipt', 'production', 'check_deduction', 'transfer', 'writeoff', 'inventory'] as const).map(
              (tp) => (
                <button
                  key={tp}
                  type="button"
                  className={`subnav-pill ${docTypeFilter === tp ? 'active' : ''}`}
                  style={{ border: '1px solid var(--border)', fontSize: 11.5 }}
                  onClick={() => setDocTypeFilter(tp)}
                >
                  {tp === 'all' ? tx(UI.common.all, lang) : tx(UI.docTypes[tp], lang)}
                </button>
              )
            )}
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
                <span>{d.itemsCount} поз.</span>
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
                <th>{tx(UI.common.date, lang)}</th>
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
                  <td>
                    <span className="pill">{tx(UI.docTypes[d.type], lang)}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{tx(d.warehouse, lang)}</div>
                    {d.note && <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{tx(d.note, lang)}</div>}
                  </td>
                  <td>{d.date}</td>
                  <td>{d.itemsCount}</td>
                  <td>
                    <strong>{formatSom(d.totalAmount)}</strong>
                  </td>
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
            <button type="button" className="btn" onClick={() => setDocModal(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="st-doc-form" className="btn btn-primary">
              {tx(UI.common.create, lang)}
            </button>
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
              <select
                className="select"
                value={docWhId}
                onChange={(e) => setDocWhId(e.target.value as WarehouseZoneId)}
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
              <label>{lang === 'ru' ? 'Позиций' : 'Саны'}</label>
              <input
                className="input"
                type="number"
                min={1}
                value={docCount}
                onChange={(e) => setDocCount(e.target.value)}
              />
            </div>
            <div className="field">
              <label>{tx(UI.common.sum, lang)} (сом)</label>
              <input
                className="input"
                type="number"
                min={0}
                value={docSum}
                onChange={(e) => setDocSum(e.target.value)}
              />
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
