# 1. Conceptual Architecture Diagram

This diagram shows the full picture of **Restaurant CRM** from the outside in. It connects the real people working in a cafe or restaurant in Bishkek to the screens they use, the main business areas of the app, and the data layer behind it. Right now the system runs as a browser-based prototype, and it is also designed to plug into a full PostgreSQL backend later with no loss in functionality.

## 1.1 High-Level Conceptual Diagram

```mermaid
flowchart TB
    subgraph Actors["1. People Using the System"]
        owner["Owner / Admin"]
        cashier["Cashier"]
        waiter["Waiter"]
        cook["Kitchen / Bakery Cook"]
        loader["Loader / Грузчик (Temp Role)"]
        courier["Delivery Courier"]
        guest["Restaurant Guest"]
    end

    subgraph Access["2. Access & Interface Layer"]
        desktop["Desktop POS & Back-Office Browser (> 768px)"]
        mobile["Mobile Phone & Tablet PWA (<= 768px)"]
        i18n["Bilingual Engine (RU / KY Live Switch)"]
        guest_ch["Planned Guest Channel (QR / Telegram Mini App)"]
    end

    subgraph Domains["3. Core Functional Domains (10 Modules, 44 Sub-Tabs)"]
        foh["Front-of-House Service: Floor Plan, Bookings, POS, Split/Merge Checks, KDS, Delivery"]
        boh["Back-of-House & Stock: Menu, TechCards, 4 Warehouses, Suppliers, Loader Supply Reports"]
        crm["Guest CRM & Comms: Loyalty Tiers, Banquets, Reviews, Shift Chat, Inbox, Checklists, SOPs"]
        fin["Finance, Access & Audit: X/Z Reports, Daily P&L, OLAP ABC, Audit Log, 14-Flag RBAC"]
    end

    subgraph CurrentData["4A. Current Temporary Prototype Layer"]
        mem["In-Memory React State (RestaurantContext)"]
        ls["Browser localStorage (4 Keys: Accounts, Active User, Hardware, Receipt Archive)"]
        client_io["Browser Outputs (window.print Receipts, wa.me Links, Audio Chime)"]
    end

    subgraph FutureData["4B. Planned Full-DB Production Layer"]
        api["Backend API (REST + WebSocket + JWT RBAC)"]
        pg["PostgreSQL Database + Daily Backups + Photo Storage"]
        kg_ext["Local Kyrgyz Rails (GNS FPO/KKM, IPC ELQR, Telegram Bot, WhatsApp API)"]
    end

    owner --> desktop
    owner --> mobile
    cashier --> desktop
    waiter --> mobile
    waiter --> desktop
    cook --> desktop
    cook --> mobile
    loader --> mobile
    courier --> mobile
    guest --> guest_ch

    desktop --> i18n
    mobile --> i18n
    i18n --> foh
    i18n --> boh
    i18n --> crm
    i18n --> fin
    guest_ch -.-> foh
    guest_ch -.-> crm

    foh --> mem
    boh --> mem
    crm --> mem
    fin --> mem
    mem --> ls
    fin --> client_io

    mem -. "Phase 1 Migration" .-> api
    api -.-> pg
    api -.-> kg_ext
```

## 1.2 Who Uses the App (Actors)

Every role in the restaurant has a clear job and only sees what they need.

| Actor | Role Key in Code | Main Job | Access Scope |
| --- | --- | --- | --- |
| **Owner / Admin** | `owner`, `admin` | Runs the whole venue, checks P&L, approves new accounts, edits roles and prices. | All 10 modules (owner cannot be demoted or blocked by non-owners). |
| **Cashier** | `cashier` | Opens/closes shifts, takes payments, splits checks, handles refunds and delivery. | `floor`, `pos`, `delivery`, `comms`, `inventory`, `guests`, `reports`. |
| **Waiter** | `waiter` | Manages tables, takes dine-in orders with modifiers, sends tickets to kitchen. | Focused front-of-house workflow (blocked from admin/account changes). |
| **Kitchen / Bakery Cook** | `head_chef`, `bakery_cook` | Works on the KDS screen, tracks stop-list limits, checks prep tasks. | `bakery_cook` is station-locked and sees `kitchen`, `inventory`, `comms`, `operations`. |
| **Loader (`Грузчик`)** | `loader` *(temporary)* | Reports delivered products and quantities from suppliers or bazaars. | Strictly locked to `inventory -> supply_reports`. Everything else is blocked. |
| **Delivery Courier** | Managed in `delivery` | Assigned to active delivery orders and tracked across Bishkek zones. | Managed by cashiers/admins today; mobile bot view planned. |
| **Restaurant Guest** | External | Books tables, checks menu, leaves reviews, orders via messengers or QR. | Uses booking widget / inbox today; Telegram Mini App planned. |

## 1.3 The Four Functional Pillars

Instead of forcing cafes in Bishkek to pay for 3 or 4 separate systems, everything is grouped into four connected pillars inside one web app:

1. **Front-of-House Service (`floor`, `pos`, `kitchen`, `delivery`):** Covers a guest from the moment they book a table until the check is closed. Not only does it support dine-in modifiers, guest seats, courses, split bills, and table merging, but it also sends items straight to the right KDS cooking station and manages couriers.
2. **Back-of-House & Stock Control (`menu`, `inventory`):** Keeps dish prices, combos, online menu items, tech cards, and four separate warehouses (`Kitchen`, `Bar`, `Bakery`, `Cold`) connected. Supply stock is regularly monitored, and the temporary `loader` role lets receiving staff log incoming goods without touching cash or sales.
3. **Guest CRM & Communications (`guests`, `comms`, `operations`):** Stores loyalty levels, discounts, banquets, and guest reviews. Also includes internal shift chat, a shared guest inbox (`WhatsApp`, `Instagram`, `Telegram` messages converted straight into bookings or delivery), checklists, a calendar, and staff guides (`SOPs`).
4. **Finance, Access & Audit (`reports` + RBAC):** Tracks X/Z shift reports, Daily P&L without double-counting supply purchases, `ABC` dish sales stats, staff schedules, and an audit log for edits or cancellations. Every sensitive action is checked against 14 permission flags.

## 1.4 Key Design Choices

- **White-and-grey clean interface:** High contrast makes buttons easy to tap fast during busy dinner hours. It takes inspiration from proven POS workflows without copying another product.
- **Bilingual from day one (`RU / KY`):** Mixed-language teams in Bishkek and other Kyrgyz cities can switch between Russian and Kyrgyz at any moment, even inside shift reports sent to WhatsApp.
- **One responsive web/PWA codebase:** The same app adapts from wide desktop cash registers down to phone screens (`<= 768px`), so small venues do not need to buy extra Windows servers.

## 1.5 Current Prototype vs. Full Database Scope

Right now, the dotted lines in the diagram are **not built yet**. All live data sits in React memory (`RestaurantContext`) and four `localStorage` keys. This is a temporary step so we can test every screen and workflow fast. Later, moving to a backend API with **PostgreSQL** turns this prototype into a multi-terminal production system with real login security, offline sync, `GNS FPO/KKM` receipts, automatic `ELQR` payment checks, and a native Telegram Bot / Mini App.

> **Important compliance note:** The seed data currently still includes an active `+10%` hall service fee (`disc4` in `src/data/mockData.ts`). Before production use in Kyrgyzstan, that rule must be turned off to match the January 1, 2026 ban on separate restaurant service fees.
