# 2. Component Architecture Diagram

This document maps out the real code structure inside `src/`. It shows how the app boots up, how the shell controls navigation and security, how each of the 10 modules is split into smaller tabs and shared modals, and how pure helper files keep math and permissions separated from the UI.

## 2.1 Shell, Auth Guard & Module Hierarchy

```mermaid
flowchart TD
    main["src/main.tsx (React Root + Prod SW Registration)"] --> app["src/App.tsx (RestaurantProvider + ActiveRestaurantView)"]
    app --> guard["Synchronous RBAC Guard (isModuleAllowed / getFirstAllowedModule)"]
    app --> shell["Layout/AppShell.tsx (Nav Rail, Top Tabs, Mobile Bottom Nav, Search)"]

    shell --> auth["Layout/AccountAuthModal.tsx (PIN Login & Registration)"]
    shell --> modal["Layout/Modal.tsx (Body Portal, Escape Stack, Bottom Sheet)"]
    shell --> toast["Layout/Toast.tsx (Live-Region Toast Stack)"]

    guard --> m_floor["FloorModule.tsx (5 tabs)"]
    guard --> m_pos["PosModule.tsx (3 tabs)"]
    guard --> m_kds["KitchenModule.tsx (3 tabs)"]
    guard --> m_del["DeliveryModule.tsx (3 tabs)"]
    guard --> m_comms["CommsModule.tsx (4 tabs)"]
    guard --> m_menu["MenuDirectoryModule.tsx (5 tabs)"]
    guard --> m_inv["InventoryModule.tsx (6 tabs)"]
    guard --> m_gst["GuestsModule.tsx (5 tabs)"]
    guard --> m_ops["OperationsModule.tsx (4 tabs)"]
    guard --> m_rep["ReportsModule.tsx (6 tabs)"]

    m_floor --> f_sub["Floor/: FloorManageTablesTab, FloorReservationsTab"]
    m_pos --> p_sub["Pos/: PosAllOrdersTab, PosClosedChecksTab, PosCheckModals, PosActionModals"]
    m_inv --> i_sub["Inventory/: TechCardsTab, WarehousesTab, CashflowTab, SuppliersTab, StockDocsTab, SupplyDeliveryReportsTab"]
    m_rep --> r_sub["Reports/: ShiftTab, DailyStatsTab, OlapTab, ScheduleTab, StaffAccountsTab, AuditTab"]

    m_floor --> sh_mod["shared/: FilterPillBar, MergeOrdersModal, CancelOrderModal"]
    m_pos --> sh_mod
    m_del --> sh_mod
```

## 2.2 State, Pure Utilities, Hooks, Localization & Testing

Keeping calculations, dates, permissions, and storage formatting in plain TypeScript files makes the app much easier to test and upgrade later.

```mermaid
flowchart LR
    ui["10 Domain Modules & Layout Shell"] --> ctx["src/store/RestaurantContext.tsx (Central State & Actions)"]
    ui --> hooks["src/hooks/ (useIsMobile.ts, usePwaInstall.ts)"]
    ui --> i18n["src/i18n/translations.ts (RESTAURANT_MODULES, tx, formatSom)"]
    ui --> css["src/styles/theme.css (Monochrome Tokens & Media Queries)"]

    ctx --> seed["src/data/mockData.ts (Seed Arrays & Shift #42)"]
    ctx --> types["src/types/index.ts (Domain Interfaces & Unions)"]
    ctx --> u_date["src/utils/dateTime.ts (TODAY_ISO, roundQty, compareDateDesc)"]
    ctx --> u_ord["src/utils/orderMath.ts (calcItemsTotals, House Comp 0)"]
    ctx --> u_inv["src/utils/inventoryMath.ts (computeIngredientDeductions)"]
    ctx --> u_perm["src/utils/permissions.ts (ROLE_ALLOWED_MODULES, ROLE_ALLOWED_TABS)"]
    ctx --> u_hw["src/utils/posHardware.ts (localStorage Load/Save, Receipt Copy, Chime)"]

    u_hw --> ls["Browser localStorage (4 Persistent Keys)"]
    tests["Vitest Suite (tests/*.test.ts)"] --> u_date
    tests --> u_ord
    tests --> u_perm
    tests --> i18n
```

## 2.3 Component Breakdown

| Layer / Folder | Exact Files | Main Job |
| --- | --- | --- |
| **Entry & Router** | `src/main.tsx`, `src/App.tsx` | Registers `public/sw.js` in production, wraps the tree in `RestaurantProvider`, syncs `<html lang>` and page title, and renders only the allowed active module. |
| **Layout Shell** | `AppShell.tsx`, `AccountAuthModal.tsx`, `Modal.tsx`, `Toast.tsx` | Handles the collapsible desktop sidebar, mobile 5-button bottom nav + More sheet, search bar, live badge counts, PIN login/registration, accessible modals, and toast alerts. |
| **Floor Module** | `FloorModule.tsx`, `FloorManageTablesTab.tsx`, `FloorReservationsTab.tsx` | Renders main/terrace/VIP floor plans, table CRUD, reservations list, and the online booking widget. |
| **POS Module** | `PosModule.tsx`, `PosAllOrdersTab.tsx`, `PosClosedChecksTab.tsx`, `PosCheckModals.tsx`, `PosActionModals.tsx` | Takes orders, handles modifiers/courses/guest seats, split & partial billing with `previousPaidItems`, merging tables, `House Comp`, `Foreign Guest` tag, and check voids. |
| **Kitchen & Delivery** | `KitchenModule.tsx`, `DeliveryModule.tsx` | Shows live KDS tickets by station (`bakery_cook` station-locked), printer failover toggles, portion stop-lists, delivery orders, couriers, and zones. |
| **Comms, Menu, Guests, Ops** | `CommsModule.tsx`, `MenuDirectoryModule.tsx`, `GuestsModule.tsx`, `OperationsModule.tsx` | Shift chat, WhatsApp center, guest inbox conversion, dish/online-menu/combo catalog, loyalty/banquet Kanban/reviews, checklists, December 2026 calendar, automation rules, and SOPs. |
| **Inventory Module** | `InventoryModule.tsx`, `TechCardsTab.tsx`, `WarehousesTab.tsx`, `CashflowTab.tsx`, `SuppliersTab.tsx`, `StockDocsTab.tsx`, `SupplyDeliveryReportsTab.tsx` | Recipe food cost, 4 warehouses, stock documents, supplier orders, expense cashflow, and the restricted `Грузчик` (`loader`) supply delivery report screen. |
| **Reports Module** | `ReportsModule.tsx`, `ShiftTab.tsx`, `DailyStatsTab.tsx`, `OlapTab.tsx`, `ScheduleTab.tsx`, `StaffAccountsTab.tsx`, `AuditTab.tsx` | Shift X/Z reports + WhatsApp dispatch, double-count-free Daily P&L, pro-rated OLAP `ABC` ranking, staff schedule roster, account moderation/14-flag matrix, and audit log. |
| **Shared Components** | `FilterPillBar.tsx`, `MergeOrdersModal.tsx`, `CancelOrderModal.tsx` | Reusable UI pieces shared between Floor, POS, and Delivery so there is no copy-pasted modal logic. |
| **Pure Utilities & Tests** | `src/utils/*.ts`, `tests/*.test.ts` | Isolated business logic with zero React dependency, checked by `Vitest` (`dateTime.test.ts`, `orderMath.test.ts`, `permissions.test.ts`, `translations.test.ts`). |

## 2.4 How RBAC Protection Works in Code

Access control works on **three layers** inside the frontend:

1. **Module-level lock (`ROLE_ALLOWED_MODULES` in `src/utils/permissions.ts`):** For example, `loader` can only open `['inventory']`, and `bakery_cook` can only open `['kitchen', 'inventory', 'comms', 'operations']`. `App.tsx` checks `isModuleAllowed()` synchronously before rendering any module.
2. **Tab-level lock (`ROLE_ALLOWED_TABS` in `src/utils/permissions.ts`):** Even inside `inventory`, the temporary `loader` role is restricted strictly to `['supply_reports']`. It cannot jump to `stocks`, `cashflow`, `docs`, or `suppliers`.
3. **Action-level flags (14 `StaffPermissions` booleans):** Sensitive actions inside `RestaurantContext.tsx` (such as `addSupplyDeliveryReport` checking `requirePerm('canReportSupplyDelivery')`, or owner/self-lockout checks in `StaffAccountsTab.tsx`) double-check permissions before changing state.

## 2.5 Why This Split Prepares for PostgreSQL

Right now, `RestaurantContext.tsx` holds React `useState` arrays and uses refs (`staffRef`, `currentStaffRef`, `ordersRef`, and sequence refs like `dineOrderSeqRef`, `checkSeqRef`) to avoid stale updates. Because the UI modules never mutate raw arrays directly—they only call named context actions—and because calculations already live in pure `src/utils/` files, swapping in-memory updates for REST/WebSocket calls to a PostgreSQL backend later will not require rewriting the UI screens.
