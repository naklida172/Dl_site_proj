import React, { useEffect, useState } from 'react';
import { AlertTriangle, XCircle } from 'lucide-react';
import { UI, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { OrderTicket } from '../../../types';
import { Modal } from '../../Layout/Modal';

interface CancelOrderModalProps {
  order: OrderTicket | null;
  onClose: () => void;
}

const CANCEL_REASONS_RU = [
  'Гость передумал',
  'Ошибка официанта при вводе',
  'Долгое ожидание кухни',
  'Нет ингредиентов (стоп)',
  'Технический тест / дубль заказа',
];

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({ order, onClose }) => {
  const { lang, currentStaff, cancelOrder, notify } = useRestaurant();
  const [reason, setReason] = useState(CANCEL_REASONS_RU[0]);
  const [note, setNote] = useState('');
  const [writeOffSent, setWriteOffSent] = useState(true);

  useEffect(() => {
    if (order) {
      setReason(CANCEL_REASONS_RU[0]);
      setNote('');
      setWriteOffSent(true);
    }
  }, [order]);

  const sentCount = order ? order.items.filter((it) => it.sentToKitchen).length : 0;
  const canCancel = currentStaff.permissions.canCancelOrder;

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title={order ? `${lang === 'ru' ? 'Отмена заказа' : 'Буйрутманы жокко чыгаруу'} · ${order.orderNumber}` : ''}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            {tx(UI.common.cancel, lang)}
          </button>
          <button
            type="submit"
            form="shared-cancel-order-form"
            className="btn btn-primary"
            disabled={!canCancel}
          >
            <XCircle size={14} /> {lang === 'ru' ? 'Подтвердить отмену' : 'Жокко чыгаруу'}
          </button>
        </>
      }
    >
      {order && (
        <form
          id="shared-cancel-order-form"
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canCancel) return;
            const fullReason = note.trim() ? `${reason}: ${note.trim()}` : reason;
            cancelOrder(order.id, fullReason, { writeOffSentItems: sentCount > 0 && writeOffSent });
            onClose();
            notify(
              lang === 'ru'
                ? `Заказ ${order.orderNumber} отменён`
                : `${order.orderNumber} жокко чыгарылды`
            );
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 10px',
              borderRadius: 8,
              background: 'var(--bg-surface-soft)',
              border: '1px solid var(--border)',
              fontSize: 12.5,
            }}
          >
            <AlertTriangle size={16} />
            <span>
              {order.tableNumber ? `${tx(UI.common.table, lang)} ${order.tableNumber}` : lang === 'ru' ? 'Быстрый чек' : 'Тез чек'} ·{' '}
              {order.items.length} {lang === 'ru' ? 'поз.' : 'тамак'}
            </span>
          </div>

          <div className="field">
            <label>{lang === 'ru' ? 'Причина отмены' : 'Себеби'}</label>
            <select className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
              {CANCEL_REASONS_RU.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>{tx(UI.common.comment, lang)}</label>
            <input
              className="input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={lang === 'ru' ? 'Детали отмены (опционально)...' : 'Кошумча маалымат...'}
            />
          </div>

          {sentCount > 0 && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={writeOffSent}
                onChange={(e) => setWriteOffSent(e.target.checked)}
              />
              <span>
                {lang === 'ru'
                  ? `Списать продукты по техкартам для ${sentCount} поз., уже отправленных на кухню`
                  : `Ашканага жөнөтүлгөн ${sentCount} тамак боюнча азыкты эсептен чыгаруу`}
              </span>
            </label>
          )}
        </form>
      )}
    </Modal>
  );
};
