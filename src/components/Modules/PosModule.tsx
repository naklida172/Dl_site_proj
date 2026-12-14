import React, { useState } from 'react';
import {
  Archive,
  ArrowRightLeft,
  CreditCard,
  Download,
  Flag,
  Flame,
  Globe,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Smartphone,
  Split,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { STATION_NAMES, UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import {
  ClosedCheck,
  CourseNumber,
  ForeignCurrency,
  LText,
  MenuDish,
  OrderTicket,
  PaymentMethod,
  PaymentSplit,
} from '../../types';
import {
  downloadArchiveBundle,
  downloadReceiptFile,
  formatForeignAmount,
  formatReceiptText,
} from '../../utils/posHardware';
import { Modal } from '../Layout/Modal';

type PayMode = 'single' | 'split' | 'house_comp';
type CheckFilter = 'all' | 'paid' | 'house_comp' | 'foreign';

export const PosModule: React.FC = () => {
  const {
    lang,
    activeTab,
    setActiveTab,
    searchQuery,
    orders,
    selectedOrderId,
    setSelectedOrderId,
    closedChecks,
    archivedChecks,
    tables,
    categories,
    dishes,
    modifierGroups,
    discounts,
    currentStaff,
    hardwareSettings,
    updateHardwareSettings,
    dispatchWhatsApp,
    addDishToOrder,
    updateOrderItemQty,
    removeOrderItem,
    moveOrderItemToGuest,
    transferOrderToTable,
    applyOrderDiscount,
    setOrderMeta,
    requestPrecheck,
    sendOrderToKitchen,
    payAndCloseOrder,
    cancelOrder,
    voidClosedCheck,
    createFastOrder,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const [mobilePane, setMobilePane] = useState<'menu' | 'ticket'>('menu');

  const [catFilter, setCatFilter] = useState<string>('all');
  const [guestSeatFilter, setGuestSeatFilter] = useState<number>(1);
  const [maxSeats, setMaxSeats] = useState<number>(3);
  const [course, setCourse] = useState<CourseNumber>(1);
  const [checkFilter, setCheckFilter] = useState<CheckFilter>('all');

  // Automatic Modifier Modal
  const [modDish, setModDish] = useState<MenuDish | null>(null);
  const [selectedModIds, setSelectedModIds] = useState<string[]>([]);
  const [modNote, setModNote] = useState('');

  // Transfer & Guest Split Modals
  const [transferOpen, setTransferOpen] = useState(false);
  const [targetTableId, setTargetTableId] = useState('');
  const [splitOpen, setSplitOpen] = useState(false);

  // Payment Modal (Single / Split Cash+Non-cash / House Comp 0)
  const [payOpen, setPayOpen] = useState(false);
  const [payMode, setPayMode] = useState<PayMode>('single');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('card');
  const [cashTendered, setCashTendered] = useState('');
  const [splitCash, setSplitCash] = useState('0');
  const [splitCard, setSplitCard] = useState('0');
  const [splitQr, setSplitQr] = useState('0');
  const [compReason, setCompReason] = useState('Визит хозяев / друзей владельца');

  // Dual-Copy Receipt Modal (Original + Copy)
  const [receiptCheck, setReceiptCheck] = useState<ClosedCheck | null>(null);

  // Cancel Active Order Modal
  const [cancelTargetOrder, setCancelTargetOrder] = useState<OrderTicket | null>(null);
  const [cancelPreset, setCancelPreset] = useState('Гость передумал');
  const [cancelCustomReason, setCancelCustomReason] = useState('');
  const [cancelWriteOffSent, setCancelWriteOffSent] = useState(false);

  const q = searchQuery.trim().toLowerCase();
  const activeOrder = orders.find((o) => o.id === selectedOrderId) ?? orders[0];

  const calcOrderTotals = (ord = activeOrder) => {
    if (!ord) return { subtotal: 0, discountAmt: 0, total: 0 };
    const subtotal = ord.items.reduce(
      (sum, it) => sum + (it.unitPrice + it.modifiers.reduce((ms, m) => ms + m.priceDelta, 0)) * it.qty,
      0
    );
    const rule = discounts.find((d) => d.id === ord.discountId);
    const delta = rule ? Math.round((subtotal * rule.percent) / 100) * (rule.kind === 'discount' ? 1 : -1) : 0;
    return { subtotal, discountAmt: delta, total: Math.max(0, subtotal - delta) };
  };

  const openCancelOrderModal = (ord: OrderTicket) => {
    setCancelTargetOrder(ord);
    setCancelPreset('Гость передумал');
    setCancelCustomReason('');
    setCancelWriteOffSent(false);
  };

  const handleConfirmCancelOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTargetOrder) return;
    const reason = cancelCustomReason.trim()
      ? `${cancelPreset}: ${cancelCustomReason.trim()}`
      : cancelPreset;
    const ordNum = cancelTargetOrder.orderNumber;
    const tblNum = cancelTargetOrder.tableNumber;
    cancelOrder(cancelTargetOrder.id, reason, { writeOffSentItems: cancelWriteOffSent });
    setCancelTargetOrder(null);
    notify(
      lang === 'ru'
        ? `Заказ ${ordNum}${tblNum ? ` (Стол ${tblNum} освобождён)` : ''} отменён`
        : `${ordNum} буйрутмасы жокко чыгарылды`
    );
  };

  const renderCancelOrderModal = () => {
    const sentCount = cancelTargetOrder ? cancelTargetOrder.items.filter((i) => i.sentToKitchen).length : 0;
    const targetTotals = cancelTargetOrder ? calcOrderTotals(cancelTargetOrder) : { subtotal: 0, discountAmt: 0, total: 0 };
    return (
      <Modal
        open={Boolean(cancelTargetOrder)}
        onClose={() => setCancelTargetOrder(null)}
        title={
          cancelTargetOrder
            ? `${lang === 'ru' ? 'Отмена заказа' : 'Буйрутманы жокко чыгаруу'} · ${cancelTargetOrder.orderNumber}`
            : ''
        }
        footer={
          <>
            <button type="button" className="btn" onClick={() => setCancelTargetOrder(null)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="pos-cancel-order-form" className="btn btn-primary">
              <XCircle size={14} />
              {lang === 'ru' ? 'Подтвердить отмену' : 'Жокко чыгаруу'}
            </button>
          </>
        }
      >
        {cancelTargetOrder && (
          <form id="pos-cancel-order-form" className="form-grid" onSubmit={handleConfirmCancelOrder}>
            <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-well)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 700 }}>
                  {cancelTargetOrder.tableNumber
                    ? `${tx(UI.common.table, lang)} ${cancelTargetOrder.tableNumber} · ${cancelTargetOrder.orderNumber}`
                    : `${lang === 'ru' ? 'Быстрый чек' : 'Тез чек'} · ${cancelTargetOrder.orderNumber}`}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                  {cancelTargetOrder.items.reduce((a, b) => a + b.qty, 0)} {lang === 'ru' ? 'поз.' : 'тамак'} · {cancelTargetOrder.waiter}
                </div>
              </div>
              <strong style={{ fontSize: 16 }}>{formatSom(targetTotals.total)}</strong>
            </div>

            {sentCount > 0 && (
              <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-surface-soft)', border: '1px solid var(--border-strong)', fontSize: 12 }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>
                  {lang === 'ru'
                    ? `Внимание: ${sentCount} поз. уже отправлены на кухню — активные тикеты будут сняты с KDS.`
                    : `Көңүл буруңуз: ${sentCount} тамак ашканага жөнөтүлгөн — KDS тикеттери алынат.`}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={cancelWriteOffSent}
                    onChange={(e) => setCancelWriteOffSent(e.target.checked)}
                  />
                  <span>
                    {lang === 'ru'
                      ? 'Списать продукты по ТТК за отправленные на кухню блюда'
                      : 'Ашканага жөнөтүлгөн тамактардын азыктарын эсептен чыгаруу'}
                  </span>
                </label>
              </div>
            )}

            <div className="field">
              <label>{lang === 'ru' ? 'Причина отмены' : 'Жокко чыгаруу себеби'}</label>
              <select className="select" value={cancelPreset} onChange={(e) => setCancelPreset(e.target.value)}>
                <option value="Гость передумал">{lang === 'ru' ? 'Гость передумал' : 'Конок оюнан кайтты'}</option>
                <option value="Ошибка официанта">{lang === 'ru' ? 'Ошибка официанта' : 'Официанттын катасы'}</option>
                <option value="Долгое ожидание">{lang === 'ru' ? 'Долгое ожидание' : 'Узак күтүү'}</option>
                <option value="Блюдо в стоп-листе">{lang === 'ru' ? 'Блюдо в стоп-листе' : 'Тамак стоп-листте'}</option>
                <option value="Тестовый заказ">{lang === 'ru' ? 'Тестовый заказ' : 'Тесттик буйрутма'}</option>
                <option value="Другая причина">{lang === 'ru' ? 'Другая причина' : 'Башка себеп'}</option>
              </select>
            </div>

            <div className="field">
              <label>{tx(UI.common.comment, lang)} ({lang === 'ru' ? 'опционально' : 'ыктыярдуу'})</label>
              <input
                className="input"
                value={cancelCustomReason}
                onChange={(e) => setCancelCustomReason(e.target.value)}
                placeholder={lang === 'ru' ? 'Уточнение причины для журнала...' : 'Түшүндүрмө...'}
              />
            </div>
          </form>
        )}
      </Modal>
    );
  };

  // Shared Dual-Copy Receipt Preview Modal
  const renderReceiptModal = () => (
    <Modal
      open={Boolean(receiptCheck)}
      onClose={() => setReceiptCheck(null)}
      title={
        receiptCheck
          ? `${lang === 'ru' ? 'Печать и архив чека' : 'Чекти басуу жана архив'} · ${receiptCheck.checkNumber}`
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
                notify(lang === 'ru' ? 'Чек сохранён в файл на ПК' : 'Чек компьютерге файл болуп сакталды');
              }}
            >
              <Download size={14} />
              {lang === 'ru' ? 'Скачать (.txt)' : 'Жүктөө (.txt)'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const msg = `${receiptCheck.checkNumber} (${tx(receiptCheck.tableLabel, 'ru')}): ${
                  receiptCheck.isHouseComp
                    ? `ДОМ 0 сом (номинал ${formatSom(receiptCheck.compNominalValue ?? receiptCheck.subtotal)})`
                    : formatSom(receiptCheck.total)
                }`;
                const url = dispatchWhatsApp('Чек', msg);
                window.open(url, '_blank', 'noopener,noreferrer');
                notify(lang === 'ru' ? 'Чек передан в WhatsApp' : 'Чек WhatsAppка жөнөтүлдү');
              }}
            >
              <MessageCircle size={14} />
              WhatsApp
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                window.print();
                notify(
                  hardwareSettings.printTwoCopies
                    ? lang === 'ru'
                      ? 'Отправлено на печать: 2 копии (Оригинал + Копия)'
                      : 'Басууга жөнөтүлдү: 2 нуска (Оригинал + Көчүрмө)'
                    : lang === 'ru'
                    ? 'Отправлено на печать: 1 копия'
                    : 'Басууга жөнөтүлдү: 1 нуска'
                );
              }}
            >
              <Printer size={14} />
              {hardwareSettings.printTwoCopies
                ? lang === 'ru'
                  ? 'Печать (2 копии)'
                  : 'Басуу (2 нуска)'
                : lang === 'ru'
                ? 'Печать'
                : 'Басуу'}
            </button>
          </>
        )
      }
    >
      {receiptCheck && (
        <div className="receipt-print-sheet" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span className="pill pill-dark">
              {hardwareSettings.printTwoCopies
                ? lang === 'ru'
                  ? '2 экземпляра: Оригинал + Копия'
                  : '2 нуска: Оригинал + Көчүрмө'
                : '1 экземпляр'}
            </span>
            {receiptCheck.archivedLocally && (
              <span className="pill">
                <Archive size={11} /> {lang === 'ru' ? 'Сохранено локально в архив ПК' : 'Локалдык архивде сакталды'}
              </span>
            )}
            {receiptCheck.isHouseComp && (
              <span className="pill pill-dark">{lang === 'ru' ? 'ДОМ · ПО НУЛЯМ (0 СОМ)' : 'ҮЙ · НӨЛ БОЮНЧА'}</span>
            )}
            {receiptCheck.guestOrigin === 'foreign' && (
              <span className="pill">
                <Globe size={11} /> {tx(UI.guestOrigin.foreign, lang)} ({receiptCheck.foreignCurrency ?? 'USD'})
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
  );

  // Consolidated Orders Dashboard
  if (activeTab === 'all_orders') {
    const filteredOrders = orders.filter(
      (o) =>
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        (o.tableNumber ?? '').toLowerCase().includes(q) ||
        o.waiter.toLowerCase().includes(q)
    );
    return (
      <div>
        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Активные заказы по залу и кассе' : 'Зал жана кассадагы активдүү буйрутмалар'} ({filteredOrders.length})
          </strong>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => createFastOrder({ takenViaMobile: isMobile })}
          >
            <Plus size={15} />
            {tx(UI.common.quickOrder, lang)}
          </button>
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {filteredOrders.map((o) => {
              const { total } = calcOrderTotals(o);
              const unsentCount = o.items.filter((i) => !i.sentToKitchen).length;
              return (
                <div key={o.id} className="mobile-record-card">
                  <div className="mobile-record-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 14 }}>{o.orderNumber}</strong>
                      <span className="pill">
                        {o.tableNumber ? `${tx(UI.common.table, lang)} ${o.tableNumber}` : (lang === 'ru' ? 'Быстрый чек' : 'Тез чек')}
                      </span>
                      {o.isHouseComp && <span className="pill pill-dark">ДОМ · 0</span>}
                      {o.guestOrigin === 'foreign' && <span className="pill">ИН ({o.foreignCurrency ?? 'USD'})</span>}
                      {o.takenViaMobile && (
                        <span className="pill">
                          <Smartphone size={11} />
                        </span>
                      )}
                    </div>
                    <span className={`pill ${o.precheckRequested ? 'pill-dark' : 'pill-mid'}`}>
                      {o.precheckRequested
                        ? tx(UI.tableStatus.precheck, lang)
                        : unsentCount > 0
                        ? lang === 'ru'
                          ? `Не отправлено: ${unsentCount}`
                          : `Жөнөтүлбөдү: ${unsentCount}`
                        : lang === 'ru'
                        ? 'На кухне'
                        : 'Ашканада'}
                    </span>
                  </div>
                  <div className="mobile-record-meta">
                    <span>{o.waiter}</span>
                    <span>{o.openedAt}</span>
                    <span>{o.items.reduce((a, b) => a + b.qty, 0)} {lang === 'ru' ? 'поз.' : 'тамак'}</span>
                  </div>
                  <div className="mobile-record-foot">
                    <strong style={{ fontSize: 15 }}>{o.isHouseComp ? '0 сом (Дом)' : formatSom(total)}</strong>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ color: '#b42318', borderColor: '#fecdca' }}
                        onClick={() => openCancelOrderModal(o)}
                      >
                        <XCircle size={13} />
                        {lang === 'ru' ? 'Отменить заказ' : 'Жокко чыгаруу'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          setSelectedOrderId(o.id);
                          setActiveTab('terminal');
                          setMobilePane('ticket');
                        }}
                      >
                        {lang === 'ru' ? 'Открыть' : 'Ачуу'}
                      </button>
                    </div>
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
                  <th>№</th>
                  <th>{tx(UI.common.table, lang)}</th>
                  <th>{tx(UI.common.waiter, lang)}</th>
                  <th>{lang === 'ru' ? 'Метки' : 'Белгилер'}</th>
                  <th>{lang === 'ru' ? 'Открыт' : 'Ачылды'}</th>
                  <th>{lang === 'ru' ? 'Позиций' : 'Тамактар'}</th>
                  <th>{tx(UI.common.sum, lang)}</th>
                  <th>{tx(UI.common.status, lang)}</th>
                  <th>{tx(UI.common.actions, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => {
                  const { total } = calcOrderTotals(o);
                  const unsentCount = o.items.filter((i) => !i.sentToKitchen).length;
                  return (
                    <tr key={o.id}>
                      <td><strong>{o.orderNumber}</strong></td>
                      <td>
                        <span className="pill">
                          {o.tableNumber ? `${tx(UI.common.table, lang)} ${o.tableNumber}` : (lang === 'ru' ? 'Быстрый чек' : 'Тез чек')}
                        </span>
                      </td>
                      <td>{o.waiter}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {o.isHouseComp && <span className="pill pill-dark">ДОМ · 0</span>}
                          {o.guestOrigin === 'foreign' && <span className="pill">Иностранцы · {o.foreignCurrency ?? 'USD'}</span>}
                          {o.takenViaMobile && (
                            <span className="pill">
                              <Smartphone size={11} /> Телефон
                            </span>
                          )}
                        </div>
                      </td>
                      <td>{o.openedAt}</td>
                      <td>{o.items.reduce((a, b) => a + b.qty, 0)}</td>
                      <td style={{ fontWeight: 700 }}>{o.isHouseComp ? '0 сом (Дом)' : formatSom(total)}</td>
                      <td>
                        <span className={`pill ${o.precheckRequested ? 'pill-dark' : 'pill-mid'}`}>
                          {o.precheckRequested
                            ? tx(UI.tableStatus.precheck, lang)
                            : unsentCount > 0
                            ? lang === 'ru'
                              ? `Не отправлено: ${unsentCount}`
                              : `Жөнөтүлбөдү: ${unsentCount}`
                            : lang === 'ru'
                            ? 'На кухне'
                            : 'Ашканада'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              setSelectedOrderId(o.id);
                              setActiveTab('terminal');
                            }}
                          >
                            {lang === 'ru' ? 'Открыть' : 'Ачуу'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ color: '#b42318', borderColor: '#fecdca' }}
                            title={lang === 'ru' ? 'Отменить заказ' : 'Буйрутманы жокко чыгаруу'}
                            onClick={() => openCancelOrderModal(o)}
                          >
                            <XCircle size={13} />
                            {lang === 'ru' ? 'Отменить заказ' : 'Жокко чыгаруу'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {renderCancelOrderModal()}
      </div>
    );
  }

  // Closed Checks & Local PC Archive
  if (activeTab === 'closed_checks') {
    const filteredChecks = closedChecks.filter((c) => {
      const qOk =
        !q ||
        c.checkNumber.toLowerCase().includes(q) ||
        c.orderNumber.toLowerCase().includes(q) ||
        tx(c.tableLabel, lang).toLowerCase().includes(q);
      if (!qOk) return false;
      if (checkFilter === 'paid') return !c.isHouseComp && !c.refunded;
      if (checkFilter === 'house_comp') return Boolean(c.isHouseComp);
      if (checkFilter === 'foreign') return c.guestOrigin === 'foreign';
      return true;
    });

    return (
      <div>
        <div className="toolbar-row">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Закрытые чеки и локальный архив ПК' : 'Жабылган чектер жана локалдык архив'} ({filteredChecks.length})
            </strong>
            <div className="seg-control">
              {([
                { id: 'all', label: lang === 'ru' ? `Все (${closedChecks.length})` : `Баары (${closedChecks.length})` },
                { id: 'paid', label: lang === 'ru' ? 'Оплаченные' : 'Төлөнгөн' },
                { id: 'house_comp', label: lang === 'ru' ? 'Хозяева / Дом (0)' : 'Ээлер (0)' },
                { id: 'foreign', label: lang === 'ru' ? 'Иностранцы' : 'Чет элдиктер' },
              ] as { id: CheckFilter; label: string }[]).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`seg-btn ${checkFilter === f.id ? 'active' : ''}`}
                  onClick={() => setCheckFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn"
            onClick={() => {
              downloadArchiveBundle(archivedChecks, lang);
              notify(
                lang === 'ru'
                  ? `Архив из ${archivedChecks.length} чеков выгружен на ПК`
                  : `${archivedChecks.length} чек архиви компьютерге жүктөлдү`
              );
            }}
          >
            <Archive size={14} />
            {lang === 'ru' ? `Выгрузить архив ПК (${archivedChecks.length})` : `Архивди жүктөө (${archivedChecks.length})`}
          </button>
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {filteredChecks.map((c) => (
              <div key={c.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <div>
                    <strong style={{ fontSize: 14 }}>{c.checkNumber}</strong>
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)', marginLeft: 6 }}>{c.orderNumber}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    <span className="pill">{tx(c.tableLabel, lang)}</span>
                    {c.isHouseComp && <span className="pill pill-dark">ДОМ · 0</span>}
                    {c.guestOrigin === 'foreign' && <span className="pill">ИН ({c.foreignCurrency ?? 'USD'})</span>}
                  </div>
                </div>
                <div className="mobile-record-meta">
                  <span>{c.waiter}</span>
                  <span>{c.closedAt}</span>
                  {c.copiesPrinted && <span>{c.copiesPrinted} экз.</span>}
                  {c.archivedLocally && <span>Архив ПК</span>}
                </div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {c.payments.map((p, idx) => (
                    <span key={idx} className="pill">
                      {tx(UI.paymentMethods[p.method], lang)}: {formatSom(p.amount)}
                    </span>
                  ))}
                  {c.isHouseComp && c.compNominalValue !== undefined && (
                    <span className="pill">Номинал: {formatSom(c.compNominalValue)}</span>
                  )}
                </div>
                <div className="mobile-record-foot">
                  <strong style={{ fontSize: 15, textDecoration: c.refunded ? 'line-through' : 'none' }}>{formatSom(c.total)}</strong>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-sm" onClick={() => setReceiptCheck(c)}>
                      <Printer size={12} /> 2 экз.
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => downloadReceiptFile(c, lang, hardwareSettings.printTwoCopies)}
                    >
                      <Download size={12} />
                    </button>
                    {!c.refunded && !c.isHouseComp && currentStaff.permissions.canVoidCheck && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          voidClosedCheck(c.id);
                          notify(lang === 'ru' ? `Выполнен возврат чека ${c.checkNumber}` : `${c.checkNumber} чеги кайтарылды`);
                        }}
                      >
                        <RotateCcw size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{lang === 'ru' ? 'Чек №' : 'Чек №'}</th>
                  <th>{lang === 'ru' ? 'Заказ / Стол' : 'Буйрутма / Стол'}</th>
                  <th>{tx(UI.common.waiter, lang)}</th>
                  <th>{lang === 'ru' ? 'Закрыт / Архив' : 'Жабылды'}</th>
                  <th>{lang === 'ru' ? 'Оплата и тип гостя' : 'Төлөм түрү'}</th>
                  <th>{tx(UI.common.sum, lang)}</th>
                  <th>{tx(UI.common.actions, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {filteredChecks.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.checkNumber}</strong>
                      <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{c.orderNumber}</div>
                    </td>
                    <td>
                      <div>{tx(c.tableLabel, lang)}</div>
                      <div style={{ display: 'flex', gap: 4, marginTop: 2, flexWrap: 'wrap' }}>
                        {c.isHouseComp && <span className="pill pill-dark">ДОМ · 0 сом</span>}
                        {c.guestOrigin === 'foreign' && <span className="pill">Иностранцы · {c.foreignCurrency ?? 'USD'}</span>}
                      </div>
                    </td>
                    <td>{c.waiter}</td>
                    <td>
                      <div>{c.closedAt}</div>
                      <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                        {c.copiesPrinted ?? 2} экз. · {c.archivedLocally ? 'В архиве ПК' : '—'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {c.payments.map((p, idx) => (
                          <span key={idx} className="pill">
                            {tx(UI.paymentMethods[p.method], lang)}: {formatSom(p.amount)}
                          </span>
                        ))}
                        {c.isHouseComp && c.compNominalValue !== undefined && (
                          <span className="pill">Номинал: {formatSom(c.compNominalValue)}</span>
                        )}
                      </div>
                    </td>
                    <td style={{ fontWeight: 700, textDecoration: c.refunded ? 'line-through' : 'none' }}>
                      {formatSom(c.total)}
                      {!c.isHouseComp && c.guestOrigin === 'foreign' && c.foreignCurrency && c.foreignCurrency !== 'KGS' && (
                        <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--ink-secondary)' }}>
                          ≈ {formatForeignAmount(c.total, c.foreignCurrency)}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-sm" onClick={() => setReceiptCheck(c)}>
                          <Printer size={12} /> 2 экз.
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-icon"
                          title={lang === 'ru' ? 'Скачать чек на ПК' : 'Файлды жүктөө'}
                          onClick={() => downloadReceiptFile(c, lang, hardwareSettings.printTwoCopies)}
                        >
                          <Download size={12} />
                        </button>
                        {c.refunded ? (
                          <span className="pill pill-dark">{lang === 'ru' ? 'Возврат' : 'Кайтарылды'}</span>
                        ) : (
                          !c.isHouseComp &&
                          currentStaff.permissions.canVoidCheck && (
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => {
                                voidClosedCheck(c.id);
                                notify(lang === 'ru' ? `Выполнен возврат чека ${c.checkNumber}` : `${c.checkNumber} чеги кайтарылды`);
                              }}
                            >
                              <RotateCcw size={12} />
                              {lang === 'ru' ? 'Возврат' : 'Кайтаруу'}
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {renderReceiptModal()}
      </div>
    );
  }

  // Order Terminal (POS)
  const handleDishClick = (dish: MenuDish) => {
    if (!activeOrder || dish.stopListed || !dish.active) return;
    if (dish.modifierGroupIds.length > 0) {
      const defaults: string[] = [];
      dish.modifierGroupIds.forEach((gid) => {
        const grp = modifierGroups.find((g) => g.id === gid);
        if (grp?.required && grp.options[0]) defaults.push(grp.options[0].id);
      });
      setSelectedModIds(defaults);
      setModNote('');
      setModDish(dish);
    } else {
      addDishToOrder(activeOrder.id, dish, guestSeatFilter, course, [], '');
      notify(`${tx(dish.name, lang)} +1`);
    }
  };

  const confirmModifierDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modDish || !activeOrder) return;
    const chosen: { optionId: string; name: LText; priceDelta: number }[] = [];
    modDish.modifierGroupIds.forEach((gid) => {
      const grp = modifierGroups.find((g) => g.id === gid);
      grp?.options.forEach((opt) => {
        if (selectedModIds.includes(opt.id)) {
          chosen.push({ optionId: opt.id, name: opt.name, priceDelta: opt.priceDelta });
        }
      });
    });
    addDishToOrder(activeOrder.id, modDish, guestSeatFilter, course, chosen, modNote.trim());
    setModDish(null);
    notify(`${tx(modDish.name, lang)} +1`);
  };

  const toggleModOption = (groupId: string, optionId: string, maxSelect: number) => {
    const grp = modifierGroups.find((g) => g.id === groupId);
    if (!grp) return;
    const grpOptIds = grp.options.map((o) => o.id);
    setSelectedModIds((prev) => {
      if (prev.includes(optionId)) {
        if (grp.required && prev.filter((id) => grpOptIds.includes(id)).length <= 1) return prev;
        return prev.filter((id) => id !== optionId);
      }
      if (maxSelect === 1) {
        return [...prev.filter((id) => !grpOptIds.includes(id)), optionId];
      }
      const curInGroup = prev.filter((id) => grpOptIds.includes(id));
      if (curInGroup.length >= maxSelect) return prev;
      return [...prev, optionId];
    });
  };

  const { subtotal, discountAmt, total } = calcOrderTotals(activeOrder);
  const effectivePayable = activeOrder?.isHouseComp ? 0 : total;
  const unsentCount = activeOrder ? activeOrder.items.filter((i) => !i.sentToKitchen).length : 0;
  const freeTables = tables.filter((t) => !t.activeOrderId);

  const visibleDishes = dishes.filter((d) => {
    if (!d.active) return false;
    const catOk = catFilter === 'all' || d.categoryId === catFilter;
    const searchOk =
      !q ||
      tx(d.name, lang).toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.altCode.toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const openPaymentModal = () => {
    if (!activeOrder) return;
    setCashTendered(String(total));
    const halfCash = Math.floor(total / 2 / 100) * 100;
    setSplitCash(String(halfCash));
    setSplitCard(String(total - halfCash));
    setSplitQr('0');
    setPayMode(activeOrder.isHouseComp ? 'house_comp' : 'single');
    setCompReason(activeOrder.compReason ?? 'Визит хозяев / друзей владельца');
    setPayOpen(true);
  };

  const cashAmtNum = Math.max(0, Number(splitCash) || 0);
  const cardAmtNum = Math.max(0, Number(splitCard) || 0);
  const qrAmtNum = Math.max(0, Number(splitQr) || 0);
  const splitSum = cashAmtNum + cardAmtNum + qrAmtNum;
  const splitRemainder = total - splitSum;

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;

    let payments: PaymentSplit[] = [];
    if (payMode === 'house_comp') {
      payments = [{ method: 'house_comp', amount: 0 }];
    } else if (payMode === 'split') {
      if (splitRemainder !== 0) return;
      if (cashAmtNum > 0) payments.push({ method: 'cash', amount: cashAmtNum });
      if (cardAmtNum > 0) payments.push({ method: 'card', amount: cardAmtNum });
      if (qrAmtNum > 0) payments.push({ method: 'qr', amount: qrAmtNum });
    } else {
      payments = [{ method: payMethod, amount: total }];
    }

    const closed = payAndCloseOrder(activeOrder.id, payments, {
      isHouseComp: payMode === 'house_comp',
      compReason: payMode === 'house_comp' ? compReason.trim() : undefined,
    });
    setPayOpen(false);
    setCashTendered('');
    if (closed) {
      setReceiptCheck(closed);
      notify(
        closed.isHouseComp
          ? lang === 'ru'
            ? `Чек хозяев ${closed.checkNumber} закрыт по нулям (0 сом) и сохранён в архив`
            : `Ээлер чеги ${closed.checkNumber} нөл боюнча жабылды`
          : lang === 'ru'
          ? `Чек ${closed.checkNumber} закрыт (${formatSom(closed.total)}) · ${closed.copiesPrinted ?? 2} экз.`
          : `Чек ${closed.checkNumber} жабылды (${formatSom(closed.total)})`
      );
    }
  };

  const itemsCount = activeOrder ? activeOrder.items.reduce((a, b) => a + b.qty, 0) : 0;

  const renderTicketCard = () => {
    if (!activeOrder) return null;
    const isForeign = activeOrder.guestOrigin === 'foreign';
    const curCode = activeOrder.foreignCurrency ?? 'USD';

    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span>
                {activeOrder.tableNumber
                  ? `${tx(UI.common.table, lang)} ${activeOrder.tableNumber} · ${activeOrder.orderNumber}`
                  : `${lang === 'ru' ? 'Быстрый чек' : 'Тез чек'} · ${activeOrder.orderNumber}`}
              </span>
              {activeOrder.takenViaMobile && (
                <span className="pill" title={lang === 'ru' ? 'Заказ вбит с телефона' : 'Телефон аркылуу киргизилди'}>
                  <Smartphone size={11} /> Телефон
                </span>
              )}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
              {activeOrder.waiter} · {lang === 'ru' ? 'Открыт в' : 'Ачылды'} {activeOrder.openedAt}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className="btn btn-sm btn-icon"
              title={lang === 'ru' ? 'Перенести на другой стол' : 'Башка столго которуу'}
              onClick={() => {
                setTargetTableId(freeTables[0]?.id ?? '');
                setTransferOpen(true);
              }}
            >
              <ArrowRightLeft size={13} />
            </button>
            <button
              type="button"
              className="btn btn-sm btn-icon"
              title={lang === 'ru' ? 'Разбить по гостям' : 'Конокторго бөлүү'}
              onClick={() => setSplitOpen(true)}
            >
              <Split size={13} />
            </button>
            <button
              type="button"
              className="btn btn-sm btn-icon"
              style={{ color: '#b42318', borderColor: '#fecdca' }}
              title={lang === 'ru' ? 'Отменить заказ' : 'Буйрутманы жокко чыгаруу'}
              onClick={() => openCancelOrderModal(activeOrder)}
            >
              <XCircle size={13} />
            </button>
          </div>
        </div>

        {/* House Comp & Foreign Guest Quick Toggles */}
        <div style={{ padding: '7px 12px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${isForeign ? 'btn-primary' : ''}`}
              onClick={() =>
                setOrderMeta(activeOrder.id, {
                  guestOrigin: isForeign ? 'local' : 'foreign',
                  foreignCurrency: isForeign ? 'KGS' : curCode === 'KGS' ? 'USD' : curCode,
                })
              }
            >
              <Globe size={12} />
              {isForeign ? tx(UI.guestOrigin.foreign, lang) : tx(UI.guestOrigin.local, lang)}
            </button>
            {isForeign && (
              <select
                className="select"
                style={{ height: 28, minHeight: 28, width: 78, fontSize: 11.5, padding: '0 6px' }}
                value={curCode}
                onChange={(e) => setOrderMeta(activeOrder.id, { foreignCurrency: e.target.value as ForeignCurrency })}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="KZT">KZT</option>
                <option value="RUB">RUB</option>
              </select>
            )}
          </div>

          {currentStaff.permissions.canUseHouseComp && (
            <button
              type="button"
              className={`btn btn-sm ${activeOrder.isHouseComp ? 'btn-primary' : ''}`}
              onClick={() =>
                setOrderMeta(activeOrder.id, {
                  isHouseComp: !activeOrder.isHouseComp,
                  compReason: !activeOrder.isHouseComp ? 'Визит хозяев (дом)' : undefined,
                })
              }
            >
              {activeOrder.isHouseComp
                ? lang === 'ru'
                  ? 'Хозяева / Дом: 0 сом'
                  : 'Ээлер / Үй: 0 сом'
                : lang === 'ru'
                ? 'Дом (0 сом)'
                : 'Үй (0 сом)'}
            </button>
          )}
        </div>

        {/* Guest seat & Course selectors */}
        <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', background: 'var(--bg-surface-soft)', display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <Users size={13} style={{ color: 'var(--ink-muted)' }} />
            {Array.from({ length: maxSeats }, (_, i) => i + 1).map((seat) => (
              <button
                key={seat}
                type="button"
                className={`btn btn-sm ${guestSeatFilter === seat ? 'btn-primary' : ''}`}
                style={{ height: 24, minHeight: 24, padding: '0 8px' }}
                onClick={() => setGuestSeatFilter(seat)}
              >
                Г{seat}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-sm"
              style={{ height: 24, minHeight: 24, padding: '0 7px' }}
              onClick={() => setMaxSeats((s) => Math.min(8, s + 1))}
            >
              +
            </button>
          </div>

          <div className="seg-control">
            {([1, 2, 3] as CourseNumber[]).map((c) => (
              <button
                key={c}
                type="button"
                className={`seg-btn ${course === c ? 'active' : ''}`}
                style={{ padding: '3px 7px', fontSize: 11 }}
                onClick={() => setCourse(c)}
              >
                {c === 3 ? (lang === 'ru' ? 'Десерт' : 'Десерт') : `${c} ${lang === 'ru' ? 'курс' : 'курс'}`}
              </button>
            ))}
          </div>
        </div>

        {/* Order Items List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8, minHeight: isMobile ? 160 : 240 }}>
          {activeOrder.items.length === 0 ? (
            <div className="empty-state" style={{ margin: 'auto 0' }}>
              {isMobile
                ? (lang === 'ru' ? 'Выберите блюда во вкладке «Меню»' : '«Меню» бөлүмүнөн тамак тандаңыз')
                : (lang === 'ru' ? 'Выберите блюда из меню справа' : 'Оң жактан менюдан тамак тандаңыз')}
            </div>
          ) : (
            activeOrder.items.map((item) => {
              const unitFull = item.unitPrice + item.modifiers.reduce((ms, m) => ms + m.priceDelta, 0);
              return (
                <div
                  key={item.id}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: item.sentToKitchen ? 'var(--bg-surface)' : 'var(--bg-surface-soft)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600 }}>{tx(item.name, lang)}</div>
                      <div style={{ fontSize: 11, color: 'var(--ink-muted)', display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                        <span>Г{item.guestSeat}</span>
                        <span>· {item.course} к.</span>
                        <span>· {item.sentToKitchen ? (lang === 'ru' ? 'Отправлено' : 'Жөнөтүлдү') : (lang === 'ru' ? 'Новое' : 'Жаңы')}</span>
                      </div>
                      {item.modifiers.length > 0 && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 3 }}>
                          + {item.modifiers.map((m) => tx(m.name, lang)).join(', ')}
                        </div>
                      )}
                      {item.note && (
                        <div style={{ fontSize: 11.5, fontStyle: 'italic', color: 'var(--ink-secondary)' }}>«{item.note}»</div>
                      )}
                    </div>
                    <strong style={{ whiteSpace: 'nowrap' }}>{formatSom(unitFull * item.qty)}</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button type="button" className="btn btn-sm btn-icon" onClick={() => updateOrderItemQty(activeOrder.id, item.id, -1)}>
                        <Minus size={12} />
                      </button>
                      <span style={{ minWidth: 22, textAlign: 'center', fontWeight: 600 }}>{item.qty}</span>
                      <button type="button" className="btn btn-sm btn-icon" onClick={() => updateOrderItemQty(activeOrder.id, item.id, 1)}>
                        <Plus size={12} />
                      </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <select
                        className="select"
                        style={{ height: 28, minHeight: 28, fontSize: 12, padding: '0 6px', width: 82 }}
                        value={item.guestSeat}
                        onChange={(e) => moveOrderItemToGuest(activeOrder.id, item.id, Number(e.target.value))}
                      >
                        {Array.from({ length: maxSeats }, (_, i) => i + 1).map((s) => (
                          <option key={s} value={s}>{lang === 'ru' ? `Гость ${s}` : `Конок ${s}`}</option>
                        ))}
                      </select>
                      <button type="button" className="btn btn-sm btn-icon" onClick={() => removeOrderItem(activeOrder.id, item.id)}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Discount, Totals & Action Buttons */}
        <div style={{ padding: 12, borderTop: '1px solid var(--border)', background: 'var(--bg-surface-soft)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <select
            className="select"
            style={{ height: 34, minHeight: 34, fontSize: 13 }}
            value={activeOrder.discountId ?? ''}
            onChange={(e) => applyOrderDiscount(activeOrder.id, e.target.value || undefined)}
          >
            <option value="">{lang === 'ru' ? 'Без скидки / наценки' : 'Арзандатуу жок'}</option>
            {discounts.filter((d) => d.active).map((d) => (
              <option key={d.id} value={d.id}>{tx(d.name, lang)}</option>
            ))}
          </select>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-secondary)' }}>
            <span>{lang === 'ru' ? 'Подытог (номинал)' : 'Аралык жыйынтык'}</span>
            <span>{formatSom(subtotal)}</span>
          </div>
          {discountAmt !== 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-secondary)' }}>
              <span>{discountAmt > 0 ? (lang === 'ru' ? 'Скидка' : 'Арзандатуу') : (lang === 'ru' ? 'Надбавка' : 'Кошумча')}</span>
              <span>{discountAmt > 0 ? `-${formatSom(discountAmt)}` : `+${formatSom(Math.abs(discountAmt))}`}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 700, paddingTop: 4, borderTop: '1px solid var(--border)' }}>
            <span>{activeOrder.isHouseComp ? (lang === 'ru' ? 'Дом (по нулям)' : 'Үй (нөл боюнча)') : (lang === 'ru' ? 'Итого к оплате' : 'Төлөм суммасы')}</span>
            <span>{formatSom(effectivePayable)}</span>
          </div>
          {!activeOrder.isHouseComp && isForeign && curCode !== 'KGS' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-secondary)' }}>
              <span>{lang === 'ru' ? `В валюте (${curCode})` : `Валюта (${curCode})`}</span>
              <strong>≈ {formatForeignAmount(effectivePayable, curCode)}</strong>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button
              type="button"
              className="btn"
              disabled={unsentCount === 0}
              onClick={() => {
                sendOrderToKitchen(activeOrder.id);
                notify(lang === 'ru' ? 'Сервис-печать отправлена на кухню (KDS)' : 'Буйрутма ашканага (KDS) жөнөтүлдү');
              }}
            >
              <Flame size={14} />
              {lang === 'ru' ? `На кухню (${unsentCount})` : `Ашканага (${unsentCount})`}
            </button>
            <button
              type="button"
              className="btn"
              disabled={activeOrder.items.length === 0}
              onClick={() => {
                requestPrecheck(activeOrder.id);
                notify(lang === 'ru' ? 'Пречек распечатан' : 'Алдын ала эсеп чыгарылды');
              }}
            >
              <Printer size={14} />
              {lang === 'ru' ? 'Пречек' : 'Пречек'}
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={activeOrder.items.length === 0}
            onClick={openPaymentModal}
          >
            <CreditCard size={15} />
            {activeOrder.isHouseComp
              ? lang === 'ru'
                ? 'Закрыть стол хозяев · 0 сом (2 экз.)'
                : 'Ээлер столун жабуу · 0 сом'
              : lang === 'ru'
              ? `Оплата · ${formatSom(total)}`
              : `Төлөө · ${formatSom(total)}`}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ color: '#b42318', borderColor: '#fecdca', background: '#fef3f2' }}
            onClick={() => openCancelOrderModal(activeOrder)}
          >
            <XCircle size={14} />
            {lang === 'ru' ? 'Отменить заказ' : 'Буйрутманы жокко чыгаруу'}
          </button>
        </div>
      </div>
    );
  };

  const renderMenuPane = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className={isMobile ? 'hscroll-strip' : ''} style={isMobile ? undefined : { display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`subnav-pill ${catFilter === 'all' ? 'active' : ''}`}
          style={{ border: '1px solid var(--border)' }}
          onClick={() => setCatFilter('all')}
        >
          {tx(UI.common.all, lang)}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`subnav-pill ${catFilter === cat.id ? 'active' : ''}`}
            style={{ border: '1px solid var(--border)' }}
            onClick={() => setCatFilter(cat.id)}
          >
            {tx(cat.name, lang)}
          </button>
        ))}
      </div>

      <div className="pos-menu-grid">
        {visibleDishes.map((dish) => (
          <button
            key={dish.id}
            type="button"
            disabled={dish.stopListed}
            className={`dish-tile ${dish.stopListed ? 'stopped' : ''}`}
            onClick={() => handleDishClick(dish)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 600 }}>#{dish.code}</span>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                {dish.flagged && currentStaff.permissions.canViewFlaggedDishes && (
                  <span className="flag-badge" title={dish.flagNote ? tx(dish.flagNote, lang) : ''}>
                    <Flag size={10} />
                  </span>
                )}
                {dish.stopListed ? (
                  <span className="pill pill-dark">{lang === 'ru' ? 'Стоп' : 'Стоп'}</span>
                ) : dish.remainingLimit !== undefined ? (
                  <span className="pill">{dish.remainingLimit} {lang === 'ru' ? 'ост.' : 'калды'}</span>
                ) : dish.modifierGroupIds.length > 0 ? (
                  <span className="pill pill-outline">+ {lang === 'ru' ? 'мод.' : 'кош.'}</span>
                ) : null}
              </div>
            </div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{tx(dish.name, lang)}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
              <strong style={{ fontSize: 14 }}>{formatSom(dish.price)}</strong>
              <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{tx(STATION_NAMES[dish.stationId], lang)}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      {/* Order Switcher Strip */}
      <div className="toolbar-row">
        <div className={isMobile ? 'hscroll-strip' : ''} style={isMobile ? undefined : { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {orders.map((o) => (
            <button
              key={o.id}
              type="button"
              className={`btn btn-sm ${activeOrder?.id === o.id ? 'btn-primary' : ''}`}
              onClick={() => setSelectedOrderId(o.id)}
            >
              {o.tableNumber ? `${tx(UI.common.table, lang)} ${o.tableNumber}` : (lang === 'ru' ? 'Быстрый' : 'Тез')} · {o.orderNumber}
              {o.isHouseComp ? ' (0)' : ''}
            </button>
          ))}
          <button type="button" className="btn btn-sm" onClick={() => createFastOrder({ takenViaMobile: isMobile })}>
            <Plus size={13} />
            {tx(UI.common.quickOrder, lang)}
          </button>
          {activeOrder && (
            <button
              type="button"
              className="btn btn-sm"
              style={{ color: '#b42318', borderColor: '#fecdca', background: '#fef3f2' }}
              onClick={() => openCancelOrderModal(activeOrder)}
            >
              <XCircle size={13} />
              {lang === 'ru' ? 'Отменить заказ' : 'Жокко чыгаруу'}
            </button>
          )}
        </div>
      </div>

      {!activeOrder ? (
        <div className="empty-state">
          {lang === 'ru' ? 'Нет открытых заказов. Откройте стол на плане зала или создайте быстрый заказ.' : 'Ачык буйрутма жок. Зал планынан стол ачыңыз же тез буйрутма түзүңүз.'}
        </div>
      ) : isMobile ? (
        <div>
          <div className="seg-control pos-mobile-tabs">
            <button
              type="button"
              className={`seg-btn ${mobilePane === 'menu' ? 'active' : ''}`}
              onClick={() => setMobilePane('menu')}
            >
              {tx(UI.mobile.menu, lang)}
            </button>
            <button
              type="button"
              className={`seg-btn ${mobilePane === 'ticket' ? 'active' : ''}`}
              onClick={() => setMobilePane('ticket')}
            >
              {tx(UI.mobile.order, lang)} ({itemsCount}) · {formatSom(effectivePayable)}
            </button>
          </div>

          {mobilePane === 'menu' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="card pos-mobile-context">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 13.5 }}>
                    {activeOrder.tableNumber
                      ? `${tx(UI.common.table, lang)} ${activeOrder.tableNumber} · ${activeOrder.orderNumber}`
                      : `${lang === 'ru' ? 'Быстрый чек' : 'Тез чек'} · ${activeOrder.orderNumber}`}
                  </strong>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-icon"
                      title={lang === 'ru' ? 'Перенести на другой стол' : 'Башка столго которуу'}
                      onClick={() => {
                        setTargetTableId(freeTables[0]?.id ?? '');
                        setTransferOpen(true);
                      }}
                    >
                      <ArrowRightLeft size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-icon"
                      title={lang === 'ru' ? 'Разбить по гостям' : 'Конокторго бөлүү'}
                      onClick={() => setSplitOpen(true)}
                    >
                      <Split size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-icon"
                      style={{ color: '#b42318', borderColor: '#fecdca', background: '#fef3f2' }}
                      title={lang === 'ru' ? 'Отменить заказ' : 'Буйрутманы жокко чыгаруу'}
                      onClick={() => openCancelOrderModal(activeOrder)}
                    >
                      <XCircle size={13} />
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <Users size={13} style={{ color: 'var(--ink-muted)' }} />
                    {Array.from({ length: maxSeats }, (_, i) => i + 1).map((seat) => (
                      <button
                        key={seat}
                        type="button"
                        className={`btn btn-sm ${guestSeatFilter === seat ? 'btn-primary' : ''}`}
                        style={{ height: 24, minHeight: 24, padding: '0 8px' }}
                        onClick={() => setGuestSeatFilter(seat)}
                      >
                        Г{seat}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ height: 24, minHeight: 24, padding: '0 7px' }}
                      onClick={() => setMaxSeats((s) => Math.min(8, s + 1))}
                    >
                      +
                    </button>
                  </div>

                  <div className="seg-control">
                    {([1, 2, 3] as CourseNumber[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`seg-btn ${course === c ? 'active' : ''}`}
                        style={{ padding: '3px 7px', fontSize: 11 }}
                        onClick={() => setCourse(c)}
                      >
                        {c === 3 ? (lang === 'ru' ? 'Десерт' : 'Десерт') : `${c} к.`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {renderMenuPane()}

              {activeOrder.items.length > 0 && (
                <div className="pos-mobile-sticky-bar">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      {itemsCount} {lang === 'ru' ? 'поз.' : 'тамак'} · {formatSom(effectivePayable)}
                    </div>
                    {unsentCount > 0 && (
                      <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                        {lang === 'ru' ? `Не отправлено на кухню: ${unsentCount}` : `Ашканага жөнөтүлө элек: ${unsentCount}`}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setMobilePane('ticket')}
                  >
                    {lang === 'ru' ? 'К заказу →' : 'Буйрутмага →'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            renderTicketCard()
          )}
        </div>
      ) : (
        <div className="pos-layout">
          {renderTicketCard()}
          {renderMenuPane()}
        </div>
      )}

      {/* Automatic Modifiers Modal */}
      <Modal
        open={Boolean(modDish)}
        onClose={() => setModDish(null)}
        title={modDish ? `${tx(modDish.name, lang)} · ${formatSom(modDish.price)}` : ''}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setModDish(null)}>{tx(UI.common.cancel, lang)}</button>
            <button type="submit" form="pos-mod-form" className="btn btn-primary">{lang === 'ru' ? 'Добавить в заказ' : 'Буйрутмага кошуу'}</button>
          </>
        }
      >
        {modDish && (
          <form id="pos-mod-form" className="form-grid" onSubmit={confirmModifierDish}>
            {modDish.modifierGroupIds.map((gid) => {
              const grp = modifierGroups.find((g) => g.id === gid);
              if (!grp) return null;
              return (
                <div key={grp.id}>
                  <div style={{ fontWeight: 600, marginBottom: 6, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{tx(grp.name, lang)}</span>
                    <span className="pill">{grp.required ? (lang === 'ru' ? 'Обязательно' : 'Милдеттүү') : (lang === 'ru' ? `До ${grp.maxSelect}` : `${grp.maxSelect} чейин`)}</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {grp.options.map((opt) => {
                      const active = selectedModIds.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className={`btn btn-sm ${active ? 'btn-primary' : ''}`}
                          onClick={() => toggleModOption(grp.id, opt.id, grp.maxSelect)}
                        >
                          {tx(opt.name, lang)} {opt.priceDelta > 0 ? `+${opt.priceDelta}` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <div className="field">
              <label>{lang === 'ru' ? 'Комментарий на кухню' : 'Ашканага түшүндүрмө'}</label>
              <input className="input" value={modNote} onChange={(e) => setModNote(e.target.value)} placeholder={lang === 'ru' ? 'Например: без соли, подать сразу...' : 'Мисалы: тузу аз, дароо берүү...'} />
            </div>
          </form>
        )}
      </Modal>

      {/* Transfer Table Modal */}
      <Modal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title={lang === 'ru' ? 'Перенести заказ на другой стол' : 'Буйрутманы башка столго которуу'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setTransferOpen(false)}>{tx(UI.common.cancel, lang)}</button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!targetTableId || !activeOrder}
              onClick={() => {
                if (activeOrder && targetTableId) {
                  transferOrderToTable(activeOrder.id, targetTableId);
                  setTransferOpen(false);
                  notify(lang === 'ru' ? 'Заказ перенесён на новый стол' : 'Буйрутма жаңы столго которулду');
                }
              }}
            >
              {lang === 'ru' ? 'Перенести' : 'Которуу'}
            </button>
          </>
        }
      >
        <div className="field">
          <label>{lang === 'ru' ? 'Свободный стол' : 'Бош стол'}</label>
          <select className="select" value={targetTableId} onChange={(e) => setTargetTableId(e.target.value)}>
            {freeTables.map((t) => (
              <option key={t.id} value={t.id}>{tx(UI.common.table, lang)} {t.number} ({t.seats} м.)</option>
            ))}
          </select>
        </div>
      </Modal>

      {/* Split by Guests Modal */}
      <Modal
        open={splitOpen}
        onClose={() => setSplitOpen(false)}
        title={lang === 'ru' ? 'Разбивка счёта по гостям' : 'Эсепти коноктор боюнча бөлүү'}
        footer={<button type="button" className="btn btn-primary" onClick={() => setSplitOpen(false)}>{tx(UI.common.close, lang)}</button>}
      >
        {activeOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Array.from(new Set(activeOrder.items.map((i) => i.guestSeat)))
              .sort((a, b) => a - b)
              .map((seat) => {
                const seatItems = activeOrder.items.filter((i) => i.guestSeat === seat);
                const seatSum = seatItems.reduce(
                  (s, it) => s + (it.unitPrice + it.modifiers.reduce((ms, m) => ms + m.priceDelta, 0)) * it.qty,
                  0
                );
                return (
                  <div key={seat} className="card card-pad" style={{ background: 'var(--bg-surface-soft)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong>{lang === 'ru' ? `Гость ${seat}` : `Конок ${seat}`}</strong>
                      <strong>{formatSom(seatSum)}</strong>
                    </div>
                    {seatItems.map((it) => (
                      <div key={it.id} style={{ fontSize: 12, color: 'var(--ink-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{tx(it.name, lang)} × {it.qty}</span>
                        <span>{formatSom(it.unitPrice * it.qty)}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
          </div>
        )}
      </Modal>

      {/* Payment Modal (Single / Split Cash+Non-cash / House Comp 0) */}
      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title={lang === 'ru' ? 'Оплата, разделение и печать чека' : 'Төлөм, бөлүү жана чек басуу'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setPayOpen(false)}>{tx(UI.common.cancel, lang)}</button>
            <button
              type="submit"
              form="pos-pay-form"
              className="btn btn-primary"
              disabled={payMode === 'split' && splitRemainder !== 0}
            >
              {payMode === 'house_comp'
                ? lang === 'ru'
                  ? 'Закрыть по нулям (0 сом)'
                  : 'Нөл боюнча жабуу (0 сом)'
                : hardwareSettings.printTwoCopies
                ? lang === 'ru'
                  ? 'Пробить (2 экз. + архив)'
                  : 'Жабуу (2 нуска)'
                : lang === 'ru'
                ? 'Пробить чек'
                : 'Чекти жабуу'}
            </button>
          </>
        }
      >
        <form id="pos-pay-form" className="form-grid" onSubmit={handlePaySubmit}>
          <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-well)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600 }}>
                {payMode === 'house_comp' ? (lang === 'ru' ? 'К оплате (Хозяева):' : 'Төлөм (Ээлер):') : (lang === 'ru' ? 'К оплате:' : 'Төлөм суммасы:')}
              </div>
              {activeOrder?.guestOrigin === 'foreign' && payMode !== 'house_comp' && (
                <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                  {tx(UI.guestOrigin.foreign, lang)} · ≈ {formatForeignAmount(total, activeOrder.foreignCurrency ?? 'USD')}
                </div>
              )}
            </div>
            <strong style={{ fontSize: 20 }}>{formatSom(payMode === 'house_comp' ? 0 : total)}</strong>
          </div>

          <div className="seg-control">
            <button type="button" className={`seg-btn ${payMode === 'single' ? 'active' : ''}`} onClick={() => setPayMode('single')}>
              {lang === 'ru' ? 'Один способ' : 'Бир ыкма'}
            </button>
            <button type="button" className={`seg-btn ${payMode === 'split' ? 'active' : ''}`} onClick={() => setPayMode('split')}>
              {lang === 'ru' ? 'Нал + Безнал' : 'Накта + Карта'}
            </button>
            {currentStaff.permissions.canUseHouseComp && (
              <button type="button" className={`seg-btn ${payMode === 'house_comp' ? 'active' : ''}`} onClick={() => setPayMode('house_comp')}>
                {lang === 'ru' ? 'Дом (0 сом)' : 'Үй (0 сом)'}
              </button>
            )}
          </div>

          {payMode === 'single' && (
            <>
              <div className="field">
                <label>{lang === 'ru' ? 'Способ оплаты' : 'Төлөм ыкмасы'}</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {(['card', 'cash', 'qr', 'bonus'] as PaymentMethod[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`btn ${payMethod === m ? 'btn-primary' : ''}`}
                      onClick={() => setPayMethod(m)}
                    >
                      {tx(UI.paymentMethods[m], lang)}
                    </button>
                  ))}
                </div>
              </div>
              {payMethod === 'cash' && (
                <div className="form-row-2">
                  <div className="field">
                    <label>{lang === 'ru' ? 'Получено от гостя' : 'Алынган сумма'}</label>
                    <input className="input" type="number" value={cashTendered} onChange={(e) => setCashTendered(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>{lang === 'ru' ? 'Сдача' : 'Кайтарым'}</label>
                    <div style={{ height: 35, display: 'flex', alignItems: 'center', fontWeight: 700, fontSize: 15 }}>
                      {formatSom(Math.max(0, (Number(cashTendered) || 0) - total))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {payMode === 'split' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="form-row-2">
                <div className="field">
                  <label>{tx(UI.paymentMethods.cash, lang)} (сом)</label>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input className="input" type="number" min={0} value={splitCash} onChange={(e) => setSplitCash(e.target.value)} />
                    <button type="button" className="btn btn-sm" onClick={() => setSplitCash(String(Math.max(0, cashAmtNum + splitRemainder)))}>
                      =
                    </button>
                  </div>
                </div>
                <div className="field">
                  <label>{tx(UI.paymentMethods.card, lang)} (сом)</label>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input className="input" type="number" min={0} value={splitCard} onChange={(e) => setSplitCard(e.target.value)} />
                    <button type="button" className="btn btn-sm" onClick={() => setSplitCard(String(Math.max(0, cardAmtNum + splitRemainder)))}>
                      =
                    </button>
                  </div>
                </div>
              </div>
              <div className="field">
                <label>{tx(UI.paymentMethods.qr, lang)} (сом)</label>
                <div style={{ display: 'flex', gap: 4 }}>
                  <input className="input" type="number" min={0} value={splitQr} onChange={(e) => setSplitQr(e.target.value)} />
                  <button type="button" className="btn btn-sm" onClick={() => setSplitQr(String(Math.max(0, qrAmtNum + splitRemainder)))}>
                    =
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 6, background: 'var(--bg-surface-soft)', border: '1px solid var(--border)' }}>
                <span>{lang === 'ru' ? 'Остаток к распределению:' : 'Бөлүнбөгөн калдык:'}</span>
                <strong>{splitRemainder === 0 ? (lang === 'ru' ? 'Сходится (0 сом)' : 'Туура (0 сом)') : formatSom(splitRemainder)}</strong>
              </div>
            </div>
          )}

          {payMode === 'house_comp' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="field">
                <label>{lang === 'ru' ? 'Основание (Хозяева / Дом / Друзья)' : 'Себеби (Ээлер / Үй)'}</label>
                <input className="input" required value={compReason} onChange={(e) => setCompReason(e.target.value)} />
              </div>
              <div style={{ padding: 10, borderRadius: 6, background: 'var(--bg-surface-soft)', border: '1px solid var(--border)', fontSize: 12, color: 'var(--ink-secondary)' }}>
                {lang === 'ru'
                  ? `Номинал блюд: ${formatSom(subtotal)}. Чек закроется по нулям (0 сом), не попадёт в кассовую выручку, но спишет продукты со склада и попадёт в отчёт «Дом / Хозяева».`
                  : `Тамак номиналы: ${formatSom(subtotal)}. Чек 0 сом болуп жабылат, касса кирешесине кирбейт, бирок кампадан эсептен чыгарылат.`}
              </div>
            </div>
          )}

          {/* Print Copies, Local Archive & Sound Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 6, borderTop: '1px solid var(--border)' }}>
            <button
              type="button"
              className={`btn btn-sm ${hardwareSettings.printTwoCopies ? 'btn-primary' : ''}`}
              onClick={() => updateHardwareSettings({ printTwoCopies: !hardwareSettings.printTwoCopies })}
            >
              <Printer size={12} /> 2 копии (Оригинал + Копия)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${hardwareSettings.autoArchiveLocal ? 'btn-primary' : ''}`}
              onClick={() => updateHardwareSettings({ autoArchiveLocal: !hardwareSettings.autoArchiveLocal })}
            >
              <Archive size={12} /> Архив на ПК
            </button>
            <button
              type="button"
              className={`btn btn-sm ${hardwareSettings.mutePrintSounds ? 'btn-primary' : ''}`}
              onClick={() => updateHardwareSettings({ mutePrintSounds: !hardwareSettings.mutePrintSounds })}
            >
              {hardwareSettings.mutePrintSounds ? <VolumeX size={12} /> : <Volume2 size={12} />}
              {hardwareSettings.mutePrintSounds ? 'Звук выкл.' : 'Звук вкл.'}
            </button>
          </div>
        </form>
      </Modal>

      {renderReceiptModal()}
      {renderCancelOrderModal()}
    </div>
  );
};
