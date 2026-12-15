import React from 'react';
import { Archive, Download, MessageCircle, Printer } from 'lucide-react';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { ClosedCheck } from '../../../types';
import { downloadReceiptFile, formatReceiptText } from '../../../utils/posHardware';
import { Modal } from '../../Layout/Modal';

interface PosCheckModalsProps {
  receiptCheck: ClosedCheck | null;
  onCloseReceipt: () => void;
  inspectCheck: ClosedCheck | null;
  onCloseInspect: () => void;
  onPrintFromInspect: (check: ClosedCheck) => void;
}

export const PosCheckModals: React.FC<PosCheckModalsProps> = ({
  receiptCheck,
  onCloseReceipt,
  inspectCheck,
  onCloseInspect,
  onPrintFromInspect,
}) => {
  const { lang, currentStaff, hardwareSettings, dispatchWhatsApp, notify } = useRestaurant();
  const canViewFinancials = currentStaff.permissions.canViewFinancials;

  return (
    <>
      {/* Deep Closed Check Inspector Modal */}
      <Modal
        open={Boolean(inspectCheck)}
        onClose={onCloseInspect}
        wide
        title={
          inspectCheck
            ? `${lang === 'ru' ? 'Детализация чека' : 'Чек маалыматы'} · ${inspectCheck.checkNumber}`
            : ''
        }
        footer={
          inspectCheck && (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => onPrintFromInspect(inspectCheck)}
              >
                <Printer size={14} /> {lang === 'ru' ? 'Печать (2 экз.)' : 'Басуу (2 нуска)'}
              </button>
              <button type="button" className="btn btn-primary" onClick={onCloseInspect}>
                {tx(UI.common.close, lang)}
              </button>
            </>
          )
        }
      >
        {inspectCheck && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-row-2">
              <div className="card card-pad" style={{ background: 'var(--bg-surface-soft)' }}>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                  {lang === 'ru' ? 'Ответственность и время' : 'Жооптуулар'}
                </div>
                <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3, fontSize: 13 }}>
                  <div>
                    {tx(UI.common.table, lang)}: <strong>{tx(inspectCheck.tableLabel, lang)}</strong> ({inspectCheck.orderNumber})
                  </div>
                  <div>
                    {tx(UI.common.date, lang)}: <strong>{inspectCheck.date}</strong> · {inspectCheck.openedAt ?? '—'} →{' '}
                    <strong>{inspectCheck.closedAt}</strong>
                  </div>
                  <div>
                    {lang === 'ru' ? 'Создал заказ:' : 'Ачкан:'} <strong>{inspectCheck.createdBy}</strong>
                  </div>
                  <div>
                    {lang === 'ru' ? 'Закрыл чек:' : 'Жапкан:'} <strong>{inspectCheck.closedBy}</strong>
                  </div>
                  {inspectCheck.refunded && (
                    <div>
                      <span className="flag-badge">{lang === 'ru' ? 'ВОЗВРАТ ЧЕКА' : 'ЧЕК КАЙТАРЫЛГАН'}</span>
                    </div>
                  )}
                  {inspectCheck.isPartialSplit && inspectCheck.splitGuestLabel && (
                    <div>
                      {lang === 'ru' ? 'Сплит:' : 'Бөлүнгөн:'} <span className="pill">{inspectCheck.splitGuestLabel}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="card card-pad" style={{ background: 'var(--bg-surface-soft)' }}>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                  {canViewFinancials
                    ? lang === 'ru'
                      ? 'Финансы чека (ТТК)'
                      : 'Чек финансысы'
                    : lang === 'ru'
                    ? 'Оплата по чеку'
                    : 'Чек төлөмү'}
                </div>
                <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3, fontSize: 13 }}>
                  <div>
                    {lang === 'ru' ? 'Итого по чеку:' : 'Жалпы:'}{' '}
                    <strong>{inspectCheck.isHouseComp ? '0 сом (Дом)' : formatSom(inspectCheck.total)}</strong>
                  </div>
                  {inspectCheck.discountAmount > 0 && (
                    <div>
                      {lang === 'ru' ? 'Скидка:' : 'Арзандатуу:'} -{formatSom(inspectCheck.discountAmount)}
                    </div>
                  )}
                  {(inspectCheck.surchargeAmount ?? 0) > 0 && (
                    <div>
                      {lang === 'ru' ? 'Надбавка:' : 'Кошумча:'} +{formatSom(inspectCheck.surchargeAmount ?? 0)}
                    </div>
                  )}
                  {canViewFinancials && (
                    <>
                      <div>
                        {lang === 'ru' ? 'Себестоимость сырья (Food Cost):' : 'Өздүк нарк:'}{' '}
                        <strong>{formatSom(inspectCheck.foodCostTotal)}</strong>
                      </div>
                      <div>
                        {lang === 'ru' ? 'Валовая прибыль по чеку:' : 'Чектен пайда:'}{' '}
                        <strong>{formatSom(inspectCheck.grossProfit)}</strong>
                      </div>
                    </>
                  )}
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                    {inspectCheck.payments.map((p, idx) => (
                      <span key={idx} className="pill">
                        {tx(UI.paymentMethods[p.method], lang)}: {formatSom(p.amount)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {inspectCheck.itemsSnapshot && inspectCheck.itemsSnapshot.length > 0 && (
              <div>
                <strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
                  {lang === 'ru' ? 'Позиции чека:' : 'Чектеги тамактар:'}
                </strong>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{lang === 'ru' ? 'Блюдо' : 'Тамак'}</th>
                        <th>{tx(UI.common.guest, lang)}</th>
                        <th>{lang === 'ru' ? 'Кол-во' : 'Саны'}</th>
                        <th>{tx(UI.common.sum, lang)}</th>
                        {canViewFinancials && <th>Food Cost</th>}
                        {canViewFinancials && <th>{lang === 'ru' ? 'Прибыль' : 'Пайда'}</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {inspectCheck.itemsSnapshot.map((line, idx) => (
                        <tr key={`${line.dishId}-${idx}`}>
                          <td>
                            <strong>{tx(line.name, lang)}</strong>
                            {line.modifiersText && (
                              <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>+ {line.modifiersText}</div>
                            )}
                            {line.note && (
                              <div style={{ fontSize: 11, fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                                «{line.note}»
                              </div>
                            )}
                          </td>
                          <td>{line.guestSeat ? `Г${line.guestSeat}` : '—'}</td>
                          <td>{line.qty}</td>
                          <td>
                            <strong>{formatSom(line.lineTotal)}</strong>
                          </td>
                          {canViewFinancials && <td>{formatSom(line.foodCost ?? 0)}</td>}
                          {canViewFinancials && <td>{formatSom(line.grossProfit ?? line.lineTotal)}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {inspectCheck.previousPaidItems && inspectCheck.previousPaidItems.length > 0 && (
              <div className="paid-summary-box">
                <strong style={{ fontSize: 12.5 }}>
                  {lang === 'ru'
                    ? `Свод ранее оплаченных блюд по этому столу (${formatSom(inspectCheck.previousPaidTotal ?? 0)}):`
                    : `Мурун төлөнгөн тамактар (${formatSom(inspectCheck.previousPaidTotal ?? 0)}):`}
                </strong>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  {inspectCheck.previousPaidItems.map((pi, i) => (
                    <span key={`${pi.dishId}-prev-${i}`} className="pill">
                      ✓ {tx(pi.name, lang)} × {pi.qty} ({formatSom(pi.lineTotal)})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {inspectCheck.ingredientBreakdown && inspectCheck.ingredientBreakdown.length > 0 && (
              <div>
                <strong style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>
                  {lang === 'ru' ? 'Уход ингредиентов со склада по этому чеку:' : 'Кампа эсебинен чыгарылган азыктар:'}
                </strong>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{lang === 'ru' ? 'Ингредиент' : 'Азык'}</th>
                        <th>{lang === 'ru' ? 'Блюдо' : 'Тамак'}</th>
                        <th>{lang === 'ru' ? 'Склад' : 'Кампа'}</th>
                        <th>{lang === 'ru' ? 'Списано' : 'Чыгыш'}</th>
                        <th>{tx(UI.common.sum, lang)}</th>
                        <th>{lang === 'ru' ? 'Остаток после' : 'Калдык'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inspectCheck.ingredientBreakdown.map((u, idx) => (
                        <tr key={`${u.ingredientId}-${idx}`}>
                          <td>
                            <strong>{tx(u.name, lang)}</strong>
                          </td>
                          <td>{u.dishName ? tx(u.dishName, lang) : '—'}</td>
                          <td>{tx(UI.warehouseZones[u.warehouseId], lang)}</td>
                          <td>
                            -{u.qtyUsed} {tx(u.unit, lang)}
                          </td>
                          <td>{formatSom(u.totalCost)}</td>
                          <td>
                            {u.stockAfter} {tx(u.unit, lang)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {inspectCheck.eventLog && inspectCheck.eventLog.length > 0 && (
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)', background: 'var(--bg-surface-soft)', padding: 10, borderRadius: 8 }}>
                <strong>{lang === 'ru' ? 'История действий по заказу:' : 'Буйрутма тарыхы:'}</strong>
                {inspectCheck.eventLog.map((ev, i) => (
                  <div key={i}>• {ev}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Dual-Copy Receipt Modal (rendered after Inspect so it stacks on top cleanly) */}
      <Modal
        open={Boolean(receiptCheck)}
        onClose={onCloseReceipt}
        wide
        title={
          receiptCheck
            ? `${lang === 'ru' ? 'Печать и архив чека' : 'Чек'} · ${receiptCheck.checkNumber}`
            : ''
        }
        footer={
          receiptCheck && (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  downloadReceiptFile(receiptCheck, lang, hardwareSettings.printTwoCopies);
                  notify(lang === 'ru' ? 'Чек сохранён в файл на ПК' : 'Файл сакталды');
                }}
              >
                <Download size={14} /> {lang === 'ru' ? 'Скачать (.txt)' : 'Жүктөө (.txt)'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const msg = `${receiptCheck.checkNumber} (${tx(receiptCheck.tableLabel, 'ru')}): ${
                    receiptCheck.isHouseComp
                      ? `ДОМ 0 сом (номинал ${formatSom(receiptCheck.compNominalValue ?? receiptCheck.subtotal)})`
                      : formatSom(receiptCheck.total)
                  } · Закрыл: ${receiptCheck.closedBy}`;
                  const url = dispatchWhatsApp('Чек', msg);
                  window.open(url, '_blank', 'noopener,noreferrer');
                }}
              >
                <MessageCircle size={14} /> WhatsApp
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  window.print();
                  notify(
                    hardwareSettings.printTwoCopies
                      ? lang === 'ru'
                        ? 'Отправлено на печать: 2 копии'
                        : 'Басууга жөнөтүлдү: 2 нуска'
                      : lang === 'ru'
                      ? 'Отправлено на печать: 1 копия'
                      : 'Басууга жөнөтүлдү: 1 нуска'
                  );
                }}
              >
                <Printer size={14} /> {hardwareSettings.printTwoCopies ? (lang === 'ru' ? 'Печать (2 копии)' : 'Басуу (2 нуска)') : lang === 'ru' ? 'Печать' : 'Басуу'}
              </button>
            </>
          )
        }
      >
        {receiptCheck && (
          <div className="receipt-print-sheet" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="pill pill-dark">
                {hardwareSettings.printTwoCopies ? '2 экз.: Оригинал + Копия' : '1 экз.'}
              </span>
              <span className="pill">
                {lang === 'ru' ? 'Создал:' : 'Ачкан:'} {receiptCheck.createdBy}
              </span>
              <span className="pill">
                {lang === 'ru' ? 'Закрыл:' : 'Жапкан:'} {receiptCheck.closedBy}
              </span>
              {receiptCheck.archivedLocally && (
                <span className="pill">
                  <Archive size={11} /> {lang === 'ru' ? 'Архив ПК' : 'Архив'}
                </span>
              )}
            </div>
            <div className={hardwareSettings.printTwoCopies ? 'dual-receipt-grid' : ''}>
              <pre className="receipt-paper">{formatReceiptText(receiptCheck, lang, 'ORIGINAL')}</pre>
              {hardwareSettings.printTwoCopies && (
                <pre className="receipt-paper">{formatReceiptText(receiptCheck, lang, 'COPY')}</pre>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
