# Market Gap Analysis & Differentiating Feature Roadmap for Kyrgyzstan's HoReCa Sector

| Field | Value |
| --- | --- |
| **Document Type** | Diploma / Internship Research & Product Differentiation Analysis |
| **Project** | `Restaurant CRM — POS & Back` (`restaurant` branch) |
| **Target Market** | Bishkek & Kyrgyzstan HoReCa Sector (Cafes, Restaurants, Bakeries, Banquet Halls) |
| **Date** | `2026-12-20` |
| **Companion Paper** | [`Bishkek Restaurant CRM Analysis (revised).docx`](./Bishkek%20Restaurant%20CRM%20Analysis%20%28revised%29.docx) |

---

## 0. Purpose & Honest Scope Statement

This research document defines what makes **Restaurant CRM** genuinely distinct from existing POS and CRM software used in Bishkek and Kyrgyzstan (`iiko / Syrve`, `YAROS-Ресторан`, `Poster POS`, `R-Keeper`, and `Paloma365`)—both **already implemented** in the current application and **planned once backed by a full PostgreSQL database**.

To keep this thesis/internship document factually accurate, every capability is explicitly labeled:

- **`✅ Implemented (Prototype)`** — Working today in the deployed React/TypeScript web/PWA app (10 modules, 44 sub-tabs, client-side state + browser `localStorage` for accounts, hardware settings, and receipt archive).
- **`🔜 Planned (Full-DB Roadmap)`** — Designed product capability requiring a backend API, **PostgreSQL** relational database, and/or certified third-party integrations (`GNS FPO/KKM`, `IPC ELQR`, Telegram Bot API, WhatsApp Business API).

### Why Kyrgyzstan's Compact Market Creates Real Differentiation Opportunities

Kyrgyzstan's hospitality automation market is small enough that **large CIS and international vendors do not optimize deeply for local workflows**:

1. **Fragmented multi-vendor stack:** A typical Bishkek restaurant pays separately for a POS/ERP (`iiko` or `Poster`), a fiscal connector (`NEW CAS` / `Neo Fiscal` / `YaKassa`), a loyalty/CRM platform (`Recardme`, `Loyallyst`, or `Sagi`), and a delivery aggregator (`Delever`).
2. **Legacy vs. mobile-first split:** Local 1C-based software (`YAROS-Ресторан`) aligns well with Kyrgyz accounting and double-entry books, but reflects legacy desktop/client-server ergonomics rather than a lightweight, bilingual, mobile-first browser app.
3. **Under-served local realities:** Features tailored specifically to Kyrgyzstan—native end-to-end Kyrgyz (`KY`) back-office UI, the **January 1, 2026 service-fee ban**, informal bazaar/wholesaler procurement with restricted loader accounts, *той* (banquet) planning, and unstable peak-hour internet—are either absent or bolted on via paid custom setup.

---

## 1. Competitive Comparison Matrix (Kyrgyz Market vs. Restaurant CRM)

| Capability | `iiko / Syrve` | `YAROS-Ресторан` (1C) | `Poster POS` / `Paloma365` | `R-Keeper` | **Restaurant CRM (Ours)** |
| --- | --- | --- | --- | --- | --- |
| **Native end-to-end `RU` + `KY` UI** (POS, KDS, back-office, reports) | Partial (RU/EN core; KY via manual menu setup) | Partial (1C RU-centric) | Partial (tablet UI translated; limited KY back-office depth) | Partial (RU-first; manual menu localization) | **`✅ Prototype`** (all 10 modules, 44 sub-tabs, SOPs & X-reports bilingual) |
| **Zero-install Web/PWA** (tablet, laptop, phone, no client-server lock-in) | Desktop/Windows heavy (`iikoFront`/`Office`) | Legacy 1C desktop | Tablet app + web admin | Legacy client-server | **`✅ Prototype`** (single responsive React/PWA app) |
| **Unified single-stack breadth** (POS + KDS + Warehouses + CRM + Banquet Kanban + Inbox + P&L + Audit) | Core POS/ERP; CRM/delivery often add-ons | Strong 1C/accounting; weak modern CRM/inbox | Lightweight POS; needs marketplace add-ons | Modular paid add-ons (`StoreHouse`, `Delivery`, etc.) | **`✅ Prototype`** / **`🔜 Full-DB`** (all workflows inside one schema & UI) |
| **Hyper-restricted mobile staff roles** (e.g., `Грузчик` supply-only, station-locked `bakery_cook`) | Possible with complex dealer config | Complex 1C role setup | Basic role presets | Complex manager config | **`✅ Prototype`** (14 permissions + strict module/tab locks) |
| **Native Jan 2026 service-fee-ban compliance & re-costing simulator** | Manual dealer/admin reconfiguration | Manual reconfiguration | Manual reconfiguration | Manual reconfiguration | **`🔜 Full-DB`** (built-in compliance lock & price-absorption calculator) |
| **Offline-first PWA queue** for Bishkek internet/power drops | Local server required | Local 1C server required | Tablet offline cache | Local server required | **`🔜 Full-DB`** (`IndexedDB` outbox + idempotent PostgreSQL sync) |
| **Bazaar/loader photo receiving + live ingredient price-spike alerts** | Formal invoices only | Formal 1C invoices only | Basic stock receipts | Formal `StoreHouse` docs | **`🔜 Full-DB`** (builds directly on existing `loader` tab) |
| **Kyrgyz banquet (*той*) headcount-to-procurement calculator** | Custom setup / add-on | Banquet module (no lightweight mobile flow) | Not native | Separate module | **`🔜 Full-DB`** (upgrades existing 4-stage Kanban) |
| **Built-in dynamic `ELQR` auto-close + `GNS FPO` pipeline** (single vendor) | Via dealers/external hardware | Via local integrations | Via `NEW CAS` / add-ons | Via local service houses | **`🔜 Full-DB`** (unified webhook + fiscal state machine) |
| **Owner + Staff + Guest Telegram Bot / Mini App** (no extra SaaS fee) | Paid third-party (`Recardme`, `Delever`, custom) | Not native | Paid third-party | Paid third-party | **`🔜 Full-DB`** (native PostgreSQL-backed bot & Mini App) |

---

## 2. Differentiating Features ALREADY Built in This Prototype

Even before attaching PostgreSQL, the current codebase (`src/`) already implements several workflows that are awkward, fragmented, or missing out-of-the-box in standard Bishkek setups:

### 2.1 End-to-End Native Bilingual (`RU / KY`) Operational UI
- **Where in repo:** [`src/i18n/translations.ts`](../../src/i18n/translations.ts) across all **10 modules and 44 sub-tabs** (POS, KDS, floor plan, delivery, comms, menu, inventory, guests, operations, reports).
- **Market difference:** While international systems allow typing dish names in Kyrgyz manually, back-office screens, inventory forms, audit logs, and SOPs remain predominantly Russian. Switching language here immediately translates navigation, operational labels, SOPs, and even generated WhatsApp X-reports—useful for mixed-language teams across Bishkek and regional Kyrgyz cities.

### 2.2 Single-Stack Web/PWA Replacing Multiple Paid Add-Ons
- **Where in repo:** Responsive shell and installable PWA via [`src/hooks/useIsMobile.ts`](../../src/hooks/useIsMobile.ts) and [`src/hooks/usePwaInstall.ts`](../../src/hooks/usePwaInstall.ts), unifying 10 modules (`floor`, `pos`, `kitchen`, `delivery`, `comms`, `menu`, `inventory`, `guests`, `operations`, `reports`) including an `online_menu` editor and `whatsapp` dispatch center.
- **Market difference:** Removes Windows workstation requirements and legacy client-server installation (`R-Keeper`, desktop `iikoOffice`, `1C`), running directly on a manager's phone, waiter's budget tablet, or kitchen display.

### 2.3 Dedicated Restricted Roles Tailored to Local Staff Turnover
- **Where in repo:** [`src/utils/permissions.ts`](../../src/utils/permissions.ts), [`src/components/Modules/Inventory/SupplyDeliveryReportsTab.tsx`](../../src/components/Modules/Inventory/SupplyDeliveryReportsTab.tsx), [`src/components/Modules/Reports/StaffAccountsTab.tsx`](../../src/components/Modules/Reports/StaffAccountsTab.tsx), and [`src/components/Layout/AccountAuthModal.tsx`](../../src/components/Layout/AccountAuthModal.tsx).
- **Market difference:** Supports self-registration (`pending` → manager approval), owner/self-lockout protection, 14 granular permission flags, a station-locked `bakery_cook` shared account, and a temporary **`Грузчик` (`loader`)** role locked strictly to `inventory → supply_reports`. Loaders can report incoming deliveries from their phones without seeing revenue, POS checks, salaries, or supplier balances.

### 2.4 Practical Dine-In Billing & Audit Nuances
- **Where in repo:** `PosModule`, [`src/components/Modules/Pos/PosCheckModals.tsx`](../../src/components/Modules/Pos/PosCheckModals.tsx), [`src/components/Modules/shared/MergeOrdersModal.tsx`](../../src/components/Modules/shared/MergeOrdersModal.tsx), [`src/utils/orderMath.ts`](../../src/utils/orderMath.ts), and [`src/utils/posHardware.ts`](../../src/utils/posHardware.ts).
- **Market difference:** Combines partial split-by-guest/item billing carrying forward `previousPaidItems`/`previousPaidTotal`, order merging across tables preserving `originTableNumber`/`originOrderNumber`, explicit **`House Comp` (`Дом · 0 сом`)** tracking, **`Foreign Guest`** revenue flags, and dual-copy thermal receipt formatting (`localStorage` archive) without installing external drivers for prototype verification.

### 2.5 Double-Count-Free Daily P&L, Pro-Rated OLAP & WhatsApp Shift Dispatch
- **Where in repo:** [`src/components/Modules/Reports/DailyStatsTab.tsx`](../../src/components/Modules/Reports/DailyStatsTab.tsx), [`src/components/Modules/Reports/OlapTab.tsx`](../../src/components/Modules/Reports/OlapTab.tsx), [`src/components/Modules/Reports/AuditTab.tsx`](../../src/components/Modules/Reports/AuditTab.tsx), and [`src/components/Modules/Reports/ShiftTab.tsx`](../../src/components/Modules/Reports/ShiftTab.tsx).
- **Market difference:** Separates ingredient procurement (`procurement`, `bar_supply`, `bakery_supply`) from TechCard COGS so owners do not double-count expenses on busy days, pro-rates check-level discounts across dish categories for accurate `ABC` ranking, logs edits/cancellations in an audit journal, and offers one-tap bilingual WhatsApp X-report sharing—matching how Bishkek owners actually communicate.

---

## 3. New Features This App CAN Bring to the Kyrgyz Market (Full PostgreSQL Backend)

These **7 features** represent concrete gaps where existing POS/CRM solutions in Kyrgyzstan either fail small-to-mid-sized venues or require expensive custom integration.

### 3.1 Native "January 2026 Service-Fee Ban" Compliance & Menu Re-Costing Engine
- **Local Market Gap:** Starting January 1, 2026, Kyrgyzstan's Cabinet of Ministers banned separate mandatory restaurant service fees (typically 10–15%). Venues had to manually strip surcharges out of POS systems, recalculate menu prices without breaking Food Cost %, rework waiter payroll pools, and ensure displayed prices/gram weights satisfy Antimonopoly inspections.
- **How It Works (PostgreSQL + Backend):**
  - A jurisdiction **Compliance Lock** toggle (`kg_2026_no_service_fee`) blocks adding mandatory percentage surcharges to guest bills at the database/API constraint level.
  - A **Menu Price-Absorption Simulator** lets owners roll a former 10–15% fee into base dish prices with clean KGS rounding (e.g., nearest 10/50 сом) while previewing net margin and loyalty cashback impact before committing a single versioned price update (`price_history`).
  - A **Gross-Sales Waiter Commission Pool** replaces separate bill surcharges with transparent internal payroll calculations.
  - Menu/QR outputs automatically include mandatory portion weight (grams/ml) and all-inclusive final prices.
- **Why Incumbents Haven't Done It Well:** International platforms treat service charges as a generic toggle; they do not ship a Kyrgyzstan-specific legal compliance preset and re-costing migration wizard.

### 3.2 Offline-First Local-Sync PWA for Bishkek Internet & Power Drops
- **Local Market Gap:** Evening internet instability in Bishkek frequently causes cloud-dependent terminals to lag, lose orders, or duplicate kitchen tickets, while legacy on-premise systems require expensive dedicated servers and on-site IT visits.
- **How It Works (PostgreSQL + Backend):**
  - Browser clients cache menus, table maps, and active tickets in `IndexedDB` and write mutations into an **idempotent outbox** (UUID operation keys).
  - When connectivity returns, operations replay deterministically to PostgreSQL via conflict-safe server rules (preventing double stock write-offs or lost checks).
  - Optional lightweight local LAN relay (e.g., Raspberry Pi / mini-PC) keeps KDS and kitchen printers running even during total ISP outages.
- **Why Incumbents Haven't Done It Well:** Most solutions force an awkward choice between heavy Windows local servers (`R-Keeper`, `iiko`) or fragile online-only tablet/browser tools.

### 3.3 Closed-Loop Bazaar & Informal Supplier Receiving (`Грузчик` + Photo Proof + Price-Spike Alerts)
- **Local Market Gap:** Many Bishkek cafes purchase produce, meat, and dry goods daily from local bazaars (Osh Bazaar, Orto-Say, Dordoi Food) or small wholesalers who issue handwritten slips rather than electronic invoices—breaking traditional `1C` / `StoreHouse` accounting workflows.
- **How It Works (PostgreSQL + Backend):**
  - Extends the existing restricted **`loader` (`Грузчик`)** view into a fast mobile intake flow: select supplier/bazaar, enter item weights and cash paid, attach **photo proof** of goods/handwritten receipt, and submit to a pending queue.
  - Managers approve/adjust the entry into PostgreSQL stock batches (`inventory_lots`) with linked `cashflow` deductions.
  - **Live Ingredient Price-Spike Alerts:** If meat, oil, or dairy jumps by more than a configured threshold (e.g., `+8%`), PostgreSQL immediately flags every impacted TechCard dish, displaying the new Food Cost % and suggesting updated menu pricing before margins erode quietly.
- **Why Incumbents Haven't Done It Well:** Existing ERPs assume structured formal invoices entered later on a desktop computer by an accountant—not quick mobile photo intake by a loader at 07:00.

### 3.4 Zero-Screenshot Dynamic `ELQR` Auto-Close + Multi-Currency Tourist Preview + Built-In `GNS FPO` Pipeline
- **Local Market Gap:** Small venues accepting QR/mobile transfers frequently suffer from **delayed or forged transfer screenshots** shown to busy waiters. Meanwhile, GNS strictly enforces that non-fiscal **pre-checks** (`предчек`) are not valid payment receipts, and tourist-heavy venues serve guests paying via foreign wallets (`Alipay+` ecosystem) or asking for approximate foreign-currency totals.
- **How It Works (PostgreSQL + Backend):**
  - Generates a **unique dynamic `ELQR` payload per check/split**; incoming bank/IPC webhook confirmations automatically mark the check paid and release the table—zero screenshot verification required.
  - Enforces a **strict fiscal state machine** (`open → precheck_logged → payment_confirmed → fpo_fiscalized`), logging every pre-check print and blocking shift Z-close if un-fiscalized paid checks remain.
  - Prints/displays optional **indicative foreign-currency totals** (`USD`, `RUB`, `CNY`, `KZT` synced daily from NBKR rates) for tourists while strictly recording legal settlement in KGS.
- **Why Incumbents Haven't Done It Well:** Currently requires stitching together separate third-party connectors (`NEW CAS`, `Neo Fiscal`, separate QR display hardware) and extra monthly fees.

### 3.5 Kyrgyz Banquet (*Той*) Headcount-to-Procurement & Deposit Engine
- **Local Market Gap:** High-capacity banquet halls and family restaurants in Kyrgyzstan rely heavily on *той* bookings (50–500+ guests), involving per-table (*стол*) pricing, staged deposits, client-supplied drinks/produce, and large advance butcher/bazaar orders. Standard table-reservation tools built for 2–6-seat European cafes fit poorly.
- **How It Works (PostgreSQL + Backend):**
  - Upgrades the existing 4-stage `banquets` Kanban (`inquiry → menu_prep → prepaid → done`) into full relational records: `banquet_events`, `banquet_table_sets`, `banquet_deposits` (cash/ELQR schedule with balances due), and `client_supplied_items` (so kitchen/warehouse never double-deducts guest-brought items).
  - One click multiplies confirmed guest/table counts against PostgreSQL TechCards to produce a **net advance supplier purchase list** and prep sheet for each kitchen station (`hot`, `cold`, `bakery`, `bar`).
- **Why Incumbents Haven't Done It Well:** `iiko` and `Poster` treat banquets as oversized regular checks; specialized local features usually require custom 1C modules (`YAROS`).

### 3.6 Native All-in-One Telegram Bot & Mini App (Owner + Staff + Guest)
- **Local Market Gap:** In Bishkek, Telegram is used daily by both staff and guests. Today, venues must buy separate subscriptions (`Recardme`, `Loyallyst`, `Delever`) just to get Telegram ordering, loyalty alerts, and owner notifications.
- **How It Works (PostgreSQL + Backend):**
  - **Owner Bot:** Instant Z-reports, real-time anti-fraud alerts (check voids, repeated pre-check reprints, abnormal `House Comp` discounts, cash drawer mismatches).
  - **Staff Bot:** Stop-list updates, loader delivery submission pings, shift roster reminders in `RU` or `KY`.
  - **Guest Mini App:** Zero-download QR/Telegram ordering, table booking, live order status, and loyalty balance tied directly to PostgreSQL `guests` and `dishes`—eliminating separate aggregator middleware for direct orders.
- **Why Incumbents Haven't Done It Well:** Incumbents monetize guest CRM, Mini Apps, and delivery routing as separate ecosystem products.

### 3.7 Zero-Training Waiter Sandbox & Audit-Based Anti-Theft Anomaly Scoring
- **Local Market Gap:** High waiter turnover in Bishkek cafes forces managers to spend hours retraining staff and exposes venues to accidental voids, wrong modifiers, and unrecorded revenue.
- **How It Works (PostgreSQL + Backend):**
  - **Live-Menu Sandbox Mode:** New hires train on the exact current menu, modifiers, and table plan using an isolated `is_training = true` flag/schema that never touches real cash shifts, FPO fiscal logs, or warehouse stock.
  - **Anomaly Scoring Engine:** Queries PostgreSQL `audit_log`, `closed_checks`, and `precheck` logs to compute risk flags per shift/employee (e.g., high pre-check-to-closed-check ratio, voids immediately after pre-check print, clustered late-night discounts).
- **Why Incumbents Haven't Done It Well:** Training modes are usually clumsy duplicate databases, and anti-theft analytics sit behind expensive enterprise BI add-ons or third-party bots.

---

## 4. Honest Gaps & Engineering Requirements (Current Prototype → Production)

To defend this project honestly as a diploma/internship work, the following current limitations and production prerequisites must be stated clearly:

1. **Current prototype seed-data contradiction (action recommended):** In [`src/data/mockData.ts`](../../src/data/mockData.ts#L1356-L1363), `SEED_DISCOUNTS` still contains an active automatic surcharge rule (`disc4`: `"Обслуживание в зале (+10%)"`). This contradicts Kyrgyzstan's January 1, 2026 ban documented in the companion paper and should be disabled/removed when introducing Compliance Mode.
2. **Database & concurrency:** Browser state and `localStorage` cannot serve multiple concurrent terminals safely. Moving to **PostgreSQL** requires ACID transactions (row-level locking / atomic stock deductions), normalized relational constraints (`orders`, `order_items`, `stock_movements`, `audit_log`, `fiscal_receipts`), and automated backups.
3. **Real security & authentication:** Client-side PIN verification (`localStorage`) is strictly for prototype demonstration. Production requires server-side Argon2/bcrypt PIN/password hashing, short-lived JWT or HTTP-only session cookies, and API-level RBAC enforcement (so even inspecting network requests cannot bypass `loader` or `bakery_cook` restrictions).
4. **Formal external compliance & onboarding:**
   - **Fiscalization:** Direct production fiscal reporting requires certified software status or integration via an accredited Kyrgyzstan FPO/OFD provider (`ofd1.kg`, `NEW CAS`, `Neo Fiscal`, etc.).
   - **Payments:** Dynamic `ELQR` auto-confirmation requires a signed merchant agreement with a Kyrgyz commercial bank / IPC (`ЗАО «МПЦ»` / `Элкарт`).
   - **Messaging:** Official WhatsApp dispatch (beyond client-side `wa.me` links) requires WhatsApp Business API templates; Telegram requires a registered bot token + webhook server.

---

## 5. Phased Implementation Roadmap

| Phase | Scope | Key Deliverables |
| --- | --- | --- |
| **Phase 0 — Current Prototype (`✅ Done`)** | Client-side React/TypeScript/Vite PWA on Firebase Hosting | 10 modules / 44 sub-tabs, bilingual `RU/KY`, granular RBAC (`loader`, `bakery_cook`), split/merge checks, `House Comp`, TechCard P&L, OLAP ABC, WhatsApp X-report links, dual-copy receipt formatting |
| **Phase 1 — PostgreSQL Core MVP (`🔜 Next`)** | Backend API + PostgreSQL + real security + offline sync | REST/WebSocket API, ACID inventory/order schema, hashed PIN/JWT RBAC, `IndexedDB` offline outbox, **Jan 2026 Compliance Lock & Menu Re-Costing Simulator**, disabled `disc4` surcharge |
| **Phase 2 — Kyrgyz Market Differentiators (`🔜 Future`)** | Local integrations & high-value workflows | Bazaar/loader photo intake + price-spike alerts, dynamic `ELQR` webhook auto-close + FPO state machine, *той* banquet headcount-to-procurement engine, native Telegram Bot/Mini App (owner/staff/guest), waiter sandbox & anomaly scoring |

---

## Key References
- Companion ecosystem paper: [`Bishkek Restaurant CRM Analysis (revised).docx`](./Bishkek%20Restaurant%20CRM%20Analysis%20%28revised%29.docx)
- System modules & architecture: [`../MODULES_REFERENCE.md`](../MODULES_REFERENCE.md), [`../RECENT_CHANGES_OVERVIEW.md`](../RECENT_CHANGES_OVERVIEW.md), [`../ARCHITECTURE.md`](../ARCHITECTURE.md)
- Verified source modules cited above: `src/i18n/translations.ts`, `src/utils/permissions.ts`, `src/utils/orderMath.ts`, `src/utils/posHardware.ts`, `src/data/mockData.ts`, `src/components/Modules/Inventory/SupplyDeliveryReportsTab.tsx`, `src/components/Modules/Reports/DailyStatsTab.tsx`, `src/components/Modules/Reports/OlapTab.tsx`, `src/components/Modules/Reports/ShiftTab.tsx`, `src/components/Modules/Reports/AuditTab.tsx`
