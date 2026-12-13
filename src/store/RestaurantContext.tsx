import React, { createContext, useContext, useState } from 'react';
import {
  AutoRule,
  BanquetDeal,
  BanquetStage,
  BranchDef,
  BranchId,
  CashDrawerOp,
  CashShift,
  CheckLineSnapshot,
  ChecklistItem,
  ClosedCheck,
  ComboSet,
  Courier,
  CourseNumber,
  DeliveryOrder,
  DeliveryStatus,
  DeliveryZone,
  DiscountRule,
  ForeignCurrency,
  GuestInboxThread,
  GuestOriginType,
  GuestProfile,
  GuestReview,
  GuestSegment,
  HardwareSettings,
  IngredientStock,
  KitchenTicket,
  Lang,
  LText,
  MarketingCampaign,
  MenuCategory,
  MenuDish,
  ModifierGroup,
  OrderItem,
  OrderTicket,
  PaymentSplit,
  PriceSchedule,
  PrintStation,
  PrintStationId,
  Reservation,
  RestaurantAlert,
  RestaurantEvent,
  RestaurantModuleId,
  RestaurantTable,
  RestIntegration,
  ShiftChatChannel,
  ShiftSlotType,
  ShiftTask,
  SopArticle,
  StaffAbsence,
  StaffMember,
  StaffPermissions,
  StaffWeeklyShift,
  StockDocument,
  SupplierItem,
  TechCard,
  ToastMessage,
  WhatsAppDispatchLog,
} from '../types';
import {
  DEFAULT_HARDWARE_SETTINGS,
  SEED_ALERTS,
  SEED_AUTO_RULES,
  SEED_BANQUETS,
  SEED_BRANCHES,
  SEED_CAMPAIGNS,
  SEED_CASH_OPS,
  SEED_CATEGORIES,
  SEED_CHECKLISTS,
  SEED_CLOSED_CHECKS,
  SEED_COMBOS,
  SEED_COURIERS,
  SEED_DELIVERY_ORDERS,
  SEED_DELIVERY_ZONES,
  SEED_DISCOUNTS,
  SEED_DISHES,
  SEED_GUESTS,
  SEED_GUEST_INBOX,
  SEED_INGREDIENTS,
  SEED_KITCHEN_TICKETS,
  SEED_MODIFIER_GROUPS,
  SEED_ORDERS,
  SEED_PRICE_SCHEDULES,
  SEED_PRINT_STATIONS,
  SEED_RESERVATIONS,
  SEED_REST_EVENTS,
  SEED_REST_INTEGRATIONS,
  SEED_REVIEWS,
  SEED_SEGMENTS,
  SEED_SHIFT,
  SEED_SHIFT_CHATS,
  SEED_SHIFT_TASKS,
  SEED_SOPS,
  SEED_STAFF,
  SEED_STAFF_ABSENCES,
  SEED_STOCK_DOCS,
  SEED_SUPPLIERS,
  SEED_TABLES,
  SEED_TECHCARDS,
  SEED_WEEKLY_SHIFTS,
} from '../data/mockData';
import { RESTAURANT_MODULES, tx } from '../i18n/translations';
import {
  buildWhatsAppUrl,
  downloadReceiptFile,
  loadArchivedReceipts,
  loadHardwareSettings,
  playPosChime,
  saveArchivedReceipts,
  saveHardwareSettings,
} from '../utils/posHardware';

interface RestaurantContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  activeModule: RestaurantModuleId;
  setActiveModule: (m: RestaurantModuleId, tabId?: string) => void;
  activeTab: string;
  setActiveTab: (t: string) => void;
  railCollapsed: boolean;
  setRailCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toasts: ToastMessage[];
  notify: (text: string) => void;

  // Floor & Reservations
  tables: RestaurantTable[];
  reservations: Reservation[];
  openTableOrder: (
    tableId: string,
    opts?: {
      isHouseComp?: boolean;
      guestOrigin?: GuestOriginType;
      foreignCurrency?: ForeignCurrency;
      takenViaMobile?: boolean;
    }
  ) => void;
  createFastOrder: (opts?: {
    isHouseComp?: boolean;
    guestOrigin?: GuestOriginType;
    foreignCurrency?: ForeignCurrency;
    takenViaMobile?: boolean;
  }) => void;
  addReservation: (res: Omit<Reservation, 'id' | 'status'>) => void;
  seatReservation: (resId: string) => void;

  // POS & Orders
  orders: OrderTicket[];
  selectedOrderId: string;
  setSelectedOrderId: (id: string) => void;
  closedChecks: ClosedCheck[];
  archivedChecks: ClosedCheck[];
  addDishToOrder: (
    orderId: string,
    dish: MenuDish,
    guestSeat: number,
    course: CourseNumber,
    modifiers: { optionId: string; name: LText; priceDelta: number }[],
    note: string
  ) => void;
  updateOrderItemQty: (orderId: string, itemId: string, delta: number) => void;
  removeOrderItem: (orderId: string, itemId: string) => void;
  moveOrderItemToGuest: (orderId: string, itemId: string, seat: number) => void;
  transferOrderToTable: (orderId: string, targetTableId: string) => void;
  applyOrderDiscount: (orderId: string, discountId: string | undefined) => void;
  setOrderMeta: (
    orderId: string,
    patch: Partial<Pick<OrderTicket, 'isHouseComp' | 'compReason' | 'guestOrigin' | 'foreignCurrency' | 'takenViaMobile'>>
  ) => void;
  requestPrecheck: (orderId: string) => void;
  sendOrderToKitchen: (orderId: string) => void;
  payAndCloseOrder: (
    orderId: string,
    payments: PaymentSplit[],
    opts?: { isHouseComp?: boolean; compReason?: string }
  ) => ClosedCheck | null;
  voidClosedCheck: (checkId: string) => void;

  // Kitchen & Stop-list
  kitchenTickets: KitchenTicket[];
  printStations: PrintStation[];
  advanceKitchenTicket: (ticketId: string) => void;
  togglePrintStation: (stationId: PrintStationId) => void;

  // Menu Directory
  categories: MenuCategory[];
  modifierGroups: ModifierGroup[];
  dishes: MenuDish[];
  combos: ComboSet[];
  priceSchedules: PriceSchedule[];
  toggleDishStopList: (dishId: string) => void;
  setDishLimit: (dishId: string, limit: number | undefined) => void;
  toggleDishActive: (dishId: string) => void;
  addMenuDish: (dish: Omit<MenuDish, 'id'>) => void;
  updateMenuDish: (dishId: string, patch: Partial<Omit<MenuDish, 'id'>>) => void;
  deleteMenuDish: (dishId: string) => void;
  toggleDishFlagged: (dishId: string, flagNote?: LText) => void;
  toggleDishOnlineVisible: (dishId: string) => void;
  addModifierOption: (groupId: string, name: string, priceDelta: number) => void;
  addComboSet: (name: string, dishIds: string[], price: number, desc: string) => void;
  togglePriceSchedule: (id: string) => void;

  // Delivery
  deliveryOrders: DeliveryOrder[];
  couriers: Courier[];
  deliveryZones: DeliveryZone[];
  addDeliveryOrder: (d: Omit<DeliveryOrder, 'id' | 'number' | 'status'>) => void;
  advanceDeliveryOrder: (id: string) => void;
  assignCourier: (orderId: string, courierId: string) => void;
  toggleCourierAvail: (courierId: string) => void;
  toggleDeliveryZone: (zoneId: string) => void;

  // Comms (Shift Chat, Guest Inbox, Alerts)
  shiftChats: ShiftChatChannel[];
  guestInbox: GuestInboxThread[];
  alerts: RestaurantAlert[];
  sendShiftChatMessage: (channelId: string, text: string) => void;
  replyGuestInbox: (threadId: string, text: string) => void;
  convertInboxToReservation: (threadId: string) => void;
  convertInboxToDelivery: (threadId: string) => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;

  // Inventory, Branches, Tech Cards & Suppliers
  branches: BranchDef[];
  ingredients: IngredientStock[];
  techCards: TechCard[];
  stockDocs: StockDocument[];
  suppliers: SupplierItem[];
  addTechCardIngredient: (tcId: string, ingredientId: string, grossQty: number) => void;
  addStockDocument: (doc: Omit<StockDocument, 'id'>) => void;
  toggleStockDocStatus: (docId: string) => void;
  produceAndTransferBatch: (params: {
    ingredientId: string;
    sourceBranchId: BranchId;
    targetBranchId: BranchId;
    producedQty: number;
    transferQty: number;
    note?: string;
  }) => void;
  addSupplier: (s: Omit<SupplierItem, 'id'>) => void;
  orderFromSupplier: (supplierId: string) => void;

  // Guests, Marketing & Banquets
  guests: GuestProfile[];
  discounts: DiscountRule[];
  reviews: GuestReview[];
  guestSegments: GuestSegment[];
  marketingCampaigns: MarketingCampaign[];
  banquets: BanquetDeal[];
  addGuest: (g: Omit<GuestProfile, 'id'>) => void;
  addDiscountRule: (d: Omit<DiscountRule, 'id'>) => void;
  toggleDiscountRule: (id: string) => void;
  markReviewHandled: (id: string) => void;
  addGuestSegment: (s: Omit<GuestSegment, 'id'>) => void;
  addMarketingCampaign: (c: Omit<MarketingCampaign, 'id'>) => void;
  addBanquetDeal: (b: Omit<BanquetDeal, 'id'>) => void;
  moveBanquetStage: (id: string, stage: BanquetStage) => void;

  // Operations (Checklists, Tasks, Calendar, Automation, SOPs)
  checklists: ChecklistItem[];
  shiftTasks: ShiftTask[];
  restEvents: RestaurantEvent[];
  autoRules: AutoRule[];
  restIntegrations: RestIntegration[];
  sopArticles: SopArticle[];
  toggleChecklistItem: (id: string) => void;
  addShiftTask: (t: Omit<ShiftTask, 'id'>) => void;
  toggleShiftTask: (id: string) => void;
  addRestaurantEvent: (ev: Omit<RestaurantEvent, 'id'>) => void;
  toggleAutoRule: (id: string) => void;
  addAutoRule: (r: Omit<AutoRule, 'id'>) => void;
  toggleRestIntegration: (id: string) => void;
  addSopArticle: (a: Omit<SopArticle, 'id'>) => void;

  // Cash Shift, Roles, Hardware, WhatsApp & Weekly Schedule
  cashShift: CashShift;
  cashOps: CashDrawerOp[];
  staff: StaffMember[];
  currentStaffId: string;
  currentStaff: StaffMember;
  switchStaff: (staffId: string) => void;
  activeBakeryOperator: string;
  setActiveBakeryOperator: (name: string) => void;
  hardwareSettings: HardwareSettings;
  updateHardwareSettings: (patch: Partial<HardwareSettings>) => void;
  whatsappLogs: WhatsAppDispatchLog[];
  dispatchWhatsApp: (category: string, message: string, customPhone?: string) => string;
  weeklyShifts: StaffWeeklyShift[];
  staffAbsences: StaffAbsence[];
  addCashDrawerOp: (type: 'in' | 'out', amount: number, reason: string) => void;
  toggleCashShift: () => void;
  addStaffMember: (s: Omit<StaffMember, 'id'>) => void;
  toggleStaffOnShift: (id: string) => void;
  toggleStaffPermission: (id: string, key: keyof StaffPermissions) => void;
  cycleStaffShift: (staffId: string, dayIndex: number) => void;
  addStaffAbsence: (ab: Omit<StaffAbsence, 'id'>) => void;
}

const RestaurantContext = createContext<RestaurantContextType | null>(null);

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>('ru');
  const [activeModule, setActiveModuleState] = useState<RestaurantModuleId>('floor');
  const [activeTab, setActiveTab] = useState<string>('main');
  const [railCollapsed, setRailCollapsed] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [tables, setTables] = useState<RestaurantTable[]>(SEED_TABLES);
  const [reservations, setReservations] = useState<Reservation[]>(SEED_RESERVATIONS);
  const [orders, setOrders] = useState<OrderTicket[]>(SEED_ORDERS);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(SEED_ORDERS[0]?.id ?? '');
  const [closedChecks, setClosedChecks] = useState<ClosedCheck[]>(SEED_CLOSED_CHECKS);
  const [archivedChecks, setArchivedChecks] = useState<ClosedCheck[]>(() => {
    const saved = loadArchivedReceipts();
    return saved.length > 0 ? saved : SEED_CLOSED_CHECKS;
  });

  const [kitchenTickets, setKitchenTickets] = useState<KitchenTicket[]>(SEED_KITCHEN_TICKETS);
  const [printStations, setPrintStations] = useState<PrintStation[]>(SEED_PRINT_STATIONS);

  const [categories] = useState<MenuCategory[]>(SEED_CATEGORIES);
  const [modifierGroups, setModifierGroups] = useState<ModifierGroup[]>(SEED_MODIFIER_GROUPS);
  const [dishes, setDishes] = useState<MenuDish[]>(SEED_DISHES);
  const [combos, setCombos] = useState<ComboSet[]>(SEED_COMBOS);
  const [priceSchedules, setPriceSchedules] = useState<PriceSchedule[]>(SEED_PRICE_SCHEDULES);

  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>(SEED_DELIVERY_ORDERS);
  const [couriers, setCouriers] = useState<Courier[]>(SEED_COURIERS);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(SEED_DELIVERY_ZONES);

  const [shiftChats, setShiftChats] = useState<ShiftChatChannel[]>(SEED_SHIFT_CHATS);
  const [guestInbox, setGuestInbox] = useState<GuestInboxThread[]>(SEED_GUEST_INBOX);
  const [alerts, setAlerts] = useState<RestaurantAlert[]>(SEED_ALERTS);

  const [branches] = useState<BranchDef[]>(SEED_BRANCHES);
  const [ingredients, setIngredients] = useState<IngredientStock[]>(SEED_INGREDIENTS);
  const [techCards, setTechCards] = useState<TechCard[]>(SEED_TECHCARDS);
  const [stockDocs, setStockDocs] = useState<StockDocument[]>(SEED_STOCK_DOCS);
  const [suppliers, setSuppliers] = useState<SupplierItem[]>(SEED_SUPPLIERS);

  const [guests, setGuests] = useState<GuestProfile[]>(SEED_GUESTS);
  const [discounts, setDiscounts] = useState<DiscountRule[]>(SEED_DISCOUNTS);
  const [reviews, setReviews] = useState<GuestReview[]>(SEED_REVIEWS);
  const [guestSegments, setGuestSegments] = useState<GuestSegment[]>(SEED_SEGMENTS);
  const [marketingCampaigns, setMarketingCampaigns] = useState<MarketingCampaign[]>(SEED_CAMPAIGNS);
  const [banquets, setBanquets] = useState<BanquetDeal[]>(SEED_BANQUETS);

  const [checklists, setChecklists] = useState<ChecklistItem[]>(SEED_CHECKLISTS);
  const [shiftTasks, setShiftTasks] = useState<ShiftTask[]>(SEED_SHIFT_TASKS);
  const [restEvents, setRestEvents] = useState<RestaurantEvent[]>(SEED_REST_EVENTS);
  const [autoRules, setAutoRules] = useState<AutoRule[]>(SEED_AUTO_RULES);
  const [restIntegrations, setRestIntegrations] = useState<RestIntegration[]>(SEED_REST_INTEGRATIONS);
  const [sopArticles, setSopArticles] = useState<SopArticle[]>(SEED_SOPS);

  const [cashShift, setCashShift] = useState<CashShift>(SEED_SHIFT);
  const [cashOps, setCashOps] = useState<CashDrawerOp[]>(SEED_CASH_OPS);
  const [staff, setStaff] = useState<StaffMember[]>(SEED_STAFF);
  const [currentStaffId, setCurrentStaffId] = useState<string>(SEED_STAFF[0]?.id ?? 'st1');
  const [activeBakeryOperator, setActiveBakeryOperator] = useState<string>(
    SEED_STAFF.find((s) => s.roleKey === 'bakery_cook')?.sharedPairNames?.[0] ?? 'Алина Бекова'
  );
  const [hardwareSettings, setHardwareSettings] = useState<HardwareSettings>(() =>
    loadHardwareSettings(DEFAULT_HARDWARE_SETTINGS)
  );
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppDispatchLog[]>([
    {
      id: 'wal-1',
      time: '09:05',
      phone: DEFAULT_HARDWARE_SETTINGS.whatsappManagerPhone,
      category: 'Смена',
      message: 'Открыта смена #42 (Айжан Садыкова). План зала и бар готовы.',
    },
  ]);
  const [weeklyShifts, setWeeklyShifts] = useState<StaffWeeklyShift[]>(SEED_WEEKLY_SHIFTS);
  const [staffAbsences, setStaffAbsences] = useState<StaffAbsence[]>(SEED_STAFF_ABSENCES);

  const currentStaff = staff.find((s) => s.id === currentStaffId) ?? staff[0];
  const actorName =
    currentStaff.roleKey === 'bakery_cook' ? activeBakeryOperator : currentStaff.name;

  const switchStaff = (staffId: string) => {
    const found = staff.find((s) => s.id === staffId);
    if (!found) return;
    setCurrentStaffId(found.id);
    if (found.roleKey === 'bakery_cook' && found.sharedPairNames?.[0]) {
      setActiveBakeryOperator(found.sharedPairNames[0]);
    }
  };

  const updateHardwareSettings = (patch: Partial<HardwareSettings>) => {
    setHardwareSettings((prev) => {
      const next: HardwareSettings = {
        ...prev,
        ...patch,
        whatsappAutoNotify: {
          ...prev.whatsappAutoNotify,
          ...(patch.whatsappAutoNotify ?? {}),
        },
      };
      saveHardwareSettings(next);
      return next;
    });
  };

  const dispatchWhatsApp = (category: string, message: string, customPhone?: string): string => {
    const targetPhone = customPhone ?? hardwareSettings.whatsappManagerPhone;
    setWhatsappLogs((prev) => [
      { id: `wal-${Date.now()}`, time: nowHHMM(), phone: targetPhone, category, message },
      ...prev,
    ]);
    return buildWhatsAppUrl(targetPhone, message);
  };

  const notify = (text: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  };

  const setActiveModule = (m: RestaurantModuleId, tabId?: string) => {
    setActiveModuleState(m);
    const modDef = RESTAURANT_MODULES.find((x) => x.id === m);
    if (modDef) {
      setActiveTab(tabId ?? modDef.tabs[0].id);
    }
    setSearchQuery('');
  };

  // Floor & Orders
  const openTableOrder = (
    tableId: string,
    opts?: {
      isHouseComp?: boolean;
      guestOrigin?: GuestOriginType;
      foreignCurrency?: ForeignCurrency;
      takenViaMobile?: boolean;
    }
  ) => {
    const tbl = tables.find((t) => t.id === tableId);
    if (!tbl) return;
    if (tbl.activeOrderId) {
      setSelectedOrderId(tbl.activeOrderId);
      setActiveModule('pos', 'terminal');
      return;
    }
    const newId = `ord-${Date.now()}`;
    const ordNum = `ЗК-${1044 + orders.length}`;
    const newOrder: OrderTicket = {
      id: newId,
      orderNumber: ordNum,
      type: 'dine_in',
      tableId: tbl.id,
      tableNumber: tbl.number,
      waiter: actorName,
      guestsCount: tbl.seats,
      openedAt: nowHHMM(),
      precheckRequested: false,
      items: [],
      isHouseComp: opts?.isHouseComp,
      compReason: opts?.isHouseComp ? (lang === 'ru' ? 'Визит хозяев (дом)' : 'Ээлер келди (үй)') : undefined,
      guestOrigin: opts?.guestOrigin ?? 'local',
      foreignCurrency: opts?.foreignCurrency ?? (opts?.guestOrigin === 'foreign' ? 'USD' : 'KGS'),
      takenViaMobile: opts?.takenViaMobile,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? { ...t, status: 'occupied', waiter: actorName, guestCount: tbl.seats, openedAt: newOrder.openedAt, activeOrderId: newId }
          : t
      )
    );
    setSelectedOrderId(newId);
    setActiveModule('pos', 'terminal');
  };

  const createFastOrder = (opts?: {
    isHouseComp?: boolean;
    guestOrigin?: GuestOriginType;
    foreignCurrency?: ForeignCurrency;
    takenViaMobile?: boolean;
  }) => {
    const newId = `ord-${Date.now()}`;
    const newOrder: OrderTicket = {
      id: newId,
      orderNumber: `ФЧ-${200 + orders.length + closedChecks.length}`,
      type: 'fast_check',
      waiter: actorName,
      guestsCount: 1,
      openedAt: nowHHMM(),
      precheckRequested: false,
      items: [],
      isHouseComp: opts?.isHouseComp,
      guestOrigin: opts?.guestOrigin ?? 'local',
      foreignCurrency: opts?.foreignCurrency ?? 'KGS',
      takenViaMobile: opts?.takenViaMobile,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(newId);
    setActiveModule('pos', 'terminal');
  };

  const addReservation = (res: Omit<Reservation, 'id' | 'status'>) => {
    setReservations((prev) => [{ ...res, id: `res-${Date.now()}`, status: 'confirmed' }, ...prev]);
    setTables((prev) =>
      prev.map((t) => (t.id === res.tableId && t.status === 'free' ? { ...t, status: 'reserved' } : t))
    );
  };

  const seatReservation = (resId: string) => {
    const r = reservations.find((x) => x.id === resId);
    if (!r) return;
    setReservations((prev) => prev.map((x) => (x.id === resId ? { ...x, status: 'seated' } : x)));
    openTableOrder(r.tableId);
  };

  const addDishToOrder = (
    orderId: string,
    dish: MenuDish,
    guestSeat: number,
    course: CourseNumber,
    modifiers: { optionId: string; name: LText; priceDelta: number }[],
    note: string
  ) => {
    const newItem: OrderItem = {
      id: `oi-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      dishId: dish.id,
      name: dish.name,
      unitPrice: dish.price,
      qty: 1,
      guestSeat,
      course,
      modifiers,
      note,
      sentToKitchen: false,
      stationId: dish.stationId,
    };
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, items: [...o.items, newItem] } : o)));
    if (dish.remainingLimit !== undefined && dish.remainingLimit > 0) {
      setDishes((prev) =>
        prev.map((d) =>
          d.id === dish.id
            ? {
                ...d,
                remainingLimit: Math.max(0, (d.remainingLimit ?? 1) - 1),
                stopListed: Math.max(0, (d.remainingLimit ?? 1) - 1) === 0 ? true : d.stopListed,
              }
            : d
        )
      );
    }
  };

  const updateOrderItemQty = (orderId: string, itemId: string, delta: number) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          items: o.items
            .map((it) => (it.id === itemId ? { ...it, qty: it.qty + delta } : it))
            .filter((it) => it.qty > 0),
        };
      })
    );
  };

  const removeOrderItem = (orderId: string, itemId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, items: o.items.filter((i) => i.id !== itemId) } : o))
    );
  };

  const moveOrderItemToGuest = (orderId: string, itemId: string, seat: number) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, items: o.items.map((it) => (it.id === itemId ? { ...it, guestSeat: seat } : it)) }
          : o
      )
    );
  };

  const transferOrderToTable = (orderId: string, targetTableId: string) => {
    const order = orders.find((o) => o.id === orderId);
    const target = tables.find((t) => t.id === targetTableId);
    if (!order || !target || target.activeOrderId) return;
    const oldTableId = order.tableId;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, type: 'dine_in', tableId: target.id, tableNumber: target.number } : o
      )
    );
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === oldTableId) {
          return { ...t, status: 'free', waiter: undefined, guestCount: undefined, openedAt: undefined, activeOrderId: undefined };
        }
        if (t.id === targetTableId) {
          return {
            ...t,
            status: order.precheckRequested ? 'precheck' : 'occupied',
            waiter: order.waiter,
            guestCount: order.guestsCount,
            openedAt: order.openedAt,
            activeOrderId: order.id,
          };
        }
        return t;
      })
    );
  };

  const applyOrderDiscount = (orderId: string, discountId: string | undefined) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, discountId } : o)));
  };

  const setOrderMeta = (
    orderId: string,
    patch: Partial<Pick<OrderTicket, 'isHouseComp' | 'compReason' | 'guestOrigin' | 'foreignCurrency' | 'takenViaMobile'>>
  ) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
  };

  const requestPrecheck = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, precheckRequested: true } : o)));
    if (order.tableId) {
      setTables((prev) => prev.map((t) => (t.id === order.tableId ? { ...t, status: 'precheck' } : t)));
    }
    playPosChime(hardwareSettings.mutePrintSounds, 'print');
  };

  const sendOrderToKitchen = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const unsent = order.items.filter((i) => !i.sentToKitchen);
    if (unsent.length === 0) return;

    const groups = new Map<string, OrderItem[]>();
    unsent.forEach((it) => {
      const key = `${it.stationId}__${it.course}`;
      const list = groups.get(key) ?? [];
      list.push(it);
      groups.set(key, list);
    });

    const newTickets: KitchenTicket[] = [];
    const stationIncrements: Record<string, number> = {};
    groups.forEach((items, key) => {
      const [stationId, courseStr] = key.split('__') as [PrintStationId, string];
      stationIncrements[stationId] = (stationIncrements[stationId] ?? 0) + 1;
      newTickets.push({
        id: `kt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        orderNumber: order.orderNumber,
        tableLabel: order.tableNumber
          ? { ru: `Стол ${order.tableNumber}`, ky: `Стол ${order.tableNumber}` }
          : { ru: 'Быстрый чек', ky: 'Тез чек' },
        stationId,
        course: Number(courseStr) as CourseNumber,
        createdAt: nowHHMM(),
        elapsedMin: 0,
        status: 'new',
        waiter: order.waiter,
        items: items.map((i) => ({
          name: i.name,
          qty: i.qty,
          modifiers: i.modifiers.map((m) => m.name),
          note: i.note || undefined,
        })),
      });
    });

    setKitchenTickets((prev) => [...newTickets, ...prev]);
    setPrintStations((prev) =>
      prev.map((ps) =>
        stationIncrements[ps.id] ? { ...ps, printedCount: ps.printedCount + stationIncrements[ps.id] } : ps
      )
    );
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, items: o.items.map((i) => ({ ...i, sentToKitchen: true })) } : o
      )
    );
    playPosChime(hardwareSettings.mutePrintSounds, 'kitchen');
  };

  const payAndCloseOrder = (
    orderId: string,
    payments: PaymentSplit[],
    opts?: { isHouseComp?: boolean; compReason?: string }
  ): ClosedCheck | null => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;
    const subtotal = order.items.reduce(
      (sum, it) => sum + (it.unitPrice + it.modifiers.reduce((ms, m) => ms + m.priceDelta, 0)) * it.qty,
      0
    );
    const rule = discounts.find((d) => d.id === order.discountId);
    const discountAmount = rule
      ? Math.round((subtotal * rule.percent) / 100) * (rule.kind === 'discount' ? 1 : -1)
      : 0;
    const computedTotal = Math.max(0, subtotal - discountAmount);
    const isHouseComp = Boolean(opts?.isHouseComp ?? order.isHouseComp);
    const compReason = opts?.compReason ?? order.compReason ?? (isHouseComp ? 'Визит хозяев (дом)' : undefined);
    const finalTotal = isHouseComp ? 0 : computedTotal;
    const finalPayments: PaymentSplit[] = isHouseComp
      ? [{ method: 'house_comp', amount: 0 }]
      : payments;

    const itemsSnapshot: CheckLineSnapshot[] = order.items.map((it) => {
      const dish = dishes.find((d) => d.id === it.dishId);
      const unitFull = it.unitPrice + it.modifiers.reduce((ms, m) => ms + m.priceDelta, 0);
      return {
        dishId: it.dishId,
        categoryId: dish?.categoryId ?? 'cat_nat',
        name: it.name,
        qty: it.qty,
        lineTotal: unitFull * it.qty,
      };
    });

    const checkNumber = `Ч-${String(4220 + closedChecks.length).padStart(5, '0')}`;
    const closedTime = nowHHMM();
    const newCheck: ClosedCheck = {
      id: `chk-${Date.now()}`,
      checkNumber,
      orderNumber: order.orderNumber,
      tableLabel: order.tableNumber
        ? {
            ru: isHouseComp ? `Стол ${order.tableNumber} (Хозяева)` : `Стол ${order.tableNumber}`,
            ky: isHouseComp ? `Стол ${order.tableNumber} (Ээлер)` : `Стол ${order.tableNumber}`,
          }
        : { ru: 'Быстрый чек', ky: 'Тез чек' },
      waiter: order.waiter,
      closedAt: closedTime,
      subtotal,
      discountAmount: Math.max(0, discountAmount),
      total: finalTotal,
      payments: finalPayments,
      itemsCount: order.items.reduce((a, b) => a + b.qty, 0),
      refunded: false,
      isHouseComp,
      compReason,
      compNominalValue: isHouseComp ? subtotal : undefined,
      guestOrigin: order.guestOrigin ?? 'local',
      foreignCurrency: order.foreignCurrency ?? 'KGS',
      itemsSnapshot,
      copiesPrinted: hardwareSettings.printTwoCopies ? 2 : 1,
      archivedLocally: hardwareSettings.autoArchiveLocal,
      archivedAt: hardwareSettings.autoArchiveLocal ? `20.11.2026 ${closedTime}` : undefined,
    };

    setClosedChecks((prev) => [newCheck, ...prev]);
    if (hardwareSettings.autoArchiveLocal) {
      setArchivedChecks((prev) => {
        const next = [newCheck, ...prev];
        saveArchivedReceipts(next);
        return next;
      });
    }
    if (hardwareSettings.autoDownloadReceiptFile) {
      downloadReceiptFile(newCheck, lang, hardwareSettings.printTwoCopies);
    }

    const remainingOrders = orders.filter((o) => o.id !== orderId);
    setOrders(remainingOrders);
    setSelectedOrderId(remainingOrders[0]?.id ?? '');

    if (order.tableId) {
      setTables((prev) =>
        prev.map((t) =>
          t.id === order.tableId
            ? { ...t, status: 'free', waiter: undefined, guestCount: undefined, openedAt: undefined, activeOrderId: undefined }
            : t
        )
      );
    }

    setCashShift((prev) => {
      let cash = prev.cashTotal;
      let card = prev.cardTotal;
      let qr = prev.qrTotal;
      let bonus = prev.bonusTotal;
      if (!isHouseComp) {
        finalPayments.forEach((p) => {
          if (p.method === 'cash') cash += p.amount;
          if (p.method === 'card') card += p.amount;
          if (p.method === 'qr') qr += p.amount;
          if (p.method === 'bonus') bonus += p.amount;
        });
      }
      return {
        ...prev,
        cashTotal: cash,
        cardTotal: card,
        qrTotal: qr,
        bonusTotal: bonus,
        checksCount: prev.checksCount + 1,
        compTotal: prev.compTotal + (isHouseComp ? subtotal : 0),
        compChecksCount: prev.compChecksCount + (isHouseComp ? 1 : 0),
        foreignChecksCount: prev.foreignChecksCount + (!isHouseComp && order.guestOrigin === 'foreign' ? 1 : 0),
        foreignRevenueTotal: prev.foreignRevenueTotal + (!isHouseComp && order.guestOrigin === 'foreign' ? finalTotal : 0),
      };
    });

    // Deduct stock ingredients using TechCards for main branch & log StockDocument
    const usageMap = new Map<string, number>();
    order.items.forEach((it) => {
      const tc = techCards.find((t) => t.dishId === it.dishId);
      if (!tc) return;
      tc.ingredients.forEach((ing) => {
        usageMap.set(ing.ingredientId, (usageMap.get(ing.ingredientId) ?? 0) + ing.grossQty * it.qty);
      });
    });

    if (usageMap.size > 0) {
      let deductedCost = 0;
      const lowAlerts: RestaurantAlert[] = [];
      setIngredients((prev) =>
        prev.map((ing) => {
          const used = usageMap.get(ing.id);
          if (!used) return ing;
          deductedCost += used * ing.costPerUnit;
          const nextStock = Math.max(0, Number((ing.inStock - used).toFixed(3)));
          if (ing.inStock >= ing.minStock && nextStock < ing.minStock) {
            lowAlerts.push({
              id: `al-low-${Date.now()}-${ing.id}`,
              source: { ru: 'Склад', ky: 'Кампа' },
              title: {
                ru: `Низкий остаток после чека ${checkNumber}: ${tx(ing.name, 'ru')} (${nextStock} < ${ing.minStock} ${tx(ing.unit, 'ru')})`,
                ky: `${checkNumber} чектен кийин калдык аз: ${tx(ing.name, 'ky')} (${nextStock} < ${ing.minStock})`,
              },
              time: closedTime,
              read: false,
            });
          }
          return { ...ing, inStock: nextStock };
        })
      );
      if (lowAlerts.length > 0) {
        setAlerts((prev) => [...lowAlerts, ...prev]);
      }
      setStockDocs((prev) => [
        {
          id: `sd-chk-${Date.now()}`,
          number: `СЧ-${String(100 + prev.length).padStart(4, '0')}`,
          type: 'check_deduction',
          warehouse: { ru: 'Автосписание по чеку', ky: 'Чек боюнча эсептен чыгаруу' },
          branchId: 'br_main',
          date: '20.11.2026',
          itemsCount: usageMap.size,
          totalAmount: Math.round(deductedCost),
          status: 'conducted',
          responsible: order.waiter,
          checkNumber,
          note: {
            ru: isHouseComp ? `Списание по чеку хозяев ${checkNumber} (0 сом)` : `Автосписание по ТТК · чек ${checkNumber}`,
            ky: `ТТК боюнча эсептен чыгаруу · чек ${checkNumber}`,
          },
        },
        ...prev,
      ]);
    }

    if (isHouseComp && hardwareSettings.whatsappAutoNotify.houseComp) {
      dispatchWhatsApp(
        'Хозяева (0 сом)',
        `Чек по нулям ${checkNumber} (${order.tableNumber ? `Стол ${order.tableNumber}` : 'Быстрый чек'}): номинал ${subtotal} сом. Официант: ${order.waiter}. Причина: ${compReason ?? '—'}`
      );
    }

    playPosChime(hardwareSettings.mutePrintSounds, 'print');
    return newCheck;
  };

  const voidClosedCheck = (checkId: string) => {
    const chk = closedChecks.find((c) => c.id === checkId);
    if (!chk || chk.refunded) return;
    setClosedChecks((prev) => prev.map((c) => (c.id === checkId ? { ...c, refunded: true } : c)));
    setCashShift((prev) => ({ ...prev, refundsTotal: prev.refundsTotal + chk.total }));
  };

  // Kitchen
  const advanceKitchenTicket = (ticketId: string) => {
    const flow = ['new', 'cooking', 'ready', 'served'] as const;
    setKitchenTickets((prev) =>
      prev.map((kt) => {
        if (kt.id !== ticketId) return kt;
        const idx = flow.indexOf(kt.status);
        return idx < flow.length - 1 ? { ...kt, status: flow[idx + 1] } : kt;
      })
    );
  };

  const togglePrintStation = (stationId: PrintStationId) => {
    setPrintStations((prev) => prev.map((s) => (s.id === stationId ? { ...s, online: !s.online } : s)));
  };

  // Menu Directory
  const toggleDishStopList = (dishId: string) => {
    setDishes((prev) => prev.map((d) => (d.id === dishId ? { ...d, stopListed: !d.stopListed } : d)));
  };

  const setDishLimit = (dishId: string, limit: number | undefined) => {
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, remainingLimit: limit, stopListed: limit === 0 } : d))
    );
  };

  const toggleDishActive = (dishId: string) => {
    setDishes((prev) => prev.map((d) => (d.id === dishId ? { ...d, active: !d.active } : d)));
  };

  const addMenuDish = (dish: Omit<MenuDish, 'id'>) => {
    setDishes((prev) => [{ onlineVisible: true, ...dish, id: `d-${Date.now()}` }, ...prev]);
  };

  const updateMenuDish = (dishId: string, patch: Partial<Omit<MenuDish, 'id'>>) => {
    setDishes((prev) => prev.map((d) => (d.id === dishId ? { ...d, ...patch } : d)));
  };

  const deleteMenuDish = (dishId: string) => {
    setDishes((prev) => prev.filter((d) => d.id !== dishId));
  };

  const toggleDishFlagged = (dishId: string, flagNote?: LText) => {
    setDishes((prev) =>
      prev.map((d) => {
        if (d.id !== dishId) return d;
        const nextFlagged = !d.flagged;
        return {
          ...d,
          flagged: nextFlagged,
          flagNote: nextFlagged ? (flagNote ?? d.flagNote ?? { ru: 'Отмечено на контроль', ky: 'Көзөмөлгө алынды' }) : d.flagNote,
        };
      })
    );
  };

  const toggleDishOnlineVisible = (dishId: string) => {
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, onlineVisible: d.onlineVisible === false } : d))
    );
  };

  const addModifierOption = (groupId: string, name: string, priceDelta: number) => {
    setModifierGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, options: [...g.options, { id: `mo-${Date.now()}`, name, priceDelta, active: true }] }
          : g
      )
    );
  };

  const addComboSet = (name: string, dishIds: string[], price: number, desc: string) => {
    setCombos((prev) => [{ id: `cmb-${Date.now()}`, name, dishIds, price, active: true, description: desc }, ...prev]);
  };

  const togglePriceSchedule = (id: string) => {
    setPriceSchedules((prev) => prev.map((ps) => (ps.id === id ? { ...ps, active: !ps.active } : ps)));
  };

  // Delivery
  const addDeliveryOrder = (d: Omit<DeliveryOrder, 'id' | 'number' | 'status'>) => {
    setDeliveryOrders((prev) => [
      { ...d, id: `dlv-${Date.now()}`, number: `ДЛ-${512 + prev.length}`, status: 'accepted' },
      ...prev,
    ]);
  };

  const advanceDeliveryOrder = (id: string) => {
    const seq: DeliveryStatus[] = ['accepted', 'cooking', 'on_way', 'delivered'];
    setDeliveryOrders((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const idx = seq.indexOf(d.status);
        return idx < seq.length - 1 ? { ...d, status: seq[idx + 1] } : d;
      })
    );
  };

  const assignCourier = (orderId: string, courierId: string) => {
    const cur = couriers.find((c) => c.id === courierId);
    if (!cur) return;
    setDeliveryOrders((prev) =>
      prev.map((d) => (d.id === orderId ? { ...d, courierId: cur.id, courierName: cur.name } : d))
    );
  };

  const toggleCourierAvail = (courierId: string) => {
    setCouriers((prev) => prev.map((c) => (c.id === courierId ? { ...c, available: !c.available } : c)));
  };

  const toggleDeliveryZone = (zoneId: string) => {
    setDeliveryZones((prev) => prev.map((z) => (z.id === zoneId ? { ...z, active: !z.active } : z)));
  };

  // Comms
  const sendShiftChatMessage = (channelId: string, text: string) => {
    const t = nowHHMM();
    setShiftChats((prev) =>
      prev.map((ch) =>
        ch.id === channelId
          ? {
              ...ch,
              unread: 0,
              messages: [
                ...ch.messages,
                { id: `scm-${Date.now()}`, sender: 'Айжан Садыкова', initials: 'АС', text, time: t, isMine: true },
              ],
            }
          : ch
      )
    );
  };

  const replyGuestInbox = (threadId: string, text: string) => {
    const t = nowHHMM();
    setGuestInbox((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? {
              ...th,
              status: th.status === 'converted' ? 'converted' : 'replied',
              time: t,
              messages: [
                ...th.messages,
                { id: `gim-${Date.now()}`, sender: 'Айжан Садыкова', initials: 'АС', text, time: t, isMine: true },
              ],
            }
          : th
      )
    );
  };

  const convertInboxToReservation = (threadId: string) => {
    const th = guestInbox.find((x) => x.id === threadId);
    if (!th) return;
    const freeTbl = tables.find((t) => t.status === 'free') ?? tables[0];
    addReservation({
      guestName: th.guestName,
      phone: th.phone,
      tableId: freeTbl.id,
      tableNumber: freeTbl.number,
      guestsCount: freeTbl.seats,
      time: '19:30',
      date: '20.11.2026',
      deposit: 0,
      note: { ru: `Бронь из ${th.channel}`, ky: `${th.channel}тан бронь` },
    });
    setGuestInbox((prev) => prev.map((x) => (x.id === threadId ? { ...x, status: 'converted' } : x)));
  };

  const convertInboxToDelivery = (threadId: string) => {
    const th = guestInbox.find((x) => x.id === threadId);
    if (!th) return;
    const zone = deliveryZones[0];
    addDeliveryOrder({
      clientName: th.guestName,
      phone: th.phone,
      address: 'ул. Киевская, 114 (уточнить)',
      zoneId: zone.id,
      zoneName: zone.name,
      itemsSummary: th.messages[0]?.text ?? { ru: 'Заказ из переписки', ky: 'Катташуудан буйрутма' },
      amount: 1800,
      deliveryFee: zone.fee,
      paymentType: 'cash',
      eta: '15:55',
    });
    setGuestInbox((prev) => prev.map((x) => (x.id === threadId ? { ...x, status: 'converted' } : x)));
  };

  const markAlertRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  const markAllAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  // Inventory, Tech Cards & Suppliers
  const addTechCardIngredient = (tcId: string, ingredientId: string, grossQty: number) => {
    const ing = ingredients.find((i) => i.id === ingredientId);
    if (!ing) return;
    setTechCards((prev) =>
      prev.map((tc) =>
        tc.id === tcId
          ? {
              ...tc,
              ingredients: [
                ...tc.ingredients,
                {
                  ingredientId: ing.id,
                  name: ing.name,
                  grossQty,
                  netQty: Number((grossQty * 0.9).toFixed(3)),
                  unit: ing.unit,
                  costPerUnit: ing.costPerUnit,
                },
              ],
            }
          : tc
      )
    );
  };

  const addStockDocument = (doc: Omit<StockDocument, 'id'>) => {
    setStockDocs((prev) => [{ ...doc, id: `sd-${Date.now()}` }, ...prev]);
  };

  const toggleStockDocStatus = (docId: string) => {
    setStockDocs((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status: d.status === 'conducted' ? 'draft' : 'conducted' } : d))
    );
  };

  const produceAndTransferBatch = ({
    ingredientId,
    sourceBranchId,
    targetBranchId,
    producedQty,
    transferQty,
    note,
  }: {
    ingredientId: string;
    sourceBranchId: BranchId;
    targetBranchId: BranchId;
    producedQty: number;
    transferQty: number;
    note?: string;
  }) => {
    const srcItem = ingredients.find((i) => i.id === ingredientId);
    if (!srcItem) return;
    const prod = Math.max(0, producedQty);
    const tr = Math.max(0, transferQty);
    const srcBranch = branches.find((b) => b.id === sourceBranchId);
    const dstBranch = branches.find((b) => b.id === targetBranchId);

    setIngredients((prev) => {
      const updated = prev.map((ing) =>
        ing.id === ingredientId
          ? { ...ing, inStock: Math.max(0, Number((ing.inStock + prod - tr).toFixed(2))) }
          : ing
      );
      if (tr <= 0 || sourceBranchId === targetBranchId) return updated;

      const existingTarget = updated.find(
        (ing) =>
          ing.branchId === targetBranchId &&
          tx(ing.name, 'ru') === tx(srcItem.name, 'ru') &&
          ing.warehouseId === srcItem.warehouseId
      );
      if (existingTarget) {
        return updated.map((ing) =>
          ing.id === existingTarget.id ? { ...ing, inStock: Number((ing.inStock + tr).toFixed(2)) } : ing
        );
      }
      return [
        ...updated,
        {
          ...srcItem,
          id: `ing-tr-${Date.now()}`,
          code: `${srcItem.code}-${targetBranchId === 'br_south' ? 'Ю' : targetBranchId === 'br_osh' ? 'О' : 'Ц'}`,
          branchId: targetBranchId,
          inStock: tr,
        },
      ];
    });

    const docsToAdd: StockDocument[] = [];
    if (prod > 0) {
      docsToAdd.push({
        id: `sd-prod-${Date.now()}`,
        number: `ВП-${String(20 + stockDocs.length).padStart(4, '0')}`,
        type: 'production',
        warehouse: srcItem.warehouse,
        branchId: sourceBranchId,
        date: '20.11.2026',
        itemsCount: prod,
        totalAmount: Math.round(prod * srcItem.costPerUnit),
        status: 'conducted',
        responsible: actorName,
        note: note
          ? note
          : {
              ru: `Выпуск: ${tx(srcItem.name, 'ru')} (+${prod} ${tx(srcItem.unit, 'ru')})`,
              ky: `Чыгаруу: ${tx(srcItem.name, 'ky')} (+${prod})`,
            },
      });
    }
    if (tr > 0 && sourceBranchId !== targetBranchId) {
      docsToAdd.push({
        id: `sd-tr-${Date.now() + 1}`,
        number: `ПР-${String(40 + stockDocs.length).padStart(4, '0')}`,
        type: 'transfer',
        warehouse: srcItem.warehouse,
        branchId: sourceBranchId,
        targetBranchId,
        targetWarehouse: dstBranch?.name,
        date: '20.11.2026',
        itemsCount: tr,
        totalAmount: Math.round(tr * srcItem.costPerUnit),
        status: 'conducted',
        responsible: actorName,
        note: {
          ru: `${tx(srcBranch?.name ?? '', 'ru')} → ${tx(dstBranch?.name ?? '', 'ru')}: ${tx(srcItem.name, 'ru')} (${tr} ${tx(srcItem.unit, 'ru')})`,
          ky: `${tx(srcBranch?.name ?? '', 'ky')} → ${tx(dstBranch?.name ?? '', 'ky')}: ${tr}`,
        },
      });
    }
    if (docsToAdd.length > 0) {
      setStockDocs((prev) => [...docsToAdd, ...prev]);
    }
    if (hardwareSettings.whatsappAutoNotify.branchTransfer) {
      dispatchWhatsApp(
        'Филиалы / Партия',
        `Партия: ${tx(srcItem.name, 'ru')} — произведено ${prod}, передано ${tr} ${tx(srcItem.unit, 'ru')} (${tx(srcBranch?.name ?? '', 'ru')} → ${tx(dstBranch?.name ?? '', 'ru')}). Отв.: ${actorName}`
      );
    }
  };

  const addSupplier = (s: Omit<SupplierItem, 'id'>) => {
    setSuppliers((prev) => [...prev, { ...s, id: `sup-${Date.now()}` }]);
  };

  const orderFromSupplier = (supplierId: string) => {
    const sup = suppliers.find((s) => s.id === supplierId);
    if (!sup) return;
    addStockDocument({
      number: `ЗКП-${String(10 + stockDocs.length).padStart(4, '0')}`,
      type: 'receipt',
      warehouse: { ru: `Поставка: ${sup.name}`, ky: `Жеткирүү: ${sup.name}` },
      date: '20.11.2026',
      itemsCount: 5,
      totalAmount: 18500,
      status: 'draft',
      responsible: 'Марат Э.',
    });
  };

  // Guests, Marketing & Banquets
  const addGuest = (g: Omit<GuestProfile, 'id'>) => {
    setGuests((prev) => [{ ...g, id: `g-${Date.now()}` }, ...prev]);
  };

  const addDiscountRule = (d: Omit<DiscountRule, 'id'>) => {
    setDiscounts((prev) => [{ ...d, id: `disc-${Date.now()}` }, ...prev]);
  };

  const toggleDiscountRule = (id: string) => {
    setDiscounts((prev) => prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));
  };

  const markReviewHandled = (id: string) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, handled: true } : r)));
  };

  const addGuestSegment = (s: Omit<GuestSegment, 'id'>) => {
    setGuestSegments((prev) => [...prev, { ...s, id: `gs-${Date.now()}` }]);
  };

  const addMarketingCampaign = (c: Omit<MarketingCampaign, 'id'>) => {
    setMarketingCampaigns((prev) => [{ ...c, id: `mc-${Date.now()}` }, ...prev]);
  };

  const addBanquetDeal = (b: Omit<BanquetDeal, 'id'>) => {
    setBanquets((prev) => [{ ...b, id: `bq-${Date.now()}` }, ...prev]);
  };

  const moveBanquetStage = (id: string, stage: BanquetStage) => {
    setBanquets((prev) => prev.map((b) => (b.id === id ? { ...b, stage } : b)));
  };

  // Operations
  const toggleChecklistItem = (id: string) => {
    setChecklists((prev) => prev.map((c) => (c.id === id ? { ...c, done: !c.done } : c)));
  };

  const addShiftTask = (t: Omit<ShiftTask, 'id'>) => {
    setShiftTasks((prev) => [{ ...t, id: `stask-${Date.now()}` }, ...prev]);
  };

  const toggleShiftTask = (id: string) => {
    setShiftTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const addRestaurantEvent = (ev: Omit<RestaurantEvent, 'id'>) => {
    setRestEvents((prev) => [...prev, { ...ev, id: `re-${Date.now()}` }]);
  };

  const toggleAutoRule = (id: string) => {
    setAutoRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const addAutoRule = (r: Omit<AutoRule, 'id'>) => {
    setAutoRules((prev) => [...prev, { ...r, id: `ar-${Date.now()}` }]);
  };

  const toggleRestIntegration = (id: string) => {
    setRestIntegrations((prev) => prev.map((i) => (i.id === id ? { ...i, connected: !i.connected } : i)));
  };

  const addSopArticle = (a: Omit<SopArticle, 'id'>) => {
    setSopArticles((prev) => [{ ...a, id: `sop-${Date.now()}` }, ...prev]);
  };

  // Shift, Staff & Weekly Schedule
  const addCashDrawerOp = (type: 'in' | 'out', amount: number, reason: string) => {
    setCashOps((prev) => [
      { id: `co-${Date.now()}`, type, amount, reason, time: nowHHMM(), author: 'Айжан С.' },
      ...prev,
    ]);
  };

  const toggleCashShift = () => {
    if (cashShift.status === 'open' && hardwareSettings.whatsappAutoNotify.shiftClose) {
      const paidRev = cashShift.cashTotal + cashShift.cardTotal + cashShift.qrTotal + cashShift.bonusTotal;
      dispatchWhatsApp(
        'Закрытие смены Z',
        `Смена #${cashShift.shiftNumber} закрыта. Выручка: ${paidRev} сом (Нал: ${cashShift.cashTotal}, Карта: ${cashShift.cardTotal}, QR: ${cashShift.qrTotal}). Хозяева (0 сом): ${cashShift.compChecksCount} чек(ов) на номинал ${cashShift.compTotal} сом. Иностранцы: ${cashShift.foreignChecksCount}.`
      );
    }
    setCashShift((prev) =>
      prev.status === 'open'
        ? { ...prev, status: 'closed' }
        : {
            shiftNumber: prev.shiftNumber + 1,
            status: 'open',
            openedAt: nowHHMM(),
            cashier: actorName,
            cashTotal: 0,
            cardTotal: 0,
            qrTotal: 0,
            bonusTotal: 0,
            checksCount: 0,
            refundsTotal: 0,
            compTotal: 0,
            compChecksCount: 0,
            foreignChecksCount: 0,
            foreignRevenueTotal: 0,
          }
    );
  };

  const addStaffMember = (s: Omit<StaffMember, 'id'>) => {
    const id = `st-${Date.now()}`;
    setStaff((prev) => [...prev, { ...s, id }]);
    setWeeklyShifts((prev) => [
      ...prev,
      { staffId: id, staffName: s.name, role: s.role, days: ['morning', 'morning', 'morning', 'morning', 'morning', 'off', 'off'] },
    ]);
  };

  const toggleStaffOnShift = (id: string) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, onShift: !s.onShift } : s)));
  };

  const toggleStaffPermission = (id: string, key: keyof StaffPermissions) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === id ? { ...s, permissions: { ...s.permissions, [key]: !s.permissions[key] } } : s))
    );
  };

  const cycleStaffShift = (staffId: string, dayIndex: number) => {
    const order: ShiftSlotType[] = ['morning', 'evening', 'off'];
    setWeeklyShifts((prev) =>
      prev.map((ws) => {
        if (ws.staffId !== staffId) return ws;
        const nextDays = [...ws.days];
        const curIdx = order.indexOf(nextDays[dayIndex]);
        nextDays[dayIndex] = order[(curIdx + 1) % order.length];
        return { ...ws, days: nextDays };
      })
    );
  };

  const addStaffAbsence = (ab: Omit<StaffAbsence, 'id'>) => {
    setStaffAbsences((prev) => [{ ...ab, id: `sa-${Date.now()}` }, ...prev]);
  };

  return (
    <RestaurantContext.Provider
      value={{
        lang,
        setLang,
        activeModule,
        setActiveModule,
        activeTab,
        setActiveTab,
        railCollapsed,
        setRailCollapsed,
        searchQuery,
        setSearchQuery,
        toasts,
        notify,
        tables,
        reservations,
        openTableOrder,
        createFastOrder,
        addReservation,
        seatReservation,
        orders,
        selectedOrderId,
        setSelectedOrderId,
        closedChecks,
        archivedChecks,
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
        voidClosedCheck,
        kitchenTickets,
        printStations,
        advanceKitchenTicket,
        togglePrintStation,
        categories,
        modifierGroups,
        dishes,
        combos,
        priceSchedules,
        toggleDishStopList,
        setDishLimit,
        toggleDishActive,
        addMenuDish,
        updateMenuDish,
        deleteMenuDish,
        toggleDishFlagged,
        toggleDishOnlineVisible,
        addModifierOption,
        addComboSet,
        togglePriceSchedule,
        deliveryOrders,
        couriers,
        deliveryZones,
        addDeliveryOrder,
        advanceDeliveryOrder,
        assignCourier,
        toggleCourierAvail,
        toggleDeliveryZone,
        shiftChats,
        guestInbox,
        alerts,
        sendShiftChatMessage,
        replyGuestInbox,
        convertInboxToReservation,
        convertInboxToDelivery,
        markAlertRead,
        markAllAlertsRead,
        branches,
        ingredients,
        techCards,
        stockDocs,
        suppliers,
        addTechCardIngredient,
        addStockDocument,
        toggleStockDocStatus,
        produceAndTransferBatch,
        addSupplier,
        orderFromSupplier,
        guests,
        discounts,
        reviews,
        guestSegments,
        marketingCampaigns,
        banquets,
        addGuest,
        addDiscountRule,
        toggleDiscountRule,
        markReviewHandled,
        addGuestSegment,
        addMarketingCampaign,
        addBanquetDeal,
        moveBanquetStage,
        checklists,
        shiftTasks,
        restEvents,
        autoRules,
        restIntegrations,
        sopArticles,
        toggleChecklistItem,
        addShiftTask,
        toggleShiftTask,
        addRestaurantEvent,
        toggleAutoRule,
        addAutoRule,
        toggleRestIntegration,
        addSopArticle,
        cashShift,
        cashOps,
        staff,
        currentStaffId,
        currentStaff,
        switchStaff,
        activeBakeryOperator,
        setActiveBakeryOperator,
        hardwareSettings,
        updateHardwareSettings,
        whatsappLogs,
        dispatchWhatsApp,
        weeklyShifts,
        staffAbsences,
        addCashDrawerOp,
        toggleCashShift,
        addStaffMember,
        toggleStaffOnShift,
        toggleStaffPermission,
        cycleStaffShift,
        addStaffAbsence,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export function useRestaurant(): RestaurantContextType {
  const ctx = useContext(RestaurantContext);
  if (!ctx) throw new Error('useRestaurant must be used inside RestaurantProvider');
  return ctx;
}
