# 4. Sequence Diagrams

This document walks through the **four key workflows** step by step, showing exact component and function names from the codebase. The first three diagrams show how the **current prototype** actually runs today. The fourth diagram shows the **planned production checkout** once PostgreSQL, `ELQR`, and `GNS FPO` are connected.

---

## 4.1 Dine-In Order, KDS Dispatch, Partial/Split Payment & Stock Deduction *(Current Prototype)*

This is the main daily loop from seating a guest to closing the check and updating shift stats.

```mermaid
sequenceDiagram
    actor Staff as Waiter / Cashier
    participant Floor as FloorModule
    participant Pos as PosModule
    participant Ctx as RestaurantContext
    participant Math as orderMath / inventoryMath
    participant Kds as KitchenModule
    participant Hw as posHardware (localStorage)
    participant Rep as ReportsModule

    Staff->>Floor: Click free table -> Open order
    Floor->>Ctx: openTableOrder(tableId)
    Ctx-->>Floor: Table status = occupied, link activeOrderId
    Ctx-->>Pos: Create OrderTicket & switch to pos / terminal

    Staff->>Pos: Pick dish, seat, course, modifiers, note
    Pos->>Ctx: addDishToOrder(orderId, dish, seat, course, mods, note)
    Ctx-->>Pos: Append OrderItem (decrement remainingLimit; auto stop-list at 0)

    Staff->>Pos: Send unsent items to kitchen
    Pos->>Ctx: sendOrderToKitchen(orderId)
    Ctx-->>Kds: Group items by (stationId, course) -> KitchenTickets
    Ctx-->>Kds: Increment PrintStation.printedCount
    Ctx-->>Pos: Mark items sentToKitchen = true

    Staff->>Kds: Advance ticket (new -> cooking -> ready -> served)
    Kds->>Ctx: Update KitchenTicket status

    Staff->>Pos: Request precheck / Select split seats or full pay
    Pos->>Ctx: payAndCloseOrder(orderId, payments, selection)
    Ctx->>Math: calcItemsTotals() (discounts, surcharges, House Comp = 0)
    Math-->>Ctx: Validated subtotal, discount, final total
    Ctx->>Math: computeIngredientDeductions() from TechCards
    Math-->>Ctx: Updated stocks, stockBefore/After, low-stock alerts
    Ctx->>Hw: Play AudioContext chime & save receipt copy (rcrm_receipt_archive_v1)
    Ctx-->>Pos: Save ClosedCheck (keep previousPaidItems if partial split)
    Ctx-->>Floor: Reset table to free when fully paid
    Ctx-->>Rep: Update Shift #42 buckets, Daily P&L, OLAP ABC & Audit Log
```

**Important detail:** If a table is paid in parts (for example, Guest 1 pays for their own items first), the remaining unpaid items stay open on the ticket, and the already-paid items are carried forward in `previousPaidItems` / `previousPaidTotal` so the final check stays clear.

---

## 4.2 Staff PIN Login, Registration Approval & Restricted `Грузчик` (`loader`) Flow *(Current Prototype)*

This flow shows how accounts authenticate, how managers approve new staff, and why the temporary `loader` role cannot reach cash or POS screens.

```mermaid
sequenceDiagram
    actor User as Staff / Loader
    actor Mgr as Owner / Admin
    participant Auth as AccountAuthModal
    participant Ctx as RestaurantContext
    participant Perm as permissions.ts
    participant App as App.tsx Guard
    participant Inv as SupplyDeliveryReportsTab
    participant Rep as StaffAccountsTab / AuditTab

    User->>Auth: Submit new account registration
    Auth->>Ctx: registerAccount(input)
    Ctx-->>Rep: Save account status = pending (rcrm_accounts_v2)

    Mgr->>Rep: Review pending account & assign roleKey = loader
    Rep->>Ctx: Approve account & save PIN/permissions
    Ctx-->>Rep: Persist updated accounts (rcrm_accounts_v2)

    User->>Auth: Enter login & 4-6 digit PIN
    Auth->>Ctx: loginWithPin(loginOrId, pin)
    Ctx-->>Auth: Return active StaffMember & save rcrm_active_account_v2
    App->>Perm: isModuleAllowed(loader, activeModule)
    Perm-->>App: Only inventory allowed; tab locked to supply_reports
    App-->>Inv: Redirect & render SupplyDeliveryReportsTab only

    User->>Inv: Enter supplier, delivered items, qty & submit
    Inv->>Ctx: addSupplyDeliveryReport(input)
    Ctx->>Perm: requirePerm(canReportSupplyDelivery)
    Perm-->>Ctx: Allowed
    Ctx-->>Inv: Save report ПСТ-XXX (pending verification)
    Ctx-->>Rep: Write AuditTab log entry

    Mgr->>Inv: Review delivery & confirm receipt
    Inv->>Ctx: verifySupplyDeliveryReport(reportId)
    Ctx-->>Inv: Mark verified & update stock documentation
```

**Security reminder:** In the prototype, `loginWithPin` checks PINs inside browser state saved in `localStorage`. In production, PIN verification and `ROLE_ALLOWED_MODULES` / `ROLE_ALLOWED_TABS` enforcement must move to the backend API so nobody can bypass them using browser developer tools.

---

## 4.3 Order Merge & Closed Check Void/Refund Sync *(Current Prototype)*

These two actions are common sources of accounting mistakes in small cafes, so the app synchronizes every linked record together.

```mermaid
sequenceDiagram
    actor Staff as Cashier / Manager
    participant Merge as MergeOrdersModal
    participant Closed as PosClosedChecksTab
    participant Ctx as RestaurantContext
    participant Hw as posHardware (localStorage)
    participant Rep as ShiftTab / AuditTab

    Note over Staff,Rep: A. Merging Multiple Orders into One Table
    Staff->>Merge: Select source orders & target table
    Merge->>Ctx: mergeOrdersToTable(sourceOrderIds, targetTableId)
    Ctx-->>Merge: Preserve originTableNumber & originOrderNumber on each item
    Ctx-->>Rep: Update tables & record merge in AuditTab

    Note over Staff,Rep: B. Voiding / Refunding a Closed Check
    Staff->>Closed: Click Refund on closed check
    Closed->>Ctx: voidClosedCheck(checkId)
    Ctx-->>Closed: Mark check refunded = true
    Ctx->>Hw: Update matching record in rcrm_receipt_archive_v1
    Ctx-->>Rep: Add refund to cashShift.refundsTotal & create cash drawer cash-out
    Ctx-->>Rep: Adjust closer metrics & log void event in AuditTab
```

**Why this matters:** In the prototype, `voidClosedCheck` updates the closed check, receipt archive, cash drawer log, shift totals, and closer stats together so the shift X-report and archived receipts always agree.

---

## 4.4 Planned Production Checkout: PostgreSQL ACID + Dynamic `ELQR` + `GNS FPO` *(Target Full-DB Scope)*

This flow is **not implemented yet**. It shows how the final checkout step changes once a real backend, PostgreSQL database, and Kyrgyz bank/tax APIs are connected.

```mermaid
sequenceDiagram
    actor Guest as Restaurant Guest
    actor Cashier as Cashier (POS PWA)
    participant Api as Backend API (REST / WS)
    participant Pg as PostgreSQL DB
    participant Elqr as IPC / Bank ELQR API
    participant Fpo as GNS FPO / OFD API
    participant Bot as Telegram Bot API

    Cashier->>Api: Request checkout (orderId, paymentMode = ELQR)
    Api->>Pg: BEGIN TX - Lock order row & set state = precheck_logged
    Pg-->>Api: Verified total (all-inclusive KGS price, no illegal fee)
    Api->>Elqr: Create dynamic QR payload (orderId, exact amount)
    Elqr-->>Api: Return QR string & transaction ref
    Api-->>Cashier: Display dynamic ELQR on screen / receipt

    Guest->>Elqr: Scan & pay via MBANK / Optima24 / Alipay+
    Elqr->>Api: Webhook callback (signature verified, PAID)
    Api->>Pg: Lock stock lots, deduct TechCard ingredients, mark PAID
    Api->>Fpo: Register official fiscal receipt (KKM / FPO)
    Fpo-->>Api: Return fiscal sign & QR URL
    Api->>Pg: Save fiscal_receipt & audit_log, COMMIT TX

    Api-->>Cashier: WebSocket push (Paid + Fiscalized + Table Free)
    Api-->>Bot: Push alert if void/anomaly or send shift summary to Owner
```

**What this solves in Kyrgyzstan:**
- No fake or delayed MBank transfer screenshots (the webhook closes the order automatically).
- No fines for giving out non-fiscal pre-checks without issuing an official KKM receipt (the state machine blocks closing a shift until paid checks are fiscalized).
- No double stock deductions if two waiters tap save at the same second (PostgreSQL row locks inside one ACID transaction).
