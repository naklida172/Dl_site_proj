import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Lock,
  MessageCircle,
  Printer,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { Modal } from '../../Layout/Modal';

export const ShiftTab: React.FC = () => {
  const {
    lang,
    searchQuery,
    cashShift,
    cashOps,
    currentStaff,
    dispatchWhatsApp,
    addCashDrawerOp,
    toggleCashShift,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const [drawerModal, setDrawerModal] = useState<'in' | 'out' | null>(null);
  const [opAmount, setOpAmount] = useState('1000');
  const [opReason, setOpReason] = useState('');
  const [xReportOpen, setXReportOpen] = useState(false);
  const [zConfirmOpen, setZConfirmOpen] = useState(false);

  const canCloseShift = currentStaff.permissions.canCloseShift;
  const canViewFinancials = currentStaff.permissions.canViewFinancials;

  const q = searchQuery.trim().toLowerCase();
  const filteredOps = useMemo(() => {
    if (!q) return cashOps;
    return cashOps.filter(
      (op) =>
        tx(op.reason, lang).toLowerCase().includes(q) ||
        op.author.toLowerCase().includes(q) ||
        op.time.toLowerCase().includes(q)
    );
  }, [cashOps, lang, q]);

  if (!canCloseShift && !canViewFinancials) {
    return (
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ShieldAlert size={20} color="var(--warning)" />
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {lang === 'ru' ? 'Доступ к кассовой смене ограничен' : 'Касса нөөмөтүнө кирүү чектелген'}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
            {lang === 'ru'
              ? 'Нет прав на просмотр или закрытие кассовой смены.'
              : 'Касса нөөмөтүн көрүү же жабуу укугу жок.'}
          </div>
        </div>
      </div>
    );
  }

  const grossRev =
    cashShift.cashTotal + cashShift.cardTotal + cashShift.qrTotal + cashShift.bonusTotal;
  const netRev = Math.max(0, grossRev - cashShift.refundsTotal);
  const paidChecksCount = Math.max(0, cashShift.checksCount - cashShift.compChecksCount);

  const handleDrawerOp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerModal || !canCloseShift) return;
    const amount = Number(opAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      notify(lang === 'ru' ? 'Укажите сумму больше 0' : '0дөн чоң сумманы киргизиңиз');
      return;
    }
    addCashDrawerOp(
      drawerModal,
      Math.round(amount),
      opReason.trim() || (lang === 'ru' ? 'Операция по кассе' : 'Касса операциясы')
    );
    setOpReason('');
    setDrawerModal(null);
    notify(lang === 'ru' ? 'Операция по денежному ящику проведена' : 'Касса операциясы өткөрүлдү');
  };

  const handleShiftAction = () => {
    if (!canCloseShift) return;
    if (cashShift.status === 'open') {
      setZConfirmOpen(true);
      return;
    }
    toggleCashShift();
    notify(lang === 'ru' ? 'Новая кассовая смена открыта' : 'Жаңы нөөмөт ачылды');
  };

  const confirmCloseZ = () => {
    if (!canCloseShift) return;
    toggleCashShift();
    setZConfirmOpen(false);
    notify(
      lang === 'ru'
        ? 'Z-отчёт снят, кассовая смена закрыта'
        : 'Z-отчёт алынды, нөөмөт жабылды'
    );
  };

  return (
    <div>
      <div className="toolbar-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <strong style={{ fontSize: 16 }}>
            {tx(UI.common.shift, lang)} #{cashShift.shiftNumber}
          </strong>
          <span className={`pill ${cashShift.status === 'open' ? 'pill-dark' : ''}`}>
            {cashShift.status === 'open'
              ? tx(UI.common.shiftOpen, lang)
              : tx(UI.common.shiftClosed, lang)}
          </span>
        </div>
        <div className="mobile-action-grid">
          {canCloseShift && (
            <>
              <button
                type="button"
                className="btn"
                disabled={cashShift.status !== 'open'}
                onClick={() => setDrawerModal('in')}
              >
                <ArrowDownLeft size={14} /> {lang === 'ru' ? 'Внесение' : 'Киргизүү'}
              </button>
              <button
                type="button"
                className="btn"
                disabled={cashShift.status !== 'open'}
                onClick={() => setDrawerModal('out')}
              >
                <ArrowUpRight size={14} /> {lang === 'ru' ? 'Изъятие' : 'Алуу'}
              </button>
            </>
          )}
          <button type="button" className="btn" onClick={() => setXReportOpen(true)}>
            <Printer size={14} /> X-отчёт
          </button>
          {canCloseShift && (
            <button type="button" className="btn btn-primary" onClick={handleShiftAction}>
              {cashShift.status === 'open' ? <Lock size={14} /> : <Unlock size={14} />}
              {cashShift.status === 'open'
                ? lang === 'ru'
                  ? 'Закрыть смену (Z)'
                  : 'Нөөмөттү жабуу (Z)'
                : lang === 'ru'
                ? 'Открыть смену'
                : 'Нөөмөт ачуу'}
            </button>
          )}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            {lang === 'ru' ? 'Чистая выручка смены' : 'Таза нөөмөт кирешеси'}
          </div>
          <div className="kpi-value">{formatSom(netRev)}</div>
          <div className="kpi-sub">
            {paidChecksCount} {lang === 'ru' ? 'оплаченных чеков' : 'төлөнгөн чек'}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{tx(UI.paymentMethods.cash, lang)}</div>
          <div className="kpi-value">{formatSom(cashShift.cashTotal)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{tx(UI.paymentMethods.card, lang)}</div>
          <div className="kpi-value">{formatSom(cashShift.cardTotal)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">QR / MBank</div>
          <div className="kpi-value">{formatSom(cashShift.qrTotal)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{tx(UI.paymentMethods.bonus, lang)}</div>
          <div className="kpi-value">{formatSom(cashShift.bonusTotal)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Возвраты' : 'Кайтаруулар'}</div>
          <div className="kpi-value">{formatSom(cashShift.refundsTotal)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">
            {lang === 'ru' ? 'Дом / Хозяева (0 сом)' : 'Үй / Ээлери (0 сом)'}
          </div>
          <div className="kpi-value">
            {cashShift.compChecksCount} {lang === 'ru' ? 'чек.' : 'чек'}
          </div>
          <div className="kpi-sub">
            {lang === 'ru'
              ? `Номинал: ${formatSom(cashShift.compTotal)} (вне выручки)`
              : `Номинал: ${formatSom(cashShift.compTotal)} (кирешеден тышкары)`}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Иностранцы' : 'Чет элдик коноктор'}</div>
          <div className="kpi-value">{formatSom(cashShift.foreignRevenueTotal)}</div>
          <div className="kpi-sub">
            {cashShift.foreignChecksCount} {lang === 'ru' ? 'чеков' : 'чек'}
          </div>
        </div>
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {filteredOps.map((op) => (
            <div key={op.id} className="mobile-record-card">
              <div className="mobile-record-head">
                <span className={`pill ${op.type === 'in' ? 'pill-mid' : 'pill-dark'}`}>
                  {op.type === 'in'
                    ? lang === 'ru'
                      ? 'Внесение'
                      : 'Киргизүү'
                    : lang === 'ru'
                    ? 'Изъятие'
                    : 'Алуу'}
                </span>
                <strong style={{ fontSize: 15 }}>{formatSom(op.amount)}</strong>
              </div>
              <div style={{ fontWeight: 500 }}>{tx(op.reason, lang)}</div>
              <div className="mobile-record-meta">
                <span>{op.time}</span>
                <span>{op.author}</span>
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
                <th>{lang === 'ru' ? 'Операция ящика' : 'Касса операциясы'}</th>
                <th>{tx(UI.common.sum, lang)}</th>
                <th>{lang === 'ru' ? 'Основание' : 'Негиздеме'}</th>
                <th>{lang === 'ru' ? 'Сотрудник' : 'Кызматкер'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredOps.map((op) => (
                <tr key={op.id}>
                  <td>{op.time}</td>
                  <td>
                    <span className={`pill ${op.type === 'in' ? 'pill-mid' : 'pill-dark'}`}>
                      {op.type === 'in'
                        ? lang === 'ru'
                          ? 'Внесение'
                          : 'Киргизүү'
                        : lang === 'ru'
                        ? 'Изъятие'
                        : 'Алуу'}
                    </span>
                  </td>
                  <td>
                    <strong>{formatSom(op.amount)}</strong>
                  </td>
                  <td>{tx(op.reason, lang)}</td>
                  <td>{op.author}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(drawerModal)}
        onClose={() => setDrawerModal(null)}
        title={
          drawerModal === 'in'
            ? lang === 'ru'
              ? 'Внесение в кассу'
              : 'Кассага киргизүү'
            : lang === 'ru'
            ? 'Изъятие из кассы'
            : 'Кассадан алуу'
        }
        footer={
          <>
            <button type="button" className="btn" onClick={() => setDrawerModal(null)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="drawer-op-form" className="btn btn-primary">
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        <form id="drawer-op-form" className="form-grid" onSubmit={handleDrawerOp}>
          <div className="field">
            <label>{tx(UI.common.sum, lang)} (сом)</label>
            <input
              className="input"
              type="number"
              min={1}
              required
              value={opAmount}
              onChange={(e) => setOpAmount(e.target.value)}
            />
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Комментарий' : 'Түшүндүрмө'}</label>
            <input
              className="input"
              required
              value={opReason}
              onChange={(e) => setOpReason(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={zConfirmOpen}
        onClose={() => setZConfirmOpen(false)}
        title={lang === 'ru' ? 'Закрыть кассовую смену (Z-отчёт)?' : 'Нөөмөттү жабуу (Z-отчёт)?'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setZConfirmOpen(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="button" className="btn btn-primary" onClick={confirmCloseZ}>
              <Lock size={14} />{' '}
              {lang === 'ru' ? 'Подтвердить закрытие (Z)' : 'Жабууну ырастоо (Z)'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
          <div>
            {lang === 'ru'
              ? `Будет сформирован фискальный Z-отчёт по смене #${cashShift.shiftNumber}.`
              : `Нөөмөт #${cashShift.shiftNumber} боюнча Z-отчёт түзүлөт.`}
          </div>
          <div style={{ color: 'var(--ink-secondary)' }}>
            {lang === 'ru'
              ? `Чистая выручка: ${formatSom(netRev)} (${paidChecksCount} опл. чеков). Возвраты: ${formatSom(cashShift.refundsTotal)}.`
              : `Таза киреше: ${formatSom(netRev)} (${paidChecksCount} чек). Кайтаруулар: ${formatSom(cashShift.refundsTotal)}.`}
          </div>
        </div>
      </Modal>

      <Modal
        open={xReportOpen}
        onClose={() => setXReportOpen(false)}
        title={`X-отчёт · ${tx(UI.common.shift, lang)} #${cashShift.shiftNumber}`}
        footer={
          <>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const text =
                  lang === 'ru'
                    ? [
                        `X-отчёт смена #${cashShift.shiftNumber}`,
                        `Чистая выручка: ${formatSom(netRev)} (${paidChecksCount} опл. чеков)`,
                        `Нал: ${formatSom(cashShift.cashTotal)} | Карта: ${formatSom(cashShift.cardTotal)} | QR: ${formatSom(cashShift.qrTotal)} | Бонусы: ${formatSom(cashShift.bonusTotal)}`,
                        `Возвраты: ${formatSom(cashShift.refundsTotal)}`,
                        `Дом / Хозяева (0 сом): ${cashShift.compChecksCount} чек. (номинал ${formatSom(cashShift.compTotal)})`,
                        `Иностранцы: ${cashShift.foreignChecksCount} чек. / ${formatSom(cashShift.foreignRevenueTotal)}`,
                      ].join('\n')
                    : [
                        `X-отчёт нөөмөт #${cashShift.shiftNumber}`,
                        `Таза киреше: ${formatSom(netRev)} (${paidChecksCount} чек)`,
                        `Нак: ${formatSom(cashShift.cashTotal)} | Карта: ${formatSom(cashShift.cardTotal)} | QR: ${formatSom(cashShift.qrTotal)} | Бонус: ${formatSom(cashShift.bonusTotal)}`,
                        `Кайтаруулар: ${formatSom(cashShift.refundsTotal)}`,
                        `Үй / Ээлери (0 сом): ${cashShift.compChecksCount} чек (номинал ${formatSom(cashShift.compTotal)})`,
                        `Чет элдиктер: ${cashShift.foreignChecksCount} чек / ${formatSom(cashShift.foreignRevenueTotal)}`,
                      ].join('\n');
                const url = dispatchWhatsApp(
                  lang === 'ru' ? 'X-отчёт смены' : 'Нөөмөт X-отчёту',
                  text
                );
                window.open(url, '_blank', 'noopener,noreferrer');
              }}
            >
              <MessageCircle size={14} />
              {lang === 'ru' ? 'Отправить в WhatsApp' : 'WhatsAppка жөнөтүү'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setXReportOpen(false)}
            >
              {tx(UI.common.close, lang)}
            </button>
          </>
        }
      >
        <div
          style={{
            fontFamily: 'monospace',
            background: 'var(--bg-surface-soft)',
            padding: 14,
            borderRadius: 8,
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div>RESTAURANT CRM · RK7 PROTOTYPE</div>
          <div>
            {lang === 'ru' ? 'Кассир' : 'Кассир'}: {cashShift.cashier}
          </div>
          <div>
            {lang === 'ru' ? 'Открыта' : 'Ачылган'}: {cashShift.openedAt}
          </div>
          <hr
            style={{ width: '100%', border: 'none', borderTop: '1px dashed var(--border-strong)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{tx(UI.paymentMethods.cash, lang)}:</span>
            <span>{formatSom(cashShift.cashTotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{tx(UI.paymentMethods.card, lang)}:</span>
            <span>{formatSom(cashShift.cardTotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>QR / MBank:</span>
            <span>{formatSom(cashShift.qrTotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{tx(UI.paymentMethods.bonus, lang)}:</span>
            <span>{formatSom(cashShift.bonusTotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{lang === 'ru' ? 'Возвраты' : 'Кайтаруулар'}:</span>
            <span>{formatSom(cashShift.refundsTotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-secondary)' }}>
            <span>{lang === 'ru' ? 'Дом / Хозяева (0 сом)' : 'Үй / Ээлери (0 сом)'}:</span>
            <span>
              {cashShift.compChecksCount} {lang === 'ru' ? 'чек.' : 'чек'} ({formatSom(cashShift.compTotal)})
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-secondary)' }}>
            <span>{lang === 'ru' ? 'Иностранцы' : 'Чет элдиктер'}:</span>
            <span>
              {cashShift.foreignChecksCount} {lang === 'ru' ? 'чек.' : 'чек'} /{' '}
              {formatSom(cashShift.foreignRevenueTotal)}
            </span>
          </div>
          <hr
            style={{ width: '100%', border: 'none', borderTop: '1px dashed var(--border-strong)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>{lang === 'ru' ? 'ИТОГО (чистая выручка):' : 'ЖАЛПЫ (таза киреше):'}</span>
            <span>{formatSom(netRev)}</span>
          </div>
        </div>
      </Modal>
    </div>
  );
};
