# Overall Changes & Optimization Overview

| Field | Value |
| --- | --- |
| **Document Type** | Technical Summary & Change Guide |
| **Project** | `restaurant-crm-prototype` (`Restaurant CRM — POS & Back`) |
| **Branch** | `restaurant` |
| **Last Updated** | `2026-12-15` |
| **Audience** | Stakeholders, Restaurant Managers, Frontend Engineers, QA |
| **Status** | Active |

---

## 1. Functional Upgrades (Service, Accounts, Checks & Cashflow)

Building on top of dual-copy receipt printing (`posHardware.ts`), Bar/Bakery/Branch inventory, online menu editing, and WhatsApp reporting, the application now includes end-to-end POS, account, table, and financial visibility upgrades:

### 1.1 Table & Check Operations (`PosModule` + `FloorModule`)
- **Guest & Table Split Billing**: Single table orders can be partially paid by selected guest seats or specific dish quantities, keeping remaining unpaid items open on the ticket.
- **Previously Paid Summary (`previousPaidItems` / `previousPaidTotal`)**: Partial split settlements carry forward a summary of already paid items so waiters, cashiers, and dual-copy receipts show the complete picture.
- **Merging Orders into One Table (`MergeOrdersModal.tsx`)**: Combined or adjacent table tickets can be merged into a target table while preserving item origins (`originTableNumber`, `originOrderNumber`).
- **Table-Grouped Active Orders (`PosAllOrdersTab.tsx`)**: Open tickets are consistently grouped by table, making multi-ticket table tracking and bulk checkouts straightforward.
- **Per-Dish Editing**: Sent/unsent order items support quantity adjustment, deletion, guest seat reassignment, modifiers, and notes with audit metadata (`editedAt`, `editedBy`).
- **Check Creator & Closer Attribution (`createdBy`, `closedBy`)**: Every closed check records who opened the order and who closed/paid the check.
- **Table CRUD Management (`FloorManageTablesTab.tsx`)**: Staff with `canManageTables` can create, edit, and remove floor tables across zones (`main`, `terrace`, `vip`).

### 1.2 Staff Accounts, Authentication & Deep RBAC
- **Full Account Registration & PIN Login (`AccountAuthModal.tsx`)**: Supports PIN authentication (`loginWithPin`) and self-registration (`registerAccount`) creating `pending` accounts moderated by authorized managers.
- **Account Moderation & Role Matrix (`StaffAccountsTab.tsx`)**: Managers (`canManageAccounts`) can approve/block accounts, assign `StaffRoleKey` (`owner`, `admin`, `cashier`, `head_chef`, `waiter`, `bakery_cook`), reset 4–6 digit PINs, and toggle 14 granular `StaffPermissions` flags.
- **Owner & Self-Lockout Protection**: Non-owners cannot promote to or modify `owner` accounts, and logged-in admins cannot self-demote, self-block, or strip `canManageAccounts` from themselves.

### 1.3 Financial P&L, Stock Movements & Audit Trail
- **Daily & Per-Dish P&L (`DailyStatsTab.tsx`)**: Computes daily revenue, TechCard food cost (`COGS`), operational expenses (`OpEx`), and net profit without double-counting ingredient procurement (`procurement`, `bar_supply`, `bakery_supply`), displaying procurement spend separately. Clicking any dish opens its portion breakdown and ingredient consumption.
- **OLAP Analytics (`OlapTab.tsx`)**: Pro-rates check-level discounts and surcharges across category/dish revenues and applies cumulative `ABC` contribution ranking (`<= 80%` A, `<= 95%` B, `> 95%` C).
- **Shift Reports (`ShiftTab.tsx`)**: Displays Cash, Card, QR/MBank, Bonus, Refunds, Net Revenue (`gross - refunds`), House Comps (`0 сом` nominal), and Foreign Guest revenue, with a Z-close confirmation modal and bilingual WhatsApp X-report dispatch.
- **Warehouses, Cashflow & Movements (`WarehousesTab.tsx`, `CashflowTab.tsx`, `StockDocsTab.tsx`)**: Tracks Bar, Bakery, Kitchen, and Cold storage levels, bidirectional warehouse transfers, supplier intake/orders, expense cashflow linked with cash drawer entries, and a filterable system audit journal (`AuditTab.tsx`).

---

## 2. Codebase Optimization & Modular Architecture

Large monolithic modules (`FloorModule`, `PosModule`, `InventoryModule`, `ReportsModule`) were refactored into small pure utilities and focused per-tab subcomponents:

### 2.1 Extracted Pure Utilities (`src/utils/`)
- [`src/utils/dateTime.ts`](../src/utils/dateTime.ts): `TODAY_ISO`, `TODAY_DISPLAY`, `nextId`, `roundQty`, `nowHHMM`, `formatDisplayDate`, `toComparableIso`, and descending date comparator `compareDateDesc`.
- [`src/utils/orderMath.ts`](../src/utils/orderMath.ts): `getOrderItemUnitTotal`, `getOrderItemLineTotal`, and `calcItemsTotals` (handles separate discounts, surcharges, and House Comp `0` total).
- [`src/utils/inventoryMath.ts`](../src/utils/inventoryMath.ts): Pure `computeIngredientDeductions` computing next ingredient stock levels, `stockBefore`/`stockAfter` movements, food cost, and low-stock alerts.
- [`src/utils/permissions.ts`](../src/utils/permissions.ts): `ROLE_ALLOWED_MODULES`, `isModuleAllowed`, and `getFirstAllowedModule`.
- [`src/utils/posHardware.ts`](../src/utils/posHardware.ts): Shared lazy `AudioContext` chime helper, validated `localStorage` loaders (`loadStoredAccounts`, archive, settings), receipt copy formatter, and `.txt` export helpers.

### 2.2 Modularized Subcomponents (`src/components/Modules/` & `Layout/`)
- **Layout**: Extracted [`AccountAuthModal.tsx`](../src/components/Layout/AccountAuthModal.tsx) from [`AppShell.tsx`](../src/components/Layout/AppShell.tsx).
- **Shared Primitives (`src/components/Modules/shared/`)**: [`FilterPillBar.tsx`](../src/components/Modules/shared/FilterPillBar.tsx), [`MergeOrdersModal.tsx`](../src/components/Modules/shared/MergeOrdersModal.tsx), and [`CancelOrderModal.tsx`](../src/components/Modules/shared/CancelOrderModal.tsx).
- **Floor (`src/components/Modules/Floor/`)**: [`FloorManageTablesTab.tsx`](../src/components/Modules/Floor/FloorManageTablesTab.tsx), [`FloorReservationsTab.tsx`](../src/components/Modules/Floor/FloorReservationsTab.tsx).
- **POS (`src/components/Modules/Pos/`)**: [`PosAllOrdersTab.tsx`](../src/components/Modules/Pos/PosAllOrdersTab.tsx), [`PosClosedChecksTab.tsx`](../src/components/Modules/Pos/PosClosedChecksTab.tsx), [`PosCheckModals.tsx`](../src/components/Modules/Pos/PosCheckModals.tsx), [`PosActionModals.tsx`](../src/components/Modules/Pos/PosActionModals.tsx).
- **Inventory (`src/components/Modules/Inventory/`)**: [`TechCardsTab.tsx`](../src/components/Modules/Inventory/TechCardsTab.tsx), [`WarehousesTab.tsx`](../src/components/Modules/Inventory/WarehousesTab.tsx), [`CashflowTab.tsx`](../src/components/Modules/Inventory/CashflowTab.tsx), [`SuppliersTab.tsx`](../src/components/Modules/Inventory/SuppliersTab.tsx), [`StockDocsTab.tsx`](../src/components/Modules/Inventory/StockDocsTab.tsx).
- **Reports (`src/components/Modules/Reports/`)**: [`ShiftTab.tsx`](../src/components/Modules/Reports/ShiftTab.tsx), [`OlapTab.tsx`](../src/components/Modules/Reports/OlapTab.tsx), [`DailyStatsTab.tsx`](../src/components/Modules/Reports/DailyStatsTab.tsx), [`AuditTab.tsx`](../src/components/Modules/Reports/AuditTab.tsx), [`ScheduleTab.tsx`](../src/components/Modules/Reports/ScheduleTab.tsx), [`StaffAccountsTab.tsx`](../src/components/Modules/Reports/StaffAccountsTab.tsx).

---

## 3. Audit Bug Fixes & Security/UI Hardening

- **State & Concurrency ([`RestaurantContext.tsx`](../src/store/RestaurantContext.tsx))**:
  - Replaced stale-closure reads with live refs (`staffRef`, `currentStaffRef`, `ordersRef`) and monotonic sequence refs (`dineOrderSeqRef`, `fastOrderSeqRef`, `checkSeqRef`, `docSeqRef`, `dlvSeqRef`), cleaned up toast timers, and memoized the context provider value.
  - Eliminated side effects inside React `setIngredients(prev => ...)` updater callbacks by running `computeIngredientDeductions` cleanly before committing state.
  - Synchronized `voidClosedCheck` with `archivedChecks`, cash drawer cash-outs, shift buckets, and closer metrics; synced live courier `activeOrders`, dish limit adjustments on quantity/item edits, bidirectional warehouse transfers, and linked expense deletion.
- **Shell, Modals & Navigation**:
  - Portaled [`Modal.tsx`](../src/components/Layout/Modal.tsx) to `document.body` with an Escape key stack, ref-counted body scroll lock, and drag-backdrop guard; added live-region accessibility in [`Toast.tsx`](../src/components/Layout/Toast.tsx) and in-flight gating in [`usePwaInstall.ts`](../src/hooks/usePwaInstall.ts).
  - Enforced synchronous module access guards in [`App.tsx`](../src/App.tsx) via `isModuleAllowed` / `getFirstAllowedModule`.
- **Module-Level Fixes & Styling ([`src/styles/theme.css`](../src/styles/theme.css))**:
  - Locked `bakery_cook` station filtering and gated print-station hardware switches in `KitchenModule`.
  - Enforced active-zone & minimum-order validation and `canCancelOrder` / logistics guards in `DeliveryModule`.
  - Preserved Kyrgyz `description`/`printName`/`flagNote` on dish edits and added multi-dish combo picking in `MenuDirectoryModule`.
  - Added RBAC/bounds checks and real segment binding in `GuestsModule`, updated `OperationsModule` to December 2026 (`31` days, Dec 1 Tuesday offset, day `15` highlighted), and added null/empty thread guards, `markShiftChatRead`, and WhatsApp log gating in `CommsModule`.
  - Normalized seed dates (`src/data/mockData.ts`) to `2026-12-15` / `15.12.2026`, added `--success`, `--warning`, `--danger`, `.filter-pills`, `.pill-filter`, and `.switch-btn:disabled` CSS tokens/rules, merged responsive breakpoints, and fixed `@media print` height clipping on long receipts.

---

## 4. Starter Testing Suite (`tests/`)

A beginner-friendly unit test suite powered by **Vitest** lives in [`tests/`](../tests/README.md) outside `src/` so `npm run build` (`tsc && vite build`) stays isolated while core math, dates, permissions, and formatting are continuously verified.

- **Run all tests once**: `npm test` (`vitest run`)
- **Run in watch mode**: `npm run test:watch` (`vitest`)
- **Starter files**:
  - [`tests/dateTime.test.ts`](../tests/dateTime.test.ts) — quantity rounding, date conversion, descending date sorting, ID generation
  - [`tests/orderMath.test.ts`](../tests/orderMath.test.ts) — item line totals with modifiers, discounts, surcharges, inactive rules, House Comp `0 сом`
  - [`tests/permissions.test.ts`](../tests/permissions.test.ts) — RBAC module access (`owner`, `admin`, `waiter`, `bakery_cook`)
  - [`tests/translations.test.ts`](../tests/translations.test.ts) — `tx()` language fallback and `formatSom()` safe formatting
