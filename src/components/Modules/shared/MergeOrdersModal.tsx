import React, { useEffect, useState } from 'react';
import { GitMerge } from 'lucide-react';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { calcItemsTotals } from '../../../utils/orderMath';
import { Modal } from '../../Layout/Modal';

interface MergeOrdersModalProps {
  open: boolean;
  onClose: () => void;
  initialOrderId?: string;
  initialTargetTableId?: string;
}

export const MergeOrdersModal: React.FC<MergeOrdersModalProps> = ({
  open,
  onClose,
  initialOrderId,
  initialTargetTableId,
}) => {
  const { lang, orders, tables, discounts, mergeOrdersToTable, notify } = useRestaurant();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [targetTableId, setTargetTableId] = useState('');

  useEffect(() => {
    if (!open) return;
    const baseIds = initialOrderId
      ? [initialOrderId, ...orders.filter((o) => o.id !== initialOrderId).map((o) => o.id)]
      : orders.map((o) => o.id);
    setSelectedIds(baseIds.slice(0, 2));
    setTargetTableId(initialTargetTableId ?? tables[0]?.id ?? '');
  }, [open, initialOrderId, initialTargetTableId, orders, tables]);

  const targetHasOtherOrder =
    selectedIds.length === 1 &&
    orders.some((o) => o.tableId === targetTableId && o.id !== selectedIds[0]);
  const canMerge =
    Boolean(targetTableId) && (selectedIds.length >= 2 || targetHasOtherOrder);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lang === 'ru' ? 'Объединить заказы в 1 стол' : 'Буйрутмаларды 1 столго бириктирүү'}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            {tx(UI.common.cancel, lang)}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canMerge}
            onClick={() => {
              const ok = mergeOrdersToTable(selectedIds, targetTableId);
              if (ok) {
                onClose();
                notify(lang === 'ru' ? 'Заказы объединены в 1 стол' : 'Буйрутмалар бириктирилди');
              }
            }}
          >
            <GitMerge size={14} /> {lang === 'ru' ? 'Объединить' : 'Бириктирүү'}
          </button>
        </>
      }
    >
      <div className="form-grid">
        <div className="field">
          <label>{lang === 'ru' ? '1. Выберите заказы (минимум 2 или стол с другим заказом):' : '1. Буйрутмаларды тандаңыз:'}</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
            {orders.map((o) => {
              const checked = selectedIds.includes(o.id);
              const rule = discounts.find((d) => d.id === o.discountId);
              const { finalTotal } = calcItemsTotals(o.items, rule, o.isHouseComp);
              return (
                <label
                  key={o.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '7px 10px',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(o.id) ? prev.filter((x) => x !== o.id) : [...prev, o.id]
                        )
                      }
                    />
                    <span>
                      <strong>{o.orderNumber}</strong> ·{' '}
                      {o.tableNumber ? `${tx(UI.common.table, lang)} ${o.tableNumber}` : lang === 'ru' ? 'Быстрый' : 'Тез'}
                    </span>
                  </span>
                  <strong>{o.isHouseComp ? '0 сом (Дом)' : formatSom(finalTotal)}</strong>
                </label>
              );
            })}
          </div>
        </div>
        <div className="field">
          <label>{lang === 'ru' ? '2. Целевой столик (куда объединить):' : '2. Максаттуу стол:'}</label>
          <select className="select" value={targetTableId} onChange={(e) => setTargetTableId(e.target.value)}>
            {tables.map((t) => (
              <option key={t.id} value={t.id}>
                {tx(UI.common.table, lang)} {t.number} ({tx(UI.tableStatus[t.status], lang)})
              </option>
            ))}
          </select>
        </div>
      </div>
    </Modal>
  );
};
