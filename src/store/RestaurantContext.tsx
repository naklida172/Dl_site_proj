import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AuditEvent,
  AuditEventCategory,
  AutoRule,
  BanquetDeal,
  BanquetStage,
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
  ExpenseCategory,
  ExpenseEntry,
  ForeignCurrency,
  GuestInboxThread,
  GuestOriginType,
  GuestProfile,
  GuestReview,
  GuestSegment,
  HallZoneId,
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
  PaidSubCheckRecord,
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
  StaffRoleKey,
  StaffWeeklyShift,
  StockDocument,
  StockMovement,
  SupplierItem,
  SupplyDeliveryLine,
  SupplyDeliveryReport,
  TableShape,
  TechCard,
  ToastMessage,
  WarehouseZoneId,
  WhatsAppDispatchLog,
} from '../types';
import {
  DEFAULT_HARDWARE_SETTINGS,
  SEED_ALERTS,
  SEED_AUDIT_EVENTS,
  SEED_AUTO_RULES,
  SEED_BANQUETS,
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
  SEED_EXPENSES,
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
  SEED_STOCK_MOVEMENTS,
  SEED_SUPPLIERS,
  SEED_SUPPLY_REPORTS,
  SEED_TABLES,
  SEED_TECHCARDS,
  SEED_WEEKLY_SHIFTS,
} from '../data/mockData';
import { RESTAURANT_MODULES, UI, tx } from '../i18n/translations';
import { TODAY_DISPLAY, TODAY_ISO, nextId, nowHHMM, roundQty } from '../utils/dateTime';
import { computeIngredientDeductions } from '../utils/inventoryMath';
import { calcItemsTotals, getOrderItemLineTotal } from '../utils/orderMath';
import { getFirstAllowedModule, getFirstAllowedTab, isModuleAllowed, isTabAllowed } from '../utils/permissions';
import {
  buildWhatsAppUrl,
  downloadReceiptFile,
  loadActiveAccountId,
  loadArchivedReceipts,
  loadHardwareSettings,
  loadStoredAccounts,
  playPosChime,
  ROLE_DEFAULT_PERMISSIONS,
  saveActiveAccountId,
  saveArchivedReceipts,
  saveHardwareSettings,
  saveStoredAccounts,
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

  // Floor, Tables & Reservations
  tables: RestaurantTable[];
  reservations: Reservation[];
  addTable: (input: {
    number: string;
    zone: HallZoneId;
    seats: number;
    shape: TableShape;
    x?: number;
    y?: number;
  }) => void;
  updateTable: (
    tableId: string,
    patch: Partial<Pick<RestaurantTable, 'number' | 'zone' | 'seats' | 'shape' | 'x' | 'y'>>
  ) => void;
  deleteTable: (tableId: string) => boolean;
  openTableOrder: (
    tableId: string,
    opts?: {
      isHouseComp?: boolean;
      guestOrigin?: GuestOriginType;
      foreignCurrency?: ForeignCurrency;
      takenViaMobile?: boolean;
      forceNewOrder?: boolean;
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
  editOrderItem: (
    orderId: string,
    itemId: string,
    patch: {
      qty?: number;
      unitPrice?: number;
      guestSeat?: number;
      course?: CourseNumber;
      modifiers?: { optionId: string; name: LText; priceDelta: number }[];
      note?: string;
    }
  ) => void;
  updateOrderItemQty: (orderId: string, itemId: string, delta: number) => void;
  removeOrderItem: (orderId: string, itemId: string) => void;
  moveOrderItemToGuest: (orderId: string, itemId: string, seat: number) => void;
  updateOrderDetails: (
    orderId: string,
    patch: Partial<
      Pick<
        OrderTicket,
        'waiter' | 'guestsCount' | 'tableNote' | 'isHouseComp' | 'compReason' | 'guestOrigin' | 'foreignCurrency' | 'takenViaMobile'
      >
    >
  ) => void;
  transferOrderToTable: (orderId: string, targetTableId: string) => void;
  mergeOrdersToTable: (sourceOrderIds: string[], targetTableId: string) => boolean;
  splitOrderIntoNewTicket: (
    orderId: string,
    itemSplits: { itemId: string; qty: number }[],
    targetTableId?: string
  ) => string | null;
  applyOrderDiscount: (orderId: string, discountId: string | undefined) => void;
  setOrderMeta: (
    orderId: string,
    patch: Partial<Pick<OrderTicket, 'isHouseComp' | 'compReason' | 'guestOrigin' | 'foreignCurrency' | 'takenViaMobile'>>
  ) => void;
  requestPrecheck: (orderId: string) => void;
  sendOrderToKitchen: (orderId: string) => void;
  payOrderPartial: (
    orderId: string,
    itemSelections: { itemId: string; qty: number }[],
    payments: PaymentSplit[],
    opts?: { isHouseComp?: boolean; compReason?: string; guestLabel?: string }
  ) => ClosedCheck | null;
  payAndCloseOrder: (
    orderId: string,
    payments: PaymentSplit[],
    opts?: { isHouseComp?: boolean; compReason?: string }
  ) => ClosedCheck | null;
  cancelOrder: (orderId: string, reason: string, opts?: { writeOffSentItems?: boolean }) => void;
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
  cancelDeliveryOrder: (id: string, reason: string) => void;
  assignCourier: (orderId: string, courierId: string) => void;
  toggleCourierAvail: (courierId: string) => void;
  toggleDeliveryZone: (zoneId: string) => void;

  // Comms (Shift Chat, Guest Inbox, Alerts)
  shiftChats: ShiftChatChannel[];
  guestInbox: GuestInboxThread[];
  alerts: RestaurantAlert[];
  sendShiftChatMessage: (channelId: string, text: string) => void;
  markShiftChatRead: (channelId: string) => void;
  replyGuestInbox: (threadId: string, text: string) => void;
  convertInboxToReservation: (threadId: string) => void;
  convertInboxToDelivery: (threadId: string) => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;

  // Inventory, Stock Movements, Expenses, Tech Cards & Suppliers
  ingredients: IngredientStock[];
  techCards: TechCard[];
  stockDocs: StockDocument[];
  stockMovements: StockMovement[];
  expenses: ExpenseEntry[];
  auditEvents: AuditEvent[];
  suppliers: SupplierItem[];
  supplyReports: SupplyDeliveryReport[];
  addIngredient: (item: Omit<IngredientStock, 'id'>) => void;
  updateIngredient: (id: string, patch: Partial<Omit<IngredientStock, 'id'>>) => void;
  deleteIngredient: (id: string) => void;
  adjustIngredientStock: (params: {
    ingredientId: string;
    mode: 'receipt' | 'writeoff' | 'production' | 'inventory';
    quantity: number;
    note?: string;
    supplierName?: string;
    paymentMethod?: 'cash' | 'card' | 'transfer';
  }) => void;
  transferIngredientWarehouse: (params: {
    ingredientId: string;
    targetWarehouseId: WarehouseZoneId;
    quantity: number;
    note?: string;
  }) => void;
  addExpenseEntry: (entry: Omit<ExpenseEntry, 'id' | 'date' | 'time' | 'actorName'>) => void;
  deleteExpenseEntry: (id: string) => void;
  addTechCardIngredient: (tcId: string, ingredientId: string, grossQty: number) => void;
  removeTechCardIngredient: (tcId: string, index: number) => void;
  addStockDocument: (doc: Omit<StockDocument, 'id'>) => void;
  toggleStockDocStatus: (docId: string) => void;
  addSupplier: (s: Omit<SupplierItem, 'id'>) => void;
  orderFromSupplier: (supplierId: string) => void;
  addSupplyDeliveryReport: (input: {
    supplierName: string;
    warehouseId: WarehouseZoneId;
    items: Omit<SupplyDeliveryLine, 'id'>[];
    note?: string;
  }) => void;
  verifySupplyDeliveryReport: (reportId: string) => void;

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

  // Cash Shift, Accounts, Roles, Hardware, WhatsApp & Weekly Schedule
  cashShift: CashShift;
  cashOps: CashDrawerOp[];
  staff: StaffMember[];
  currentStaff: StaffMember;
  switchStaff: (staffId: string, memberOverride?: StaffMember) => void;
  loginWithPin: (loginOrId: string, pin: string) => { ok: boolean; error?: string; member?: StaffMember };
  registerAccount: (input: {
    name: string;
    login: string;
    roleKey: StaffRoleKey;
    pinCode: string;
    sharedPairNames?: string[];
    activateImmediately?: boolean;
  }) => { ok: boolean; error?: string; member?: StaffMember };
  updateAccountStatus: (staffId: string, status: 'active' | 'pending' | 'blocked') => void;
  updateStaffRole: (staffId: string, roleKey: StaffRoleKey) => void;
  resetStaffPin: (staffId: string, newPin: string) => void;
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

function extractMaxNum(values: string[], fallback: number): number {
  let max = fallback;
  values.forEach((v) => {
    const match = v.match(/(\d+)/);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > max) max = n;
    }
  });
  return max;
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

  const [ingredients, setIngredients] = useState<IngredientStock[]>(SEED_INGREDIENTS);
  const [techCards, setTechCards] = useState<TechCard[]>(SEED_TECHCARDS);
  const [stockDocs, setStockDocs] = useState<StockDocument[]>(SEED_STOCK_DOCS);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(SEED_STOCK_MOVEMENTS);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(SEED_EXPENSES);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(SEED_AUDIT_EVENTS);
  const [suppliers, setSuppliers] = useState<SupplierItem[]>(SEED_SUPPLIERS);
  const [supplyReports, setSupplyReports] = useState<SupplyDeliveryReport[]>(SEED_SUPPLY_REPORTS);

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
  const [staff, setStaff] = useState<StaffMember[]>(() => loadStoredAccounts(SEED_STAFF));
  const [currentStaffId, setCurrentStaffId] = useState<string>(() => loadActiveAccountId('st1'));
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

  const currentStaff =
    staff.find((s) => s.id === currentStaffId && s.accountStatus === 'active') ??
    staff.find((s) => s.accountStatus === 'active') ??
    staff[0];
  const actorName =
    currentStaff.roleKey === 'bakery_cook' ? activeBakeryOperator : currentStaff.name;

  const staffRef = useRef(staff);
  staffRef.current = staff;
  const currentStaffRef = useRef(currentStaff);
  currentStaffRef.current = currentStaff;
  const ordersRef = useRef(orders);
  ordersRef.current = orders;
  const toastTimersRef = useRef<Set<number>>(new Set());

  const dineOrderSeqRef = useRef(
    extractMaxNum(
      [...SEED_ORDERS, ...SEED_CLOSED_CHECKS].map((x) => x.orderNumber).filter((n) => n.startsWith('ЗК')),
      1044
    )
  );
  const fastOrderSeqRef = useRef(
    extractMaxNum(
      [...SEED_ORDERS, ...SEED_CLOSED_CHECKS].map((x) => x.orderNumber).filter((n) => n.startsWith('ФЧ')),
      200
    )
  );
  const checkSeqRef = useRef(
    extractMaxNum(
      [...SEED_CLOSED_CHECKS, ...archivedChecks].map((c) => c.checkNumber),
      4220
    )
  );
  const docSeqRef = useRef(
    extractMaxNum(SEED_STOCK_DOCS.map((d) => d.number), 100)
  );
  const dlvSeqRef = useRef(
    extractMaxNum(SEED_DELIVERY_ORDERS.map((d) => d.number), 512)
  );

  useEffect(() => {
    if (currentStaff && currentStaff.id !== currentStaffId) {
      setCurrentStaffId(currentStaff.id);
      saveActiveAccountId(currentStaff.id);
    }
  }, [currentStaff, currentStaffId]);

  useEffect(() => {
    return () => {
      toastTimersRef.current.forEach((timerId) => clearTimeout(timerId));
      toastTimersRef.current.clear();
    };
  }, []);

  const logAudit = (
    category: AuditEventCategory,
    targetLabel: string,
    action: string,
    details: string,
    amount?: number
  ) => {
    setAuditEvents((prev) => [
      {
        id: nextId('ae'),
        date: TODAY_ISO,
        time: nowHHMM(),
        category,
        actorName,
        actorRole: currentStaff.roleKey,
        targetLabel,
        action,
        details,
        amount,
      },
      ...prev,
    ]);
  };

  const notify = useCallback((text: string) => {
    const id = nextId('toast');
    setToasts((prev) => [...prev, { id, text }]);
    const timerId = window.setTimeout(() => {
      toastTimersRef.current.delete(timerId);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
    toastTimersRef.current.add(timerId);
  }, []);

  const requirePerm = (key: keyof StaffPermissions): boolean => {
    if (currentStaff.permissions[key]) return true;
    notify(lang === 'ru' ? 'Недостаточно прав для этого действия' : 'Бул аракетке укук жетишсиз');
    return false;
  };

  const hasOtherActiveAccountAdmin = (list: StaffMember[], excludeId: string) =>
    list.some(
      (s) => s.id !== excludeId && s.accountStatus === 'active' && s.permissions.canManageAccounts
    );

  const reconcileTablesWithOrders = useCallback((nextOrders: OrderTicket[]) => {
    setTables((prev) => {
      let changed = false;
      const mapped = prev.map((t) => {
        const tblOrders = nextOrders.filter((o) => o.tableId === t.id);
        if (tblOrders.length > 0) {
          const primary = tblOrders[0];
          const nextStatus = tblOrders.some((o) => o.precheckRequested) ? 'precheck' : 'occupied';
          const nextGuestCount = tblOrders.reduce((s, o) => s + o.guestsCount, 0);
          if (
            t.status === nextStatus &&
            t.waiter === primary.waiter &&
            t.guestCount === nextGuestCount &&
            t.openedAt === primary.openedAt &&
            t.activeOrderId === primary.id
          ) {
            return t;
          }
          changed = true;
          return {
            ...t,
            status: nextStatus as RestaurantTable['status'],
            waiter: primary.waiter,
            guestCount: nextGuestCount,
            openedAt: primary.openedAt,
            activeOrderId: primary.id,
          };
        }
        if (t.status === 'occupied' || t.status === 'precheck' || t.activeOrderId) {
          changed = true;
          return {
            ...t,
            status: 'free' as const,
            waiter: undefined,
            guestCount: undefined,
            openedAt: undefined,
            activeOrderId: undefined,
          };
        }
        return t;
      });
      return changed ? mapped : prev;
    });
  }, []);

  useEffect(() => {
    reconcileTablesWithOrders(orders);
  }, [orders, reconcileTablesWithOrders]);

  const switchStaff = (staffId: string, memberOverride?: StaffMember) => {
    const found = memberOverride ?? staffRef.current.find((s) => s.id === staffId);
    if (!found || found.accountStatus !== 'active') return;
    const nowTime = `${TODAY_DISPLAY} ${nowHHMM()}`;
    setCurrentStaffId(found.id);
    saveActiveAccountId(found.id);
    setStaff((prev) => {
      const next = prev.map((s) => (s.id === found.id ? { ...s, lastLoginAt: nowTime } : s));
      saveStoredAccounts(next);
      return next;
    });
    if (found.roleKey === 'bakery_cook') {
      setActiveBakeryOperator(found.sharedPairNames?.[0] ?? found.name);
    }
    if (!isModuleAllowed(found.roleKey, activeModule)) {
      const fallbackMod = getFirstAllowedModule(found.roleKey);
      const modDef = RESTAURANT_MODULES.find((x) => x.id === fallbackMod);
      setActiveModuleState(fallbackMod);
      if (modDef) setActiveTab(getFirstAllowedTab(found.roleKey, fallbackMod, modDef.tabs));
    } else if (!isTabAllowed(found.roleKey, activeModule, activeTab)) {
      const modDef = RESTAURANT_MODULES.find((x) => x.id === activeModule);
      if (modDef) setActiveTab(getFirstAllowedTab(found.roleKey, activeModule, modDef.tabs));
    }
    setAuditEvents((prev) => [
      {
        id: nextId('ae-login'),
        date: TODAY_ISO,
        time: nowHHMM(),
        category: 'account',
        actorName: found.name,
        actorRole: found.roleKey,
        targetLabel: `@${found.login}`,
        action: 'Вход в аккаунт',
        details: `${tx(UI.roles[found.roleKey], 'ru')}`,
      },
      ...prev,
    ]);
  };

  const loginWithPin = (loginOrId: string, pin: string) => {
    const clean = loginOrId.trim().toLowerCase();
    const found = staffRef.current.find(
      (s) => s.id === loginOrId || s.login.toLowerCase() === clean || s.name.toLowerCase() === clean
    );
    if (!found) {
      return { ok: false, error: lang === 'ru' ? 'Аккаунт не найден' : 'Аккаунт табылган жок' };
    }
    if (found.accountStatus === 'blocked') {
      return { ok: false, error: lang === 'ru' ? 'Аккаунт заблокирован администратором' : 'Аккаунт бөгөттөлгөн' };
    }
    if (found.accountStatus === 'pending') {
      return { ok: false, error: lang === 'ru' ? 'Заявка на регистрацию ещё не подтверждена админом' : 'Каттоо админ тарабынан бекитиле элек' };
    }
    if (found.pinCode !== pin.trim()) {
      return { ok: false, error: lang === 'ru' ? 'Неверный PIN-код' : 'PIN-код туура эмес' };
    }
    switchStaff(found.id, found);
    return { ok: true, member: found };
  };

  const registerAccount: RestaurantContextType['registerAccount'] = (input) => {
    const cleanLogin = input.login.trim().toLowerCase();
    const cleanName = input.name.trim();
    const cleanPin = input.pinCode.trim();
    if (!cleanName || !cleanLogin || !/^\d{4,6}$/.test(cleanPin)) {
      return {
        ok: false,
        error: lang === 'ru' ? 'Заполните ФИО, логин и цифровой PIN (4–6 цифр)' : 'Аты-жөнү, логин жана 4–6 сандуу PIN толтуруңуз',
      };
    }
    if (staffRef.current.some((s) => s.login.toLowerCase() === cleanLogin)) {
      return { ok: false, error: lang === 'ru' ? 'Логин уже занят' : 'Мындай логин бар' };
    }

    const canManage = currentStaff.permissions.canManageAccounts;
    if (!canManage && (input.roleKey === 'owner' || input.roleKey === 'admin')) {
      return {
        ok: false,
        error: lang === 'ru' ? 'Роли владельца и администратора создаёт только управляющий' : 'Ээси же админ ролун башкаруучу гана түзөт',
      };
    }

    const initials = cleanName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0].toUpperCase())
      .join('');
    const activateNow = canManage ? Boolean(input.activateImmediately ?? true) : false;
    const cleanPair = input.sharedPairNames?.map((x) => x.trim()).filter(Boolean);
    const id = nextId('st');
    const newMember: StaffMember = {
      id,
      name: cleanName,
      initials: initials || 'НС',
      login: cleanLogin,
      role: UI.roles[input.roleKey],
      roleKey: input.roleKey,
      accountStatus: activateNow ? 'active' : 'pending',
      registeredAt: TODAY_ISO,
      sharedPairNames: input.roleKey === 'bakery_cook' && cleanPair && cleanPair.length > 0 ? cleanPair : undefined,
      pinCode: cleanPin,
      onShift: activateNow,
      ordersServed: 0,
      checksClosed: 0,
      salesTotal: 0,
      permissions: { ...ROLE_DEFAULT_PERMISSIONS[input.roleKey] },
    };
    const nextStaffList = [...staffRef.current, newMember];
    staffRef.current = nextStaffList;
    setStaff(nextStaffList);
    saveStoredAccounts(nextStaffList);
    setWeeklyShifts((prev) => [
      ...prev,
      { staffId: id, staffName: cleanName, role: newMember.role, days: ['morning', 'morning', 'morning', 'morning', 'morning', 'off', 'off'] },
    ]);
    logAudit(
      'account',
      `${cleanName} (@${cleanLogin})`,
      activateNow ? 'Регистрация и активация аккаунта' : 'Заявка на регистрацию аккаунта',
      `Роль: ${tx(UI.roles[input.roleKey], 'ru')} · Статус: ${newMember.accountStatus}`
    );
    return { ok: true, member: newMember };
  };

  const updateAccountStatus = (staffId: string, status: 'active' | 'pending' | 'blocked') => {
    if (!requirePerm('canManageAccounts')) return;
    const target = staffRef.current.find((s) => s.id === staffId);
    if (!target) return;
    if (target.roleKey === 'owner' && currentStaff.roleKey !== 'owner') {
      notify(lang === 'ru' ? 'Аккаунт владельца может менять только владелец' : 'Ээсинин аккаунтун ээси гана өзгөртөт');
      return;
    }
    if (staffId === currentStaff.id && status !== 'active') return;
    if (status !== 'active' && target.permissions.canManageAccounts && !hasOtherActiveAccountAdmin(staffRef.current, staffId)) {
      notify(lang === 'ru' ? 'Нельзя заблокировать последнего администратора' : 'Акыркы админди өчүрүүгө болбойт');
      return;
    }
    setStaff((prev) => {
      const next = prev.map((s) =>
        s.id === staffId ? { ...s, accountStatus: status, onShift: status === 'active' ? s.onShift : false } : s
      );
      saveStoredAccounts(next);
      return next;
    });
    logAudit('account', target.name, `Изменён статус аккаунта → ${status}`, `Было: ${target.accountStatus}`);
  };

  const updateStaffRole = (staffId: string, roleKey: StaffRoleKey) => {
    if (!requirePerm('canManageAccounts')) return;
    const target = staffRef.current.find((s) => s.id === staffId);
    if (!target) return;
    if ((target.roleKey === 'owner' || roleKey === 'owner') && currentStaff.roleKey !== 'owner') {
      notify(lang === 'ru' ? 'Роль владельца изменяется только владельцем' : 'Ээсинин ролун ээси гана өзгөртөт');
      return;
    }
    const nextPerms = ROLE_DEFAULT_PERMISSIONS[roleKey];
    if (!nextPerms.canManageAccounts && target.permissions.canManageAccounts && !hasOtherActiveAccountAdmin(staffRef.current, staffId)) {
      notify(lang === 'ru' ? 'Должен остаться хотя бы один активный управляющий аккаунтами' : 'Кеминде бир админ калышы керек');
      return;
    }
    setStaff((prev) => {
      const next = prev.map((s) =>
        s.id === staffId ? { ...s, roleKey, role: UI.roles[roleKey], permissions: { ...nextPerms } } : s
      );
      saveStoredAccounts(next);
      return next;
    });
    setWeeklyShifts((prev) =>
      prev.map((ws) => (ws.staffId === staffId ? { ...ws, role: UI.roles[roleKey] } : ws))
    );
    logAudit('account', target.name, 'Изменена роль и права доступа', `${target.roleKey} → ${roleKey}`);
  };

  const resetStaffPin = (staffId: string, newPin: string) => {
    if (!requirePerm('canManageAccounts')) return;
    const cleanPin = newPin.trim();
    if (!/^\d{4,6}$/.test(cleanPin)) return;
    const target = staffRef.current.find((s) => s.id === staffId);
    if (!target) return;
    if (target.roleKey === 'owner' && currentStaff.roleKey !== 'owner') {
      notify(lang === 'ru' ? 'PIN владельца может менять только владелец' : 'Ээсинин PIN-кодун ээси гана өзгөртөт');
      return;
    }
    setStaff((prev) => {
      const next = prev.map((s) => (s.id === staffId ? { ...s, pinCode: cleanPin } : s));
      saveStoredAccounts(next);
      return next;
    });
    logAudit('account', target.name, 'Сброс PIN-кода', 'Обновлён PIN сотрудника');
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

  const dispatchWhatsApp = useCallback(
    (category: string, message: string, customPhone?: string): string => {
      const targetPhone = customPhone ?? hardwareSettings.whatsappManagerPhone;
      setWhatsappLogs((prev) => [
        { id: nextId('wal'), time: nowHHMM(), phone: targetPhone, category, message },
        ...prev,
      ]);
      return buildWhatsAppUrl(targetPhone, message);
    },
    [hardwareSettings.whatsappManagerPhone]
  );

  const setActiveModule = useCallback((m: RestaurantModuleId, tabId?: string) => {
    const allowedMod = isModuleAllowed(currentStaffRef.current.roleKey, m)
      ? m
      : getFirstAllowedModule(currentStaffRef.current.roleKey);
    setActiveModuleState(allowedMod);
    const modDef = RESTAURANT_MODULES.find((x) => x.id === allowedMod);
    if (modDef) {
      const nextTab =
        tabId && isTabAllowed(currentStaffRef.current.roleKey, allowedMod, tabId)
          ? tabId
          : getFirstAllowedTab(currentStaffRef.current.roleKey, allowedMod, modDef.tabs);
      setActiveTab(nextTab);
    }
    setSearchQuery('');
  }, []);

  // Floor & Table Management
  const addTable: RestaurantContextType['addTable'] = (input) => {
    if (!requirePerm('canManageTables')) return;
    const zoneCount = tables.filter((t) => t.zone === input.zone).length;
    const x = input.x ?? 20 + ((zoneCount * 22) % 70);
    const y = input.y ?? 25 + (Math.floor(zoneCount / 3) * 28) % 60;
    const newTable: RestaurantTable = {
      id: nextId('t'),
      number: input.number.trim(),
      zone: input.zone,
      seats: Math.max(1, input.seats),
      shape: input.shape,
      x,
      y,
      status: 'free',
    };
    setTables((prev) => [...prev, newTable]);
    logAudit('table', `Стол ${newTable.number}`, 'Добавлен стол в зал', `${newTable.zone} · ${newTable.seats} мест`);
  };

  const updateTable: RestaurantContextType['updateTable'] = (tableId, patch) => {
    if (!requirePerm('canManageTables')) return;
    const prevTable = tables.find((t) => t.id === tableId);
    if (!prevTable) return;
    setTables((prev) => prev.map((t) => (t.id === tableId ? { ...t, ...patch } : t)));
    if (patch.number && patch.number !== prevTable.number) {
      setOrders((prev) =>
        prev.map((o) => (o.tableId === tableId ? { ...o, tableNumber: patch.number } : o))
      );
    }
    logAudit('table', `Стол ${patch.number ?? prevTable.number}`, 'Обновлён стол', `Мест: ${patch.seats ?? prevTable.seats}`);
  };

  const deleteTable = (tableId: string): boolean => {
    if (!requirePerm('canManageTables')) return false;
    if (ordersRef.current.some((o) => o.tableId === tableId)) return false;
    if (reservations.some((r) => r.tableId === tableId && r.status === 'confirmed')) return false;
    const tbl = tables.find((t) => t.id === tableId);
    setTables((prev) => prev.filter((t) => t.id !== tableId));
    if (tbl) {
      logAudit('table', `Стол ${tbl.number}`, 'Удалён стол', `Зона: ${tbl.zone}`);
    }
    return true;
  };

  const openTableOrder = (
    tableId: string,
    opts?: {
      isHouseComp?: boolean;
      guestOrigin?: GuestOriginType;
      foreignCurrency?: ForeignCurrency;
      takenViaMobile?: boolean;
      forceNewOrder?: boolean;
    }
  ) => {
    const tbl = tables.find((t) => t.id === tableId);
    if (!tbl) return;
    if (opts?.isHouseComp && !requirePerm('canUseHouseComp')) return;
    const existingOnTable = ordersRef.current.find((o) => o.tableId === tableId);
    if (existingOnTable && !opts?.forceNewOrder) {
      setSelectedOrderId(existingOnTable.id);
      setActiveModule('pos', 'terminal');
      return;
    }
    dineOrderSeqRef.current += 1;
    const newId = nextId('ord');
    const ordNum = `ЗК-${dineOrderSeqRef.current}`;
    const openTime = nowHHMM();
    const newOrder: OrderTicket = {
      id: newId,
      orderNumber: ordNum,
      type: 'dine_in',
      tableId: tbl.id,
      tableNumber: tbl.number,
      waiter: actorName,
      createdBy: actorName,
      createdById: currentStaff.id,
      guestsCount: tbl.seats,
      openedAt: openTime,
      precheckRequested: false,
      items: [],
      isHouseComp: opts?.isHouseComp,
      compReason: opts?.isHouseComp ? (lang === 'ru' ? 'Визит хозяев (дом)' : 'Ээлер келди (үй)') : undefined,
      guestOrigin: opts?.guestOrigin ?? 'local',
      foreignCurrency: opts?.foreignCurrency ?? (opts?.guestOrigin === 'foreign' ? 'USD' : 'KGS'),
      takenViaMobile: opts?.takenViaMobile,
      eventLog: [`${openTime} Открыт заказ ${ordNum} (${actorName})`],
    };
    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(newId);
    setActiveModule('pos', 'terminal');
    logAudit('order', `${ordNum} · Стол ${tbl.number}`, 'Открыт заказ', `Создал: ${actorName}`);
  };

  const createFastOrder = (opts?: {
    isHouseComp?: boolean;
    guestOrigin?: GuestOriginType;
    foreignCurrency?: ForeignCurrency;
    takenViaMobile?: boolean;
  }) => {
    if (opts?.isHouseComp && !requirePerm('canUseHouseComp')) return;
    fastOrderSeqRef.current += 1;
    const newId = nextId('ord');
    const openTime = nowHHMM();
    const ordNum = `ФЧ-${fastOrderSeqRef.current}`;
    const newOrder: OrderTicket = {
      id: newId,
      orderNumber: ordNum,
      type: 'fast_check',
      waiter: actorName,
      createdBy: actorName,
      createdById: currentStaff.id,
      guestsCount: 1,
      openedAt: openTime,
      precheckRequested: false,
      items: [],
      isHouseComp: opts?.isHouseComp,
      guestOrigin: opts?.guestOrigin ?? 'local',
      foreignCurrency: opts?.foreignCurrency ?? 'KGS',
      takenViaMobile: opts?.takenViaMobile,
      eventLog: [`${openTime} Открыт быстрый чек ${ordNum} (${actorName})`],
    };
    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(newId);
    setActiveModule('pos', 'terminal');
    logAudit('order', ordNum, 'Создан быстрый чек', `Создал: ${actorName}`);
  };

  const addReservation = (res: Omit<Reservation, 'id' | 'status'>) => {
    setReservations((prev) => [{ ...res, id: nextId('res'), status: 'confirmed' }, ...prev]);
    setTables((prev) =>
      prev.map((t) => (t.id === res.tableId && t.status === 'free' ? { ...t, status: 'reserved' } : t))
    );
  };

  const seatReservation = (resId: string) => {
    const r = reservations.find((x) => x.id === resId);
    if (!r || r.status !== 'confirmed') return;
    const tbl = tables.find((t) => t.id === r.tableId);
    if (!tbl) {
      notify(lang === 'ru' ? 'Стол для этой брони был удалён' : 'Брондун столу өчүрүлгөн');
      return;
    }
    if (ordersRef.current.some((o) => o.tableId === tbl.id)) {
      notify(lang === 'ru' ? `Стол ${tbl.number} ещё занят другим заказом` : `Стол ${tbl.number} бош эмес`);
      return;
    }
    setReservations((prev) => prev.map((x) => (x.id === resId ? { ...x, status: 'seated' } : x)));
    openTableOrder(r.tableId);
  };

  const adjustDishLimit = (dishId: string, deltaRemaining: number) => {
    if (deltaRemaining === 0) return;
    setDishes((prev) =>
      prev.map((d) => {
        if (d.id !== dishId || d.remainingLimit === undefined) return d;
        const nextLim = Math.max(0, d.remainingLimit + deltaRemaining);
        return {
          ...d,
          remainingLimit: nextLim,
          stopListed: nextLim === 0 ? true : d.remainingLimit === 0 && nextLim > 0 ? false : d.stopListed,
        };
      })
    );
  };

  const addDishToOrder = (
    orderId: string,
    dish: MenuDish,
    guestSeat: number,
    course: CourseNumber,
    modifiers: { optionId: string; name: LText; priceDelta: number }[],
    note: string
  ) => {
    const liveDish = dishes.find((d) => d.id === dish.id) ?? dish;
    if (!liveDish.active || liveDish.stopListed || liveDish.remainingLimit === 0) {
      notify(lang === 'ru' ? 'Блюдо на стоп-листе' : 'Тамак стоп-листте');
      return;
    }
    const newItem: OrderItem = {
      id: nextId('oi'),
      dishId: liveDish.id,
      name: liveDish.name,
      unitPrice: liveDish.price,
      qty: 1,
      guestSeat,
      course,
      modifiers,
      note,
      sentToKitchen: false,
      stationId: liveDish.stationId,
    };
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              items: [...o.items, newItem],
              eventLog: [...(o.eventLog ?? []), `${nowHHMM()} Добавлено: ${tx(liveDish.name, 'ru')} (Г${guestSeat})`],
            }
          : o
      )
    );
    adjustDishLimit(liveDish.id, -1);
  };

  const editOrderItem: RestaurantContextType['editOrderItem'] = (orderId, itemId, patch) => {
    const ord = ordersRef.current.find((o) => o.id === orderId);
    const oldItem = ord?.items.find((i) => i.id === itemId);
    if (!ord || !oldItem) return;
    if (oldItem.sentToKitchen && !requirePerm('canEditSentItems')) return;

    const nextQty = patch.qty !== undefined ? Math.max(0, Math.floor(patch.qty)) : oldItem.qty;
    const qtyDiff = nextQty - oldItem.qty;
    if (qtyDiff > 0) {
      const liveDish = dishes.find((d) => d.id === oldItem.dishId);
      if (liveDish?.remainingLimit !== undefined && qtyDiff > liveDish.remainingLimit) {
        notify(lang === 'ru' ? `Осталось только ${liveDish.remainingLimit} порц.` : `Болгону ${liveDish.remainingLimit} даана калды`);
        return;
      }
    }

    const time = nowHHMM();
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextItems = o.items
          .map((it) => {
            if (it.id !== itemId) return it;
            return {
              ...it,
              qty: nextQty,
              unitPrice: patch.unitPrice !== undefined ? Math.max(0, patch.unitPrice) : it.unitPrice,
              guestSeat: patch.guestSeat !== undefined ? Math.max(1, Math.floor(patch.guestSeat)) : it.guestSeat,
              course: patch.course !== undefined ? patch.course : it.course,
              modifiers: patch.modifiers !== undefined ? patch.modifiers : it.modifiers,
              note: patch.note !== undefined ? patch.note : it.note,
              editedAt: time,
              editedBy: actorName,
            };
          })
          .filter((it) => it.qty > 0);
        return {
          ...o,
          items: nextItems,
          eventLog: [
            ...(o.eventLog ?? []),
            `${time} Изменено блюдо ${tx(oldItem.name, 'ru')} (Г${patch.guestSeat ?? oldItem.guestSeat}, ×${nextQty}) · ${actorName}`,
          ],
        };
      })
    );
    adjustDishLimit(oldItem.dishId, -qtyDiff);
    logAudit(
      'dish',
      `${ord.orderNumber} · ${tx(oldItem.name, 'ru')}`,
      'Редактирование позиции заказа',
      `Кол-во: ${oldItem.qty} → ${nextQty}, Гость: Г${oldItem.guestSeat} → Г${patch.guestSeat ?? oldItem.guestSeat}`
    );
  };

  const updateOrderItemQty = (orderId: string, itemId: string, delta: number) => {
    const ord = ordersRef.current.find((o) => o.id === orderId);
    const oldItem = ord?.items.find((i) => i.id === itemId);
    if (!ord || !oldItem || delta === 0) return;
    if (oldItem.sentToKitchen && !requirePerm('canEditSentItems')) return;
    const nextQty = Math.max(0, oldItem.qty + delta);
    const actualDelta = nextQty - oldItem.qty;
    if (actualDelta > 0) {
      const liveDish = dishes.find((d) => d.id === oldItem.dishId);
      if (liveDish?.remainingLimit !== undefined && actualDelta > liveDish.remainingLimit) {
        notify(lang === 'ru' ? `Осталось только ${liveDish.remainingLimit} порц.` : `Болгону ${liveDish.remainingLimit} даана калды`);
        return;
      }
    }
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          items: o.items
            .map((it) =>
              it.id === itemId
                ? { ...it, qty: nextQty, editedAt: nowHHMM(), editedBy: actorName }
                : it
            )
            .filter((it) => it.qty > 0),
        };
      })
    );
    adjustDishLimit(oldItem.dishId, -actualDelta);
  };

  const removeOrderItem = (orderId: string, itemId: string) => {
    const ord = ordersRef.current.find((o) => o.id === orderId);
    const it = ord?.items.find((x) => x.id === itemId);
    if (!ord || !it) return;
    if (it.sentToKitchen && !requirePerm('canEditSentItems')) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              items: o.items.filter((i) => i.id !== itemId),
              eventLog: [
                ...(o.eventLog ?? []),
                `${nowHHMM()} Удалено: ${tx(it.name, 'ru')} (${actorName})`,
              ],
            }
          : o
      )
    );
    adjustDishLimit(it.dishId, it.qty);
    logAudit('dish', `${ord.orderNumber} · ${tx(it.name, 'ru')}`, 'Удалена позиция из заказа', `×${it.qty}`);
  };

  const moveOrderItemToGuest = (orderId: string, itemId: string, seat: number) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              items: o.items.map((it) => (it.id === itemId ? { ...it, guestSeat: Math.max(1, seat) } : it)),
            }
          : o
      )
    );
  };

  const updateOrderDetails: RestaurantContextType['updateOrderDetails'] = (orderId, patch) => {
    const ord = ordersRef.current.find((o) => o.id === orderId);
    if (!ord) return;
    if (patch.isHouseComp && !ord.isHouseComp && !requirePerm('canUseHouseComp')) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              ...patch,
              eventLog: [...(o.eventLog ?? []), `${nowHHMM()} Изменены параметры заказа (${actorName})`],
            }
          : o
      )
    );
    logAudit('order', ord.orderNumber, 'Редактирование параметров заказа', `Официант: ${patch.waiter ?? ord.waiter}`);
  };

  const transferOrderToTable = (orderId: string, targetTableId: string) => {
    const order = ordersRef.current.find((o) => o.id === orderId);
    const target = tables.find((t) => t.id === targetTableId);
    if (!order || !target || order.tableId === target.id) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              type: 'dine_in' as const,
              tableId: target.id,
              tableNumber: target.number,
              precheckRequested: false,
              eventLog: [
                ...(o.eventLog ?? []),
                `${nowHHMM()} Перенос на Стол ${target.number} (${actorName})`,
              ],
            }
          : o
      )
    );
    logAudit('table', `${order.orderNumber} → Стол ${target.number}`, 'Перенос заказа на стол', `Сотрудник: ${actorName}`);
  };

  const mergeOrdersToTable = (sourceOrderIds: string[], targetTableId: string): boolean => {
    const targetTable = tables.find((t) => t.id === targetTableId);
    if (!targetTable) return false;
    const currentOrders = ordersRef.current;
    const picked = currentOrders.filter((o) => sourceOrderIds.includes(o.id));
    if (picked.length === 0) return false;

    const targetOrders = currentOrders.filter((o) => o.tableId === targetTableId);
    const pickedOnTarget = targetOrders.find((o) => sourceOrderIds.includes(o.id));
    const baseOrder = pickedOnTarget ?? targetOrders[0] ?? picked[0];
    const donorOrders = picked.filter((o) => o.id !== baseOrder.id);
    if (donorOrders.length === 0 && baseOrder.tableId === targetTableId) return false;

    const time = nowHHMM();
    const donorItems: OrderItem[] = [];
    const donorPaid: PaidSubCheckRecord[] = [];
    const mergedSet = new Set<string>(baseOrder.mergedFromTables ?? []);

    donorOrders.forEach((src) => {
      const fromTbl = src.tableNumber ?? 'Быстрый';
      if (fromTbl !== targetTable.number) mergedSet.add(fromTbl);
      src.mergedFromTables?.forEach((tNum) => {
        if (tNum !== targetTable.number) mergedSet.add(tNum);
      });
      src.items.forEach((it) => {
        donorItems.push({
          ...it,
          originTableNumber: it.originTableNumber ?? fromTbl,
          originOrderNumber: it.originOrderNumber ?? src.orderNumber,
        });
      });
      if (src.paidHistory) donorPaid.push(...src.paidHistory);
    });
    mergedSet.delete(targetTable.number);

    const donorIds = new Set(donorOrders.map((d) => d.id));
    const donorNumbers = new Set(donorOrders.map((d) => d.orderNumber));
    const totalGuests = [baseOrder, ...donorOrders].reduce((s, o) => s + o.guestsCount, 0);

    const mergedOrder: OrderTicket = {
      ...baseOrder,
      type: 'dine_in',
      tableId: targetTable.id,
      tableNumber: targetTable.number,
      precheckRequested: false,
      mergedFromTables: mergedSet.size > 0 ? Array.from(mergedSet) : undefined,
      items: [...baseOrder.items, ...donorItems],
      paidHistory: [...(baseOrder.paidHistory ?? []), ...donorPaid],
      guestsCount: Math.max(totalGuests, targetTable.seats),
      eventLog: [
        ...(baseOrder.eventLog ?? []),
        `${time} Объединение в Стол ${targetTable.number}: +${donorOrders.map((d) => d.orderNumber).join(', ')} (${actorName})`,
      ],
    };

    setOrders((prev) =>
      prev.filter((o) => !donorIds.has(o.id)).map((o) => (o.id === baseOrder.id ? mergedOrder : o))
    );
    if (donorNumbers.size > 0) {
      setKitchenTickets((prev) =>
        prev.map((kt) =>
          donorNumbers.has(kt.orderNumber) && kt.status !== 'served'
            ? {
                ...kt,
                orderNumber: mergedOrder.orderNumber,
                tableLabel: { ru: `Стол ${targetTable.number}`, ky: `Стол ${targetTable.number}` },
              }
            : kt
        )
      );
    }
    setSelectedOrderId(mergedOrder.id);
    logAudit(
      'table',
      `Стол ${targetTable.number}`,
      'Объединение заказов в 1 стол',
      `Заказы: ${[baseOrder, ...donorOrders].map((x) => `${x.orderNumber}(${x.tableNumber ?? 'Быстр.'})`).join(' + ')}`
    );
    return true;
  };

  const splitOrderIntoNewTicket: RestaurantContextType['splitOrderIntoNewTicket'] = (
    orderId,
    itemSplits,
    targetTableId
  ) => {
    const sourceOrder = ordersRef.current.find((o) => o.id === orderId);
    if (!sourceOrder) return null;
    const splitMap = new Map<string, number>();
    itemSplits.forEach((s) => {
      const qInt = Math.floor(s.qty);
      if (qInt > 0) splitMap.set(s.itemId, (splitMap.get(s.itemId) ?? 0) + qInt);
    });
    if (splitMap.size === 0) return null;

    const targetTable = targetTableId ? tables.find((t) => t.id === targetTableId) : undefined;
    const movedItems: OrderItem[] = [];
    const remainingItems: OrderItem[] = [];

    sourceOrder.items.forEach((it) => {
      const wantQty = Math.min(it.qty, splitMap.get(it.id) ?? 0);
      if (wantQty <= 0) {
        remainingItems.push(it);
      } else if (wantQty >= it.qty) {
        movedItems.push({
          ...it,
          originTableNumber: it.originTableNumber ?? sourceOrder.tableNumber,
          originOrderNumber: it.originOrderNumber ?? sourceOrder.orderNumber,
        });
      } else {
        remainingItems.push({ ...it, qty: it.qty - wantQty });
        movedItems.push({
          ...it,
          id: nextId('oi-spl'),
          qty: wantQty,
          originTableNumber: it.originTableNumber ?? sourceOrder.tableNumber,
          originOrderNumber: it.originOrderNumber ?? sourceOrder.orderNumber,
        });
      }
    });

    if (movedItems.length === 0 || remainingItems.length === 0) {
      return null;
    }

    const time = nowHHMM();
    const newId = nextId('ord-spl');
    const destTableId = targetTable?.id ?? sourceOrder.tableId;
    const destTableNumber = targetTable?.number ?? sourceOrder.tableNumber;
    let newNum: string;
    if (destTableId) {
      dineOrderSeqRef.current += 1;
      newNum = `ЗК-${dineOrderSeqRef.current}`;
    } else {
      fastOrderSeqRef.current += 1;
      newNum = `ФЧ-${fastOrderSeqRef.current}`;
    }

    const newTicket: OrderTicket = {
      id: newId,
      orderNumber: newNum,
      type: destTableId ? 'dine_in' : 'fast_check',
      tableId: destTableId,
      tableNumber: destTableNumber,
      waiter: actorName,
      createdBy: sourceOrder.createdBy,
      createdById: sourceOrder.createdById,
      guestsCount: Math.max(1, new Set(movedItems.map((m) => m.guestSeat)).size),
      openedAt: time,
      precheckRequested: false,
      discountId: sourceOrder.discountId,
      isHouseComp: sourceOrder.isHouseComp,
      compReason: sourceOrder.compReason,
      tableNote: sourceOrder.tableNote,
      guestOrigin: sourceOrder.guestOrigin,
      foreignCurrency: sourceOrder.foreignCurrency,
      items: movedItems,
      eventLog: [
        `${time} Выделено сплитом из ${sourceOrder.orderNumber} (${sourceOrder.tableNumber ? `Стол ${sourceOrder.tableNumber}` : 'Быстрый'}) · ${actorName}`,
      ],
    };

    const updatedSource: OrderTicket = {
      ...sourceOrder,
      precheckRequested: false,
      guestsCount: Math.max(1, new Set(remainingItems.map((m) => m.guestSeat)).size),
      items: remainingItems,
      eventLog: [
        ...(sourceOrder.eventLog ?? []),
        `${time} Выделен сплит-заказ ${newNum} (${movedItems.length} поз.) · ${actorName}`,
      ],
    };

    setOrders((prev) => [newTicket, ...prev.map((o) => (o.id === sourceOrder.id ? updatedSource : o))]);
    setSelectedOrderId(newTicket.id);
    logAudit(
      'order',
      `${sourceOrder.orderNumber} → ${newNum}`,
      'Сплит / разделение заказа',
      `${movedItems.length} поз. → ${destTableNumber ? `Стол ${destTableNumber}` : 'Отдельный счёт'}`
    );
    return newId;
  };

  const applyOrderDiscount = (orderId: string, discountId: string | undefined) => {
    if (!requirePerm('canApplyDiscount')) return;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, discountId } : o)));
  };

  const setOrderMeta = (
    orderId: string,
    patch: Partial<Pick<OrderTicket, 'isHouseComp' | 'compReason' | 'guestOrigin' | 'foreignCurrency' | 'takenViaMobile'>>
  ) => {
    updateOrderDetails(orderId, patch);
  };

  const requestPrecheck = (orderId: string) => {
    const order = ordersRef.current.find((o) => o.id === orderId);
    if (!order) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, precheckRequested: true, eventLog: [...(o.eventLog ?? []), `${nowHHMM()} Пречек (${actorName})`] }
          : o
      )
    );
    playPosChime(hardwareSettings.mutePrintSounds, 'print');
    logAudit('table', `${order.orderNumber}`, 'Распечатан пречек', order.tableNumber ? `Стол ${order.tableNumber}` : 'Быстрый чек');
  };

  const sendOrderToKitchen = (orderId: string) => {
    const order = ordersRef.current.find((o) => o.id === orderId);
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
        id: nextId('kt'),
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
        o.id === orderId
          ? {
              ...o,
              items: o.items.map((i) => ({ ...i, sentToKitchen: true })),
              eventLog: [...(o.eventLog ?? []), `${nowHHMM()} Отправлено на кухню (${unsent.length} поз.) · ${actorName}`],
            }
          : o
      )
    );
    playPosChime(hardwareSettings.mutePrintSounds, 'kitchen');
  };

  const settleOrderItems = (
    orderId: string,
    selectedItemsInput: OrderItem[],
    isPartial: boolean,
    payments: PaymentSplit[],
    opts?: { isHouseComp?: boolean; compReason?: string; guestLabel?: string }
  ): ClosedCheck | null => {
    if (cashShift.status !== 'open') {
      notify(lang === 'ru' ? 'Смена закрыта. Откройте кассовую смену для оплаты.' : 'Нөөмөт жабык. Төлөө үчүн нөөмөттү ачыңыз.');
      return null;
    }
    const order = ordersRef.current.find((o) => o.id === orderId);
    if (!order || selectedItemsInput.length === 0) return null;

    const isHouseComp = Boolean(opts?.isHouseComp ?? order.isHouseComp);
    if (isHouseComp && !order.isHouseComp && !requirePerm('canUseHouseComp')) {
      return null;
    }

    const rule = discounts.find((d) => d.id === order.discountId);
    const { subtotal, discountAmount, surchargeAmount, finalTotal } = calcItemsTotals(
      selectedItemsInput,
      rule,
      isHouseComp
    );

    let finalPayments: PaymentSplit[];
    if (isHouseComp) {
      finalPayments = [{ method: 'house_comp', amount: 0 }];
    } else {
      if (payments.some((p) => !Number.isFinite(p.amount) || p.amount < 0)) {
        notify(lang === 'ru' ? 'Некорректная сумма оплаты' : 'Төлөм суммасы туура эмес');
        return null;
      }
      const paySum = Math.round(payments.reduce((s, p) => s + p.amount, 0));
      if (finalTotal === 0) {
        finalPayments = [{ method: payments[0]?.method ?? 'cash', amount: 0 }];
      } else if (payments.length === 0 || Math.abs(paySum - finalTotal) > 1) {
        notify(lang === 'ru' ? `Сумма оплаты (${paySum}) не совпадает с итогом чека (${finalTotal})` : 'Төлөм суммасы чекке туура келбейт');
        return null;
      } else {
        finalPayments = payments.filter((p) => p.amount > 0);
      }
    }

    const compReason = opts?.compReason ?? order.compReason ?? (isHouseComp ? 'Визит хозяев (дом)' : undefined);
    checkSeqRef.current += 1;
    const checkNumber = `Ч-${String(checkSeqRef.current).padStart(5, '0')}`;
    const closedTime = nowHHMM();

    const deduction = computeIngredientDeductions({
      items: selectedItemsInput,
      techCards,
      ingredients,
      docType: 'check_deduction',
      date: TODAY_ISO,
      time: closedTime,
      actorName,
      checkNumber,
    });
    const totalFoodCost = deduction.totalCost;
    const costByDishMap = new Map<string, number>();
    selectedItemsInput.forEach((it) => {
      const tc = techCards.find((t) => t.dishId === it.dishId);
      if (!tc) return;
      const lineFc = tc.ingredients.reduce((sum, tcIng) => {
        const stockItem = ingredients.find((x) => x.id === tcIng.ingredientId);
        const unitCost = stockItem?.costPerUnit ?? tcIng.costPerUnit;
        return sum + Math.round(roundQty(tcIng.grossQty * it.qty) * unitCost);
      }, 0);
      costByDishMap.set(it.id, lineFc);
    });

    const itemsSnapshot: CheckLineSnapshot[] = selectedItemsInput.map((it) => {
      const dish = dishes.find((d) => d.id === it.dishId);
      const lineTotal = getOrderItemLineTotal(it);
      const unitFull = it.qty > 0 ? Math.round(lineTotal / it.qty) : it.unitPrice;
      const dishFoodCost = costByDishMap.get(it.id) ?? 0;
      const lineNet = !isHouseComp && subtotal > 0 ? Math.round((lineTotal * finalTotal) / subtotal) : 0;

      return {
        dishId: it.dishId,
        categoryId: dish?.categoryId ?? 'cat_nat',
        name: it.name,
        qty: it.qty,
        unitPrice: unitFull,
        lineTotal,
        guestSeat: it.guestSeat,
        modifiersText: it.modifiers.length > 0 ? it.modifiers.map((m) => tx(m.name, 'ru')).join(', ') : undefined,
        note: it.note || undefined,
        foodCost: dishFoodCost,
        grossProfit: lineNet - dishFoodCost,
      };
    });

    const previousPaidItems = !isPartial && order.paidHistory
      ? order.paidHistory.flatMap((h) => h.items)
      : undefined;
    const previousPaidTotal = !isPartial && order.paidHistory
      ? order.paidHistory.reduce((s, h) => s + h.total, 0)
      : undefined;

    const splitLabel = opts?.guestLabel;
    const newCheck: ClosedCheck = {
      id: nextId('chk'),
      checkNumber,
      orderNumber: order.orderNumber,
      date: TODAY_ISO,
      tableId: order.tableId,
      tableNumber: order.tableNumber,
      tableLabel: order.tableNumber
        ? {
            ru: isHouseComp
              ? `Стол ${order.tableNumber} (Хозяева)`
              : splitLabel
              ? `Стол ${order.tableNumber} (${splitLabel})`
              : `Стол ${order.tableNumber}`,
            ky: isHouseComp
              ? `Стол ${order.tableNumber} (Ээлер)`
              : splitLabel
              ? `Стол ${order.tableNumber} (${splitLabel})`
              : `Стол ${order.tableNumber}`,
          }
        : { ru: 'Быстрый чек', ky: 'Тез чек' },
      waiter: order.waiter,
      createdBy: order.createdBy,
      closedBy: actorName,
      openedAt: order.openedAt,
      closedAt: closedTime,
      subtotal,
      discountAmount,
      surchargeAmount: surchargeAmount > 0 ? surchargeAmount : undefined,
      total: finalTotal,
      payments: finalPayments,
      itemsCount: selectedItemsInput.reduce((a, b) => a + b.qty, 0),
      refunded: false,
      isHouseComp,
      compReason,
      compNominalValue: isHouseComp ? subtotal : undefined,
      guestOrigin: order.guestOrigin ?? 'local',
      foreignCurrency: order.foreignCurrency ?? 'KGS',
      isPartialSplit: isPartial,
      splitGuestLabel: splitLabel,
      previousPaidTotal,
      previousPaidItems,
      foodCostTotal: totalFoodCost,
      grossProfit: finalTotal - totalFoodCost,
      ingredientBreakdown: deduction.usageList,
      itemsSnapshot,
      eventLog: [
        ...(order.eventLog ?? []),
        `${closedTime} ${isPartial ? `Частичная оплата (${splitLabel ?? 'Гость'})` : 'Закрытие чека'} ${checkNumber} · Закрыл: ${actorName}`,
      ],
      copiesPrinted: hardwareSettings.printTwoCopies ? 2 : 1,
      archivedLocally: hardwareSettings.autoArchiveLocal,
      archivedAt: hardwareSettings.autoArchiveLocal ? `${TODAY_DISPLAY} ${closedTime}` : undefined,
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

    let orderClosedCompletely = !isPartial;
    if (isPartial) {
      const selMap = new Map<string, number>();
      selectedItemsInput.forEach((si) => selMap.set(si.id, (selMap.get(si.id) ?? 0) + si.qty));
      const paidRec: PaidSubCheckRecord = {
        checkId: newCheck.id,
        checkNumber,
        paidAt: closedTime,
        closedBy: actorName,
        guestLabel: splitLabel ?? 'Часть счёта',
        payments: finalPayments,
        total: finalTotal,
        items: itemsSnapshot,
      };
      const updatedOrdItems = order.items
        .map((it) => {
          const paidQ = selMap.get(it.id) ?? 0;
          return paidQ > 0 ? { ...it, qty: it.qty - paidQ } : it;
        })
        .filter((it) => it.qty > 0);
      orderClosedCompletely = updatedOrdItems.length === 0;
      const nextOrders = orderClosedCompletely
        ? ordersRef.current.filter((o) => o.id !== orderId)
        : ordersRef.current.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  items: updatedOrdItems,
                  precheckRequested: false,
                  guestsCount: Math.max(1, new Set(updatedOrdItems.map((m) => m.guestSeat)).size),
                  paidHistory: [...(o.paidHistory ?? []), paidRec],
                  eventLog: [...(o.eventLog ?? []), `${closedTime} Частично оплачено ${finalTotal} сом (${checkNumber}) · ${actorName}`],
                }
              : o
          );
      setOrders(nextOrders);
      if (orderClosedCompletely && selectedOrderId === orderId) {
        setSelectedOrderId(nextOrders[0]?.id ?? '');
      }
    } else {
      const remainingOrders = ordersRef.current.filter((o) => o.id !== orderId);
      setOrders(remainingOrders);
      if (selectedOrderId === orderId) {
        setSelectedOrderId(remainingOrders[0]?.id ?? '');
      }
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

    setStaff((prev) => {
      const next = prev.map((s) => {
        const closedInc = s.id === currentStaff.id ? 1 : 0;
        const salesInc = s.id === currentStaff.id ? finalTotal : 0;
        const servedInc = orderClosedCompletely && s.id === order.createdById ? 1 : 0;
        if (!closedInc && !salesInc && !servedInc) return s;
        return {
          ...s,
          ordersServed: s.ordersServed + servedInc,
          checksClosed: (s.checksClosed ?? 0) + closedInc,
          salesTotal: s.salesTotal + salesInc,
        };
      });
      saveStoredAccounts(next);
      return next;
    });

    // Deduct stock ingredients purely before updating state
    if (deduction.movements.length > 0) {
      setIngredients(deduction.nextIngredients);
      setStockMovements((prev) => [...deduction.movements, ...prev]);
      if (deduction.lowAlerts.length > 0) {
        setAlerts((prev) => [...deduction.lowAlerts, ...prev]);
        if (hardwareSettings.whatsappAutoNotify.lowStock) {
          dispatchWhatsApp(
            'Дефицит склада',
            `По чеку ${checkNumber}: низкий остаток (${deduction.lowAlerts.map((a) => tx(a.title, 'ru')).join('; ')})`
          );
        }
      }
      docSeqRef.current += 1;
      const uniqueCount = new Set(deduction.usageList.map((u) => u.ingredientId)).size;
      setStockDocs((prev) => [
        {
          id: nextId('sd-chk'),
          number: `СЧ-${String(docSeqRef.current).padStart(4, '0')}`,
          type: 'check_deduction',
          warehouse: { ru: 'Автосписание по чеку', ky: 'Чек боюнча эсептен чыгаруу' },
          date: TODAY_DISPLAY,
          itemsCount: uniqueCount,
          totalAmount: totalFoodCost,
          status: 'conducted',
          responsible: actorName,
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
        `Чек по нулям ${checkNumber} (${order.tableNumber ? `Стол ${order.tableNumber}` : 'Быстрый чек'}): номинал ${subtotal} сом. Создал: ${order.createdBy}, закрыл: ${actorName}.`
      );
    }

    logAudit(
      'check',
      `${checkNumber} · ${order.tableNumber ? `Стол ${order.tableNumber}` : 'Быстрый'}`,
      isPartial ? `Частичная оплата (${splitLabel ?? 'Гость'})` : 'Закрытие чека',
      `Создал: ${order.createdBy} · Закрыл: ${actorName} · Food Cost: ${totalFoodCost} сом`,
      finalTotal
    );

    playPosChime(hardwareSettings.mutePrintSounds, 'print');
    return newCheck;
  };

  const payOrderPartial: RestaurantContextType['payOrderPartial'] = (
    orderId,
    itemSelections,
    payments,
    opts
  ) => {
    const order = ordersRef.current.find((o) => o.id === orderId);
    if (!order) return null;
    const selMap = new Map<string, number>();
    itemSelections.forEach((s) => {
      const qInt = Math.floor(s.qty);
      if (qInt > 0) selMap.set(s.itemId, (selMap.get(s.itemId) ?? 0) + qInt);
    });
    const selectedItems: OrderItem[] = [];
    let isFullRemainder = true;

    order.items.forEach((it) => {
      const q = Math.min(it.qty, selMap.get(it.id) ?? 0);
      if (q > 0) {
        selectedItems.push({ ...it, qty: q });
      }
      if (q < it.qty) {
        isFullRemainder = false;
      }
    });

    if (selectedItems.length === 0) return null;
    return settleOrderItems(orderId, selectedItems, !isFullRemainder, payments, opts);
  };

  const payAndCloseOrder = (
    orderId: string,
    payments: PaymentSplit[],
    opts?: { isHouseComp?: boolean; compReason?: string }
  ): ClosedCheck | null => {
    const order = ordersRef.current.find((o) => o.id === orderId);
    if (!order) return null;
    return settleOrderItems(orderId, order.items, false, payments, opts);
  };

  const cancelOrder = (orderId: string, reason: string, opts?: { writeOffSentItems?: boolean }) => {
    if (!requirePerm('canCancelOrder')) return;
    const order = ordersRef.current.find((o) => o.id === orderId);
    if (!order) return;

    const cleanReason = reason.trim() || (lang === 'ru' ? 'Отмена заказа' : 'Буйрутма жокко чыгарылды');
    const cancelTime = nowHHMM();

    // 1. Remove active order & update selection
    const remainingOrders = ordersRef.current.filter((o) => o.id !== orderId);
    setOrders(remainingOrders);
    if (selectedOrderId === orderId) {
      setSelectedOrderId(remainingOrders[0]?.id ?? '');
    }

    // 2. Remove active (unserved) kitchen tickets for this order
    setKitchenTickets((prev) =>
      prev.filter((kt) => !(kt.orderNumber === order.orderNumber && kt.status !== 'served'))
    );

    // 3. Restore remainingLimit on limited dishes (for items not written off)
    const restoreItems = opts?.writeOffSentItems
      ? order.items.filter((it) => !it.sentToKitchen)
      : order.items;
    if (restoreItems.length > 0) {
      const restoreMap = new Map<string, number>();
      restoreItems.forEach((it) => {
        restoreMap.set(it.dishId, (restoreMap.get(it.dishId) ?? 0) + it.qty);
      });
      setDishes((prev) =>
        prev.map((d) => {
          const addBack = restoreMap.get(d.id);
          if (!addBack || d.remainingLimit === undefined) return d;
          const nextLim = d.remainingLimit + addBack;
          return {
            ...d,
            remainingLimit: nextLim,
            stopListed: d.remainingLimit === 0 && nextLim > 0 ? false : d.stopListed,
          };
        })
      );
    }

    // 4. Optional TechCard write-off for items already sent to kitchen
    if (opts?.writeOffSentItems) {
      const sentItems = order.items.filter((it) => it.sentToKitchen);
      if (sentItems.length > 0) {
        const deduction = computeIngredientDeductions({
          items: sentItems,
          techCards,
          ingredients,
          docType: 'writeoff',
          date: TODAY_ISO,
          time: cancelTime,
          actorName,
          note: {
            ru: `Отмена ${order.orderNumber}: ${cleanReason}`,
            ky: `${order.orderNumber} жокко чыгаруу: ${cleanReason}`,
          },
        });
        if (deduction.movements.length > 0) {
          setIngredients(deduction.nextIngredients);
          setStockMovements((prev) => [...deduction.movements, ...prev]);
          if (deduction.lowAlerts.length > 0) {
            setAlerts((prev) => [...deduction.lowAlerts, ...prev]);
          }
          docSeqRef.current += 1;
          setStockDocs((prev) => [
            {
              id: nextId('sd-wo-cancel'),
              number: `СП-${String(docSeqRef.current).padStart(4, '0')}`,
              type: 'writeoff',
              warehouse: { ru: 'Списание при отмене заказа', ky: 'Жокко чыгарууда эсептен чыгаруу' },
              date: TODAY_DISPLAY,
              itemsCount: new Set(deduction.usageList.map((u) => u.ingredientId)).size,
              totalAmount: deduction.totalCost,
              status: 'conducted',
              responsible: actorName,
              note: {
                ru: `Отмена ${order.orderNumber} (${order.tableNumber ? `Стол ${order.tableNumber}` : 'Быстрый чек'}): ${cleanReason}`,
                ky: `${order.orderNumber} жокко чыгарылды: ${cleanReason}`,
              },
            },
            ...prev,
          ]);
        }
      }
    }

    // 5. Log management alert, audit & play alert chime
    const orderSubtotal = order.items.reduce((sum, it) => sum + getOrderItemLineTotal(it), 0);
    const placeRu = order.tableNumber ? `Стол ${order.tableNumber}` : 'Быстрый чек';
    const placeKy = order.tableNumber ? `Стол ${order.tableNumber}` : 'Тез чек';
    setAlerts((prev) => [
      {
        id: nextId('al-cancel'),
        source: { ru: 'Касса / Отмена', ky: 'Касса / Жокко чыгаруу' },
        title: {
          ru: `Отменён заказ ${order.orderNumber} (${placeRu}, ${orderSubtotal} сом) · ${cleanReason} · ${actorName}`,
          ky: `${order.orderNumber} буйрутмасы жокко чыгарылды (${placeKy}) · ${cleanReason}`,
        },
        time: cancelTime,
        read: false,
      },
      ...prev,
    ]);
    logAudit('order', `${order.orderNumber} (${placeRu})`, 'Отмена заказа', cleanReason, orderSubtotal);
    playPosChime(hardwareSettings.mutePrintSounds, 'alert');
  };

  const voidClosedCheck = (checkId: string) => {
    if (!requirePerm('canVoidCheck')) return;
    if (cashShift.status !== 'open') {
      notify(lang === 'ru' ? 'Нельзя сделать возврат при закрытой смене' : 'Жабык нөөмөттө кайтарууга болбойт');
      return;
    }
    const chk = closedChecks.find((c) => c.id === checkId);
    if (!chk || chk.refunded) return;

    setClosedChecks((prev) => prev.map((c) => (c.id === checkId ? { ...c, refunded: true } : c)));
    setArchivedChecks((prev) => {
      const next = prev.map((c) => (c.id === checkId ? { ...c, refunded: true } : c));
      saveArchivedReceipts(next);
      return next;
    });

    const cashRefunded = !chk.isHouseComp
      ? chk.payments.filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0)
      : 0;
    if (cashRefunded > 0) {
      setCashOps((prev) => [
        {
          id: nextId('co-ref'),
          type: 'out',
          amount: cashRefunded,
          reason: {
            ru: `Возврат наличных по чеку ${chk.checkNumber}`,
            ky: `${chk.checkNumber} чеги боюнча накталай кайтаруу`,
          },
          time: nowHHMM(),
          author: actorName,
        },
        ...prev,
      ]);
    }

    setCashShift((prev) => ({
      ...prev,
      refundsTotal: prev.refundsTotal + chk.total,
      compTotal: chk.isHouseComp ? Math.max(0, prev.compTotal - (chk.compNominalValue ?? chk.subtotal)) : prev.compTotal,
      compChecksCount: chk.isHouseComp ? Math.max(0, prev.compChecksCount - 1) : prev.compChecksCount,
      foreignChecksCount: !chk.isHouseComp && chk.guestOrigin === 'foreign' ? Math.max(0, prev.foreignChecksCount - 1) : prev.foreignChecksCount,
      foreignRevenueTotal: !chk.isHouseComp && chk.guestOrigin === 'foreign' ? Math.max(0, prev.foreignRevenueTotal - chk.total) : prev.foreignRevenueTotal,
    }));

    setStaff((prev) => {
      const next = prev.map((s) =>
        s.name === chk.closedBy
          ? {
              ...s,
              checksClosed: Math.max(0, (s.checksClosed ?? 0) - 1),
              salesTotal: Math.max(0, s.salesTotal - chk.total),
            }
          : s
      );
      saveStoredAccounts(next);
      return next;
    });

    logAudit('check', chk.checkNumber, 'Возврат закрытого чека', `${tx(chk.tableLabel, 'ru')} · ${actorName}`, chk.total);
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
    if (!requirePerm('canEditStopList')) return;
    setDishes((prev) => prev.map((d) => (d.id === dishId ? { ...d, stopListed: !d.stopListed } : d)));
  };

  const setDishLimit = (dishId: string, limit: number | undefined) => {
    if (!requirePerm('canEditStopList')) return;
    const cleanLim = limit === undefined ? undefined : Math.max(0, Math.floor(limit));
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, remainingLimit: cleanLim, stopListed: cleanLim === 0 } : d))
    );
  };

  const toggleDishActive = (dishId: string) => {
    setDishes((prev) => prev.map((d) => (d.id === dishId ? { ...d, active: !d.active } : d)));
  };

  const addMenuDish = (dish: Omit<MenuDish, 'id'>) => {
    setDishes((prev) => [{ onlineVisible: true, ...dish, id: nextId('d') }, ...prev]);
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
          ? { ...g, options: [...g.options, { id: nextId('mo'), name, priceDelta, active: true }] }
          : g
      )
    );
  };

  const addComboSet = (name: string, dishIds: string[], price: number, desc: string) => {
    setCombos((prev) => [{ id: nextId('cmb'), name, dishIds, price, active: true, description: desc }, ...prev]);
  };

  const togglePriceSchedule = (id: string) => {
    setPriceSchedules((prev) => prev.map((ps) => (ps.id === id ? { ...ps, active: !ps.active } : ps)));
  };

  // Delivery
  const addDeliveryOrder = (d: Omit<DeliveryOrder, 'id' | 'number' | 'status'>) => {
    dlvSeqRef.current += 1;
    setDeliveryOrders((prev) => [
      { ...d, id: nextId('dlv'), number: `ДЛ-${dlvSeqRef.current}`, status: 'accepted' },
      ...prev,
    ]);
  };

  const advanceDeliveryOrder = (id: string) => {
    const seq: DeliveryStatus[] = ['accepted', 'cooking', 'on_way', 'delivered'];
    const target = deliveryOrders.find((d) => d.id === id);
    if (!target) return;
    const idx = seq.indexOf(target.status);
    if (idx < 0 || idx >= seq.length - 1) return;
    const nextStatus = seq[idx + 1];
    setDeliveryOrders((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: nextStatus } : d))
    );
    if (nextStatus === 'delivered' && target.courierId) {
      setCouriers((prev) =>
        prev.map((c) =>
          c.id === target.courierId ? { ...c, activeOrders: Math.max(0, c.activeOrders - 1) } : c
        )
      );
    }
  };

  const cancelDeliveryOrder = (id: string, reason: string) => {
    if (!requirePerm('canCancelOrder')) return;
    const dlv = deliveryOrders.find((d) => d.id === id);
    if (!dlv || dlv.status === 'delivered' || dlv.status === 'cancelled') return;
    const cleanReason = reason.trim() || (lang === 'ru' ? 'Отмена доставки' : 'Жеткирүү жокко чыгарылды');
    setDeliveryOrders((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'cancelled', cancelReason: cleanReason } : d))
    );
    if (dlv.courierId) {
      setCouriers((prev) =>
        prev.map((c) => (c.id === dlv.courierId ? { ...c, activeOrders: Math.max(0, c.activeOrders - 1) } : c))
      );
    }
    setAlerts((prev) => [
      {
        id: nextId('al-dlv-cancel'),
        source: { ru: 'Доставка / Отмена', ky: 'Жеткирүү / Жокко чыгаруу' },
        title: {
          ru: `Отменена доставка ${dlv.number} (${dlv.clientName}, ${dlv.amount + dlv.deliveryFee} сом) · ${cleanReason} · ${actorName}`,
          ky: `${dlv.number} жеткирүү жокко чыгарылды (${dlv.clientName}) · ${cleanReason}`,
        },
        time: nowHHMM(),
        read: false,
      },
      ...prev,
    ]);
    playPosChime(hardwareSettings.mutePrintSounds, 'alert');
  };

  const assignCourier = (orderId: string, courierId: string) => {
    const order = deliveryOrders.find((d) => d.id === orderId);
    const cur = couriers.find((c) => c.id === courierId);
    if (!order || !cur || order.courierId === cur.id) return;
    const prevCourierId = order.courierId;
    setDeliveryOrders((prev) =>
      prev.map((d) => (d.id === orderId ? { ...d, courierId: cur.id, courierName: cur.name } : d))
    );
    const isActive = order.status !== 'delivered' && order.status !== 'cancelled';
    if (isActive) {
      setCouriers((prev) =>
        prev.map((c) => {
          if (c.id === cur.id) return { ...c, activeOrders: c.activeOrders + 1 };
          if (prevCourierId && c.id === prevCourierId) return { ...c, activeOrders: Math.max(0, c.activeOrders - 1) };
          return c;
        })
      );
    }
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
    const senderInitials = actorName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0].toUpperCase())
      .join('') || currentStaff.initials;
    setShiftChats((prev) =>
      prev.map((ch) =>
        ch.id === channelId
          ? {
              ...ch,
              unread: 0,
              messages: [
                ...ch.messages,
                { id: nextId('scm'), sender: actorName, initials: senderInitials, text, time: t, isMine: true },
              ],
            }
          : ch
      )
    );
  };

  const markShiftChatRead = (channelId: string) => {
    setShiftChats((prev) =>
      prev.map((ch) => (ch.id === channelId && ch.unread > 0 ? { ...ch, unread: 0 } : ch))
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
                { id: nextId('gim'), sender: actorName, initials: currentStaff.initials, text, time: t, isMine: true },
              ],
            }
          : th
      )
    );
  };

  const convertInboxToReservation = (threadId: string) => {
    const th = guestInbox.find((x) => x.id === threadId);
    if (!th || th.status === 'converted') return;
    const freeTbl = tables.find((t) => t.status === 'free') ?? tables[0];
    if (!freeTbl) {
      notify(lang === 'ru' ? 'Нет доступных столов для брони' : 'Бош стол жок');
      return;
    }
    addReservation({
      guestName: th.guestName,
      phone: th.phone,
      tableId: freeTbl.id,
      tableNumber: freeTbl.number,
      guestsCount: freeTbl.seats,
      time: '19:30',
      date: TODAY_DISPLAY,
      deposit: 0,
      note: { ru: `Бронь из ${th.channel}`, ky: `${th.channel}тан бронь` },
    });
    setGuestInbox((prev) => prev.map((x) => (x.id === threadId ? { ...x, status: 'converted' } : x)));
  };

  const convertInboxToDelivery = (threadId: string) => {
    const th = guestInbox.find((x) => x.id === threadId);
    if (!th || th.status === 'converted') return;
    const zone = deliveryZones.find((z) => z.active) ?? deliveryZones[0];
    if (!zone) {
      notify(lang === 'ru' ? 'Нет доступных зон доставки' : 'Жеткирүү зонасы жок');
      return;
    }
    addDeliveryOrder({
      clientName: th.guestName,
      phone: th.phone,
      address: 'ул. Киевская, 114 (уточнить)',
      zoneId: zone.id,
      zoneName: zone.name,
      itemsSummary: th.messages[0]?.text ?? { ru: 'Заказ из переписки', ky: 'Катташуудан буйрутма' },
      amount: Math.max(1800, zone.minOrder),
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
  const maybeRaiseLowStockAlert = (ing: IngredientStock, prevStock: number, nextStock: number, contextLabel: string) => {
    if (prevStock >= ing.minStock && nextStock < ing.minStock) {
      const time = nowHHMM();
      setAlerts((prev) => [
        {
          id: nextId('al-low'),
          source: { ru: 'Склад', ky: 'Кампа' },
          title: {
            ru: `Низкий остаток (${contextLabel}): ${tx(ing.name, 'ru')} (${nextStock} < ${ing.minStock} ${tx(ing.unit, 'ru')})`,
            ky: `Калдык аз (${contextLabel}): ${tx(ing.name, 'ky')} (${nextStock} < ${ing.minStock})`,
          },
          time,
          read: false,
        },
        ...prev,
      ]);
      if (hardwareSettings.whatsappAutoNotify.lowStock) {
        dispatchWhatsApp(
          'Дефицит склада',
          `Низкий остаток (${tx(ing.warehouse, 'ru')}): ${tx(ing.name, 'ru')} — ${nextStock} ${tx(ing.unit, 'ru')} (мин. ${ing.minStock}). Отв.: ${actorName}`
        );
      }
    }
  };

  const addIngredient = (item: Omit<IngredientStock, 'id'>) => {
    if (!requirePerm('canManageInventory')) return;
    const newIng: IngredientStock = {
      ...item,
      id: nextId('ing'),
      warehouse: item.warehouse || UI.warehouseZones[item.warehouseId],
    };
    setIngredients((prev) => [newIng, ...prev]);
    if (newIng.inStock > 0) {
      docSeqRef.current += 1;
      setStockDocs((prev) => [
        {
          id: nextId('sd-init'),
          number: `ПН-${String(docSeqRef.current).padStart(4, '0')}`,
          type: 'receipt',
          warehouse: newIng.warehouse,
          date: TODAY_DISPLAY,
          itemsCount: 1,
          totalAmount: Math.round(newIng.inStock * newIng.costPerUnit),
          status: 'conducted',
          responsible: actorName,
          note: {
            ru: `Добавлена позиция: ${tx(newIng.name, 'ru')} (${newIng.inStock} ${tx(newIng.unit, 'ru')})`,
            ky: `Жаңы азык: ${tx(newIng.name, 'ky')} (${newIng.inStock} ${tx(newIng.unit, 'ky')})`,
          },
        },
        ...prev,
      ]);
    }
  };

  const updateIngredient = (id: string, patch: Partial<Omit<IngredientStock, 'id'>>) => {
    if (!requirePerm('canManageInventory')) return;
    setIngredients((prev) =>
      prev.map((ing) => {
        if (ing.id !== id) return ing;
        const nextWhId = patch.warehouseId ?? ing.warehouseId;
        const nextWh = patch.warehouse ?? (patch.warehouseId ? UI.warehouseZones[nextWhId] : ing.warehouse);
        return { ...ing, ...patch, warehouseId: nextWhId, warehouse: nextWh };
      })
    );
  };

  const deleteIngredient = (id: string) => {
    if (!requirePerm('canManageInventory')) return;
    setIngredients((prev) => prev.filter((ing) => ing.id !== id));
  };

  const adjustIngredientStock = ({
    ingredientId,
    mode,
    quantity,
    note,
    supplierName,
    paymentMethod,
  }: {
    ingredientId: string;
    mode: 'receipt' | 'writeoff' | 'production' | 'inventory';
    quantity: number;
    note?: string;
    supplierName?: string;
    paymentMethod?: 'cash' | 'card' | 'transfer';
  }) => {
    if (!requirePerm('canManageInventory')) return;
    const target = ingredients.find((i) => i.id === ingredientId);
    if (!target) return;
    const parsedQty = Number(quantity);
    if (!Number.isFinite(parsedQty) || parsedQty < 0) return;
    const qty = roundQty(parsedQty);
    if (mode !== 'inventory' && qty <= 0) return;

    const prevStock = roundQty(target.inStock);
    const nextStock =
      mode === 'receipt' || mode === 'production'
        ? roundQty(prevStock + qty)
        : mode === 'writeoff'
        ? Math.max(0, roundQty(prevStock - qty))
        : qty;

    setIngredients((prev) =>
      prev.map((ing) => (ing.id === ingredientId ? { ...ing, inStock: nextStock } : ing))
    );

    const diff = roundQty(nextStock - prevStock);
    const absDelta = Math.abs(diff);
    const qtyForNote = mode === 'writeoff' ? absDelta : qty;
    const opAmount = Math.round(
      (mode === 'inventory' || mode === 'writeoff' ? absDelta : qty) * target.costPerUnit
    );
    const prefMap: Record<'receipt' | 'writeoff' | 'production' | 'inventory', string> = {
      receipt: 'ПН',
      writeoff: 'СП',
      production: 'ВП',
      inventory: 'ИН',
    };

    const autoNoteRu =
      mode === 'receipt'
        ? `Приход: ${tx(target.name, 'ru')} (+${qtyForNote} ${tx(target.unit, 'ru')}, ост. ${nextStock})`
        : mode === 'production'
        ? `Выпуск партии: ${tx(target.name, 'ru')} (+${qtyForNote} ${tx(target.unit, 'ru')}, ост. ${nextStock})`
        : mode === 'writeoff'
        ? `Списание: ${tx(target.name, 'ru')} (-${qtyForNote} ${tx(target.unit, 'ru')}, ост. ${nextStock})`
        : `Инвентаризация: ${tx(target.name, 'ru')} (${prevStock} → ${nextStock} ${tx(target.unit, 'ru')})`;

    const autoNoteKy =
      mode === 'receipt'
        ? `Кирим: ${tx(target.name, 'ky')} (+${qtyForNote} ${tx(target.unit, 'ky')})`
        : mode === 'production'
        ? `Партия: ${tx(target.name, 'ky')} (+${qtyForNote} ${tx(target.unit, 'ky')})`
        : mode === 'writeoff'
        ? `Эсептен чыгаруу: ${tx(target.name, 'ky')} (-${qtyForNote} ${tx(target.unit, 'ky')})`
        : `Инвентаризация: ${tx(target.name, 'ky')} (${prevStock} → ${nextStock})`;

    const docId = nextId('sd-adj');
    const opTime = nowHHMM();
    docSeqRef.current += 1;

    setStockDocs((prev) => [
      {
        id: docId,
        number: `${prefMap[mode]}-${String(docSeqRef.current).padStart(4, '0')}`,
        type: mode,
        warehouse: target.warehouse,
        date: TODAY_DISPLAY,
        itemsCount: 1,
        totalAmount: opAmount,
        status: 'conducted',
        responsible: actorName,
        note: note?.trim()
          ? { ru: `${autoNoteRu} · ${note.trim()}`, ky: `${autoNoteKy} · ${note.trim()}` }
          : { ru: autoNoteRu, ky: autoNoteKy },
      },
      ...prev,
    ]);

    const direction: StockMovement['direction'] =
      diff > 0 ? 'in' : diff < 0 ? 'out' : 'neutral';

    setStockMovements((prev) => [
      {
        id: nextId('sm'),
        date: TODAY_ISO,
        time: opTime,
        direction,
        type: mode,
        ingredientId: target.id,
        ingredientName: target.name,
        warehouseId: target.warehouseId,
        qtyDelta: diff,
        unit: target.unit,
        unitCost: target.costPerUnit,
        totalCost: opAmount,
        stockBefore: prevStock,
        stockAfter: nextStock,
        supplierName: supplierName?.trim() || undefined,
        paymentMethod,
        actorName,
        note: note?.trim() ? note.trim() : undefined,
      },
      ...prev,
    ]);

    if (mode === 'receipt' && opAmount > 0) {
      const expCat: ExpenseCategory =
        target.warehouseId === 'bar'
          ? 'bar_supply'
          : target.warehouseId === 'bakery'
          ? 'bakery_supply'
          : 'procurement';
      const payMeth = paymentMethod ?? 'transfer';
      const expId = nextId('exp-st');
      setExpenses((prev) => [
        {
          id: expId,
          date: TODAY_ISO,
          time: opTime,
          category: expCat,
          title: {
            ru: `Закуп: ${tx(target.name, 'ru')} (+${qtyForNote} ${tx(target.unit, 'ru')})`,
            ky: `Сатып алуу: ${tx(target.name, 'ky')}`,
          },
          amount: opAmount,
          paymentMethod: payMeth,
          supplierOrRecipient: supplierName?.trim() || 'Поставщик',
          linkedStockDocId: docId,
          actorName,
          note: note?.trim() || undefined,
        },
        ...prev,
      ]);
      if (payMeth === 'cash') {
        setCashOps((prev) => [
          {
            id: nextId('co-st'),
            type: 'out',
            amount: opAmount,
            reason: `Закуп ${tx(target.name, 'ru')} (${supplierName?.trim() || 'касса'})`,
            time: opTime,
            author: actorName,
            linkedExpenseId: expId,
          },
          ...prev,
        ]);
      }
    }

    logAudit(
      'stock',
      `${tx(target.name, 'ru')} (${tx(target.warehouse, 'ru')})`,
      tx(UI.docTypes[mode], 'ru'),
      `${prevStock} → ${nextStock} ${tx(target.unit, 'ru')}`,
      opAmount
    );
    maybeRaiseLowStockAlert(target, prevStock, nextStock, tx(UI.docTypes[mode], 'ru'));
  };

  const transferIngredientWarehouse = ({
    ingredientId,
    targetWarehouseId,
    quantity,
    note,
  }: {
    ingredientId: string;
    targetWarehouseId: WarehouseZoneId;
    quantity: number;
    note?: string;
  }) => {
    if (!requirePerm('canManageInventory')) return;
    const srcItem = ingredients.find((i) => i.id === ingredientId);
    if (!srcItem || srcItem.warehouseId === targetWarehouseId) return;
    const parsedQty = Number(quantity);
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) return;

    const actualQty = roundQty(Math.min(srcItem.inStock, parsedQty));
    if (actualQty <= 0) return;

    const prevStock = roundQty(srcItem.inStock);
    const nextSrcStock = Math.max(0, roundQty(prevStock - actualQty));
    const targetWhLabel = UI.warehouseZones[targetWarehouseId];

    const existingTarget = ingredients.find(
      (ing) =>
        ing.warehouseId === targetWarehouseId &&
        tx(ing.name, 'ru').toLowerCase() === tx(srcItem.name, 'ru').toLowerCase()
    );
    const targetBefore = existingTarget ? roundQty(existingTarget.inStock) : 0;
    const targetAfter = roundQty(targetBefore + actualQty);
    const targetId = existingTarget?.id ?? nextId('ing-tr');

    setIngredients((prev) => {
      const updated = prev.map((ing) =>
        ing.id === ingredientId ? { ...ing, inStock: nextSrcStock } : ing
      );
      if (existingTarget) {
        return updated.map((ing) =>
          ing.id === existingTarget.id ? { ...ing, inStock: targetAfter } : ing
        );
      }
      const whSuffix: Record<WarehouseZoneId, string> = {
        kitchen: 'К',
        bar: 'Б',
        bakery: 'В',
        cold: 'Х',
      };
      const baseCode = srcItem.code.replace(/-(К|Б|В|Х)$/, '');
      return [
        ...updated,
        {
          ...srcItem,
          id: targetId,
          code: `${baseCode}-${whSuffix[targetWarehouseId]}`,
          warehouseId: targetWarehouseId,
          warehouse: targetWhLabel,
          inStock: targetAfter,
        },
      ];
    });

    const baseRu = `${tx(srcItem.warehouse, 'ru')} → ${tx(targetWhLabel, 'ru')}: ${tx(srcItem.name, 'ru')} (${actualQty} ${tx(srcItem.unit, 'ru')})`;
    const baseKy = `${tx(srcItem.warehouse, 'ky')} → ${tx(targetWhLabel, 'ky')}: ${tx(srcItem.name, 'ky')} (${actualQty})`;
    const trAmount = Math.round(actualQty * srcItem.costPerUnit);
    const trTime = nowHHMM();
    docSeqRef.current += 1;

    setStockDocs((prev) => [
      {
        id: nextId('sd-tr'),
        number: `ПР-${String(docSeqRef.current).padStart(4, '0')}`,
        type: 'transfer',
        warehouse: srcItem.warehouse,
        date: TODAY_DISPLAY,
        itemsCount: 1,
        totalAmount: trAmount,
        status: 'conducted',
        responsible: actorName,
        note: note?.trim()
          ? { ru: `${baseRu} · ${note.trim()}`, ky: `${baseKy} · ${note.trim()}` }
          : { ru: baseRu, ky: baseKy },
      },
      ...prev,
    ]);

    setStockMovements((prev) => [
      {
        id: nextId('sm-tr-in'),
        date: TODAY_ISO,
        time: trTime,
        direction: 'in',
        type: 'transfer',
        ingredientId: targetId,
        ingredientName: srcItem.name,
        warehouseId: targetWarehouseId,
        qtyDelta: actualQty,
        unit: srcItem.unit,
        unitCost: srcItem.costPerUnit,
        totalCost: trAmount,
        stockBefore: targetBefore,
        stockAfter: targetAfter,
        actorName,
        note: { ru: baseRu, ky: baseKy },
      },
      {
        id: nextId('sm-tr-out'),
        date: TODAY_ISO,
        time: trTime,
        direction: 'out',
        type: 'transfer',
        ingredientId: srcItem.id,
        ingredientName: srcItem.name,
        warehouseId: srcItem.warehouseId,
        qtyDelta: -actualQty,
        unit: srcItem.unit,
        unitCost: srcItem.costPerUnit,
        totalCost: trAmount,
        stockBefore: prevStock,
        stockAfter: nextSrcStock,
        actorName,
        note: { ru: baseRu, ky: baseKy },
      },
      ...prev,
    ]);

    logAudit('stock', tx(srcItem.name, 'ru'), 'Перемещение между складами', baseRu, trAmount);
    maybeRaiseLowStockAlert(srcItem, prevStock, nextSrcStock, 'Перемещение');
  };

  const addExpenseEntry: RestaurantContextType['addExpenseEntry'] = (entry) => {
    if (!requirePerm('canManageExpenses')) return;
    if (!Number.isFinite(entry.amount) || entry.amount <= 0) return;
    const time = nowHHMM();
    const expId = nextId('exp');
    const newExp: ExpenseEntry = {
      ...entry,
      id: expId,
      date: TODAY_ISO,
      time,
      actorName,
    };
    setExpenses((prev) => [newExp, ...prev]);
    if (entry.paymentMethod === 'cash' && entry.amount > 0) {
      setCashOps((prev) => [
        {
          id: nextId('co-exp'),
          type: 'out',
          amount: entry.amount,
          reason: `${tx(entry.title, 'ru')} (${entry.supplierOrRecipient})`,
          time,
          author: actorName,
          linkedExpenseId: expId,
        },
        ...prev,
      ]);
    }
    logAudit('expense', tx(entry.title, 'ru'), tx(UI.expenseCategories[entry.category], 'ru'), `${entry.supplierOrRecipient} (${entry.paymentMethod})`, entry.amount);
  };

  const deleteExpenseEntry = (id: string) => {
    if (!requirePerm('canManageExpenses')) return;
    const found = expenses.find((e) => e.id === id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setCashOps((prev) => prev.filter((co) => co.linkedExpenseId !== id));
    if (found) {
      logAudit('expense', tx(found.title, 'ru'), 'Удалена запись расхода', found.supplierOrRecipient, found.amount);
    }
  };

  const addTechCardIngredient = (tcId: string, ingredientId: string, grossQty: number) => {
    const ing = ingredients.find((i) => i.id === ingredientId);
    if (!ing || !Number.isFinite(grossQty) || grossQty <= 0) return;
    const cleanGross = roundQty(grossQty);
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
                  grossQty: cleanGross,
                  netQty: roundQty(cleanGross * 0.9),
                  unit: ing.unit,
                  costPerUnit: ing.costPerUnit,
                },
              ],
            }
          : tc
      )
    );
  };

  const removeTechCardIngredient = (tcId: string, index: number) => {
    setTechCards((prev) =>
      prev.map((tc) =>
        tc.id === tcId
          ? { ...tc, ingredients: tc.ingredients.filter((_, idx) => idx !== index) }
          : tc
      )
    );
  };

  const addStockDocument = (doc: Omit<StockDocument, 'id'>) => {
    setStockDocs((prev) => [{ ...doc, id: nextId('sd') }, ...prev]);
  };

  const toggleStockDocStatus = (docId: string) => {
    setStockDocs((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status: d.status === 'conducted' ? 'draft' : 'conducted' } : d))
    );
  };

  const addSupplier = (s: Omit<SupplierItem, 'id'>) => {
    setSuppliers((prev) => [...prev, { ...s, id: nextId('sup') }]);
  };

  const orderFromSupplier = (supplierId: string) => {
    const sup = suppliers.find((s) => s.id === supplierId);
    if (!sup) return;
    docSeqRef.current += 1;
    addStockDocument({
      number: `ЗКП-${String(docSeqRef.current).padStart(4, '0')}`,
      type: 'receipt',
      warehouse: { ru: `Поставка: ${sup.name}`, ky: `Жеткирүү: ${sup.name}` },
      date: TODAY_DISPLAY,
      itemsCount: 5,
      totalAmount: 18500,
      status: 'draft',
      responsible: actorName,
    });
  };

  const addSupplyDeliveryReport: RestaurantContextType['addSupplyDeliveryReport'] = (input) => {
    if (!requirePerm('canReportSupplyDelivery')) return;
    const cleanSupplier = input.supplierName.trim();
    if (!cleanSupplier || input.items.length === 0) return;

    const time = nowHHMM();
    const reportNumber = `ПСТ-${String(supplyReports.length + 1).padStart(3, '0')}`;
    const items: SupplyDeliveryLine[] = input.items.map((it, idx) => ({
      ...it,
      id: nextId(`srl-${idx}`),
    }));

    const newReport: SupplyDeliveryReport = {
      id: nextId('sr'),
      reportNumber,
      date: TODAY_DISPLAY,
      time,
      supplierName: cleanSupplier,
      warehouseId: input.warehouseId,
      items,
      note: input.note?.trim() || undefined,
      reportedBy: actorName,
      status: 'reported',
    };

    setSupplyReports((prev) => [newReport, ...prev]);

    const hasIssues = items.some((it) => it.condition !== 'ok');
    const summaryText = items.map((it) => `${it.name} ${it.qty} ${it.unit}`).join(', ');
    setAlerts((prev) => [
      {
        id: nextId('al-sup'),
        source: { ru: 'Поставка · Грузчик', ky: 'Жеткирүү · Жүк ташуучу' },
        title: {
          ru: `${reportNumber} (${cleanSupplier}): ${summaryText}${hasIssues ? ' · Есть замечания' : ''}`,
          ky: `${reportNumber} (${cleanSupplier}): ${summaryText}`,
        },
        time,
        read: false,
      },
      ...prev,
    ]);

    logAudit(
      'stock',
      `${reportNumber} · ${cleanSupplier}`,
      'Отчёт грузчика о доставке',
      `${tx(UI.warehouseZones[input.warehouseId], 'ru')}: ${summaryText}`
    );
  };

  const verifySupplyDeliveryReport = (reportId: string) => {
    if (!requirePerm('canManageInventory')) return;
    const report = supplyReports.find((r) => r.id === reportId);
    if (!report || report.status === 'verified') return;

    const time = nowHHMM();
    setSupplyReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, status: 'verified', verifiedBy: actorName, verifiedAt: `${TODAY_DISPLAY} ${time}` }
          : r
      )
    );

    const matchedUpdates = report.items.filter((it) => Boolean(it.ingredientId));
    if (matchedUpdates.length > 0) {
      let totalValue = 0;
      const newMovements: StockMovement[] = [];
      const nextIngredients = ingredients.map((ing) => {
        const line = matchedUpdates.find((l) => l.ingredientId === ing.id);
        if (!line) return ing;
        const prevStock = roundQty(ing.inStock);
        const added = roundQty(line.qty);
        const nextStock = roundQty(prevStock + added);
        const lineCost = Math.round(added * ing.costPerUnit);
        totalValue += lineCost;
        newMovements.push({
          id: nextId('sm-sup'),
          date: TODAY_ISO,
          time,
          direction: 'in',
          type: 'receipt',
          ingredientId: ing.id,
          ingredientName: ing.name,
          warehouseId: ing.warehouseId,
          qtyDelta: added,
          unit: ing.unit,
          unitCost: ing.costPerUnit,
          totalCost: lineCost,
          stockBefore: prevStock,
          stockAfter: nextStock,
          supplierName: report.supplierName,
          actorName,
          note: `${report.reportNumber} (${report.reportedBy})`,
        });
        return { ...ing, inStock: nextStock };
      });

      setIngredients(nextIngredients);
      if (newMovements.length > 0) {
        setStockMovements((prev) => [...newMovements, ...prev]);
      }

      docSeqRef.current += 1;
      setStockDocs((prev) => [
        {
          id: nextId('sd-sup'),
          number: `ПН-${String(docSeqRef.current).padStart(4, '0')}`,
          type: 'receipt',
          warehouse: UI.warehouseZones[report.warehouseId],
          date: TODAY_DISPLAY,
          itemsCount: report.items.length,
          totalAmount: totalValue,
          status: 'conducted',
          responsible: actorName,
          note: {
            ru: `Принято по отчёту ${report.reportNumber} (${report.supplierName})`,
            ky: `${report.reportNumber} отчёту боюнча кабыл алынды`,
          },
        },
        ...prev,
      ]);
    }

    logAudit(
      'stock',
      `${report.reportNumber} · ${report.supplierName}`,
      'Приёмка поставки на склад',
      `Отчитался: ${report.reportedBy} · Принял: ${actorName}`
    );
  };

  // Guests, Marketing & Banquets
  const addGuest = (g: Omit<GuestProfile, 'id'>) => {
    setGuests((prev) => [{ ...g, id: nextId('g') }, ...prev]);
  };

  const addDiscountRule = (d: Omit<DiscountRule, 'id'>) => {
    setDiscounts((prev) => [{ ...d, id: nextId('disc') }, ...prev]);
  };

  const toggleDiscountRule = (id: string) => {
    setDiscounts((prev) => prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));
  };

  const markReviewHandled = (id: string) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, handled: true } : r)));
  };

  const addGuestSegment = (s: Omit<GuestSegment, 'id'>) => {
    setGuestSegments((prev) => [...prev, { ...s, id: nextId('gs') }]);
  };

  const addMarketingCampaign = (c: Omit<MarketingCampaign, 'id'>) => {
    setMarketingCampaigns((prev) => [{ ...c, id: nextId('mc') }, ...prev]);
  };

  const addBanquetDeal = (b: Omit<BanquetDeal, 'id'>) => {
    setBanquets((prev) => [{ ...b, id: nextId('bq') }, ...prev]);
  };

  const moveBanquetStage = (id: string, stage: BanquetStage) => {
    setBanquets((prev) => prev.map((b) => (b.id === id ? { ...b, stage } : b)));
  };

  // Operations
  const toggleChecklistItem = (id: string) => {
    setChecklists((prev) => prev.map((c) => (c.id === id ? { ...c, done: !c.done } : c)));
  };

  const addShiftTask = (t: Omit<ShiftTask, 'id'>) => {
    setShiftTasks((prev) => [{ ...t, id: nextId('stask') }, ...prev]);
  };

  const toggleShiftTask = (id: string) => {
    setShiftTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const addRestaurantEvent = (ev: Omit<RestaurantEvent, 'id'>) => {
    setRestEvents((prev) => [...prev, { ...ev, id: nextId('re') }]);
  };

  const toggleAutoRule = (id: string) => {
    setAutoRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const addAutoRule = (r: Omit<AutoRule, 'id'>) => {
    setAutoRules((prev) => [...prev, { ...r, id: nextId('ar') }]);
  };

  const toggleRestIntegration = (id: string) => {
    setRestIntegrations((prev) => prev.map((i) => (i.id === id ? { ...i, connected: !i.connected } : i)));
  };

  const addSopArticle = (a: Omit<SopArticle, 'id'>) => {
    setSopArticles((prev) => [{ ...a, id: nextId('sop') }, ...prev]);
  };

  // Shift, Staff & Weekly Schedule
  const addCashDrawerOp = (type: 'in' | 'out', amount: number, reason: string) => {
    if (!requirePerm('canCloseShift')) return;
    if (!Number.isFinite(amount) || amount <= 0) return;
    setCashOps((prev) => [
      { id: nextId('co'), type, amount: Math.round(amount), reason, time: nowHHMM(), author: actorName },
      ...prev,
    ]);
  };

  const toggleCashShift = () => {
    if (!requirePerm('canCloseShift')) return;
    if (cashShift.status === 'open' && hardwareSettings.whatsappAutoNotify.shiftClose) {
      const paidRev = Math.max(
        0,
        cashShift.cashTotal + cashShift.cardTotal + cashShift.qrTotal + cashShift.bonusTotal - cashShift.refundsTotal
      );
      dispatchWhatsApp(
        'Закрытие смены Z',
        `Смена #${cashShift.shiftNumber} закрыта. Чистая выручка: ${paidRev} сом (Нал: ${cashShift.cashTotal}, Карта: ${cashShift.cardTotal}, QR: ${cashShift.qrTotal}, Возвраты: ${cashShift.refundsTotal}). Хозяева (0 сом): ${cashShift.compChecksCount} чек(ов) на номинал ${cashShift.compTotal} сом. Иностранцы: ${cashShift.foreignChecksCount}.`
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
    if (!requirePerm('canManageAccounts')) return;
    const cleanLogin = s.login.trim().toLowerCase();
    const cleanPin = s.pinCode.trim();
    if (!s.name.trim() || !cleanLogin || !/^\d{4,6}$/.test(cleanPin)) {
      notify(lang === 'ru' ? 'Проверьте ФИО, логин и цифровой PIN (4–6 цифр)' : 'Маалыматты текшериңиз');
      return;
    }
    if (staffRef.current.some((m) => m.login.toLowerCase() === cleanLogin)) {
      notify(lang === 'ru' ? 'Логин уже занят' : 'Мындай логин бар');
      return;
    }
    if ((s.roleKey === 'owner' || s.roleKey === 'admin') && !currentStaff.permissions.canManageAccounts) return;
    const id = nextId('st');
    const normalized: StaffMember = {
      ...s,
      id,
      name: s.name.trim(),
      login: cleanLogin,
      pinCode: cleanPin,
      role: UI.roles[s.roleKey],
      permissions: { ...ROLE_DEFAULT_PERMISSIONS[s.roleKey], ...s.permissions },
    };
    setStaff((prev) => {
      const next = [...prev, normalized];
      saveStoredAccounts(next);
      return next;
    });
    setWeeklyShifts((prev) => [
      ...prev,
      { staffId: id, staffName: normalized.name, role: normalized.role, days: ['morning', 'morning', 'morning', 'morning', 'morning', 'off', 'off'] },
    ]);
    logAudit('account', normalized.name, 'Добавлен аккаунт сотрудника', `${tx(UI.roles[normalized.roleKey], 'ru')} (@${cleanLogin})`);
  };

  const toggleStaffOnShift = (id: string) => {
    if (!requirePerm('canManageAccounts')) return;
    setStaff((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, onShift: !s.onShift } : s));
      saveStoredAccounts(next);
      return next;
    });
  };

  const toggleStaffPermission = (id: string, key: keyof StaffPermissions) => {
    if (!requirePerm('canManageAccounts')) return;
    const target = staffRef.current.find((s) => s.id === id);
    if (!target) return;
    if (target.roleKey === 'owner' && currentStaff.roleKey !== 'owner') {
      notify(lang === 'ru' ? 'Права владельца может менять только владелец' : 'Ээсинин укуктарын ээси гана өзгөртөт');
      return;
    }
    if (
      key === 'canManageAccounts' &&
      target.permissions.canManageAccounts &&
      !hasOtherActiveAccountAdmin(staffRef.current, id)
    ) {
      notify(lang === 'ru' ? 'Должен остаться хотя бы один управляющий аккаунтами' : 'Кеминде бир админ калышы керек');
      return;
    }
    setStaff((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, permissions: { ...s.permissions, [key]: !s.permissions[key] } } : s));
      saveStoredAccounts(next);
      return next;
    });
    logAudit('account', target.name, `Право ${key}`, `${target.permissions[key] ? 'ON → OFF' : 'OFF → ON'}`);
  };

  const cycleStaffShift = (staffId: string, dayIndex: number) => {
    if (!requirePerm('canManageAccounts')) return;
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
    if (!requirePerm('canManageAccounts')) return;
    setStaffAbsences((prev) => [{ ...ab, id: nextId('sa') }, ...prev]);
  };

  const contextValue = useMemo<RestaurantContextType>(
    () => ({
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
      addTable,
      updateTable,
      deleteTable,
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
      editOrderItem,
      updateOrderItemQty,
      removeOrderItem,
      moveOrderItemToGuest,
      updateOrderDetails,
      transferOrderToTable,
      mergeOrdersToTable,
      splitOrderIntoNewTicket,
      applyOrderDiscount,
      setOrderMeta,
      requestPrecheck,
      sendOrderToKitchen,
      payOrderPartial,
      payAndCloseOrder,
      cancelOrder,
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
      cancelDeliveryOrder,
      assignCourier,
      toggleCourierAvail,
      toggleDeliveryZone,
      shiftChats,
      guestInbox,
      alerts,
      sendShiftChatMessage,
      markShiftChatRead,
      replyGuestInbox,
      convertInboxToReservation,
      convertInboxToDelivery,
      markAlertRead,
      markAllAlertsRead,
      ingredients,
      techCards,
      stockDocs,
      stockMovements,
      expenses,
      auditEvents,
      suppliers,
      supplyReports,
      addIngredient,
      updateIngredient,
      deleteIngredient,
      adjustIngredientStock,
      transferIngredientWarehouse,
      addExpenseEntry,
      deleteExpenseEntry,
      addTechCardIngredient,
      removeTechCardIngredient,
      addStockDocument,
      toggleStockDocStatus,
      addSupplier,
      orderFromSupplier,
      addSupplyDeliveryReport,
      verifySupplyDeliveryReport,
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
      currentStaff,
      switchStaff,
      loginWithPin,
      registerAccount,
      updateAccountStatus,
      updateStaffRole,
      resetStaffPin,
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
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      lang,
      activeModule,
      activeTab,
      railCollapsed,
      searchQuery,
      toasts,
      tables,
      reservations,
      orders,
      selectedOrderId,
      closedChecks,
      archivedChecks,
      kitchenTickets,
      printStations,
      categories,
      modifierGroups,
      dishes,
      combos,
      priceSchedules,
      deliveryOrders,
      couriers,
      deliveryZones,
      shiftChats,
      guestInbox,
      alerts,
      ingredients,
      techCards,
      stockDocs,
      stockMovements,
      expenses,
      auditEvents,
      suppliers,
      supplyReports,
      guests,
      discounts,
      reviews,
      guestSegments,
      marketingCampaigns,
      banquets,
      checklists,
      shiftTasks,
      restEvents,
      autoRules,
      restIntegrations,
      sopArticles,
      cashShift,
      cashOps,
      staff,
      currentStaff,
      activeBakeryOperator,
      hardwareSettings,
      whatsappLogs,
      weeklyShifts,
      staffAbsences,
    ]
  );

  return <RestaurantContext.Provider value={contextValue}>{children}</RestaurantContext.Provider>;
};

export function useRestaurant(): RestaurantContextType {
  const ctx = useContext(RestaurantContext);
  if (!ctx) throw new Error('useRestaurant must be used inside RestaurantProvider');
  return ctx;
}
