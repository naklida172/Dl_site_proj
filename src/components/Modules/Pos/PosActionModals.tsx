import React, { useEffect, useState } from 'react';
import { Archive, CreditCard, Minus, Plus, Printer, Split, Volume2, VolumeX } from 'lucide-react';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import {
  ClosedCheck,
  CourseNumber,
  MenuDish,
  OrderItem,
  OrderTicket,
  PaymentMethod,
  PaymentSplit,
} from '../../../types';
import { calcItemsTotals, getOrderItemUnitTotal } from '../../../utils/orderMath';
import { formatForeignAmount } from '../../../utils/posHardware';
import { Modal } from '../../Layout/Modal';

export interface PartialPayContext {
  orderId: string;
  selections: { itemId: string; qty: number }[];
  payableTotal: number;
  guestLabel: string;
}

type PayMode = 'single' | 'split' | 'house_comp';

interface PosActionModalsProps {
  modDish: MenuDish | null;
  activeOrder: OrderTicket | undefined;
  guestSeatFilter: number;
  course: CourseNumber;
  onCloseModDish: () => void;

  editingTarget: { orderId: string; item: OrderItem } | null;
  onCloseEditDish: () => void;
  maxSeats: number;

  editOrderOpen: boolean;
  onCloseEditOrder: () => void;

  transferOpen: boolean;
  onCloseTransfer: () => void;

  splitTargetOrder: OrderTicket | null;
  splitInitialTab: 'pay_guest' | 'split_order';
  onCloseSplit: () => void;
  onProceedPartialPay: (ctx: PartialPayContext) => void;

  payOpen: boolean;
  payOrder: OrderTicket | undefined;
  partialPayCtx: PartialPayContext | null;
  onClosePay: () => void;
  onCheckClosed: (check: ClosedCheck) => void;
}

export const PosActionModals: React.FC<PosActionModalsProps> = ({
  modDish,
  activeOrder,
  guestSeatFilter,
  course,
  onCloseModDish,
  editingTarget,
  onCloseEditDish,
  maxSeats,
  editOrderOpen,
  onCloseEditOrder,
  transferOpen,
  onCloseTransfer,
  splitTargetOrder,
  splitInitialTab,
  onCloseSplit,
  onProceedPartialPay,
  payOpen,
  payOrder,
  partialPayCtx,
  onClosePay,
  onCheckClosed,
}) => {
  const {
    lang,
    tables,
    staff,
    modifierGroups,
    discounts,
    currentStaff,
    hardwareSettings,
    updateHardwareSettings,
    addDishToOrder,
    editOrderItem,
    updateOrderDetails,
    transferOrderToTable,
    splitOrderIntoNewTicket,
    payOrderPartial,
    payAndCloseOrder,
    notify,
  } = useRestaurant();

  // Modifier Modal local state
  const [selectedModIds, setSelectedModIds] = useState<string[]>([]);
  const [modNote, setModNote] = useState('');

  useEffect(() => {
    if (!modDish) return;
    const defaults: string[] = [];
    modDish.modifierGroupIds.forEach((gid) => {
      const grp = modifierGroups.find((g) => g.id === gid);
      const firstActive = grp?.options.find((opt) => opt.active);
      if (grp?.required && firstActive) defaults.push(firstActive.id);
    });
    setSelectedModIds(defaults);
    setModNote('');
  }, [modDish, modifierGroups]);

  // Edit Dish Modal local state
  const [eQty, setEQty] = useState('1');
  const [ePrice, setEPrice] = useState('0');
  const [eSeat, setESeat] = useState(1);
  const [eCourse, setECourse] = useState<CourseNumber>(1);
  const [eNote, setENote] = useState('');

  useEffect(() => {
    if (!editingTarget) return;
    setEQty(String(editingTarget.item.qty));
    setEPrice(String(editingTarget.item.unitPrice));
    setESeat(editingTarget.item.guestSeat);
    setECourse(editingTarget.item.course);
    setENote(editingTarget.item.note);
  }, [editingTarget]);

  // Edit Order Details local state
  const [eoWaiter, setEoWaiter] = useState('');
  const [eoGuests, setEoGuests] = useState('4');
  const [eoNote, setEoNote] = useState('');

  useEffect(() => {
    if (!editOrderOpen || !activeOrder) return;
    setEoWaiter(activeOrder.waiter);
    setEoGuests(String(activeOrder.guestsCount));
    setEoNote(activeOrder.tableNote ?? '');
  }, [editOrderOpen, activeOrder]);

  // Transfer Table local state
  const [targetTableId, setTargetTableId] = useState('');
  const transferCandidateTables = tables.filter((t) => t.id !== activeOrder?.tableId);

  useEffect(() => {
    if (!transferOpen) return;
    const firstFree = transferCandidateTables.find((t) => t.status === 'free');
    setTargetTableId(firstFree?.id ?? transferCandidateTables[0]?.id ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transferOpen, activeOrder?.id]);

  // Split Modal local state
  const [splitTab, setSplitTab] = useState<'pay_guest' | 'split_order'>('pay_guest');
  const [splitQtyMap, setSplitQtyMap] = useState<Record<string, number>>({});
  const [splitGuestLabel, setSplitGuestLabel] = useState('Гость 1');
  const [splitDestTableId, setSplitDestTableId] = useState('same');

  useEffect(() => {
    if (!splitTargetOrder) return;
    const seats = Array.from(new Set(splitTargetOrder.items.map((i) => i.guestSeat))).sort((a, b) => a - b);
    const firstSeat = seats[0] ?? 1;
    const initialMap: Record<string, number> = {};
    splitTargetOrder.items.forEach((it) => {
      if (it.guestSeat === firstSeat) initialMap[it.id] = it.qty;
    });
    setSplitQtyMap(initialMap);
    setSplitGuestLabel(`Гость ${firstSeat}`);
    setSplitDestTableId('same');
    setSplitTab(splitInitialTab);
  }, [splitTargetOrder, splitInitialTab]);

  // Payment Modal local state
  const [payMode, setPayMode] = useState<PayMode>('single');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('card');
  const [cashTendered, setCashTendered] = useState('');
  const [splitCash, setSplitCash] = useState('0');
  const [splitCard, setSplitCard] = useState('0');
  const [splitQr, setSplitQr] = useState('0');
  const [compReason, setCompReason] = useState('Визит хозяев / друзей владельца');

  const payOrderRule = discounts.find((d) => d.id === payOrder?.discountId);
  const fullOrderTotals = payOrder
    ? calcItemsTotals(payOrder.items, payOrderRule, Boolean(payOrder.isHouseComp))
    : { finalTotal: 0 };
  const payableSum = partialPayCtx ? partialPayCtx.payableTotal : fullOrderTotals.finalTotal;

  useEffect(() => {
    if (!payOpen || !payOrder) return;
    const sum = partialPayCtx ? partialPayCtx.payableTotal : fullOrderTotals.finalTotal;
    setCashTendered(String(sum));
    const halfCash = Math.floor(sum / 2 / 100) * 100;
    setSplitCash(String(halfCash));
    setSplitCard(String(sum - halfCash));
    setSplitQr('0');
    setPayMode(
      !partialPayCtx && payOrder.isHouseComp && currentStaff.permissions.canUseHouseComp
        ? 'house_comp'
        : 'single'
    );
    setCompReason(payOrder.compReason ?? 'Визит хозяев / друзей владельца');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payOpen, payOrder?.id, partialPayCtx]);

  // Derived values for Split modal (uses calcItemsTotals so discounts/surcharges apply identically!)
  const splitSelectedEntries = splitTargetOrder
    ? splitTargetOrder.items
        .map((it) => ({ item: it, qty: Math.max(0, Math.min(it.qty, splitQtyMap[it.id] ?? 0)) }))
        .filter((x) => x.qty > 0)
    : [];
  const splitSelectedAsItems: OrderItem[] = splitSelectedEntries.map(({ item, qty }) => ({
    ...item,
    qty,
  }));
  const splitOrderRule = discounts.find((d) => d.id === splitTargetOrder?.discountId);
  const splitSelectedTotal = splitTargetOrder
    ? calcItemsTotals(splitSelectedAsItems, splitOrderRule, Boolean(splitTargetOrder.isHouseComp)).finalTotal
    : 0;
  const totalQtyInSplitOrder = splitTargetOrder
    ? splitTargetOrder.items.reduce((s, it) => s + it.qty, 0)
    : 0;
  const selectedQtyTotal = splitSelectedEntries.reduce((s, x) => s + x.qty, 0);
  const isAllSelectedForSplit =
    totalQtyInSplitOrder > 0 && selectedQtyTotal >= totalQtyInSplitOrder;

  // Derived values for Payment validation
  const cashAmtNum = Math.max(0, Math.round(Number(splitCash) || 0));
  const cardAmtNum = Math.max(0, Math.round(Number(splitCard) || 0));
  const qrAmtNum = Math.max(0, Math.round(Number(splitQr) || 0));
  const splitSum = cashAmtNum + cardAmtNum + qrAmtNum;
  const splitRemainder = payableSum - splitSum;
  const cashTenderedNum = Number(cashTendered) || 0;
  const isCashShort = payMode === 'single' && payMethod === 'cash' && cashTenderedNum < payableSum;
  const paySubmitDisabled =
    (payMode === 'split' && splitRemainder !== 0) || isCashShort;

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

  const seatOptionCount = editingTarget
    ? Math.max(maxSeats, editingTarget.item.guestSeat)
    : maxSeats;

  const activeWaiterOptions = Array.from(
    new Set([
      ...(activeOrder ? [activeOrder.waiter] : []),
      ...staff.filter((s) => s.accountStatus === 'active').map((s) => s.name),
    ])
  );

  return (
    <>
      {/* 1. Modifiers Modal */}
      <Modal
        open={Boolean(modDish)}
        onClose={onCloseModDish}
        title={modDish ? `${tx(modDish.name, lang)} · ${formatSom(modDish.price)}` : ''}
        footer={
          <>
            <button type="button" className="btn" onClick={onCloseModDish}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="pos-mod-form" className="btn btn-primary">
              {lang === 'ru' ? 'Добавить в заказ' : 'Кошуу'}
            </button>
          </>
        }
      >
        {modDish && (
          <form
            id="pos-mod-form"
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              if (!activeOrder) return;
              const chosen: { optionId: string; name: typeof modDish.name; priceDelta: number }[] = [];
              modDish.modifierGroupIds.forEach((gid) => {
                const grp = modifierGroups.find((g) => g.id === gid);
                grp?.options
                  .filter((opt) => opt.active && selectedModIds.includes(opt.id))
                  .forEach((opt) => {
                    chosen.push({ optionId: opt.id, name: opt.name, priceDelta: opt.priceDelta });
                  });
              });
              addDishToOrder(activeOrder.id, modDish, guestSeatFilter, course, chosen, modNote.trim());
              onCloseModDish();
              notify(`${tx(modDish.name, lang)} +1`);
            }}
          >
            {modDish.modifierGroupIds.map((gid) => {
              const grp = modifierGroups.find((g) => g.id === gid);
              if (!grp) return null;
              const activeOptions = grp.options.filter((opt) => opt.active);
              if (activeOptions.length === 0) return null;
              return (
                <div key={grp.id}>
                  <div style={{ fontWeight: 600, marginBottom: 6, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{tx(grp.name, lang)}</span>
                    <span className="pill">
                      {grp.required
                        ? lang === 'ru'
                          ? 'Обязательно'
                          : 'Милдеттүү'
                        : `${lang === 'ru' ? 'До' : 'Чейин'} ${grp.maxSelect}`}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {activeOptions.map((opt) => {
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
              <input className="input" value={modNote} onChange={(e) => setModNote(e.target.value)} />
            </div>
          </form>
        )}
      </Modal>

      {/* 2. Edit Individual Dish Modal */}
      <Modal
        open={Boolean(editingTarget)}
        onClose={onCloseEditDish}
        title={editingTarget ? `${lang === 'ru' ? 'Редактировать блюдо' : 'Тамакты өзгөртүү'} · ${tx(editingTarget.item.name, lang)}` : ''}
        footer={
          <>
            <button type="button" className="btn" onClick={onCloseEditDish}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="pos-edit-dish-form" className="btn btn-primary">
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        {editingTarget && (
          <form
            id="pos-edit-dish-form"
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              const allowPriceQty = !editingTarget.item.sentToKitchen || currentStaff.permissions.canEditSentItems;
              editOrderItem(editingTarget.orderId, editingTarget.item.id, {
                qty: allowPriceQty ? Math.max(1, Number(eQty) || 1) : editingTarget.item.qty,
                unitPrice: allowPriceQty ? Math.max(0, Number(ePrice) || 0) : editingTarget.item.unitPrice,
                guestSeat: eSeat,
                course: eCourse,
                note: eNote,
              });
              onCloseEditDish();
              notify(lang === 'ru' ? 'Позиция заказа обновлена' : 'Тамак жаңыртылды');
            }}
          >
            {editingTarget.item.sentToKitchen && !currentStaff.permissions.canEditSentItems && (
              <div style={{ fontSize: 12, padding: 8, borderRadius: 6, background: 'var(--bg-well)', color: 'var(--ink-secondary)' }}>
                {lang === 'ru'
                  ? 'Позиция уже отправлена на кухню — изменение количества/цены требует прав менеджера/шефа. Можно сменить гостя, курс и комментарий.'
                  : 'Тамак ашканага жөнөтүлгөн — санын/баасын менеджер гана өзгөртөт.'}
              </div>
            )}
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Количество' : 'Саны'}</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  disabled={editingTarget.item.sentToKitchen && !currentStaff.permissions.canEditSentItems}
                  value={eQty}
                  onChange={(e) => setEQty(e.target.value)}
                />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Цена за ед. (сом)' : 'Баасы (сом)'}</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  disabled={editingTarget.item.sentToKitchen && !currentStaff.permissions.canEditSentItems}
                  value={ePrice}
                  onChange={(e) => setEPrice(e.target.value)}
                />
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{tx(UI.common.guest, lang)}</label>
                <select className="select" value={eSeat} onChange={(e) => setESeat(Number(e.target.value))}>
                  {Array.from({ length: seatOptionCount }, (_, i) => i + 1).map((s) => (
                    <option key={s} value={s}>
                      {tx(UI.common.guest, lang)} {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Курс подачи' : 'Курс'}</label>
                <select
                  className="select"
                  value={eCourse}
                  onChange={(e) => setECourse(Number(e.target.value) as CourseNumber)}
                >
                  <option value={1}>1 курс</option>
                  <option value={2}>2 курс</option>
                  <option value={3}>3 курс ({lang === 'ru' ? 'Десерт' : 'Десерт'})</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Комментарий к блюду' : 'Түшүндүрмө'}</label>
              <input className="input" value={eNote} onChange={(e) => setENote(e.target.value)} />
            </div>
          </form>
        )}
      </Modal>

      {/* 3. Edit Order Details Modal */}
      <Modal
        open={editOrderOpen && Boolean(activeOrder)}
        onClose={onCloseEditOrder}
        title={activeOrder ? `${lang === 'ru' ? 'Редактировать заказ' : 'Буйрутманы өзгөртүү'} · ${activeOrder.orderNumber}` : ''}
        footer={
          <>
            <button type="button" className="btn" onClick={onCloseEditOrder}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="pos-edit-order-form" className="btn btn-primary">
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        {activeOrder && (
          <form
            id="pos-edit-order-form"
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              updateOrderDetails(activeOrder.id, {
                waiter: eoWaiter,
                guestsCount: Math.max(1, Number(eoGuests) || 1),
                tableNote: eoNote.trim() || undefined,
              });
              onCloseEditOrder();
              notify(`${lang === 'ru' ? 'Заказ обновлен:' : 'Жаңыртылды:'} ${activeOrder.orderNumber}`);
            }}
          >
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Ответственный официант' : 'Официант'}</label>
                <select className="select" value={eoWaiter} onChange={(e) => setEoWaiter(e.target.value)}>
                  {activeWaiterOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>{tx(UI.common.guests, lang)}</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={30}
                  value={eoGuests}
                  onChange={(e) => setEoGuests(e.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Заметка по столу / заказу' : 'Эскертүү'}</label>
              <input
                className="input"
                value={eoNote}
                onChange={(e) => setEoNote(e.target.value)}
                placeholder={lang === 'ru' ? 'Комментарий по обслуживанию...' : 'Комментарий...'}
              />
            </div>
          </form>
        )}
      </Modal>

      {/* 4. Transfer Table Modal */}
      <Modal
        open={transferOpen}
        onClose={onCloseTransfer}
        title={lang === 'ru' ? 'Перенести заказ на другой стол' : 'Башка столго которуу'}
        footer={
          <>
            <button type="button" className="btn" onClick={onCloseTransfer}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!targetTableId || !activeOrder || targetTableId === activeOrder.tableId}
              onClick={() => {
                if (activeOrder && targetTableId) {
                  transferOrderToTable(activeOrder.id, targetTableId);
                  onCloseTransfer();
                  notify(lang === 'ru' ? 'Заказ перенесён на новый стол' : 'Столго которулду');
                }
              }}
            >
              {lang === 'ru' ? 'Перенести' : 'Которуу'}
            </button>
          </>
        }
      >
        <div className="field">
          <label>{lang === 'ru' ? 'Целевой стол' : 'Максаттуу стол'}</label>
          <select className="select" value={targetTableId} onChange={(e) => setTargetTableId(e.target.value)}>
            {transferCandidateTables.map((t) => (
              <option key={t.id} value={t.id}>
                {tx(UI.common.table, lang)} {t.number} ({tx(UI.tableStatus[t.status], lang)})
              </option>
            ))}
          </select>
        </div>
      </Modal>

      {/* 5. Split Modal (Guest Partial Pay + Split Merged Order) */}
      <Modal
        open={Boolean(splitTargetOrder)}
        onClose={onCloseSplit}
        wide
        title={
          splitTargetOrder
            ? `${lang === 'ru' ? 'Сплит заказа' : 'Бөлүү'} · ${splitTargetOrder.orderNumber}`
            : ''
        }
        footer={
          splitTargetOrder && (
            <>
              <button type="button" className="btn" onClick={onCloseSplit}>
                {tx(UI.common.close, lang)}
              </button>
              {splitTab === 'pay_guest' ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={splitSelectedEntries.length === 0}
                  onClick={() =>
                    onProceedPartialPay({
                      orderId: splitTargetOrder.id,
                      selections: splitSelectedEntries.map((x) => ({ itemId: x.item.id, qty: x.qty })),
                      payableTotal: splitSelectedTotal,
                      guestLabel: splitGuestLabel.trim() || 'Гость',
                    })
                  }
                >
                  <CreditCard size={14} />{' '}
                  {lang === 'ru'
                    ? `Оплатить выбранное (${formatSom(splitSelectedTotal)})`
                    : `Төлөө (${formatSom(splitSelectedTotal)})`}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={splitSelectedEntries.length === 0 || isAllSelectedForSplit}
                  onClick={() => {
                    const newOrdId = splitOrderIntoNewTicket(
                      splitTargetOrder.id,
                      splitSelectedEntries.map((x) => ({ itemId: x.item.id, qty: x.qty })),
                      splitDestTableId === 'same' ? undefined : splitDestTableId
                    );
                    if (newOrdId) {
                      onCloseSplit();
                      notify(lang === 'ru' ? 'Выделено в отдельный заказ' : 'Бөлүндү');
                    }
                  }}
                >
                  <Split size={14} /> {lang === 'ru' ? 'Выделить в отдельный заказ' : 'Өзүнчө заказга бөлүү'}
                </button>
              )}
            </>
          )
        }
      >
        {splitTargetOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="seg-control">
              <button
                type="button"
                className={`seg-btn ${splitTab === 'pay_guest' ? 'active' : ''}`}
                onClick={() => setSplitTab('pay_guest')}
              >
                {lang === 'ru' ? 'Оплатить по гостям / блюдам' : 'Коноктор боюнча төлөө'}
              </button>
              <button
                type="button"
                className={`seg-btn ${splitTab === 'split_order' ? 'active' : ''}`}
                onClick={() => setSplitTab('split_order')}
              >
                {lang === 'ru' ? 'Разделить заказ в 1 или другой стол' : 'Буйрутманы бөлүү'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                {lang === 'ru' ? 'Быстрый выбор:' : 'Тез тандоо:'}
              </span>
              {Array.from(new Set(splitTargetOrder.items.map((i) => i.guestSeat)))
                .sort((a, b) => a - b)
                .map((seat) => (
                  <button
                    key={seat}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      const next: Record<string, number> = {};
                      splitTargetOrder.items.forEach((it) => {
                        if (it.guestSeat === seat) next[it.id] = it.qty;
                      });
                      setSplitQtyMap(next);
                      setSplitGuestLabel(`Гость ${seat}`);
                    }}
                  >
                    {tx(UI.common.guest, lang)} {seat}
                  </button>
                ))}
              {Array.from(new Set(splitTargetOrder.items.map((i) => i.originTableNumber).filter(Boolean))).map(
                (origTbl) => (
                  <button
                    key={String(origTbl)}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      const next: Record<string, number> = {};
                      splitTargetOrder.items.forEach((it) => {
                        if (it.originTableNumber === origTbl) next[it.id] = it.qty;
                      });
                      setSplitQtyMap(next);
                      setSplitGuestLabel(`Со стола ${origTbl}`);
                    }}
                  >
                    {lang === 'ru' ? `Со стола ${origTbl}` : `${origTbl} столдон`}
                  </button>
                )
              )}
            </div>

            {splitTab === 'pay_guest' ? (
              <div className="field">
                <label>{lang === 'ru' ? 'Метка гостя / чека:' : 'Конок белгиси:'}</label>
                <input
                  className="input"
                  value={splitGuestLabel}
                  onChange={(e) => setSplitGuestLabel(e.target.value)}
                />
              </div>
            ) : (
              <div className="field">
                <label>{lang === 'ru' ? 'Куда выделить выбранные блюда:' : 'Кайда которуу:'}</label>
                <select
                  className="select"
                  value={splitDestTableId}
                  onChange={(e) => setSplitDestTableId(e.target.value)}
                >
                  <option value="same">
                    {lang === 'ru' ? 'Оставить на том же столе (второй заказ)' : 'Ушул эле столдо калтыруу'}
                  </option>
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {tx(UI.common.table, lang)} {t.number} ({tx(UI.tableStatus[t.status], lang)})
                    </option>
                  ))}
                </select>
                {isAllSelectedForSplit && (
                  <div style={{ fontSize: 11.5, color: 'var(--warning)', marginTop: 4 }}>
                    {lang === 'ru'
                      ? 'Для разделения оставьте хотя бы 1 позицию в исходном заказе.'
                      : 'Бөлүү үчүн баштапкы буйрутмада кеминде 1 тамак калышы керек.'}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 240, overflowY: 'auto' }}>
              {splitTargetOrder.items.map((it) => {
                const pickedQty = Math.max(0, Math.min(it.qty, splitQtyMap[it.id] ?? 0));
                const unitFull = getOrderItemUnitTotal(it);
                return (
                  <div
                    key={it.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 10px',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {tx(it.name, lang)} <span className="pill">Г{it.guestSeat}</span>
                        {it.originTableNumber && (
                          <span className="pill" style={{ marginLeft: 4 }}>
                            с {it.originTableNumber}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                        {lang === 'ru' ? 'Доступно:' : 'Жеткиликтүү:'} {it.qty} × {formatSom(unitFull)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label="-1"
                        onClick={() =>
                          setSplitQtyMap((p) => ({
                            ...p,
                            [it.id]: Math.max(0, Math.min(it.qty, p[it.id] ?? 0) - 1),
                          }))
                        }
                      >
                        <Minus size={12} />
                      </button>
                      <strong style={{ minWidth: 24, textAlign: 'center' }}>{pickedQty}</strong>
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label="+1"
                        onClick={() =>
                          setSplitQtyMap((p) => ({
                            ...p,
                            [it.id]: Math.min(it.qty, Math.max(0, p[it.id] ?? 0) + 1),
                          }))
                        }
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Modal>

      {/* 6. Payment Modal */}
      <Modal
        open={payOpen && Boolean(payOrder)}
        onClose={onClosePay}
        title={
          partialPayCtx
            ? `${lang === 'ru' ? 'Частичная оплата' : 'Бөлүп төлөө'} · ${partialPayCtx.guestLabel}`
            : lang === 'ru'
            ? 'Оплата, разделение и печать чека'
            : 'Төлөө жана чек басуу'
        }
        footer={
          <>
            <button type="button" className="btn" onClick={onClosePay}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button
              type="submit"
              form="pos-pay-form"
              className="btn btn-primary"
              disabled={paySubmitDisabled}
            >
              {payMode === 'house_comp'
                ? lang === 'ru'
                  ? 'Закрыть по нулям (0 сом)'
                  : '0 сом менен жабуу'
                : hardwareSettings.printTwoCopies
                ? lang === 'ru'
                  ? 'Пробить (2 экз. + архив)'
                  : 'Чек басуу (2 нуска)'
                : lang === 'ru'
                ? 'Пробить чек'
                : 'Чек басуу'}
            </button>
          </>
        }
      >
        {payOrder && (
          <form
            id="pos-pay-form"
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              if (paySubmitDisabled) return;

              let payments: PaymentSplit[] = [];
              if (payMode === 'house_comp') {
                payments = [{ method: 'house_comp', amount: 0 }];
              } else if (payMode === 'split') {
                if (cashAmtNum > 0) payments.push({ method: 'cash', amount: cashAmtNum });
                if (cardAmtNum > 0) payments.push({ method: 'card', amount: cardAmtNum });
                if (qrAmtNum > 0) payments.push({ method: 'qr', amount: qrAmtNum });
                if (payableSum === 0 && payments.length === 0) {
                  payments = [{ method: 'cash', amount: 0 }];
                }
              } else {
                payments = [{ method: payMethod, amount: payableSum }];
              }

              const closed = partialPayCtx
                ? payOrderPartial(partialPayCtx.orderId, partialPayCtx.selections, payments, {
                    isHouseComp: payMode === 'house_comp',
                    compReason: payMode === 'house_comp' ? compReason.trim() : undefined,
                    guestLabel: partialPayCtx.guestLabel,
                  })
                : payAndCloseOrder(payOrder.id, payments, {
                    isHouseComp: payMode === 'house_comp',
                    compReason: payMode === 'house_comp' ? compReason.trim() : undefined,
                  });

              if (closed) {
                onClosePay();
                onCheckClosed(closed);
                notify(
                  closed.isPartialSplit
                    ? `Частичный чек ${closed.checkNumber} (${closed.splitGuestLabel}) закрыт: ${formatSom(closed.total)}`
                    : closed.isHouseComp
                    ? `Чек хозяев ${closed.checkNumber} закрыт по нулям (0 сом)`
                    : `Чек ${closed.checkNumber} закрыт (${formatSom(closed.total)})`
                );
              }
            }}
          >
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                background: 'var(--bg-well)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>
                  {payMode === 'house_comp'
                    ? lang === 'ru'
                      ? 'К оплате (Хозяева):'
                      : 'Төлөм (Ээлер):'
                    : partialPayCtx
                    ? `${lang === 'ru' ? 'К оплате' : 'Төлөм'} (${partialPayCtx.guestLabel}):`
                    : lang === 'ru'
                    ? 'К оплате:'
                    : 'Төлөм:'}
                </div>
                {payOrder.guestOrigin === 'foreign' && payMode !== 'house_comp' && (
                  <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                    ≈ {formatForeignAmount(payableSum, payOrder.foreignCurrency ?? 'USD')}
                  </div>
                )}
              </div>
              <strong style={{ fontSize: 20 }}>
                {formatSom(payMode === 'house_comp' ? 0 : payableSum)}
              </strong>
            </div>

            <div className="seg-control">
              <button
                type="button"
                className={`seg-btn ${payMode === 'single' ? 'active' : ''}`}
                onClick={() => setPayMode('single')}
              >
                {lang === 'ru' ? 'Один способ' : 'Бир ыкма'}
              </button>
              <button
                type="button"
                className={`seg-btn ${payMode === 'split' ? 'active' : ''}`}
                onClick={() => setPayMode('split')}
              >
                {lang === 'ru' ? 'Нал + Безнал' : 'Аралаш төлөм'}
              </button>
              {currentStaff.permissions.canUseHouseComp && (
                <button
                  type="button"
                  className={`seg-btn ${payMode === 'house_comp' ? 'active' : ''}`}
                  onClick={() => setPayMode('house_comp')}
                >
                  {lang === 'ru' ? 'Дом (0 сом)' : 'Үй (0 сом)'}
                </button>
              )}
            </div>

            {payMode === 'single' && (
              <>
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
                {payMethod === 'cash' && (
                  <div className="form-row-2">
                    <div className="field">
                      <label>{lang === 'ru' ? 'Получено от гостя' : 'Коноктон алынды'}</label>
                      <input
                        className="input"
                        type="number"
                        min={0}
                        value={cashTendered}
                        onChange={(e) => setCashTendered(e.target.value)}
                      />
                      {isCashShort && (
                        <span style={{ fontSize: 11.5, color: 'var(--danger)' }}>
                          {lang === 'ru' ? 'Недостаточно наличных для оплаты' : 'Сумма жетишсиз'}
                        </span>
                      )}
                    </div>
                    <div className="field">
                      <label>{lang === 'ru' ? 'Сдача' : 'Кайтарым'}</label>
                      <div style={{ height: 35, display: 'flex', alignItems: 'center', fontWeight: 700, fontSize: 15 }}>
                        {formatSom(Math.max(0, cashTenderedNum - payableSum))}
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
                      <input
                        className="input"
                        type="number"
                        min={0}
                        value={splitCash}
                        onChange={(e) =>
                          setSplitCash(String(Math.max(0, Math.round(Number(e.target.value) || 0))))
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setSplitCash(String(Math.max(0, cashAmtNum + splitRemainder)))}
                      >
                        =
                      </button>
                    </div>
                  </div>
                  <div className="field">
                    <label>{tx(UI.paymentMethods.card, lang)} (сом)</label>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <input
                        className="input"
                        type="number"
                        min={0}
                        value={splitCard}
                        onChange={(e) =>
                          setSplitCard(String(Math.max(0, Math.round(Number(e.target.value) || 0))))
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setSplitCard(String(Math.max(0, cardAmtNum + splitRemainder)))}
                      >
                        =
                      </button>
                    </div>
                  </div>
                </div>
                <div className="field">
                  <label>{tx(UI.paymentMethods.qr, lang)} (сом)</label>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input
                      className="input"
                      type="number"
                      min={0}
                      value={splitQr}
                      onChange={(e) =>
                        setSplitQr(String(Math.max(0, Math.round(Number(e.target.value) || 0))))
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setSplitQr(String(Math.max(0, qrAmtNum + splitRemainder)))}
                    >
                      =
                    </button>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 6,
                    background: 'var(--bg-surface-soft)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <span>{lang === 'ru' ? 'Остаток к распределению:' : 'Бөлүштүрүү калдыгы:'}</span>
                  <strong>{splitRemainder === 0 ? 'Сходится (0 сом)' : formatSom(splitRemainder)}</strong>
                </div>
              </div>
            )}

            {payMode === 'house_comp' && (
              <div className="field">
                <label>{lang === 'ru' ? 'Основание (Хозяева / Дом)' : 'Себеби (Үй)'}</label>
                <input
                  className="input"
                  required
                  value={compReason}
                  onChange={(e) => setCompReason(e.target.value)}
                />
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                paddingTop: 6,
                borderTop: '1px solid var(--border)',
              }}
            >
              <button
                type="button"
                className={`btn btn-sm ${hardwareSettings.printTwoCopies ? 'btn-primary' : ''}`}
                onClick={() => updateHardwareSettings({ printTwoCopies: !hardwareSettings.printTwoCopies })}
              >
                <Printer size={12} /> 2 копии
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
        )}
      </Modal>
    </>
  );
};
