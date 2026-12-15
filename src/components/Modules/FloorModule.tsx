import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  GitMerge,
  List,
  Map as MapIcon,
  Pencil,
  Plus,
  Receipt,
  Users,
  XCircle,
} from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { HallZoneId, OrderTicket, RestaurantTable, TableShape, TableStatus } from '../../types';
import { TODAY_DISPLAY } from '../../utils/dateTime';
import { calcItemsTotals } from '../../utils/orderMath';
import { Modal } from '../Layout/Modal';
import { FloorManageTablesTab } from './Floor/FloorManageTablesTab';
import { FloorReservationsTab } from './Floor/FloorReservationsTab';
import { CancelOrderModal } from './shared/CancelOrderModal';
import { MergeOrdersModal } from './shared/MergeOrdersModal';

export const FloorModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    tables,
    orders,
    closedChecks,
    discounts,
    currentStaff,
    addTable,
    updateTable,
    openTableOrder,
    setSelectedOrderId,
    setActiveModule,
    addReservation,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canManageTables = currentStaff.permissions.canManageTables;
  const canCancelOrder = currentStaff.permissions.canCancelOrder;

  const [statusFilter, setStatusFilter] = useState<'all' | TableStatus>('all');
  const [selectedTableId, setSelectedTableId] = useState<string>(tables[1]?.id ?? tables[0]?.id ?? '');
  const [userViewOverride, setUserViewOverride] = useState<'list' | 'map' | null>(null);
  const [inspectorSheetOpen, setInspectorSheetOpen] = useState(false);
  const [resModalOpen, setResModalOpen] = useState(false);

  // Cancel & Merge modals (shared)
  const [cancelOrderTarget, setCancelOrderTarget] = useState<OrderTicket | null>(null);
  const [mergeModalOpen, setMergeModalOpen] = useState(false);
  const [mergeInitOrderId, setMergeInitOrderId] = useState<string | undefined>(undefined);
  const [mergeInitTableId, setMergeInitTableId] = useState<string | undefined>(undefined);

  // Table CRUD modal
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<RestaurantTable | null>(null);
  const [tNumber, setTNumber] = useState('');
  const [tZone, setTZone] = useState<HallZoneId>('main');
  const [tSeats, setTSeats] = useState('4');
  const [tShape, setTShape] = useState<TableShape>('square');
  const [tX, setTX] = useState('40');
  const [tY, setTY] = useState('45');

  // New reservation modal state
  const [rName, setRName] = useState('');
  const [rPhone, setRPhone] = useState('+996 555 ');
  const [rTableId, setRTableId] = useState(tables[0]?.id ?? '');
  const [rGuests, setRGuests] = useState('4');
  const [rTime, setRTime] = useState('19:30');
  const [rDeposit, setRDeposit] = useState('0');
  const [rNote, setRNote] = useState('');

  useEffect(() => {
    setInspectorSheetOpen(false);
  }, [activeTab]);

  useEffect(() => {
    if (resModalOpen) {
      const valid = tables.some((t) => t.id === rTableId);
      if (!valid) setRTableId(tables[0]?.id ?? '');
    }
  }, [resModalOpen, tables, rTableId]);

  const q = searchQuery.trim().toLowerCase();

  const ordersByTableMap = useMemo(() => {
    const map = new Map<string, OrderTicket[]>();
    orders.forEach((o) => {
      if (!o.tableId) return;
      const list = map.get(o.tableId) ?? [];
      list.push(o);
      map.set(o.tableId, list);
    });
    return map;
  }, [orders]);

  const getOrderTotal = (ord: OrderTicket) => {
    const rule = discounts.find((d) => d.id === ord.discountId);
    return calcItemsTotals(ord.items, rule, ord.isHouseComp).finalTotal;
  };

  const getTableStats = (tableId: string) => {
    const tblOrders = ordersByTableMap.get(tableId) ?? [];
    const unpaid = tblOrders.reduce((s, o) => s + getOrderTotal(o), 0);
    const paid = tblOrders.reduce(
      (s, o) => s + (o.paidHistory?.reduce((ph, h) => ph + h.total, 0) ?? 0),
      0
    );
    const allHouseComp = tblOrders.length > 0 && tblOrders.every((o) => o.isHouseComp);
    return { tblOrders, unpaid, paid, allHouseComp };
  };

  const openMergeModal = (initialOrderId?: string, initialTargetTableId?: string) => {
    setMergeInitOrderId(initialOrderId);
    setMergeInitTableId(initialTargetTableId ?? selectedTableId ?? tables[0]?.id);
    setMergeModalOpen(true);
  };

  const openNewTableModal = () => {
    if (!canManageTables) return;
    setEditingTable(null);
    setTNumber(String(tables.length + 1));
    setTZone('main');
    setTSeats('4');
    setTShape('square');
    setTX('50');
    setTY('40');
    setTableModalOpen(true);
  };

  const openEditTableModal = (tbl: RestaurantTable) => {
    if (!canManageTables) return;
    setEditingTable(tbl);
    setTNumber(tbl.number);
    setTZone(tbl.zone);
    setTSeats(String(tbl.seats));
    setTShape(tbl.shape);
    setTX(String(tbl.x));
    setTY(String(tbl.y));
    setTableModalOpen(true);
  };

  const handleSaveTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageTables || !tNumber.trim()) return;
    if (editingTable) {
      updateTable(editingTable.id, {
        number: tNumber.trim(),
        zone: tZone,
        seats: Math.max(1, Number(tSeats) || 4),
        shape: tShape,
        x: Math.min(92, Math.max(8, Number(tX) || 40)),
        y: Math.min(90, Math.max(10, Number(tY) || 40)),
      });
      notify(lang === 'ru' ? `Стол ${tNumber.trim()} обновлён` : 'Стол жаңыртылды');
    } else {
      addTable({
        number: tNumber.trim(),
        zone: tZone,
        seats: Math.max(1, Number(tSeats) || 4),
        shape: tShape,
        x: Math.min(92, Math.max(8, Number(tX) || 40)),
        y: Math.min(90, Math.max(10, Number(tY) || 40)),
      });
      notify(lang === 'ru' ? `Стол ${tNumber.trim()} добавлен` : 'Стол кошулду');
    }
    setTableModalOpen(false);
  };

  const handleCreateRes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rName.trim()) return;
    const tbl = tables.find((t) => t.id === rTableId) ?? tables[0];
    if (!tbl) {
      notify(lang === 'ru' ? 'Сначала добавьте хотя бы один стол' : 'Адегенде стол кошуңуз');
      return;
    }
    addReservation({
      guestName: rName.trim(),
      phone: rPhone.trim(),
      tableId: tbl.id,
      tableNumber: tbl.number,
      guestsCount: Math.max(1, Number(rGuests) || 2),
      time: rTime,
      date: TODAY_DISPLAY,
      deposit: Math.max(0, Number(rDeposit) || 0),
      note: rNote.trim() || { ru: 'Бронь из CRM', ky: 'CRMден брондоо' },
    });
    setRName('');
    setRDeposit('0');
    setRNote('');
    setResModalOpen(false);
    notify(lang === 'ru' ? `Стол ${tbl.number} забронирован` : `Стол ${tbl.number} брондолду`);
  };

  // Floor map tab data
  const zone: HallZoneId = activeTab === 'terrace_vip' ? 'terrace_vip' : 'main';
  const zoneTables = tables.filter((t) => t.zone === zone);
  const visibleTables = zoneTables.filter(
    (t) =>
      (statusFilter === 'all' || t.status === statusFilter) &&
      (!q || t.number.toLowerCase().includes(q) || (t.waiter ?? '').toLowerCase().includes(q))
  );
  const selectedTable = zoneTables.find((t) => t.id === selectedTableId) ?? zoneTables[0];
  const tableActiveOrders = selectedTable ? ordersByTableMap.get(selectedTable.id) ?? [] : [];
  const tableRecentChecks = selectedTable
    ? closedChecks.filter((c) => c.tableNumber === selectedTable.number).slice(0, 3)
    : [];
  const effectiveFloorView: 'list' | 'map' = isMobile ? userViewOverride ?? 'list' : 'map';

  const inspectorDetails = selectedTable ? (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>
              {tx(UI.common.table, lang)} {selectedTable.number}
            </span>
            {canManageTables && (
              <button
                type="button"
                className="btn btn-sm btn-icon"
                onClick={() => openEditTableModal(selectedTable)}
                aria-label={tx(UI.common.edit, lang)}
                title={lang === 'ru' ? 'Редактировать стол' : 'Столду өзгөртүү'}
              >
                <Pencil size={12} />
              </button>
            )}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            {selectedTable.seats} {lang === 'ru' ? 'посадочных мест' : 'орундук'}
          </div>
        </div>
        <span className={`pill ${selectedTable.status === 'precheck' ? 'pill-dark' : 'pill-mid'}`}>
          {tx(UI.tableStatus[selectedTable.status], lang)}
        </span>
      </div>

      {/* Active orders grouped under this table */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {tableActiveOrders.length > 0 ? (
          tableActiveOrders.map((ord) => {
            const unpaid = getOrderTotal(ord);
            const paid = ord.paidHistory?.reduce((s, h) => s + h.total, 0) ?? 0;
            return (
              <div
                key={ord.id}
                style={{
                  padding: 10,
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-surface-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{ord.orderNumber}</strong>
                  <strong>{ord.isHouseComp ? '0 сом (Дом)' : formatSom(unpaid)}</strong>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                  {lang === 'ru' ? 'Создал:' : 'Ачкан:'} {ord.createdBy} ·{' '}
                  {ord.items.reduce((a, b) => a + b.qty, 0)} {lang === 'ru' ? 'поз.' : 'тамак'}
                </div>
                {paid > 0 && (
                  <div style={{ fontSize: 11.5, fontWeight: 600 }}>
                    ✓ {lang === 'ru' ? 'Ранее оплачено гостями:' : 'Мурун төлөндү:'} {formatSom(paid)}
                  </div>
                )}
                {ord.mergedFromTables && ord.mergedFromTables.length > 0 && (
                  <span className="pill">
                    {lang === 'ru'
                      ? `Объединён с: ${ord.mergedFromTables.join(', ')}`
                      : `Бириктирилген: ${ord.mergedFromTables.join(', ')}`}
                  </span>
                )}
                <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      setInspectorSheetOpen(false);
                      setSelectedOrderId(ord.id);
                      setActiveModule('pos', 'terminal');
                    }}
                  >
                    <Receipt size={13} /> {lang === 'ru' ? 'Открыть в кассе' : 'Ачуу'}
                  </button>
                  {canCancelOrder && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-label={lang === 'ru' ? 'Отменить заказ' : 'Жокко чыгаруу'}
                      onClick={() => {
                        setInspectorSheetOpen(false);
                        setCancelOrderTarget(ord);
                      }}
                    >
                      <XCircle size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ color: 'var(--ink-muted)', padding: '8px 0' }}>
            {lang === 'ru'
              ? 'Стол свободен. Откройте заказ, чтобы начать обслуживание.'
              : 'Стол бош. Буйрутма ачыңыз.'}
          </div>
        )}
      </div>

      {/* Primary Floor Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setInspectorSheetOpen(false);
            openTableOrder(selectedTable.id, {
              takenViaMobile: isMobile,
              forceNewOrder: tableActiveOrders.length > 0,
            });
          }}
        >
          <Plus size={14} />
          {tableActiveOrders.length > 0
            ? lang === 'ru'
              ? 'Доп. заказ на этот стол'
              : 'Кошумча буйрутма'
            : lang === 'ru'
            ? 'Открыть заказ'
            : 'Буйрутма ачуу'}
        </button>

        {orders.length >= 2 && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setInspectorSheetOpen(false);
              openMergeModal(tableActiveOrders[0]?.id, selectedTable.id);
            }}
          >
            <GitMerge size={14} />
            {lang === 'ru' ? 'Объединить заказы в этот стол' : 'Буйрутмаларды бириктирүү'}
          </button>
        )}

        {tableActiveOrders.length === 0 && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: currentStaff.permissions.canUseHouseComp ? '1fr 1fr' : '1fr',
                gap: 6,
              }}
            >
              {currentStaff.permissions.canUseHouseComp && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setInspectorSheetOpen(false);
                    openTableOrder(selectedTable.id, { isHouseComp: true, takenViaMobile: isMobile });
                  }}
                >
                  {lang === 'ru' ? 'Хозяева / Дом (0)' : 'Ээлер / Үй (0)'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setInspectorSheetOpen(false);
                  openTableOrder(selectedTable.id, {
                    guestOrigin: 'foreign',
                    foreignCurrency: 'USD',
                    takenViaMobile: isMobile,
                  });
                }}
              >
                {lang === 'ru' ? 'Иностранцы (USD)' : 'Чет элдиктер'}
              </button>
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setInspectorSheetOpen(false);
                setRTableId(selectedTable.id);
                setResModalOpen(true);
              }}
            >
              <CalendarPlus size={14} />
              {lang === 'ru' ? 'Создать бронь' : 'Бронь түзүү'}
            </button>
          </>
        )}
      </div>

      {tableRecentChecks.length > 0 && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <strong style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            {lang === 'ru' ? 'Последние чеки этого стола:' : 'Бул столдун акыркы чектери:'}
          </strong>
          {tableRecentChecks.map((c) => (
            <div
              key={c.id}
              style={{
                fontSize: 11.5,
                padding: '6px 8px',
                borderRadius: 6,
                background: 'var(--bg-well)',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 6,
              }}
            >
              <div>
                <strong>{c.checkNumber}</strong> ({c.closedAt})
                <div style={{ color: 'var(--ink-muted)' }}>
                  {c.createdBy} → {c.closedBy}
                </div>
              </div>
              <strong>{formatSom(c.total)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  ) : null;

  return (
    <div>
      {activeTab === 'manage_tables' ? (
        <FloorManageTablesTab
          q={q}
          ordersByTable={ordersByTableMap}
          onOpenMerge={() => openMergeModal()}
          onOpenNewTable={openNewTableModal}
          onOpenEditTable={openEditTableModal}
        />
      ) : activeTab === 'reservations' || activeTab === 'booking_widget' ? (
        <FloorReservationsTab
          mode={activeTab}
          q={q}
          onOpenNewReservation={() => {
            setRTableId(tables[0]?.id ?? '');
            setResModalOpen(true);
          }}
        />
      ) : (
        <>
          <div className="toolbar-row">
            <div className="seg-control">
              {(['all', 'free', 'occupied', 'reserved', 'precheck'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`seg-btn ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === 'all' ? `${tx(UI.common.all, lang)} (${zoneTables.length})` : tx(UI.tableStatus[st], lang)}
                </button>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                flexWrap: 'wrap',
                width: isMobile ? '100%' : 'auto',
                justifyContent: isMobile ? 'space-between' : 'flex-end',
              }}
            >
              {isMobile && (
                <div className="seg-control">
                  <button
                    type="button"
                    className={`seg-btn ${effectiveFloorView === 'list' ? 'active' : ''}`}
                    onClick={() => setUserViewOverride('list')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <List size={13} /> {tx(UI.mobile.listView, lang)}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${effectiveFloorView === 'map' ? 'active' : ''}`}
                    onClick={() => setUserViewOverride('map')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <MapIcon size={13} /> {tx(UI.mobile.mapView, lang)}
                    </span>
                  </button>
                </div>
              )}

              {orders.length >= 2 && (
                <button type="button" className="btn btn-sm" onClick={() => openMergeModal()}>
                  <GitMerge size={13} /> {lang === 'ru' ? 'Объединить столы' : 'Столдорду бириктирүү'}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  if (selectedTable) setRTableId(selectedTable.id);
                  setResModalOpen(true);
                }}
              >
                <CalendarPlus size={14} />
                {lang === 'ru' ? 'Бронь' : 'Бронь'}
              </button>
            </div>
          </div>

          {isMobile ? (
            <>
              {effectiveFloorView === 'list' ? (
                <div className="floor-cards-grid">
                  {visibleTables.map((tbl) => {
                    const { tblOrders, unpaid, paid, allHouseComp } = getTableStats(tbl.id);
                    const isSel = selectedTable?.id === tbl.id;
                    const isDark = tbl.status === 'precheck';
                    return (
                      <button
                        key={tbl.id}
                        type="button"
                        className={`floor-card status-${tbl.status} ${isSel ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedTableId(tbl.id);
                          setInspectorSheetOpen(true);
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <strong style={{ fontSize: 15 }}>
                            {tx(UI.common.table, lang)} {tbl.number}
                          </strong>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            {tblOrders.length > 1 && <span className="pill">{tblOrders.length} зак.</span>}
                            {allHouseComp && <span className="pill pill-dark">ДОМ · 0</span>}
                            <span style={{ fontSize: 11.5, opacity: 0.8, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              <Users size={12} /> {tbl.guestCount ?? tbl.seats}
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <span
                            className="pill"
                            style={isDark ? { background: 'rgba(255,255,255,0.18)', color: '#FFFFFF' } : undefined}
                          >
                            {tx(UI.tableStatus[tbl.status], lang)}
                          </span>
                          {(unpaid > 0 || allHouseComp) && (
                            <strong style={{ fontSize: 12.5 }}>
                              {allHouseComp ? '0 сом (Дом)' : formatSom(unpaid)}
                            </strong>
                          )}
                        </div>
                        {(tbl.waiter || paid > 0) && (
                          <div style={{ fontSize: 11.5, opacity: 0.8 }}>
                            {tbl.waiter ?? ''}
                            {paid > 0 ? ` · опл. ${formatSom(paid)}` : ''}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="floor-canvas-scroll">
                  <div className="floor-canvas">
                    {visibleTables.map((tbl) => {
                      const { tblOrders, unpaid, allHouseComp } = getTableStats(tbl.id);
                      const isSel = selectedTable?.id === tbl.id;
                      const dims =
                        tbl.shape === 'wide'
                          ? { width: 156, height: 80 }
                          : tbl.shape === 'round'
                          ? { width: 92, height: 92 }
                          : { width: 108, height: 88 };

                      return (
                        <button
                          key={tbl.id}
                          type="button"
                          className={`floor-table-node shape-${tbl.shape} status-${tbl.status} ${isSel ? 'selected' : ''}`}
                          style={{ left: `${tbl.x}%`, top: `${tbl.y}%`, ...dims }}
                          onClick={() => {
                            setSelectedTableId(tbl.id);
                            setInspectorSheetOpen(true);
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 4 }}>
                            <strong style={{ fontSize: 13.5 }}>{tbl.number}</strong>
                            <span style={{ fontSize: 11, opacity: 0.75, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                              <Users size={11} /> {tbl.guestCount ?? tbl.seats}
                            </span>
                          </div>
                          <div style={{ fontSize: 11, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span>{tx(UI.tableStatus[tbl.status], lang)}</span>
                            {tblOrders.length > 1 && <strong>· {tblOrders.length} зак.</strong>}
                          </div>
                          {(unpaid > 0 || allHouseComp) && (
                            <div style={{ fontWeight: 700, fontSize: 12 }}>
                              {allHouseComp ? '0 сом (Дом)' : formatSom(unpaid)}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <Modal
                open={inspectorSheetOpen && Boolean(selectedTable)}
                onClose={() => setInspectorSheetOpen(false)}
                title={selectedTable ? `${tx(UI.common.table, lang)} ${selectedTable.number}` : ''}
              >
                {inspectorDetails}
              </Modal>
            </>
          ) : (
            <div className="floor-layout">
              <div className="floor-canvas">
                {visibleTables.map((tbl) => {
                  const { tblOrders, unpaid, allHouseComp } = getTableStats(tbl.id);
                  const isSel = selectedTable?.id === tbl.id;
                  const dims =
                    tbl.shape === 'wide'
                      ? { width: 162, height: 84 }
                      : tbl.shape === 'round'
                      ? { width: 96, height: 96 }
                      : { width: 112, height: 92 };

                  return (
                    <button
                      key={tbl.id}
                      type="button"
                      className={`floor-table-node shape-${tbl.shape} status-${tbl.status} ${isSel ? 'selected' : ''}`}
                      style={{ left: `${tbl.x}%`, top: `${tbl.y}%`, ...dims }}
                      onClick={() => setSelectedTableId(tbl.id)}
                      onDoubleClick={() => openTableOrder(tbl.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 4 }}>
                        <strong style={{ fontSize: 13.5 }}>{tbl.number}</strong>
                        <span style={{ fontSize: 11, opacity: 0.75, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                          <Users size={11} /> {tbl.guestCount ?? tbl.seats}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span>{tx(UI.tableStatus[tbl.status], lang)}</span>
                        {tblOrders.length > 1 && <strong>· {tblOrders.length} зак.</strong>}
                      </div>
                      {(unpaid > 0 || allHouseComp) && (
                        <div style={{ fontWeight: 700, fontSize: 12 }}>
                          {allHouseComp ? '0 сом (Дом)' : formatSom(unpaid)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="card card-pad">{inspectorDetails}</div>
            </div>
          )}
        </>
      )}

      {/* Always-mounted modals across all FloorModule tabs */}
      <MergeOrdersModal
        open={mergeModalOpen}
        onClose={() => setMergeModalOpen(false)}
        initialOrderId={mergeInitOrderId}
        initialTargetTableId={mergeInitTableId}
      />

      <CancelOrderModal
        order={cancelOrderTarget}
        onClose={() => setCancelOrderTarget(null)}
      />

      <Modal
        open={tableModalOpen}
        onClose={() => setTableModalOpen(false)}
        title={
          editingTable
            ? `${lang === 'ru' ? 'Редактировать стол' : 'Столду өзгөртүү'} ${editingTable.number}`
            : lang === 'ru'
            ? 'Новый стол в зале'
            : 'Залга жаңы стол'
        }
        footer={
          <>
            <button type="button" className="btn" onClick={() => setTableModalOpen(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="floor-table-crud-form" className="btn btn-primary">
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        <form id="floor-table-crud-form" className="form-grid" onSubmit={handleSaveTable}>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Номер / название стола' : 'Стол номери'}</label>
              <input className="input" required value={tNumber} onChange={(e) => setTNumber(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Зона' : 'Зал бөлүгү'}</label>
              <select className="select" value={tZone} onChange={(e) => setTZone(e.target.value as HallZoneId)}>
                <option value="main">{lang === 'ru' ? 'Основной зал' : 'Негизги зал'}</option>
                <option value="terrace_vip">{lang === 'ru' ? 'Терраса и VIP' : 'Терраса жана VIP'}</option>
              </select>
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Посадочных мест' : 'Орун саны'}</label>
              <input className="input" type="number" min={1} max={30} value={tSeats} onChange={(e) => setTSeats(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Форма' : 'Форма'}</label>
              <select className="select" value={tShape} onChange={(e) => setTShape(e.target.value as TableShape)}>
                <option value="square">{lang === 'ru' ? 'Квадрат' : 'Чарчы'}</option>
                <option value="round">{lang === 'ru' ? 'Круглый' : 'Тегерек'}</option>
                <option value="wide">{lang === 'ru' ? 'Банкетный (широкий)' : 'Банкеттик'}</option>
              </select>
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Позиция X (%)' : 'X позиция (%)'}</label>
              <input className="input" type="number" min={8} max={92} value={tX} onChange={(e) => setTX(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Позиция Y (%)' : 'Y позиция (%)'}</label>
              <input className="input" type="number" min={10} max={90} value={tY} onChange={(e) => setTY(e.target.value)} />
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={resModalOpen}
        onClose={() => setResModalOpen(false)}
        title={lang === 'ru' ? 'Бронирование стола' : 'Стол брондоо'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setResModalOpen(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="res-form-map" className="btn btn-primary" disabled={tables.length === 0}>
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        <form id="res-form-map" className="form-grid" onSubmit={handleCreateRes}>
          <div className="form-row-2">
            <div className="field">
              <label>{tx(UI.common.guest, lang)}</label>
              <input className="input" required value={rName} onChange={(e) => setRName(e.target.value)} />
            </div>
            <div className="field">
              <label>{tx(UI.common.phone, lang)}</label>
              <input className="input" value={rPhone} onChange={(e) => setRPhone(e.target.value)} />
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{tx(UI.common.table, lang)}</label>
              <select className="select" value={rTableId} onChange={(e) => setRTableId(e.target.value)}>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {tx(UI.common.table, lang)} {t.number}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{tx(UI.common.time, lang)}</label>
              <input className="input" value={rTime} onChange={(e) => setRTime(e.target.value)} />
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{tx(UI.common.guests, lang)}</label>
              <input className="input" type="number" min={1} max={16} value={rGuests} onChange={(e) => setRGuests(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Депозит (сом)' : 'Депозит (сом)'}</label>
              <input className="input" type="number" min={0} value={rDeposit} onChange={(e) => setRDeposit(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>{tx(UI.common.comment, lang)}</label>
            <input className="input" value={rNote} onChange={(e) => setRNote(e.target.value)} />
          </div>
        </form>
      </Modal>
    </div>
  );
};
