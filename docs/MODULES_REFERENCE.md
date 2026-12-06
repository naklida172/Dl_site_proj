# Modules Reference (All 10 Modules & 37 Sub-Tabs)

| Field | Value |
| --- | --- |
| **Document Type** | Reference (Diátaxis) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | Engineers, QA, Product Owners, Restaurant Managers |
| **Status** | Active |

---

## 1. Master Module Inventory

All 10 modules are declared in `RESTAURANT_MODULES` (`src/i18n/translations.ts`) and rendered inside `ActiveRestaurantView` (`src/App.tsx`). Live badge counters are computed by `getModuleCount()` in `src/components/Layout/AppShell.tsx`.

| # | ID | Component | Group | Mobile Nav Location | Badge Count Rule | Sub-Tabs (Count) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `floor` | `FloorModule.tsx` | `front` | Bottom Tab 1 (`Зал`) | Tables with `occupied` or `precheck` | `main`, `terrace_vip`, `reservations`, `booking_widget` (4) |
| 2 | `pos` | `PosModule.tsx` | `front` | Bottom Tab 2 (`Касса`) | Active `orders.length` | `terminal`, `all_orders`, `closed_checks` (3) |
| 3 | `kitchen` | `KitchenModule.tsx` | `front` | Bottom Tab 3 (`Кухня`) | `kitchenTickets` where `status !== 'served'` | `kds`, `stations`, `stoplist` (3) |
| 4 | `delivery` | `DeliveryModule.tsx` | `front` | Bottom Tab 4 (`Доставка`) | `deliveryOrders` where `status !== 'delivered'` | `orders`, `couriers`, `zones` (3) |
| 5 | `comms` | `CommsModule.tsx` | `front` | More Sheet (`Чат`) | Unread shift chat msgs + `'new'` inbox threads | `shift_chat`, `inbox`, `alerts` (3) |
| 6 | `menu` | `MenuDirectoryModule.tsx` | `back` | More Sheet (`Меню`) | Total `dishes.length` | `dishes`, `modifiers`, `combos`, `prices` (4) |
| 7 | `inventory` | `InventoryModule.tsx` | `back` | More Sheet (`Склад`) | Ingredients where `inStock < minStock` (or hidden) | `techcards`, `stocks`, `docs`, `suppliers` (4) |
| 8 | `guests` | `GuestsModule.tsx` | `back` | More Sheet (`Гости`) | Total `guests.length` | `guests_list`, `discounts`, `marketing`, `banquets`, `reviews` (5) |
| 9 | `operations` | `OperationsModule.tsx` | `back` | More Sheet (`Операции`) | Incomplete `checklists` (or hidden) | `checklists`, `calendar`, `automation`, `sops` (4) |
| 10 | `reports` | `ReportsModule.tsx` | `back` | More Sheet (`Отчёты`) | `undefined` (no badge) | `shift`, `olap`, `staff`, `schedule` (4) |

> **More Tab Badge:** On mobile (`<= 768px`), the 5th bottom tab (**Ещё / Дагы**) displays the sum of `getModuleCount('comms')` and unread `alerts`.

---

## 2. Front-of-House Modules

### 2.1 `floor` — План зала (`src/components/Modules/FloorModule.tsx`)
- **Sub-Tabs**:
  - `main`: Main dining hall tables (`zone === 'main'`, 8 tables in seed).
  - `terrace_vip`: Terrace & VIP tables (`zone === 'terrace_vip'`, 4 tables in seed).
  - `reservations`: Table reservation log with status filters via top search, new reservation modal, and one-click `"Посадить"` (`seatReservation`).
  - `booking_widget`: Embeddable guest-facing online reservation form that automatically picks the first `'free'` table in the selected `HallZoneId`.
- **Interactive Features**:
  - Filter tables by status (`all`, `free`, `occupied`, `reserved`, `precheck`) and search by table number or waiter name.
  - Double-clicking a table on desktop or clicking `"Открыть заказ"` / `"Перейти к заказу"` opens/focuses its `OrderTicket` and switches to `('pos', 'terminal')`.
  - `"Забронировать стол"` modal pre-selects the inspected table and updates `'free'` tables to `'reserved'`.
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: `.floor-layout` (dot-grid `.floor-canvas` on left, table inspector card on right).
  - *Mobile*: Defaults to 2-column `.floor-cards-grid` (`Список`) with a toggle to horizontal-scrollable `.floor-canvas-scroll` (`Карта`). Tapping any table opens the Table Inspector inside a bottom-sheet `Modal`. `reservations` switches from `.data-table` to `.mobile-record-list` cards with clickable `tel:` links.

### 2.2 `pos` — Касса и Заказы (`src/components/Modules/PosModule.tsx`)
- **Sub-Tabs**:
  - `terminal`: Active POS order builder & touch dish grid.
  - `all_orders`: Consolidated list of all active dine-in and fast-check orders with kitchen/precheck status and `"Открыть"` navigation back to `terminal`.
  - `closed_checks`: Archive of fiscal closed checks showing split payments and `"Возврат"` (`voidClosedCheck`) refund action.
- **Interactive Features**:
  - Top order switcher strip + `"Быстрый заказ"` (`createFastOrder`).
  - Guest seat selector (`Г1`–`Г8`) and course selector (`1`, `2`, `Десерт`).
  - **Automatic Modifier Modal**: Clicking a dish with `modifierGroupIds.length > 0` opens a modal pre-selecting required defaults, enforcing `maxSelect`, and capturing kitchen notes; dishes without modifiers add immediately.
  - Adding a dish with `remainingLimit !== undefined` decrements its counter and sets `stopListed: true` at `0`.
  - Ticket operations: item quantity `+/-`, reassign item to another guest seat, delete item, transfer order to a free table (`transferOrderToTable`), split-by-guests preview modal, apply active `DiscountRule`, send unsent items to kitchen (`sendOrderToKitchen`), request precheck (`requestPrecheck`), and checkout (`payAndCloseOrder` supporting `cash` with change calculation, `card`, `qr`, `bonus`).
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: 2-pane `.pos-layout` (`420px` ticket on left, category filter + dish grid on right).
  - *Mobile*: Order switcher uses `.hscroll-strip`; `terminal` switches between `Меню` and `Заказ (count) · total` tabs (`.pos-mobile-tabs`) with a compact context bar (`Г1..Гn`, course, transfer/split) and a sticky bottom summary bar (`.pos-mobile-sticky-bar`) jumping to the ticket. `all_orders` and `closed_checks` render as `.mobile-record-list` cards.

### 2.3 `kitchen` — Кухня (KDS) (`src/components/Modules/KitchenModule.tsx`)
- **Sub-Tabs**:
  - `kds`: Live Kitchen Display System grid of tickets (`status !== 'served'`) filterable by `PrintStationId` (`hot`, `cold`, `grill`, `bar`, `pastry`) and search query. Action button advances `new → cooking → ready → served`.
  - `stations`: Service-print station cards showing primary/backup printer names, printed counter, and online/offline backup failover toggle (`togglePrintStation`).
  - `stoplist`: Portion limit numeric editor (`∞` reset button) and stop-list switch (`toggleDishStopList`) per dish.
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: Wrapped station pills, multi-column `.kds-grid` / `.cards-grid`, `.data-table` for stop-list.
  - *Mobile*: Horizontal `.hscroll-strip` station filter, single-column ticket/station cards, and `.mobile-record-list` cards for stop-list controls.

### 2.4 `delivery` — Доставка (`src/components/Modules/DeliveryModule.tsx`)
- **Sub-Tabs**:
  - `orders`: Active/completed delivery cards filtered by status (`all`, `accepted`, `cooking`, `on_way`, `delivered`) and search (order number, client, address), `"Новый заказ доставки"` modal, inline courier dropdown (`assignCourier`), and `"Далее"` status progression (`advanceDeliveryOrder`).
  - `couriers`: Courier cards with vehicle type, phone, active order count, and availability toggle (`toggleCourierAvail`).
  - `zones`: Delivery zone configuration (`minOrder`, `fee`, `avgEta`, active switch).
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: `.cards-grid` for orders & couriers; `.data-table` for `zones`.
  - *Mobile*: Single-column cards with touch-height selects (`34px+`) and `.mobile-record-list` cards for `zones`.

### 2.5 `comms` — Чат и обращения (`src/components/Modules/CommsModule.tsx`)
- **Sub-Tabs**:
  - `shift_chat`: Internal team channels (`Весь зал и кухня`, `Официанты смены`, `Кухня и стоп-лист`) with quick-phrase shortcuts and message composer. Selecting/sending clears channel unread count.
  - `inbox`: Unified guest messages (`WhatsApp`, `Instagram`, `Telegram`) with reply composer and 1-click `"→ В бронь"` (`convertInboxToReservation`) and `"→ В доставку"` (`convertInboxToDelivery`).
  - `alerts`: System operational notifications with single-item dismiss (`markAlertRead`) and `"Прочитать все"` (`markAllAlertsRead`).
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: Side-by-side `.split-2` list and message pane.
  - *Mobile*: 2-step master-detail flow (`mobileView: 'list' | 'thread'`), hiding the list when viewing a thread and providing a `"← Назад"` header button, `.hscroll-strip` quick phrases, and wrapped alert cards.

---

## 3. Back-Office Modules

### 3.1 `menu` — Справочник «Меню» (`src/components/Modules/MenuDirectoryModule.tsx`)
- **Sub-Tabs**:
  - `dishes`: Category-filtered dish catalog (`code`, `altCode`, `printName`, `stationId`, `taxRate`, `price`, `active` switch) + `"Добавить блюдо"` modal (newly added dishes immediately appear on POS).
  - `modifiers`: Modifier group cards (`required`, `maxSelect`, options with price deltas) + `"Добавить модификатор"` modal.
  - `combos`: Combo set cards + `"Новый комбо-набор"` modal.
  - `prices`: Time-based pricing schedules (`priceSchedules`) with active switches (`togglePriceSchedule`).
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: `.split-2` category sidebar + dish table; `.data-table` for `prices`.
  - *Mobile*: `.hscroll-strip` category pills + `.mobile-record-list` cards for both `dishes` and `prices`.

### 3.2 `inventory` — Склад и техкарты (`src/components/Modules/InventoryModule.tsx`)
- **Sub-Tabs**:
  - `techcards`: Technical recipe cards (StoreHouse) calculating live **Food Cost**, **Food Cost %**, **Price**, and **Gross Margin**, ingredient table (`grossQty`, `netQty`, `costPerUnit`), and `"Добавить ингредиент"` modal (`netQty` auto-calculated at `0.9 × grossQty`).
  - `stocks`: Ingredient stock balances highlighting items below `minStock` (`Требует закупа`).
  - `docs`: Warehouse documents (`receipt`, `writeoff`, `transfer`, `inventory`) with click-to-toggle status (`conducted` ↔ `draft`) and `"Создать накладную"` modal.
  - `suppliers`: Supplier directory with `"Заказать поставку"` (`orderFromSupplier`, creating a draft receipt document) and `"Добавить поставщика"` modal.
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: `.split-2` recipe selector + KPIs/table; `.data-table` for `stocks`, `docs`, `suppliers`.
  - *Mobile*: `.hscroll-strip` tech-card selector, 2-column KPIs, and `.mobile-record-list` cards across ingredients, stocks, suppliers (with `tel:` links), and documents.

### 3.3 `guests` — Гости и лояльность (`src/components/Modules/GuestsModule.tsx`)
- **Sub-Tabs**:
  - `guests_list`: Guest loyalty directory (`Standard`, `Silver`, `Gold`, `VIP`), bonus balance, visit count, average check, favorite dish, and `"Добавить гостя"` modal.
  - `discounts`: Active/inactive `DiscountRule` toggles (`discount` / `surcharge`) and `"Добавить скидку"` modal.
  - `marketing`: Guest segment cards + `"Создать сегмент"` modal, alongside marketing campaigns (`WhatsApp`, `SMS`, `Telegram`) + `"Создать рассылку"` modal.
  - `banquets`: 4-stage Kanban board (`inquiry → menu_prep → prepaid → done`) with column sum totals, left/right stage move buttons (`moveBanquetStage`), and `"Новый банкет"` modal.
  - `reviews`: Guest rating/NPS cards with `"Обработать"` (`markReviewHandled`).
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: `.data-table` for guests, discounts, and campaigns; horizontal Kanban.
  - *Mobile*: `.mobile-record-list` cards (with `tel:` links on guests), CSS scroll-snap (`84vw` columns) on `.kanban-board`, and wrapped review rows.

### 3.4 `operations` — Операции и авто (`src/components/Modules/OperationsModule.tsx`)
- **Sub-Tabs**:
  - `checklists`: Shift readiness progress bar, interactive zone checklists (`hall`, `kitchen`, `bar`), and shift tasks table/list with `"Новая задача"` modal.
  - `calendar`: 30-day November 2026 calendar grid paired with a selected-day event panel (`banquet`, `music`, `delivery`, `meeting`) and `"Добавить событие"` modal.
  - `automation`: Trigger → action automation rules (`autoRules`) with `"Добавить правило"` modal, plus external integration toggles (`restIntegrations`: aggregators, KKM, StoreHouse).
  - `sops`: Standard Operating Procedures knowledge base cards with `"Читать"` reader modal and `"Добавить стандарт"` modal.
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: `.data-table` for shift tasks; `.cal-split` calendar displaying text event chips inside cells.
  - *Mobile*: Interactive `.mobile-record-list` task cards; compact `.cal-cell` grid hiding text chips and showing `.cal-event-dots` with selected-day event cards directly beneath.

### 3.5 `reports` — Смены и отчёты (`src/components/Modules/ReportsModule.tsx`)
- **Sub-Tabs**:
  - `shift`: Cash shift `#42` KPIs (total revenue, cash, card, QR/MBank), cash-in / cash-out drawer modal (`addCashDrawerOp`), monospace X-Report preview modal, and Z-Report shift close/reopen toggle (`toggleCashShift`), plus cash drawer log.
  - `olap`: Analytical KPIs (OLAP revenue, average check `2 480 сом`, average Food Cost `27.4%`, table turnover `3.2×`), category revenue progress bars, and top-selling ABC dish ranking table.
  - `staff`: Staff directory with PIN codes, on-shift toggle (`toggleStaffOnShift`), 4-permission matrix (`canVoidCheck`, `canApplyDiscount`, `canEditStopList`, `canCloseShift`), sales totals, and `"Добавить сотрудника"` modal.
  - `schedule`: 7-day (`Пн–Вс`) shift roster where clicking any cell cycles `morning → evening → off`, paired with staff absences (`vacation`, `sick`, `day_off`) and `"Добавить отсутствие"` modal.
- **Desktop vs. Mobile (`<= 768px`)**:
  - *Desktop*: Flex action toolbar; full `.data-table` views for cash ops, staff matrix, and weekly schedule.
  - *Mobile*: 2×2 `.mobile-action-grid` for shift actions; `.mobile-record-list` cards for cash ops and absences; staff cards with a 2×2 `.mobile-perm-grid`; compact 7-column `.schedule-day-grid` displaying `У`/`В`/`—` (RU) or `Э`/`К`/`—` (KY) pills with a top legend.

---

## 4. Cross-Module Automation Matrix

| Trigger Action | Source Module | Automated Side Effects |
| --- | --- | --- |
| `seatReservation(resId)` | `floor` (`reservations`) | Marks reservation `'seated'`, opens/creates `OrderTicket`, sets table `'occupied'`, navigates to `('pos', 'terminal')`. |
| `addDishToOrder(...)` | `pos` (`terminal`) | Appends item to order; decrements `dish.remainingLimit` if set; sets `dish.stopListed = true` when limit reaches `0`. |
| `sendOrderToKitchen(orderId)` | `pos` (`terminal`) | Creates `KitchenTicket`s grouped by `(stationId, course)`, increments `PrintStation.printedCount`, marks items `sentToKitchen: true`. |
| `requestPrecheck(orderId)` | `pos` (`terminal`) | Marks order `precheckRequested: true` and updates linked table status to `'precheck'`. |
| `payAndCloseOrder(orderId, payments)` | `pos` (`terminal`) | Creates `ClosedCheck`, removes active order, resets linked table to `'free'`, increments `cashShift` totals and `checksCount`. |
| `voidClosedCheck(checkId)` | `pos` (`closed_checks`) | Marks check `refunded: true` and adds check total to `cashShift.refundsTotal`. |
| `convertInboxToReservation(threadId)` | `comms` (`inbox`) | Creates a `'confirmed'` `Reservation` on first free table, marks table `'reserved'`, marks thread `'converted'`. |
| `convertInboxToDelivery(threadId)` | `comms` (`inbox`) | Creates an `'accepted'` `DeliveryOrder` in first zone and marks thread `'converted'`. |
| `orderFromSupplier(supplierId)` | `inventory` (`suppliers`) | Generates a `'draft'` `'receipt'` `StockDocument` (`ЗКП-XXXX`) in warehouse documents. |
| `addStaffMember(s)` | `reports` (`staff`) | Adds employee and appends a default Mon–Fri morning weekly shift row to `weeklyShifts`. |

---

## Related Documents
- [User Guide](./USER_GUIDE.md) — Role-based operational instructions
- [Data Model & API](./DATA_MODEL_AND_API.md) — Exact TypeScript schemas and context signatures
- [Styling & UI](./STYLING_AND_UI.md) — Mobile and desktop CSS layout primitives
