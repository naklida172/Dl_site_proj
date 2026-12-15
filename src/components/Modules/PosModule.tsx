import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  CreditCard,
  Flag,
  Flame,
  GitMerge,
  Globe,
  Minus,
  Pencil,
  Plus,
  Printer,
  Smartphone,
  Split,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { STATION_NAMES, UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { ClosedCheck, CourseNumber, ForeignCurrency, MenuDish, OrderItem, OrderTicket } from '../../types';
import { calcItemsTotals, getOrderItemLineTotal } from '../../utils/orderMath';
import { PartialPayContext, PosActionModals } from './Pos/PosActionModals';
import { PosAllOrdersTab } from './Pos/PosAllOrdersTab';
import { PosCheckModals } from './Pos/PosCheckModals';
import { PosClosedChecksTab } from './Pos/PosClosedChecksTab';
import { CancelOrderModal } from './shared/CancelOrderModal';
import { MergeOrdersModal } from './shared/MergeOrdersModal';

export const PosModule: React.FC = () => {
  const {
    lang,
    activeTab,
    setActiveTab,
    searchQuery,
    orders,
    selectedOrderId,
    setSelectedOrderId,
    tables,
    categories,
    dishes,
    discounts,
    currentStaff,
    addDishToOrder,
    updateOrderItemQty,
    removeOrderItem,
    moveOrderItemToGuest,
    applyOrderDiscount,
    setOrderMeta,
    requestPrecheck,
    sendOrderToKitchen,
    createFastOrder,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const [mobilePane, setMobilePane] = useState<'menu' | 'ticket'>('menu');

  const [catFilter, setCatFilter] = useState<string>('all');
  const [guestSeatFilter, setGuestSeatFilter] = useState<number>(1);
  const [maxSeats, setMaxSeats] = useState<number>(4);
  const [course, setCourse] = useState<CourseNumber>(1);

  // Modal triggers
  const [modDish, setModDish] = useState<MenuDish | null>(null);
  const [editingTarget, setEditingTarget] = useState<{ orderId: string; item: OrderItem } | null>(null);
  const [editOrderOpen, setEditOrderOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [mergeOpen, setMergeOpen] = useState(false);
  const [splitTargetOrder, setSplitTargetOrder] = useState<OrderTicket | null>(null);
  const [splitInitialTab, setSplitInitialTab] = useState<'pay_guest' | 'split_order'>('pay_guest');

  const [payOpen, setPayOpen] = useState(false);
  const [payOrderId, setPayOrderId] = useState<string>('');
  const [partialPayCtx, setPartialPayCtx] = useState<PartialPayContext | null>(null);

  const [receiptCheck, setReceiptCheck] = useState<ClosedCheck | null>(null);
  const [inspectCheck, setInspectCheck] = useState<ClosedCheck | null>(null);
  const [cancelTargetOrder, setCancelTargetOrder] = useState<OrderTicket | null>(null);

  const q = searchQuery.trim().toLowerCase();
  const activeOrder = orders.find((o) => o.id === selectedOrderId) ?? orders[0];
  const payOrder = orders.find((o) => o.id === payOrderId) ?? activeOrder;

  // Reset order-scoped modals when switching active order, tab, or user role
  useEffect(() => {
    setModDish(null);
    setEditingTarget(null);
    setEditOrderOpen(false);
    setTransferOpen(false);
    setSplitTargetOrder(null);
  }, [activeOrder?.id, activeTab, currentStaff.id]);

  const sortedOrdersByTable = useMemo(
    () =>
      [...orders].sort((a, b) => {
        const ka = a.tableNumber ?? 'яяя_fast';
        const kb = b.tableNumber ?? 'яяя_fast';
        return ka.localeCompare(kb, 'ru', { numeric: true });
      }),
    [orders]
  );

  const visibleDishes = useMemo(
    () =>
      dishes.filter((d) => {
        if (!d.active) return false;
        const catOk = catFilter === 'all' || d.categoryId === catFilter;
        const searchOk =
          !q ||
          tx(d.name, lang).toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.altCode.toLowerCase().includes(q);
        return catOk && searchOk;
      }),
    [dishes, catFilter, q, lang]
  );

  const activeRule = discounts.find((d) => d.id === activeOrder?.discountId);
  const { subtotal, discountAmount, surchargeAmount, finalTotal } = activeOrder
    ? calcItemsTotals(activeOrder.items, activeRule, Boolean(activeOrder.isHouseComp))
    : { subtotal: 0, discountAmount: 0, surchargeAmount: 0, finalTotal: 0 };
  const unsentCount = activeOrder ? activeOrder.items.filter((i) => !i.sentToKitchen).length : 0;
  const itemsCount = activeOrder ? activeOrder.items.reduce((a, b) => a + b.qty, 0) : 0;

  const effectiveMaxSeats = useMemo(() => {
    const itemMax = activeOrder?.items.reduce((m, it) => Math.max(m, it.guestSeat), 1) ?? 1;
    return Math.max(maxSeats, activeOrder?.guestsCount ?? 4, itemMax);
  }, [maxSeats, activeOrder]);

  const handleDishClick = (dish: MenuDish) => {
    if (!activeOrder || dish.stopListed || !dish.active || dish.remainingLimit === 0) return;
    if (dish.modifierGroupIds.length > 0) {
      setModDish(dish);
    } else {
      addDishToOrder(activeOrder.id, dish, guestSeatFilter, course, [], '');
      notify(`${tx(dish.name, lang)} +1`);
    }
  };

  const openSplitModal = (ord: OrderTicket, initialTab: 'pay_guest' | 'split_order' = 'pay_guest') => {
    setSelectedOrderId(ord.id);
    setSplitInitialTab(initialTab);
    setSplitTargetOrder(ord);
  };

  const closePayModal = () => {
    setPayOpen(false);
    setPartialPayCtx(null);
  };

  const renderTicketCard = () => {
    if (!activeOrder) return null;
    const isForeign = activeOrder.guestOrigin === 'foreign';
    const curCode = activeOrder.foreignCurrency ?? 'USD';
    const paidSumTotal = activeOrder.paidHistory?.reduce((s, h) => s + h.total, 0) ?? 0;

    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div
          style={{
            padding: '12px 14px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span>
                {activeOrder.tableNumber ? `${tx(UI.common.table, lang)} ${activeOrder.tableNumber} · ` : 'Быстрый чек · '}
                {activeOrder.orderNumber}
              </span>
              {activeOrder.mergedFromTables && activeOrder.mergedFromTables.length > 0 && (
                <span className="pill">
                  {lang === 'ru' ? 'Объединён:' : 'Бириктирилген:'} {activeOrder.mergedFromTables.join(', ')}
                </span>
              )}
              {activeOrder.takenViaMobile && (
                <span className="pill" title="Mobile">
                  <Smartphone size={11} />
                </span>
              )}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
              {lang === 'ru' ? 'Создал:' : 'Ачкан:'} <strong>{activeOrder.createdBy}</strong> · Официант:{' '}
              {activeOrder.waiter} · {activeOrder.openedAt}
            </div>
            {activeOrder.tableNote && (
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>{activeOrder.tableNote}</div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className="btn btn-sm btn-icon"
              aria-label={lang === 'ru' ? 'Редактировать заказ' : 'Буйрутманы өзгөртүү'}
              title={lang === 'ru' ? 'Редактировать заказ' : 'Буйрутманы өзгөртүү'}
              onClick={() => setEditOrderOpen(true)}
            >
              <Pencil size={13} />
            </button>
            <button
              type="button"
              className="btn btn-sm btn-icon"
              aria-label={lang === 'ru' ? 'Перенести на другой стол' : 'Столго которуу'}
              title={lang === 'ru' ? 'Перенести на другой стол' : 'Столго которуу'}
              disabled={tables.filter((t) => t.id !== activeOrder.tableId).length === 0}
              onClick={() => setTransferOpen(true)}
            >
              <ArrowRightLeft size={13} />
            </button>
            <button
              type="button"
              className="btn btn-sm btn-icon"
              aria-label={lang === 'ru' ? 'Сплит заказа' : 'Бөлүү'}
              title={lang === 'ru' ? 'Сплит по гостям / Разделить объединённый заказ' : 'Бөлүү'}
              disabled={activeOrder.items.length === 0}
              onClick={() => openSplitModal(activeOrder, 'pay_guest')}
            >
              <Split size={13} />
            </button>
            {currentStaff.permissions.canCancelOrder && (
              <button
                type="button"
                className="btn btn-sm btn-icon"
                style={{ color: '#b42318', borderColor: '#fecdca' }}
                aria-label={lang === 'ru' ? 'Отменить заказ' : 'Жокко чыгаруу'}
                title={lang === 'ru' ? 'Отменить заказ' : 'Жокко чыгаруу'}
                onClick={() => setCancelTargetOrder(activeOrder)}
              >
                <XCircle size={13} />
              </button>
            )}
          </div>
        </div>

        {/* House Comp & Foreign Guest Quick Toggles */}
        <div
          style={{
            padding: '7px 12px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            gap: 6,
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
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
              <Globe size={12} />{' '}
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
              {activeOrder.isHouseComp ? 'Хозяева / Дом: 0 сом' : 'Дом (0 сом)'}
            </button>
          )}
        </div>

        {/* Paid Dishes Summary Banner */}
        {activeOrder.paidHistory && activeOrder.paidHistory.length > 0 && (
          <div className="paid-summary-box" style={{ margin: '8px 12px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, fontSize: 12 }}>
              <span>
                <CheckCircle2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{' '}
                {lang === 'ru' ? 'Свод уже оплаченных блюд по столу' : 'Мурун төлөнгөн тамактар'}
              </span>
              <strong>{formatSom(paidSumTotal)}</strong>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 4, fontSize: 11.5 }}>
              {activeOrder.paidHistory.map((h) => (
                <div key={h.checkId}>
                  <strong>{h.checkNumber}</strong> ({h.guestLabel}, {h.closedBy}):{' '}
                  {h.items.map((it) => `${tx(it.name, lang)} ×${it.qty}`).join(', ')} —{' '}
                  <strong>{formatSom(h.total)}</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Guest seat & Course selectors */}
        <div
          style={{
            padding: '8px 12px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-surface-soft)',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
            marginTop: 6,
          }}
        >
          <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
            <Users size={13} style={{ color: 'var(--ink-muted)' }} />
            {Array.from({ length: effectiveMaxSeats }, (_, i) => i + 1).map((seat) => (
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
              onClick={() => setMaxSeats((s) => Math.min(12, Math.max(s + 1, effectiveMaxSeats + 1)))}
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
                {c === 3 ? (lang === 'ru' ? 'Десерт' : 'Десерт') : `${c} курс`}
              </button>
            ))}
          </div>
        </div>

        {/* Order Items List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '10px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            minHeight: isMobile ? 160 : 220,
          }}
        >
          {activeOrder.items.length === 0 ? (
            <div className="empty-state" style={{ margin: 'auto 0' }}>
              {lang === 'ru' ? 'Выберите блюда из меню' : 'Менюдан тамак тандаңыз'}
            </div>
          ) : (
            activeOrder.items.map((item) => {
              const lockSent = item.sentToKitchen && !currentStaff.permissions.canEditSentItems;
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
                      <div style={{ fontWeight: 600 }}>
                        {tx(item.name, lang)}
                        {item.originTableNumber && (
                          <span className="pill" style={{ marginLeft: 6, fontSize: 10.5 }}>
                            с Стола {item.originTableNumber}
                          </span>
                        )}
                        {item.editedAt && (
                          <span className="pill" style={{ marginLeft: 4, fontSize: 10.5 }}>
                            изм. {item.editedAt}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--ink-muted)', display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                        <span>Г{item.guestSeat}</span>
                        <span>· {item.course} к.</span>
                        <span>
                          · {item.sentToKitchen ? (lang === 'ru' ? 'На кухне' : 'Ашканада') : lang === 'ru' ? 'Новое' : 'Жаңы'}
                        </span>
                      </div>
                      {item.modifiers.length > 0 && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 3 }}>
                          + {item.modifiers.map((m) => tx(m.name, lang)).join(', ')}
                        </div>
                      )}
                      {item.note && (
                        <div style={{ fontSize: 11.5, fontStyle: 'italic', color: 'var(--ink-secondary)' }}>
                          «{item.note}»
                        </div>
                      )}
                    </div>
                    <strong style={{ whiteSpace: 'nowrap' }}>{formatSom(getOrderItemLineTotal(item))}</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label="-1"
                        disabled={lockSent}
                        onClick={() => updateOrderItemQty(activeOrder.id, item.id, -1)}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ minWidth: 22, textAlign: 'center', fontWeight: 600 }}>{item.qty}</span>
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label="+1"
                        disabled={lockSent}
                        onClick={() => updateOrderItemQty(activeOrder.id, item.id, 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <select
                        className="select"
                        style={{ height: 28, minHeight: 28, fontSize: 12, padding: '0 6px', width: 78 }}
                        value={item.guestSeat}
                        onChange={(e) => moveOrderItemToGuest(activeOrder.id, item.id, Number(e.target.value))}
                      >
                        {Array.from({ length: effectiveMaxSeats }, (_, i) => i + 1).map((s) => (
                          <option key={s} value={s}>
                            Г{s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label={lang === 'ru' ? 'Редактировать блюдо' : 'Тамакты өзгөртүү'}
                        title={lang === 'ru' ? 'Редактировать блюдо' : 'Тамакты өзгөртүү'}
                        onClick={() => setEditingTarget({ orderId: activeOrder.id, item })}
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label={tx(UI.common.delete, lang)}
                        disabled={lockSent}
                        onClick={() => removeOrderItem(activeOrder.id, item.id)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Totals & Checkout Actions */}
        <div
          style={{
            padding: 12,
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-surface-soft)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <select
            className="select"
            style={{ height: 34, minHeight: 34, fontSize: 13 }}
            disabled={!currentStaff.permissions.canApplyDiscount}
            value={activeOrder.discountId ?? ''}
            onChange={(e) => applyOrderDiscount(activeOrder.id, e.target.value || undefined)}
          >
            <option value="">{lang === 'ru' ? 'Без скидки / наценки' : 'Арзандатуусуз'}</option>
            {discounts
              .filter((d) => d.active || d.id === activeOrder.discountId)
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {tx(d.name, lang)}
                </option>
              ))}
          </select>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-secondary)' }}>
            <span>{lang === 'ru' ? 'Подытог (остаток к оплате)' : 'Аралык сумма'}</span>
            <span>{formatSom(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-secondary)' }}>
              <span>{lang === 'ru' ? 'Скидка' : 'Арзандатуу'}</span>
              <span>-{formatSom(discountAmount)}</span>
            </div>
          )}
          {surchargeAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-secondary)' }}>
              <span>{lang === 'ru' ? 'Надбавка' : 'Кошумча'}</span>
              <span>+{formatSom(surchargeAmount)}</span>
            </div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 17,
              fontWeight: 700,
              paddingTop: 4,
              borderTop: '1px solid var(--border)',
            }}
          >
            <span>
              {activeOrder.isHouseComp
                ? lang === 'ru'
                  ? 'Дом (по нулям)'
                  : 'Үй (0 сом)'
                : lang === 'ru'
                ? 'К оплате сейчас'
                : 'Төлөмгө'}
            </span>
            <span>{formatSom(finalTotal)}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button
              type="button"
              className="btn"
              disabled={unsentCount === 0}
              onClick={() => {
                sendOrderToKitchen(activeOrder.id);
                notify(lang === 'ru' ? 'Отправлено на кухню (KDS)' : 'Ашканага жөнөтүлдү');
              }}
            >
              <Flame size={14} /> {lang === 'ru' ? 'На кухню' : 'Ашканага'} ({unsentCount})
            </button>
            <button
              type="button"
              className="btn"
              disabled={activeOrder.items.length === 0}
              onClick={() => openSplitModal(activeOrder, 'pay_guest')}
            >
              <Split size={14} /> {lang === 'ru' ? 'По гостям / Сплит' : 'Коноктор / Бөлүү'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 6 }}>
            <button
              type="button"
              className="btn"
              disabled={activeOrder.items.length === 0}
              onClick={() => {
                requestPrecheck(activeOrder.id);
                notify(lang === 'ru' ? 'Пречек распечатан' : 'Пречек басылды');
              }}
            >
              <Printer size={14} /> {lang === 'ru' ? 'Пречек' : 'Пречек'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={activeOrder.items.length === 0}
              onClick={() => {
                setPartialPayCtx(null);
                setPayOrderId(activeOrder.id);
                setPayOpen(true);
              }}
            >
              <CreditCard size={15} />{' '}
              {activeOrder.isHouseComp
                ? lang === 'ru'
                  ? 'Закрыть · 0 сом'
                  : 'Жабуу · 0 сом'
                : `${lang === 'ru' ? 'Оплата' : 'Төлөм'} · ${formatSom(finalTotal)}`}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderMenuPane = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div
        className={isMobile ? 'hscroll-strip' : ''}
        style={isMobile ? undefined : { display: 'flex', gap: 6, flexWrap: 'wrap' }}
      >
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
            disabled={dish.stopListed || dish.remainingLimit === 0}
            className={`dish-tile ${dish.stopListed || dish.remainingLimit === 0 ? 'stopped' : ''}`}
            onClick={() => handleDishClick(dish)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 600 }}>#{dish.code}</span>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                {dish.flagged && currentStaff.permissions.canViewFlaggedDishes && (
                  <span className="flag-badge">
                    <Flag size={10} />
                  </span>
                )}
                {dish.stopListed || dish.remainingLimit === 0 ? (
                  <span className="pill pill-dark">Стоп</span>
                ) : dish.remainingLimit !== undefined ? (
                  <span className="pill">{dish.remainingLimit} ост.</span>
                ) : dish.modifierGroupIds.length > 0 ? (
                  <span className="pill pill-outline">+ мод.</span>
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
      {activeTab === 'all_orders' ? (
        <PosAllOrdersTab
          q={q}
          sortedOrdersByTable={sortedOrdersByTable}
          onOpenMerge={() => setMergeOpen(true)}
          onOpenSplit={(ord) => openSplitModal(ord, 'pay_guest')}
          onOpenOrderInTerminal={(ordId) => {
            setSelectedOrderId(ordId);
            setActiveTab('terminal');
            setMobilePane('ticket');
          }}
          onCancelOrder={(ord) => setCancelTargetOrder(ord)}
        />
      ) : activeTab === 'closed_checks' ? (
        <PosClosedChecksTab
          q={q}
          onInspectCheck={(chk) => setInspectCheck(chk)}
          onPrintCheck={(chk) => setReceiptCheck(chk)}
        />
      ) : (
        <>
          <div className="toolbar-row">
            <div
              className={isMobile ? 'hscroll-strip' : ''}
              style={isMobile ? undefined : { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}
            >
              {sortedOrdersByTable.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`btn btn-sm ${activeOrder?.id === o.id ? 'btn-primary' : ''}`}
                  onClick={() => setSelectedOrderId(o.id)}
                >
                  {o.tableNumber ? `${tx(UI.common.table, lang)} ${o.tableNumber}` : lang === 'ru' ? 'Быстрый' : 'Тез'} ·{' '}
                  {o.orderNumber}
                  {o.paidHistory && o.paidHistory.length > 0 ? ' ✓' : ''}
                </button>
              ))}
              {orders.length >= 2 && (
                <button type="button" className="btn btn-sm" onClick={() => setMergeOpen(true)}>
                  <GitMerge size={13} /> {lang === 'ru' ? 'Объединить' : 'Бириктирүү'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => createFastOrder({ takenViaMobile: isMobile })}
              >
                <Plus size={13} /> {tx(UI.common.quickOrder, lang)}
              </button>
            </div>
          </div>

          {!activeOrder ? (
            <div className="empty-state">
              {lang === 'ru'
                ? 'Нет открытых заказов. Откройте стол на плане зала или создайте быстрый заказ.'
                : 'Ачык буйрутма жок.'}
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
                  {tx(UI.mobile.order, lang)} ({itemsCount}) · {formatSom(finalTotal)}
                </button>
              </div>
              {mobilePane === 'menu' ? renderMenuPane() : renderTicketCard()}
            </div>
          ) : (
            <div className="pos-layout">
              {renderTicketCard()}
              {renderMenuPane()}
            </div>
          )}
        </>
      )}

      {/* Always-mounted Modals across ALL POS tabs */}
      <PosActionModals
        modDish={modDish}
        activeOrder={activeOrder}
        guestSeatFilter={guestSeatFilter}
        course={course}
        onCloseModDish={() => setModDish(null)}
        editingTarget={editingTarget}
        onCloseEditDish={() => setEditingTarget(null)}
        maxSeats={effectiveMaxSeats}
        editOrderOpen={editOrderOpen}
        onCloseEditOrder={() => setEditOrderOpen(false)}
        transferOpen={transferOpen}
        onCloseTransfer={() => setTransferOpen(false)}
        splitTargetOrder={splitTargetOrder}
        splitInitialTab={splitInitialTab}
        onCloseSplit={() => setSplitTargetOrder(null)}
        onProceedPartialPay={(ctx) => {
          setSplitTargetOrder(null);
          setPartialPayCtx(ctx);
          setPayOrderId(ctx.orderId);
          setPayOpen(true);
        }}
        payOpen={payOpen}
        payOrder={payOrder}
        partialPayCtx={partialPayCtx}
        onClosePay={closePayModal}
        onCheckClosed={(chk) => setReceiptCheck(chk)}
      />

      <PosCheckModals
        receiptCheck={receiptCheck}
        onCloseReceipt={() => setReceiptCheck(null)}
        inspectCheck={inspectCheck}
        onCloseInspect={() => setInspectCheck(null)}
        onPrintFromInspect={(chk) => {
          setInspectCheck(null);
          setReceiptCheck(chk);
        }}
      />

      <MergeOrdersModal
        open={mergeOpen}
        onClose={() => setMergeOpen(false)}
        initialOrderId={activeOrder?.id}
        initialTargetTableId={activeOrder?.tableId}
      />

      <CancelOrderModal
        order={cancelTargetOrder}
        onClose={() => setCancelTargetOrder(null)}
      />
    </div>
  );
};
