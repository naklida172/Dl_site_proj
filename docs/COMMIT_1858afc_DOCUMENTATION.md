# Commit `1858afc` — Feature & Technical Documentation

| Field | Value |
| --- | --- |
| **Document Type** | Feature Reference, Architecture Refactor & Audit Specification |
| **Commit** | `1858afcf810a09b8dcec1580429528ae58c9c076` (`1858afc`) |
| **Branch** | `restaurant` |
| **Date** | 2026-12-15 (`Tue Dec 15 18:51:49 2026 +0600`) |
| **Author** | `naklida172 <homewer2016@gmail.com>` |
| **Commit Message** | `add guest/table split & merge, deep checks, accounts/RBAC, cashflow tracking, and modular refactor with audit fixes --experimental` |
| **Change Footprint** | 51 files changed (`+13,245` / `-5,657` lines): 25 newly created source files, 21 modified source files, 5 rebuilt `dist/` files |
| **Status** | Experimental (`--experimental`) |

---

## 1. Executive Summary

Commit `1858afc` is a major functional and architectural expansion of the single-venue **Restaurant CRM — POS & Back** application. It builds on the Bar/Bakery warehouse and cancellation workflows with seven coordinated pillars:

1. **Guest & Table Split, Merge & Multi-Order Management** — Introduces full table CRUD (`Floor → Управление столами`), multi-order tables (`forceNewOrder`), merging multiple orders/tables into one target table with per-item origin badges (`originTableNumber` / `originOrderNumber`) and KDS ticket retargeting, splitting an order into a separate ticket (same table or another table), guest-by-guest partial checkout (`payOrderPartial`), live editing of order items and order metadata, and a "previously paid dishes" summary banner (`paidHistory`).
2. **Deep Closed Checks & Ingredient Cost Breakdown** — Enriches every `ClosedCheck` with full operator accountability (`createdBy`, `closedBy`, `openedAt → closedAt`, `eventLog`), `foodCostTotal`, `grossProfit`, per-line `CheckLineSnapshot` margin metrics, `previousPaidItems`/`previousPaidTotal` rollups, and per-ingredient stock deduction rows (`CheckIngredientUsage[]`), viewable in the new **Deep Closed Check Inspector** modal and printed on dual-copy receipts.
3. **Accounts, PIN Authentication & 6-Role / 14-Permission RBAC** — Replaces the simple role switcher with `AccountAuthModal` supporting PIN login (`loginWithPin`), self-registration (`pending` approval) and admin registration (`active`), account status lifecycle (`active` / `pending` / `blocked`), PIN resets, role changes, and `localStorage` persistence (`rcrm_accounts_v2`, `rcrm_active_account_v2`). Expands roles from 4 to **6** (`owner`, `admin`, `cashier`, `head_chef`, `waiter`, `bakery_cook`) and granular permissions from 8 to **14**.
4. **Inventory Cashflow, Stock Movement Ledger & Expense Tracking** — Adds `Inventory → Приход / Уход и Расходы` (`CashflowTab`) with date/warehouse/direction filtering, an 8-category expense tracker (`ExpenseEntry`) with category share bars, automatic expense and cash-drawer (`cashOps`) creation on stock receipts, and a full `StockMovement` before/after ledger across all check deductions, manual operations, cancellations, and inter-warehouse transfers.
5. **Daily P&L, Per-Dish Analytics & System Audit Log** — Adds `Reports → Ежедневная и по блюдам` (`DailyStatsTab`) computing daily P&L (`Revenue − Food Cost − OpEx` without double-counting stock procurement) and per-dish sales/margin/ingredient consumption modals, plus `Reports → Журнал операций` (`AuditTab`) tracking 7 categories of timestamped operational events.
6. **Modular UI & Domain Utility Refactor** — Decomposes monolithic `PosModule`, `FloorModule`, `InventoryModule`, and `ReportsModule` into focused sub-components under `Pos/`, `Floor/`, `Inventory/`, `Reports/`, and `shared/`, and extracts pure logic into `src/utils/dateTime.ts`, `src/utils/orderMath.ts`, `src/utils/inventoryMath.ts`, and `src/utils/permissions.ts`.
7. **Audit & Stability Hardening** — Rewrites `Modal` with portals, modal stacking, Escape handling, and reference-counted scroll locking; eliminates Web Audio `AudioContext` leaks; adds strict RBAC render/action guards across all modules; synchronizes table statuses automatically via `reconcileTablesWithOrders`; fixes calendar dates (`December 2026` / `15.12.2026`), search filters, input validations, and print/accessibility behaviors.

---

## 2. File Change Inventory

### 2.1 Newly Created Source Files (25)

| Area | File | Purpose |
| --- | --- | --- |
| **Utilities** | [`src/utils/dateTime.ts`](../src/utils/dateTime.ts) | Prototype date constants (`TODAY_ISO = '2026-12-15'`, `TODAY_DISPLAY = '15.12.2026'`), unique ID generator (`nextId`), quantity rounding (`roundQty`), `nowHHMM`, and date formatting/comparison helpers. |
| **Utilities** | [`src/utils/orderMath.ts`](../src/utils/orderMath.ts) | Pure order pricing helpers: `getOrderItemUnitTotal`, `getOrderItemLineTotal`, and `calcItemsTotals` (handles percentage discounts, surcharges, and house comp zeroing). |
| **Utilities** | [`src/utils/inventoryMath.ts`](../src/utils/inventoryMath.ts) | Pure TechCard deduction engine (`computeIngredientDeductions`) returning updated `ingredients`, `usageList`, `StockMovement[]`, `totalCost`, and `lowAlerts`. |
| **Utilities** | [`src/utils/permissions.ts`](../src/utils/permissions.ts) | Centralized module-level RBAC map (`ROLE_ALLOWED_MODULES`), `isModuleAllowed`, and `getFirstAllowedModule`. |
| **Layout / Auth** | [`src/components/Layout/AccountAuthModal.tsx`](../src/components/Layout/AccountAuthModal.tsx) | Two-tab modal for PIN login, active account directory, shared bakery operator selection, and new account registration. |
| **Shared** | [`src/components/Modules/shared/CancelOrderModal.tsx`](../src/components/Modules/shared/CancelOrderModal.tsx) | Reusable order cancellation dialog (reason selector, note, optional TechCard write-off checkbox for sent items) shared by POS and Floor. |
| **Shared** | [`src/components/Modules/shared/FilterPillBar.tsx`](../src/components/Modules/shared/FilterPillBar.tsx) | Generic typed filter pill bar used across Cashflow, Daily Stats, Audit, and Staff Accounts. |
| **Shared** | [`src/components/Modules/shared/MergeOrdersModal.tsx`](../src/components/Modules/shared/MergeOrdersModal.tsx) | Reusable multi-order/table merge modal shared by Floor and POS. |
| **Floor** | [`src/components/Modules/Floor/FloorManageTablesTab.tsx`](../src/components/Modules/Floor/FloorManageTablesTab.tsx) | Table CRUD directory (`Управление столами`) with desktop table and mobile card views, active-order/reservation delete protection, and merge trigger. |
| **Floor** | [`src/components/Modules/Floor/FloorReservationsTab.tsx`](../src/components/Modules/Floor/FloorReservationsTab.tsx) | Extracted Reservations journal and Guest Online Booking Widget tabs. |
| **POS** | [`src/components/Modules/Pos/PosActionModals.tsx`](../src/components/Modules/Pos/PosActionModals.tsx) | Consolidated POS modals: Modifiers, Edit Dish, Edit Order Details, Transfer Table, Split (Guest Partial Pay + Split Into Ticket), and 3-mode Payment modal. |
| **POS** | [`src/components/Modules/Pos/PosAllOrdersTab.tsx`](../src/components/Modules/Pos/PosAllOrdersTab.tsx) | Table-grouped active orders overview (`Все заказы`) showing per-table unpaid/paid totals, merge origins, split/open/cancel controls. |
| **POS** | [`src/components/Modules/Pos/PosCheckModals.tsx`](../src/components/Modules/Pos/PosCheckModals.tsx) | Deep Closed Check Inspector modal (financials, per-dish margin, previous paid summary, ingredient deductions, event log) and Dual-Copy Receipt Print/Download/WhatsApp modal. |
| **POS** | [`src/components/Modules/Pos/PosClosedChecksTab.tsx`](../src/components/Modules/Pos/PosClosedChecksTab.tsx) | Table-grouped Closed Checks archive with revenue/Food Cost/profit headers, filter pills, deep inspect, reprint, download, archive export, and void button. |
| **Inventory** | [`src/components/Modules/Inventory/CashflowTab.tsx`](../src/components/Modules/Inventory/CashflowTab.tsx) | Cashflow & Expenses tab (`Приход / Уход и Расходы`) with 4 KPIs, 8-category expense breakdown, expense CRUD, and filterable `StockMovement` in/out ledger. |
| **Inventory** | [`src/components/Modules/Inventory/WarehousesTab.tsx`](../src/components/Modules/Inventory/WarehousesTab.tsx) | Extracted 4-zone warehouse inventory manager with manual stock operations (now including supplier & payment method on receipts). |
| **Inventory** | [`src/components/Modules/Inventory/StockDocsTab.tsx`](../src/components/Modules/Inventory/StockDocsTab.tsx) | Extracted stock documents list & draft/conducted creation modal with 6-type filters. |
| **Inventory** | [`src/components/Modules/Inventory/SuppliersTab.tsx`](../src/components/Modules/Inventory/SuppliersTab.tsx) | Extracted suppliers directory with purchase-draft creation (`orderFromSupplier`). |
| **Inventory** | [`src/components/Modules/Inventory/TechCardsTab.tsx`](../src/components/Modules/Inventory/TechCardsTab.tsx) | Extracted TechCards calculator with add/remove ingredient editing. |
| **Reports** | [`src/components/Modules/Reports/DailyStatsTab.tsx`](../src/components/Modules/Reports/DailyStatsTab.tsx) | Daily P&L summary (`Выручка − Food Cost − OpEx`) and per-dish sales/margin/ingredient breakdown modal. |
| **Reports** | [`src/components/Modules/Reports/AuditTab.tsx`](../src/components/Modules/Reports/AuditTab.tsx) | Full operational Audit Log filterable by 7 categories, date, and search query. |
| **Reports** | [`src/components/Modules/Reports/StaffAccountsTab.tsx`](../src/components/Modules/Reports/StaffAccountsTab.tsx) | Full RBAC & Accounts management table/cards: status filters (`all`/`active`/`pending`/`blocked`), role dropdowns, PIN view/reset, 14 permission toggles, approve/block/unblock, and account creation. |
| **Reports** | [`src/components/Modules/Reports/OlapTab.tsx`](../src/components/Modules/Reports/OlapTab.tsx) | Extracted live OLAP tab with discount/surcharge-adjusted category revenue and cumulative-contribution ABC ranking. |
| **Reports** | [`src/components/Modules/Reports/ShiftTab.tsx`](../src/components/Modules/Reports/ShiftTab.tsx) | Extracted Cash Shift tab with net revenue (`gross − refunds`), Z-report confirmation modal, X-report WhatsApp dispatch, and cash drawer operations. |
| **Reports** | [`src/components/Modules/Reports/ScheduleTab.tsx`](../src/components/Modules/Reports/ScheduleTab.tsx) | Extracted weekly shift schedule & absences tab gated by `canManageAccounts`. |

### 2.2 Modified Core & Module Files (21)

| File | Summary of Changes |
| --- | --- |
| [`src/types/index.ts`](../src/types/index.ts) | Added `PaidSubCheckRecord`, `CheckIngredientUsage`, `StockMovement`, `ExpenseCategory`, `ExpenseEntry`, `AuditEventCategory`, `AuditEvent`; expanded `OrderItem`, `OrderTicket`, `CheckLineSnapshot`, `ClosedCheck`, `CashDrawerOp`, `StaffRoleKey` (6 roles), `StaffPermissions` (14 permissions), and `StaffMember` (login/status/registration/lastLogin/checksClosed). |
| [`src/store/RestaurantContext.tsx`](../src/store/RestaurantContext.tsx) | Added account/PIN auth & persistence, table CRUD, automatic table reconciliation (`reconcileTablesWithOrders`), item/order editing, order merge/split, unified `settleOrderItems` (`payOrderPartial` + `payAndCloseOrder`), `StockMovement` + `ExpenseEntry` + `AuditEvent` state and actions, sequential ref counters, `requirePerm` guards, and `logAudit` hooks. |
| [`src/utils/posHardware.ts`](../src/utils/posHardware.ts) | Added `ROLE_DEFAULT_PERMISSIONS`, `loadStoredAccounts` / `saveStoredAccounts`, `loadActiveAccountId` / `saveActiveAccountId`, singleton `AudioContext` to prevent resource leaks, richer `formatReceiptText` (operators, timestamps, split guest label, previous paid items, surcharge, Food Cost/margin), and empty-archive guard. |
| [`src/i18n/translations.ts`](../src/i18n/translations.ts) | Added `manage_tables`, `cashflow`, `daily`, and `audit` tabs; renamed `staff` tab to `Персонал и аккаунты`; added `owner` & `cashier` roles, `expenseCategories` (8 keys), `viewOnly` label; hardened `tx()` (null-safe) and `formatSom()` (finite-safe, avoids `-0 сом`). |
| [`src/data/mockData.ts`](../src/data/mockData.ts) | Shifted prototype dates to `15.12.2026` (`2026-12-15`); added `createdBy`/`eventLog`/`paidHistory` on orders; upgraded `SEED_CLOSED_CHECKS` (now 6 checks across `2026-12-14` and `2026-12-15` with Food Cost, gross profit, and ingredient breakdowns); added `SEED_STOCK_MOVEMENTS`, `SEED_EXPENSES`, `SEED_AUDIT_EVENTS`; expanded `SEED_STAFF` to 9 accounts (`st_owner`, `st_cashier`, `st_pending`, etc.). |
| [`src/App.tsx`](../src/App.tsx) | Added `effectiveModule` RBAC fallback guard so disallowed modules can never render even transiently. |
| [`src/components/Layout/AppShell.tsx`](../src/components/Layout/AppShell.tsx) | Wired `AccountAuthModal`, memoized `moduleCounts`, backfilled mobile bottom nav to 4 allowed modules, added body scroll lock for mobile More sheet, gated Shift chip navigation to `reports`-allowed roles, and replaced hardcoded date with `TODAY_DISPLAY`. |
| [`src/components/Layout/Modal.tsx`](../src/components/Layout/Modal.tsx) | Rewritten with `createPortal(..., document.body)`, modal stack (`openModalStack`) for nested Escape handling, reference-counted body scroll lock, backdrop `onMouseDown` target check, `aria-labelledby`, and `wide` prop (`.modal-wide`). |
| [`src/components/Layout/Toast.tsx`](../src/components/Layout/Toast.tsx) | Always mounts `aria-live="polite"` container with `role="status"` toast elements. |
| [`src/hooks/usePwaInstall.ts`](../src/hooks/usePwaInstall.ts) | Added `promptingRef` re-entrancy guard and `try/catch/finally` around `deferredPrompt.prompt()`. |
| [`src/styles/theme.css`](../src/styles/theme.css) | Added `--success`, `--warning`, `--danger` tokens, `.switch-btn:disabled`, `.modal-wide` (`880px`), `.table-group-card`, `.paid-summary-box`, `.movement-in`/`.movement-out`, `.filter-pills`/`.pill-filter`, `.pill-warn`, `.audit-chip`, `.expense-bar-row`, and improved `@media print` modal overflow overrides. |
| [`src/components/Modules/PosModule.tsx`](../src/components/Modules/PosModule.tsx) | Refactored from ~1,800 lines to 830 lines delegating to `Pos/*` & `shared/*`; added guest/seat strip (`+` up to 12 seats), item edit/origin/edited badges, order edit & split/merge buttons, previously-paid banner, and modal auto-reset on order/tab/staff switch. |
| [`src/components/Modules/FloorModule.tsx`](../src/components/Modules/FloorModule.tsx) | Refactored to delegate to `FloorManageTablesTab`, `FloorReservationsTab`, `MergeOrdersModal`, and `CancelOrderModal`; added multi-order table display (`N зак.`), `Доп. заказ на этот стол`, table CRUD modal, and recent table checks preview. |
| [`src/components/Modules/InventoryModule.tsx`](../src/components/Modules/InventoryModule.tsx) | Refactored into a 25-line router dispatching to `TechCardsTab`, `WarehousesTab`, `CashflowTab`, `SuppliersTab`, and `StockDocsTab`. |
| [`src/components/Modules/ReportsModule.tsx`](../src/components/Modules/ReportsModule.tsx) | Refactored into a 45-line RBAC-guarded router dispatching to `ShiftTab`, `OlapTab`, `DailyStatsTab`, `AuditTab`, `ScheduleTab`, and `StaffAccountsTab`. |
| [`src/components/Modules/CommsModule.tsx`](../src/components/Modules/CommsModule.tsx) | Auto-marks shift chats read (`markShiftChatRead`), null-safe inbox message preview, RBAC-gated inbox conversion (`floor`/`delivery`) and WhatsApp settings/log (`canViewFinancials \|\| canManageAccounts`), `<` low-stock parity, alert source search. |
| [`src/components/Modules/DeliveryModule.tsx`](../src/components/Modules/DeliveryModule.tsx) | Active-zone enforcement + `minOrder` validation on new deliveries, `canCancelOrder` gating, `canManageLogistics` gating for courier/zone switches, live active courier order count, phone/courier/zone search filtering. |
| [`src/components/Modules/GuestsModule.tsx`](../src/components/Modules/GuestsModule.tsx) | Added `canApplyDiscount` RBAC gating on discount creation/toggles, percent clamping (`1..100`), search filtering across all tabs, banquet phone field, dynamic `TODAY_DISPLAY` dates, and segment-ID binding for campaigns. |
| [`src/components/Modules/KitchenModule.tsx`](../src/components/Modules/KitchenModule.tsx) | Hard-locks `bakery_cook` to `pastry` KDS tickets and read-only printer/hardware switches (`canManageStations = canEditStop && !isBakeryCook`), adds dish-name KDS search, case-insensitive stop-list code search, and finite-integer limit parsing. |
| [`src/components/Modules/MenuDirectoryModule.tsx`](../src/components/Modules/MenuDirectoryModule.tsx) | Added bilingual description `(RU)` / `(КЫР)` inputs, preserves Kyrgyz `printName`/`flagNote` on edit, non-negative price validation, interactive multi-dish checkbox picker for Combo sets, `canEditStop` gating on online menu stop-list button, and search filters on Modifiers, Combos, and Price Schedules. |
| [`src/components/Modules/OperationsModule.tsx`](../src/components/Modules/OperationsModule.tsx) | Updated calendar to **December 2026** (31 days, Dec 1 = Tuesday, today = 15), added `canManageOps` RBAC gating for automation/integrations/SOP creation, uses `currentStaff.name` + `TODAY_DISPLAY` on new SOPs, and adds search filtering across calendar/rules/integrations/SOPs. |

*(Additionally, `dist/index.html` and hashed bundle assets in `dist/assets/` were rebuilt for the production bundle.)*

---

## 3. Feature Documentation

### 3.1 Guest & Table Split, Merge, Multi-Order & Floor Table Management

#### Table CRUD & Automatic Reconciliation (`FloorModule.tsx`, `FloorManageTablesTab.tsx`, `RestaurantContext.tsx`)
- **New Floor Tab — `Управление столами` (`manage_tables`)**: Lists all hall tables with zone (`main` / `terrace_vip`), seat count, shape (`square` / `round` / `wide`), status, and active order summaries.
- **Permission-Gated CRUD (`canManageTables`)**:
  - `addTable`: Creates a table with auto-computed fallback `x`/`y` coordinates (or clamped `x ∈ [8, 92]`, `y ∈ [10, 90]` from the form) and logs an audit event (`table`).
  - `updateTable`: Edits table number, zone, seats, shape, and map coordinates. Renaming a table automatically propagates `tableNumber` to all active orders on that table.
  - `deleteTable`: Blocked if the table has any active orders or any `confirmed` reservations; otherwise removes the table and logs an audit event.
- **Multi-Order Tables**: `openTableOrder(tableId, { forceNewOrder: true })` lets staff open an additional order (`Доп. заказ на этот стол`) on an already occupied table. Table cards/nodes display `N зак.`, combined unpaid totals, and previously paid amounts.
- **Automatic Table Reconciliation (`reconcileTablesWithOrders`)**: Runs whenever `orders` changes, setting every table with active orders to `'precheck'` (if any order on it has `precheckRequested`) or `'occupied'`, summing `guestsCount`, and automatically returning tables with zero active orders to `'free'` (clearing `waiter`, `guestCount`, `openedAt`, and `activeOrderId`).

#### Merging Orders Into One Table (`MergeOrdersModal.tsx`, `mergeOrdersToTable`)
- Accessible from **Floor** (toolbar, table inspector, `Управление столами`) and **POS** (`Терминал` toolbar, `Все заказы`).
- Select at least 2 active orders (or 1 order targeting a table that already holds another order) and choose a destination table.
- **Behavior**:
  - Preserves a base order (preferring an order already on the target table) and folds all donor orders' `items` and `paidHistory` into it.
  - Stamps every donated item with `originTableNumber` and `originOrderNumber` (rendered as `с Стола X` pills in POS and quick-select buttons in the Split modal) and populates `mergedFromTables` on the merged ticket.
  - Sums `guestsCount` (floored at `targetTable.seats`), resets `precheckRequested: false`, removes donor orders, and retargets all active (`status !== 'served'`) `KitchenTicket` rows from donor order numbers to the merged order number and destination table label.
  - Records both an order `eventLog` entry and a system `AuditEvent` (`table`).

#### Splitting Orders & Guest-by-Guest Partial Payment (`PosActionModals.tsx`, `splitOrderIntoNewTicket`, `payOrderPartial`)
The wide **Split Modal** (`Сплит заказа`) offers two tabs plus quick-selection chips by guest seat (`Гость 1`, `Гость 2`, …) and by merge origin (`Со стола X`):

1. **Tab 1 — `Оплатить по гостям / блюдам` (`pay_guest`)**:
   - Choose exact per-item quantities and a check label (`splitGuestLabel`, e.g. `Гость 1` or `Со стола 4`).
   - Uses `calcItemsTotals` so order-level percentage discounts/surcharges apply identically to partial settlements.
   - Hands off to the standard 3-mode Payment Modal (`single` / `split` / `house_comp`) via `PartialPayContext`.
   - `payOrderPartial` calls unified `settleOrderItems`:
     - If selected quantities cover only part of the order, creates a partial `ClosedCheck` (`isPartialSplit: true`, `splitGuestLabel`), deducts TechCard ingredients for the paid items immediately, appends a `PaidSubCheckRecord` to `order.paidHistory`, decrements paid quantities from `order.items`, and keeps the remaining order open.
     - If selected quantities cover 100% of remaining items, automatically closes the entire order (`isPartial = false`) and attaches `previousPaidItems` / `previousPaidTotal` onto the final check.
   - Active orders with partial payments display a green/highlighted **«Свод уже оплаченных блюд по столу»** banner (`.paid-summary-box`) listing each paid sub-check, cashier, dishes, and amount, plus a `✓` indicator on the POS order switcher pill.

2. **Tab 2 — `Разделить заказ в 1 или другой стол` (`split_order`)**:
   - Splits selected item quantities into a brand-new `OrderTicket` (`ЗК-xxxx` if table-bound, `ФЧ-xxx` if fast check) either on the same table (`Оставить на том же столе (второй заказ)`) or moved to any other table.
   - Requires leaving at least 1 item quantity in the source order (`isAllSelectedForSplit` guard).
   - Preserves `createdBy`, `discountId`, `isHouseComp`, `guestOrigin`, `foreignCurrency`, and stamps moved items with `originTableNumber` / `originOrderNumber`.

#### Live Item & Order Editing (`PosModule.tsx`, `PosActionModals.tsx`)
- **Edit Dish Modal (`editOrderItem`)**: Edits quantity, unit price, guest seat (`Г1`..`Г12`), course (`1`/`2`/`3`), and kitchen note.
  - For items already `sentToKitchen`, changing quantity or unit price requires `currentStaff.permissions.canEditSentItems`; otherwise those inputs are disabled while seat, course, and note remain editable in the modal. *(Note: `editOrderItem` in `RestaurantContext` gates the entire action on `canEditSentItems` if `sentToKitchen` is true — see Section 8.)*
  - Validates against dish `remainingLimit`, adjusts dish limits by `-qtyDiff`, stamps `editedAt` / `editedBy`, and logs a `'dish'` audit event.
- **Edit Order Details Modal (`updateOrderDetails`)**: Reassigns responsible waiter (from active staff), updates `guestsCount`, and edits `tableNote`.
- **Table-Grouped POS Views**: Both `PosAllOrdersTab` (`Все заказы`) and `PosClosedChecksTab` (`Закрытые чеки`) group records into `.table-group-card` sections sorted naturally by table number (with `Быстрые чеки` grouped separately).

---

### 3.2 Deep Closed Checks, Food Cost & Receipt Enhancements

#### Unified Settlement Engine (`settleOrderItems` in `RestaurantContext.tsx`)
Both `payAndCloseOrder` and `payOrderPartial` route through `settleOrderItems`, which enforces:
1. **Open Shift Guard**: Rejects payment if `cashShift.status !== 'open'`.
2. **Payment Integrity Validation**: Rejects `NaN`/negative splits and requires `Math.abs(paySum - finalTotal) <= 1` (when `finalTotal > 0` and not house comp).
3. **Pure TechCard Deduction (`computeIngredientDeductions`)**: Computes `nextIngredients`, `CheckIngredientUsage[]` (`ingredientBreakdown`), `StockMovement[]`, `totalFoodCost`, and `lowAlerts` before state updates.
4. **Per-Line Margin Attribution**: Builds `CheckLineSnapshot[]` with `unitPrice`, `guestSeat`, `modifiersText`, `note`, `foodCost`, and `grossProfit` (allocating discounts/surcharges proportionally via `lineTotal * finalTotal / subtotal`).
5. **Operator Attribution & Staff Stats**: Records `createdBy`, `closedBy`, `openedAt`, `closedAt`, and `eventLog`; increments `checksClosed` and `salesTotal` on `currentStaff.id`, and increments `ordersServed` on `order.createdById` once the order closes completely.
6. **Automatic Archiving, Stock Doc, WhatsApp & Audit**: Persists to `archivedChecks` (`localStorage`), optionally downloads `.txt`, writes a conducted `check_deduction` (`СЧ-xxxx`) `StockDocument`, triggers low-stock alerts + WhatsApp (`whatsappAutoNotify.lowStock`), triggers house-comp WhatsApp (`whatsappAutoNotify.houseComp`), logs an `AuditEvent` (`check`), and plays the print chime.

#### Deep Closed Check Inspector (`PosCheckModals.tsx`)
Clicking **«Детали»** on any row in `POS → Закрытые чеки` opens a wide modal displaying:
- **Responsibility & Timing Card**: Table, order number, date, `openedAt → closedAt`, `createdBy`, `closedBy`, refund badge, and partial-split guest label.
- **Financials Card**: Total, discount, surcharge, payment split pills, plus (gated by `canViewFinancials`) **Food Cost** and **Gross Profit**.
- **Line Items Table**: Dish name, modifiers, notes, guest seat, quantity, line total, plus (gated by `canViewFinancials`) per-line `Food Cost` and `Прибыль`.
- **Previously Paid Summary Box**: Shown on final table checks when earlier partial guest checks existed (`previousPaidItems` / `previousPaidTotal`).
- **Ingredient Deduction Breakdown Table**: Exact ingredients deducted for this check (`ingredientBreakdown`: ingredient, dish, warehouse, `-qtyUsed`, cost, `stockAfter`).
- **Order Event Log**: Chronological timeline from opening through kitchen dispatch, edits/splits/merges, to closing.

#### Enhanced Thermal Receipt Format (`formatReceiptText` in `posHardware.ts`)
Upgraded 40-character receipts now include:
- Date + open-to-close timestamps (`Время: 14:20 → 14:55`)
- Both `Создал` (`createdBy`) and `Закрыл` (`closedBy`)
- Partial split guest label (`Гость (сплит): ...`)
- Per-item guest seat tag `[Г1]`, modifiers (`+ ...`), and note (`"..."`)
- `РАНЬШЕ ОПЛАЧЕНО ПО СТОЛУ` section listing previously paid items and total
- Surcharge line (`Надбавка: +...`) alongside discounts
- Food Cost & gross margin line (`ТТК (себест.): ... | Маржа: ...`)

---

### 3.3 Accounts, PIN Authentication & 6-Role / 14-Permission RBAC

#### Authentication & Registration Modal (`AccountAuthModal.tsx`)
Clicking the active user chip in `AppShell` opens `AccountAuthModal` with two tabs:
- **Вход (PIN)** (`login`):
  - Text input for login/name + numeric 4–6 digit PIN input (`loginWithPin`) with error feedback for missing account, `pending` status, `blocked` status, or wrong PIN.
  - Shared Bakery Pair switcher (`activeBakeryOperator`) when logged in as `bakery_cook`.
  - Quick Account Directory showing all active accounts (`@login`, role badge, active status; clicking pre-fills the login field; PIN hint is only shown if `currentStaff.permissions.canManageAccounts` or for the user's own account).
- **Регистрация** (`register`):
  - Creates a new account (`registerAccount`) with ФИО, login, role, 4–6 digit PIN, and optional comma-separated `sharedPairNames` for `bakery_cook`.
  - **Self-Registration vs. Admin Creation**: Users without `canManageAccounts` cannot self-register as `owner` or `admin`, and their account is created with `accountStatus: 'pending'` until approved. Admins/Owners (`canManageAccounts`) can choose immediate activation (`activateImmediately`, default `true`) and optionally switch into the new account directly.

#### Account Management (`Reports → Персонал и аккаунты`, `StaffAccountsTab.tsx`)
- Filter bar: `Все`, `Активные`, `На проверке (N)`, `Заблокированные` (with pending badge counter in toolbar).
- Full management actions (gated by `canManageAccounts`):
  - Approve `pending` accounts (`active`), block/unblock accounts, change roles (`updateStaffRole`, resets permissions to `ROLE_DEFAULT_PERMISSIONS[roleKey]` and syncs `weeklyShifts`), reset PIN (`resetStaffPin`), toggle `onShift`, and toggle any of the **14** individual permissions.
  - **Owner & Last-Admin Protection**: Only an `owner` can modify an `owner` account's role, status, PIN, or permissions, or assign the `owner` role. Blocking, demoting, or stripping `canManageAccounts` from the last active account admin is prevented (`hasOtherActiveAccountAdmin`), and self-demotion/self-blocking is blocked.
- Accounts and active session persist across reloads in `localStorage` under `rcrm_accounts_v2` and `rcrm_active_account_v2`.

#### 6-Role Module Access Matrix (`src/utils/permissions.ts`)

| Role (`StaffRoleKey`) | Bilingual Name | Allowed Modules (`ROLE_ALLOWED_MODULES`) |
| --- | --- | --- |
| `owner` | Владелец / Ээси | **All 8 modules** |
| `admin` | Админ / Управляющий | **All 8 modules** |
| `cashier` | Кассир / Кассир | `floor`, `pos`, `delivery`, `comms`, `inventory`, `guests`, `reports` |
| `head_chef` | Шеф-повар / Баш ашпозчу | `floor`, `pos`, `kitchen`, `menu`, `inventory`, `operations`, `reports` |
| `waiter` | Официант / Официант | `floor`, `pos`, `kitchen`, `delivery`, `comms` |
| `bakery_cook` | Повар выпечки (2 чел.) | `kitchen`, `inventory`, `comms`, `operations` |

#### 14-Permission Default Matrix (`ROLE_DEFAULT_PERMISSIONS` in `src/utils/posHardware.ts`)

| Permission | `owner` | `admin` | `cashier` | `head_chef` | `waiter` | `bakery_cook` |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `canViewFinancials` *(new)* | ✓ | ✓ | ✓ | — | — | — |
| `canManageExpenses` *(new)* | ✓ | ✓ | ✓ | — | — | — |
| `canCloseShift` | ✓ | ✓ | ✓ | — | — | — |
| `canVoidCheck` | ✓ | ✓ | ✓ | — | — | — |
| `canApplyDiscount` | ✓ | ✓ | ✓ | — | — | — |
| `canCancelOrder` *(new)* | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| `canEditSentItems` *(new)* | ✓ | ✓ | — | ✓ | — | — |
| `canManageTables` *(new)* | ✓ | ✓ | — | — | — | — |
| `canUseHouseComp` | ✓ | ✓ | ✓ | — | — | — |
| `canEditStopList` | ✓ | ✓ | — | ✓ | — | ✓ |
| `canViewFlaggedDishes` | ✓ | ✓ | — | ✓ | — | — |
| `canManageOnlineMenu` | ✓ | ✓ | — | ✓ | — | — |
| `canManageInventory` | ✓ | ✓ | — | ✓ | — | ✓ |
| `canManageAccounts` *(new)* | ✓ | ✓ | — | — | — | — |

---

### 3.4 Inventory Cashflow, Expenses & Stock Movement Ledger

#### New Tab: `Inventory → Приход / Уход и Расходы` (`CashflowTab.tsx`)
- **Date Filter**: `Все даты` plus every unique date from `stockMovements` and `expenses` sorted newest-first (`compareDateDesc`).
- **4 KPI Cards**:
  1. `Приход товара (+)` — sum of non-transfer inbound `StockMovement` cost & count.
  2. `Уход по чекам (−)` — sum of `check_deduction` movement cost & count.
  3. `Порча / списания` — sum of `writeoff` movement cost & count.
  4. `Потрачено денег (итого)` *(shown if `canViewFinancials || canManageExpenses`)* — total `ExpenseEntry` spend & payment count.
- **Expense Breakdown & Ledger** *(visible when `canViewFinancials || canManageExpenses`; create/delete gated by `canManageExpenses`)*:
  - Horizontal share bars across **8 categories** (`ExpenseCategory`): `procurement` (Закуп продуктов), `bar_supply` (Закуп бара), `bakery_supply` (Закуп выпечки), `salary` (Зарплата и авансы), `rent_utilities` (Аренда и коммуналка), `equipment` (Оборудование и ремонт), `marketing` (Маркетинг и реклама), `other` (Прочие расходы).
  - Supports payment methods `cash`, `card`, and `transfer`.
  - **Cash Drawer Linking**: Creating a `cash` expense via `addExpenseEntry` automatically records a matching `'out'` `CashDrawerOp` with `linkedExpenseId`. Deleting an expense via `deleteExpenseEntry` automatically removes its linked `CashDrawerOp`.
- **Automatic Receipt-to-Expense Linking (`adjustIngredientStock`, `WarehousesTab.tsx`)**:
  - Recording a `receipt` stock adjustment now accepts optional `supplierName` and `paymentMethod` (`cash` / `card` / `transfer`).
  - Automatically maps the warehouse zone to an expense category (`bar → bar_supply`, `bakery → bakery_supply`, `kitchen`/`cold → procurement`), creates a linked `ExpenseEntry` (`linkedStockDocId`), and inserts a `cashOps` cash-out entry if paid in cash.
- **Stock Movement Ledger**:
  - Filterable by direction (`Все`, `Приход (+)`, `Уход (−)`), warehouse zone (`kitchen`, `bar`, `bakery`, `cold`), date, and search query (ingredient, supplier, check number, dish name, or actor).
  - Shows exact `stockBefore (Δ) → stockAfter`, cost, source (check + dish, supplier, or note), and responsible staff member.
  - Populated by check deductions (`settleOrderItems`), cancellation write-offs (`cancelOrder`), manual adjustments (`adjustIngredientStock`), and paired `in`/`out` rows on inter-warehouse transfers (`transferIngredientWarehouse`).

---

### 3.5 Daily P&L, Per-Dish Analytics & Audit Log

#### New Tab: `Reports → Ежедневная и по блюдам` (`DailyStatsTab.tsx`)
Gated by `canViewFinancials`.
- **Date Filter**: `Все дни` or click any date pill or table row to drill into a single day.
- **4 Period KPI Cards**:
  1. `Оплаченная выручка` (non-refunded, non-comp check totals)
  2. `Себестоимость (Food Cost)` (and `%` of revenue)
  3. `Операц. расходы (OpEx)` (excludes stock procurement categories `procurement`, `bar_supply`, `bakery_supply` to avoid double-counting against Food Cost; displays procurement total and house-comp count in subtext)
  4. `Чистая прибыль` = `Revenue − Food Cost − OpEx`
- **Daily P&L Table**: Date, paid check count, House Comp count & nominal value, Revenue, Food Cost, OpEx, Procurement (informational), and Net Profit (green/red `.movement-in`/`.movement-out`).
- **Per-Dish Statistics Table**: Aggregates every non-refunded check's `itemsSnapshot` (scaling revenue by check discount/surcharge factor) to show Paid qty, House Comp qty, Revenue, Food Cost, Profit & Margin %, and check count.
- **Dish Ingredient Consumption Modal**: Clicking **«Ингредиенты»** opens a modal showing actual recorded ingredient deductions from `ClosedCheck.ingredientBreakdown` (matched by dish name) with fallback to theoretical `TechCard` calculation (`grossQty × totalPortions`).

#### New Tab: `Reports → Журнал операций` (`AuditTab.tsx`)
Gated by `canViewFinancials || canManageAccounts`.
- Filterable by **7 categories** (`check`, `order`, `dish`, `table`, `stock`, `expense`, `account`), date pills, and global search query (actor, target, action, details).
- Automatically recorded by `logAudit` across login, account creation/role/status/PIN/permission edits, table CRUD/transfer/merge/precheck, order open/edit/split/cancel, dish item edits/removals, check settlement/partial pay/void, stock adjustments/transfers, and expense add/delete.

#### Updated OLAP & Shift Tabs (`OlapTab.tsx`, `ShiftTab.tsx`)
- **OLAP (`OlapTab.tsx`)**: Gated by `canViewFinancials`. Scales category and dish revenues by `chk.total / chk.subtotal` so discounts/surcharges are reflected accurately, and computes true **cumulative revenue contribution ABC ranking** (`A` ≤ 80%, `B` ≤ 95%, `C` > 95%).
- **Shift (`ShiftTab.tsx`)**: Gated by `canCloseShift || canViewFinancials`. Computes net shift revenue (`grossRev − refundsTotal`) and `paidChecksCount` (`checksCount − compChecksCount`), adds a Z-report confirmation modal (`zConfirmOpen`), and filters cash drawer operations by search query.

---

## 4. Utility Modules & Local Storage Persistence

### 4.1 Pure Utility Modules

| Module | Exports | Purpose |
| --- | --- | --- |
| [`src/utils/dateTime.ts`](../src/utils/dateTime.ts) | `TODAY_ISO` (`'2026-12-15'`), `TODAY_DISPLAY` (`'15.12.2026'`), `nextId`, `roundQty`, `nowHHMM`, `formatDisplayDate`, `toComparableIso`, `compareDateDesc` | Centralized date constants, monotonic+random ID generation, 3-decimal quantity rounding, and ISO/DD.MM.YYYY sorting. |
| [`src/utils/orderMath.ts`](../src/utils/orderMath.ts) | `getOrderItemUnitTotal`, `getOrderItemLineTotal`, `calcItemsTotals` | Single source of truth for item modifier pricing, discount/surcharge math, and house-comp zeroing across POS, Floor, Split, Merge, and Context. |
| [`src/utils/inventoryMath.ts`](../src/utils/inventoryMath.ts) | `computeIngredientDeductions` | Pure TechCard consumption calculator producing updated stock levels, check breakdown rows, movement records, total cost, and threshold-crossing low-stock alerts. |
| [`src/utils/permissions.ts`](../src/utils/permissions.ts) | `ROLE_ALLOWED_MODULES`, `isModuleAllowed`, `getFirstAllowedModule` | Module visibility and routing RBAC used by `App.tsx`, `AppShell.tsx`, `RestaurantContext.tsx`, and `CommsModule.tsx`. |

### 4.2 `localStorage` Keys (`src/utils/posHardware.ts`)

| Storage Key | Helpers | Stored Data |
| --- | --- | --- |
| `rcrm_accounts_v2` *(new)* | `loadStoredAccounts`, `saveStoredAccounts` | Full `StaffMember[]` array (sanitized and merged with `ROLE_DEFAULT_PERMISSIONS` on load). |
| `rcrm_active_account_v2` *(new)* | `loadActiveAccountId`, `saveActiveAccountId` | Active `currentStaffId` string. |
| `rcrm_receipt_archive_v1` | `loadArchivedReceipts`, `saveArchivedReceipts` | Archived `ClosedCheck[]` copies. |
| `rcrm_hardware_settings_v1` | `loadHardwareSettings`, `saveHardwareSettings` | `HardwareSettings` (mute, dual-copy, archive, auto-download, WhatsApp phone & toggles). |

---

## 5. Data Model & Context API Additions

### 5.1 New & Extended Types (`src/types/index.ts`)

| Type / Interface | Status | Key Fields / Values |
| --- | --- | --- |
| `OrderItem` | Extended | `originTableNumber?`, `originOrderNumber?`, `editedAt?`, `editedBy?` |
| `PaidSubCheckRecord` | **Added** | `{ checkId, checkNumber, paidAt, closedBy, guestLabel, payments, total, items }` |
| `OrderTicket` | Extended | `createdBy`, `createdById?`, `mergedFromTables?`, `tableNote?`, `paidHistory?`, `eventLog?` |
| `CheckLineSnapshot` | Extended | `unitPrice?`, `guestSeat?`, `modifiersText?`, `note?`, `foodCost?`, `grossProfit?` |
| `CheckIngredientUsage` | **Added** | `{ ingredientId, name, dishName?, warehouseId, qtyUsed, unit, unitCost, totalCost, stockAfter }` |
| `ClosedCheck` | Extended | `date`, `tableId?`, `tableNumber?`, `createdBy`, `closedBy`, `openedAt?`, `surchargeAmount?`, `isPartialSplit?`, `splitGuestLabel?`, `previousPaidTotal?`, `previousPaidItems?`, `foodCostTotal`, `grossProfit`, `ingredientBreakdown?`, `eventLog?` |
| `StockMovement` | **Added** | `{ id, date, time, direction: 'in' \| 'out' \| 'neutral', type, ingredientId, ingredientName, warehouseId, qtyDelta, unit, unitCost, totalCost, stockBefore, stockAfter, supplierName?, paymentMethod?, checkNumber?, dishName?, actorName, note? }` |
| `ExpenseCategory` | **Added** | `'procurement' \| 'bar_supply' \| 'bakery_supply' \| 'salary' \| 'rent_utilities' \| 'equipment' \| 'marketing' \| 'other'` |
| `ExpenseEntry` | **Added** | `{ id, date, time, category, title, amount, paymentMethod, supplierOrRecipient, linkedStockDocId?, actorName, note? }` |
| `AuditEventCategory` | **Added** | `'check' \| 'order' \| 'dish' \| 'table' \| 'stock' \| 'expense' \| 'account'` |
| `AuditEvent` | **Added** | `{ id, date, time, category, actorName, actorRole, targetLabel, action, details, amount? }` |
| `CashDrawerOp` | Extended | `linkedExpenseId?` |
| `StaffRoleKey` | Extended | Added `'owner' \| 'cashier'` (6 total) |
| `StaffPermissions` | Extended | Added `canCancelOrder`, `canEditSentItems`, `canManageTables`, `canManageExpenses`, `canManageAccounts`, `canViewFinancials` (14 total) |
| `StaffMember` | Extended | `login`, `accountStatus: 'active' \| 'pending' \| 'blocked'`, `registeredAt`, `lastLoginAt?`, `checksClosed?` |

### 5.2 New State & Actions (`src/store/RestaurantContext.tsx`)

- **New State**: `stockMovements: StockMovement[]`, `expenses: ExpenseEntry[]`, `auditEvents: AuditEvent[]`, plus persistent `staff` (`rcrm_accounts_v2`) and `currentStaffId` (`rcrm_active_account_v2`).
- **New / Upgraded Actions**:
  - **Auth & Accounts**: `loginWithPin(loginOrId, pin)`, `registerAccount(input)`, `updateAccountStatus(staffId, status)`, `updateStaffRole(staffId, roleKey)`, `resetStaffPin(staffId, newPin)`, `switchStaff(staffId, memberOverride?)`.
  - **Tables & Orders**: `addTable`, `updateTable`, `deleteTable`, `openTableOrder(tableId, { forceNewOrder?, ... })`, `editOrderItem`, `updateOrderDetails`, `mergeOrdersToTable(sourceOrderIds, targetTableId)`, `splitOrderIntoNewTicket(orderId, itemSplits, targetTableId?)`, `payOrderPartial(orderId, itemSelections, payments, opts?)`, `payAndCloseOrder` (routed via `settleOrderItems`), `voidClosedCheck` (updated to guard open shift, log cash-out drawer op on cash refund, reverse shift comp/foreign stats, decrement staff stats, and write audit).
  - **Comms**: `markShiftChatRead(channelId)`.
  - **Inventory & Expenses**: `adjustIngredientStock` (now accepts `supplierName` & `paymentMethod`, writes `StockMovement`, auto-creates `ExpenseEntry` + cash `CashDrawerOp` on receipts), `transferIngredientWarehouse` (writes paired `in`/`out` `StockMovement`s), `addExpenseEntry`, `deleteExpenseEntry`.
- **Sequential Numbering Refs**: Monotonic refs (`dineOrderSeqRef`, `fastOrderSeqRef`, `checkSeqRef`, `docSeqRef`, `dlvSeqRef`) initialized via `extractMaxNum(...)` prevent duplicate order/check/document numbers after deletions.

---

## 6. Audit Fixes & Quality Improvements

1. **Modal Stacking, Portal & Scroll Lock (`Modal.tsx`)**: Portals modals to `document.body`, maintains `openModalStack` so `Escape` closes only the topmost modal (e.g., Receipt modal stacked above Deep Check Inspector), uses reference-counted `document.body.style.overflow = 'hidden'`, prevents accidental backdrop close when dragging text out of an input (`backdropMouseDownRef`), and exposes `aria-labelledby`.
2. **Web Audio Leak Fix (`posHardware.ts`)**: Reuses a single lazy `sharedAudioCtx` instead of allocating and closing a new `AudioContext` on every chime.
3. **Toast Accessibility (`Toast.tsx`)**: Always keeps the `aria-live="polite"` region mounted with `role="status"` toast nodes and cleans up toast timers on provider unmount.
4. **PWA Install Guard (`usePwaInstall.ts`)**: Adds `promptingRef` re-entrancy lock and `try/catch/finally` around `deferredPrompt.prompt()`.
5. **Cross-Module RBAC & Search Hardening**:
   - `App.tsx` renders via `effectiveModule` fallback.
   - `AppShell.tsx` locks scroll on mobile More sheet, backfills mobile bottom nav up to 4 allowed modules, and gates Shift chip clicks to roles with `reports` access.
   - `CommsModule`, `DeliveryModule`, `GuestsModule`, `KitchenModule`, `MenuDirectoryModule`, and `OperationsModule` add RBAC button/switch guards, input validation (`minOrder`, positive numbers, `1..100%` discounts), and full search query filtering across all tabs.
   - `OperationsModule` calendar fixed to **December 2026** (31 days, Dec 1 = Tuesday, today = 15) aligned with `TODAY_ISO = '2026-12-15'`.
6. **Number & Translation Safety (`translations.ts`)**: `tx()` safely handles `null`/`undefined`; `formatSom()` guards non-finite values and normalizes `-0` to `0 сом`.
7. **Low-Stock WhatsApp & Shift Check Count Fixes**: Wires `whatsappAutoNotify.lowStock` in both `settleOrderItems` and `maybeRaiseLowStockAlert`, aligns `CommsModule` low-stock threshold to `< minStock`, and subtracts `compChecksCount` when displaying paid check count in `ShiftTab`.

---

## 7. Seed Data Updates (`src/data/mockData.ts`)

- **Dates Unified to `15.12.2026` (`2026-12-15`)**: Reservations, stock documents, guests, campaigns, banquets, events, SOPs, and absences updated to December 2026.
- **Orders**: `SEED_ORDERS` populated with `createdBy`, `createdById`, `eventLog`, and a pre-seeded `paidHistory` partial check (`Ч-04218`, 560 сом) on `ord1` (Table 2).
- **Closed Checks**: Expanded to **6** checks (`chk1`–`chk6`) spanning `2026-12-14` and `2026-12-15`, complete with `foodCostTotal`, `grossProfit`, per-line `foodCost`/`grossProfit`, `ingredientBreakdown`, and `eventLog` (including `chk4` House Comp `0 сом` and `chk5` partial split `Гость 1`).
- **New Seed Datasets**: `SEED_STOCK_MOVEMENTS` (8 records), `SEED_EXPENSES` (7 records across procurement, bar, bakery, salary, rent/utilities, marketing), and `SEED_AUDIT_EVENTS` (7 records across all categories).
- **Staff Accounts (9 total)**: Added `st_owner` (`Тимур Жумабаев`, `@owner`, PIN `0001`), `st_cashier` (`Эльмира Токтогулова`, `@elmira_cash`, PIN `3303`), and `st_pending` (`Нурлан Сыдыков`, `@nurlan_new`, PIN `7707`, `accountStatus: 'pending'`); assigned logins, statuses, and `ROLE_DEFAULT_PERMISSIONS` to all 9 accounts.

---

## 8. Experimental Status & Known Caveats

1. **Sent-Item Modal vs. Context Permission Check (`PosActionModals.tsx` vs. `RestaurantContext.tsx`)**: In the Edit Dish modal, users without `canEditSentItems` see qty/price disabled and are told they can still change guest seat, course, and note; however, `editOrderItem` in `RestaurantContext.tsx` checks `if (oldItem.sentToKitchen && !requirePerm('canEditSentItems')) return;` at the top of the function, so submitting the modal for a sent item is blocked for waiters (seat reassignment still works via the inline ticket dropdown `moveOrderItemToGuest`).
2. **`head_chef` Access to `Reports` Module**: `ROLE_ALLOWED_MODULES.head_chef` includes `'reports'`, allowing the sidebar link to appear, but `head_chef` defaults to `canCloseShift: false`, `canViewFinancials: false`, and `canManageAccounts: false`, so opening Reports renders the `ShieldAlert` restriction card unless an admin grants one of those permissions.
3. **`voidClosedCheck` Does Not Restore Stock**: Voiding a closed check marks it refunded, logs a cash-out drawer op for cash tenders, reverses shift comp/foreign counters, and decrements `closedBy` staff totals (matched by display name `s.name === chk.closedBy`), but does **not** reverse the `StockMovement` or `ingredients` quantities deducted at checkout.
4. **Partial `localStorage` Persistence**: Only staff accounts (`rcrm_accounts_v2`), active account ID (`rcrm_active_account_v2`), archived receipts (`rcrm_receipt_archive_v1`), and hardware settings (`rcrm_hardware_settings_v1`) persist in `localStorage`. Operational entities (orders, tables, checks, stock movements, expenses, audit log) reset to `mockData.ts` on full page reload.
5. **Unwired `flaggedDish` WhatsApp Auto-Notify**: `whatsappAutoNotify.shiftClose`, `houseComp`, and `lowStock` are wired to `dispatchWhatsApp`, whereas `flaggedDish` toggle in `HardwareSettings` is still not invoked inside `toggleDishFlagged`.
6. **Client-Side PIN Security & Admin Quick-Switch**: PINs are stored in plaintext in `localStorage` and exposed in the UI for `canManageAccounts` users (and admins can one-click switch accounts in `StaffAccountsTab` via `switchStaff` without re-entering PINs), consistent with a frontend-only prototype.
7. **Dish Ingredient Stats Matching by Russian Name**: In `DailyStatsTab`, actual per-dish ingredient consumption matches `ClosedCheck.ingredientBreakdown` rows by `tx(ing.dishName, 'ru')` (falling back to `TechCard` calculation if no breakdown rows match).
8. **`addStaffMember` Owner Guard Relies on UI**: `StaffAccountsTab` blocks non-owners from creating `owner` accounts in the form handler and `<option disabled>`, while `RestaurantContext.addStaffMember` only checks `canManageAccounts` rather than `currentStaff.roleKey === 'owner'` (unlike `updateStaffRole` / `updateAccountStatus` / `resetStaffPin`, which enforce it in Context as well).
