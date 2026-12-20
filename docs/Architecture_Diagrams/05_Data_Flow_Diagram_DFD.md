# 5. Data Flow Diagram (DFD)

This document traces how data moves through **Restaurant CRM** from the outside world into internal processes and storage. It starts with a **Level 0 Context Diagram**, expands into a **Level 1 System DFD** with 8 processes and 7 data stores, and finishes with a full mapping from **today's temporary browser storage** to the **planned PostgreSQL database tables**.

---

## 5.1 Level 0 — Context Diagram

```mermaid
flowchart LR
    guest["Restaurant Guest"]
    foh["Waiter / Cashier"]
    kitchen["Kitchen / Bakery Cook"]
    loader["Loader / Грузчик (Temp Role)"]
    owner["Owner / Manager"]
    supplier["Suppliers & Bazaars"]
    msg["WhatsApp / Instagram / Telegram"]
    future_kg["Planned: GNS FPO & IPC ELQR"]

    sys(("0.0 Restaurant CRM System (RU / KY Web PWA)"))

    guest -- "Booking request, order, review" --> sys
    sys -- "Menu, receipt copy, booking confirmation" --> guest

    foh -- "Orders, modifiers, splits, payments, voids" --> sys
    sys -- "Table status, bill totals, shift X/Z screen" --> foh

    kitchen -- "KDS ticket progress, stop-list limits" --> sys
    sys -- "Kitchen tickets by station & course" --> kitchen

    loader -- "Supply delivery report (items, qty)" --> sys
    sys -- "Restricted confirmation status" --> loader

    owner -- "Prices, tech cards, accounts, roles, approvals" --> sys
    sys -- "Daily P&L, OLAP ABC, audit log, alerts" --> owner

    supplier -- "Deliveries & stock invoices" --> sys
    sys -- "Purchase order drafts" --> supplier

    msg -- "Incoming guest inquiries & orders" --> sys
    sys -- "Bilingual X-report (wa.me) & planned bot alerts" --> msg

    sys -. "Planned: Fiscal receipt payload" .-> future_kg
    future_kg -. "Planned: ELQR paid webhook & fiscal sign" .-> sys
```

---

## 5.2 Level 1 — Detailed System Data Flow Diagram

```mermaid
flowchart TB
    foh_e["Waiter / Cashier"]
    cook_e["Kitchen / Bakery Cook"]
    loader_e["Loader / Грузчик (Temp)"]
    owner_e["Owner / Manager"]
    guest_e["Guest / Msg Channels"]
    supp_e["Suppliers"]

    p1(("1.0 Auth & Access Control"))
    p2(("2.0 Floor & Booking Mgmt"))
    p3(("3.0 POS Order & Billing"))
    p4(("4.0 Kitchen KDS & Stop-List"))
    p5(("5.0 Delivery & Guest Inbox"))
    p6(("6.0 Menu & TechCard Costing"))
    p7(("7.0 Inventory, Receiving & Cashflow"))
    p8(("8.0 Reports, Receipts & Audit"))

    d1[("D1 Staff Accounts & RBAC")]
    d2[("D2 Floor, Tables & Bookings")]
    d3[("D3 Active Orders & Kitchen Tickets")]
    d4[("D4 Menu, Modifiers & TechCards")]
    d5[("D5 Warehouses, Stock Docs & Supply Reports")]
    d6[("D6 Guests, Banquets, Inbox & Comms")]
    d7[("D7 Closed Checks, Shift, Cashflow & Audit")]

    owner_e -- "Approve accounts, roles, 14 flags" --> p1
    foh_e -- "PIN login" --> p1
    loader_e -- "PIN login" --> p1
    p1 <--> d1
    p1 -- "Allowed modules & tabs" --> foh_e
    p1 -- "inventory / supply_reports only" --> loader_e

    guest_e -- "Booking request" --> p2
    foh_e -- "Open / seat / manage tables" --> p2
    p2 <--> d2
    p2 -- "Seat reservation -> open order" --> p3

    foh_e -- "Dishes, modifiers, splits, merge, pay" --> p3
    p3 <--> d3
    p3 -- "Read prices & limits" --> d4
    p3 -- "Update table status" --> d2
    p3 -- "Send unsent items" --> p4
    p3 -- "Deduct ingredients on pay" --> p7
    p3 -- "Write ClosedCheck & receipt" --> d7

    cook_e -- "Advance KDS / set stop-list" --> p4
    p4 <--> d3
    p4 -- "Flip stopListed & remainingLimit" --> d4

    guest_e -- "WhatsApp / IG / TG messages" --> p5
    p5 <--> d6
    p5 -- "Convert to booking" --> p2
    p5 -- "Assign courier & delivery order" --> d3

    owner_e -- "Edit dishes, online menu, combos, recipes" --> p6
    p6 <--> d4
    p6 -- "Recipe unit costs" --> d5

    loader_e -- "Add supply delivery report" --> p7
    owner_e -- "Verify report / stock docs / cashflow" --> p7
    supp_e -- "Delivered goods" --> p7
    p7 <--> d5
    p7 -- "Log expenses & drawer cash-outs" --> d7

    p8 <--> d7
    p8 -- "Read COGS & recipes" --> d4
    p8 -- "Read stock procurement" --> d5
    p8 -- "Shift X/Z, P&L, OLAP ABC, Audit, wa.me" --> owner_e
    p8 -- "Dual-copy print / .txt archive" --> foh_e
```

---

## 5.3 Data Dictionary & Storage Mapping (Current Prototype vs. Planned PostgreSQL)

This table shows exactly where each data store lives right now and how it maps to relational tables in PostgreSQL later.

| Store | What It Holds | Current Prototype Storage | Planned PostgreSQL Tables & Key Rules |
| --- | --- | --- | --- |
| **D1** | Staff profiles, logins, PINs, role keys, approval status, 14 permission flags, weekly shift roster, absences. | `rcrm_accounts_v2`, `rcrm_active_account_v2` (`localStorage`) + `weeklyShifts`, `absences` (RAM). | `staff_accounts` (Argon2/bcrypt `pin_hash`), `role_permissions`, `weekly_shifts`, `staff_absences`. Unique `login`; server-side owner lockout constraint. |
| **D2** | Floor zones (`main`, `terrace_vip`), tables (status, seats, coords), reservations, online bookings. | `tables`, `reservations` arrays in `RestaurantContext` RAM (seeded from `mockData.ts`). | `hall_zones`, `dining_tables`, `reservations` (FK `table_id`, status enum, timestamp index). |
| **D3** | Active dine-in/fast orders, line items (`seat`, `course`, `mods`, `originTableNumber`, `previousPaidItems`), KDS tickets, print stations, delivery orders, couriers, zones. | `orders`, `kitchenTickets`, `printStations`, `deliveryOrders`, `couriers`, `deliveryZones` in RAM. | `orders`, `order_items`, `kitchen_tickets`, `print_stations`, `delivery_orders`, `couriers`, `delivery_zones`. Row-level locking on active orders to stop race conditions. |
| **D4** | Dishes, categories, online menu fields, modifiers, combos, time-based price schedules, TechCard recipes, stop-list limits. | `dishes`, `modifierGroups`, `combos`, `priceSchedules`, `techCards` in RAM. | `menu_categories`, `dishes` (`CHECK (remaining_limit >= 0)`), `modifier_groups`, `modifier_options`, `combos`, `price_schedules`, `tech_cards`, `tech_card_items`. |
| **D5** | Ingredients, 4 warehouses (Kitchen, Bar, Bakery, Cold), stock docs (`receipt`, `writeoff`, `transfer`, `inventory`), suppliers, loader `supplyReports`. | `ingredients`, `stockDocs`, `suppliers`, `supplyReports` in RAM. | `warehouses`, `ingredients`, `inventory_lots` (FIFO/weighted cost), `stock_documents`, `stock_movements` (immutable ledger), `suppliers`, `supply_delivery_reports` (+ photo URL in Object Storage). |
| **D6** | Guests, loyalty tiers, discount/surcharge rules, segments, campaigns, 4-stage banquets, reviews, shift chat, inbox threads, checklists, calendar, automation rules, SOPs. | `guests`, `discounts`, `segments`, `campaigns`, `banquets`, `reviews`, `shiftChat`, `inboxThreads`, `checklists`, `calendarEvents`, `autoRules`, `sops` in RAM. | `guests`, `discount_rules` (with Jan 2026 compliance lock disabling mandatory service surcharges), `banquet_events`, `banquet_deposits`, `guest_reviews`, `inbox_threads`, `messages`, `checklists`, `sop_docs`. |
| **D7** | Closed checks (full/partial, `House Comp`, `Foreign Guest`, `createdBy`, `closedBy`), dual-copy receipt archive, hardware settings, cash shift #42, cash drawer ops, cashflow expenses, audit log. | `closedChecks`, `cashShift`, `cashOps`, `expenses`, `auditLog` in RAM + `rcrm_receipt_archive_v1`, `rcrm_hardware_settings_v1` in `localStorage`. | `closed_checks`, `check_payments`, `fiscal_receipts` (`fpo_sign`, `elqr_ref`), `cash_shifts`, `cash_drawer_ops`, `expenses`, `audit_log` (append-only), `hardware_settings`. |

---

## 5.4 Cross-Module Data Consistency Rules

To keep numbers honest across all 10 modules, the data flows enforce these rules:

1. **Portion limit to stop-list:** Every time process `3.0` adds a dish with `remainingLimit` set, `D4` decrements the count. At `0`, the dish flips to `stopListed = true`, stopping waiters from selling unavailable dishes.
2. **Double-count-free Daily P&L:** Process `8.0` reads ingredient purchases (`procurement`, `bar_supply`, `bakery_supply`) from `D5`/`D7` separately from TechCard food cost (`COGS`) computed when checks close. Supply purchases are shown as cashflow procurement so owners never see them counted twice as profit loss.
3. **Pro-rated OLAP `ABC` stats:** Check-level discounts and surcharges stored in `D7` are pro-rated across each dish line before grouping `ABC` shares (`<= 80%` A, `<= 95%` B, `> 95%` C).
4. **Linked void/refund updates:** Voiding a check in `3.0` updates `D7` across four places at once: the closed check flag, the archived receipt copy, `cashShift.refundsTotal`, and a matching cash-drawer cash-out plus audit entry.
5. **Pre-check vs. legal receipt (Production Target):** In PostgreSQL, process `3.0` and `8.0` will keep `precheck_logged` separate from `fpo_fiscalized`, making sure no shift can Z-close with un-fiscalized paid checks.
