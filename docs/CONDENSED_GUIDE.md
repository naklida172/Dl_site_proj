# Restaurant CRM — Condensed Guide (Quick Overview)

> **Reading time:** ~2–3 minutes · **Project:** `restaurant-crm-prototype` (`v1.0.0`) · **Full Index:** [README.md](./README.md) · **Recent Changes:** [RECENT_CHANGES_OVERVIEW.md](./RECENT_CHANGES_OVERVIEW.md)

---

## What Is This App?

**Restaurant CRM** is an interactive web and installable mobile (PWA) prototype for managing an entire restaurant—from seating guests and taking table orders to kitchen cooking displays, delivery dispatch, warehouse inventory, and shift closing. Inspired by **r_keeper 7** and **StoreHouse**, it runs in **Russian (`ru`)** and **Kyrgyz (`ky`)**, displays prices in Kyrgyz som (`сом`), and works seamlessly on both desktop POS monitors and staff smartphones.

---

## Quick Start (3 Commands)

```bash
npm install        # 1. Install dependencies (first time only)
npm run dev        # 2. Start local dev server at http://localhost:5173
npm test           # 3. Run starter Vitest unit tests
npm run build      # 4. Type-check and build production files into dist/
```

To preview the production build locally (required to test PWA offline caching):

```bash
npx vite preview --port 4173
```

To deploy to Firebase Hosting (project `crm-cafe-5a57c`):

```bash
npm run deploy
```

---

## What It Can Do (The 10 Modules at a Glance)

### Front-of-House (Daily Service)

| Module | What It Does |
| --- | --- |
| **План зала** (`floor`) | Interactive floor map (Main Hall, Terrace & VIP), table CRUD management, live statuses, House Comp / Foreign table open buttons, reservations, and booking widget. |
| **Касса и Заказы** (`pos`) | Table-grouped orders, guest seats (`Г1`–`Г8`), partial split checkout & order merging, per-dish editing, dual-copy thermal receipts, previously paid summaries, and local archive. |
| **Кухня (KDS)** (`kitchen`) | Kitchen Display System tickets (`New → Cooking → Ready → Served`), print stations/backup printers, and portion stop-list. |
| **Доставка** (`delivery`) | Delivery order tracking (`Accepted → Cooking → On Way → Delivered`), courier assignment, and delivery zones. |
| **Чат и обращения** (`comms`) | Internal shift chat channels, guest inbox (WhatsApp/Instagram/Telegram) with 1-click convert to booking/delivery, and alerts. |

### Back-Office (Management & Analytics)

| Module | What It Does |
| --- | --- |
| **Справочник «Меню»** (`menu`) | Dishes (full CRUD), categories, modifier schemas, combo sets, time-based price schedules, flagged dishes, and live Online Menu (`Редактор` / `Вид гостя`). |
| **Склад и техкарты** (`inventory`) | Technical recipe cards, Bar/Bakery/Kitchen/Cold warehouses with inter-department transfers, stock movements, supplier orders, and cashflow expense tracking. |
| **Гости и лояльность** (`guests`) | Guest CRM & loyalty tiers, discounts/surcharges, customer segments & campaigns, banquet Kanban pipeline, and NPS reviews. |
| **Операции и авто** (`operations`) | Shift checklists & tasks, December 2026 event calendar, automation triggers, external integrations, and SOP knowledge base. |
| **Смены и отчёты** (`reports`) | Cash shift X/Z reports, OLAP & ABC ranking, Daily & Per-Dish P&L, audit journal, staff schedule, PIN accounts, and 14-permission RBAC matrix. |

---

## Desktop vs. Mobile Experience

- **Desktop (`> 768px`)**: Collapsible left sidebar with Front/Back groups, command bar with inline search, sub-tab strip, and multi-column workspaces (dot-grid floor map + inspector, 2-pane POS terminal, split chat panes, full tables).
- **Mobile (`<= 768px`)**:
  - **5-tab bottom navigation bar**: `Зал`, `Касса`, `Кухня`, `Доставка`, and `Ещё` (which opens a slide-up drawer with the other 6 modules, language switcher, shift status, and PWA install button).
  - **Touch-optimized layouts**: Card lists instead of wide tables, `Меню` / `Заказ` tab switcher + sticky checkout bar in POS, `Список` / `Карта` toggle on Floor, 2-step chat navigation, swipeable banquet Kanban, and bottom-sheet modals.
  - **Installable PWA**: Works standalone when added to home screen and caches the app shell offline (`public/sw.js`).

---

## Project Map

```text
├── index.html                    # HTML shell + PWA/Apple mobile meta tags
├── firebase.json / .firebaserc   # Firebase Hosting config (serves dist/, project crm-cafe-5a57c)
├── public/
│   ├── manifest.webmanifest      # App install metadata
│   ├── sw.js                     # Offline service worker (cache: rcrm-pwa-v1)
│   └── icons/                    # SVG + PNG (192, 512, maskable-512) app icons
├── tests/                        # Starter Vitest unit tests (dateTime, orderMath, permissions, translations)
└── src/
    ├── main.tsx                  # React root mount + production SW registration
    ├── App.tsx                   # Role-guarded module router + document lang/title sync
    ├── types/index.ts            # All TypeScript domain interfaces
    ├── i18n/translations.ts      # RU/KY dictionary, module list, tx(), formatSom()
    ├── data/mockData.ts          # Initial demo data (SEED_* exports, aligned to 2026-12-15)
    ├── utils/                    # Pure helpers: dateTime, orderMath, inventoryMath, permissions, posHardware
    ├── store/RestaurantContext.tsx # Central React Context state + all business actions
    ├── hooks/                    # useIsMobile() and usePwaInstall()
    ├── styles/theme.css          # Monochrome design system + responsive/mobile/print CSS
    └── components/
        ├── Layout/               # AppShell, AccountAuthModal, Modal, Toast
        └── Modules/              # 10 modules + sub-tabs under Floor/, Inventory/, Pos/, Reports/, shared/
```

---

## Important Prototype Notes

- **Mostly in-memory state**: Orders, tables, and inventory edits live in React state (`RestaurantContext`) and reset on page refresh, while hardware settings, receipt archive, and staff accounts also sync with `localStorage`.
- **PIN Login & Accounts**: Staff can switch roles or sign in via 4–6 digit PIN and submit new pending accounts (`AccountAuthModal`), approved under **Смены и отчёты → Аккаунты**. The default active operator is **Айжан Садыкова** on **Shift #42**.

---

## Need More Detail?

- Setting up locally? → [Getting Started](./GETTING_STARTED.md)
- How the modules work in detail? → [Modules Reference](./MODULES_REFERENCE.md) or [User Guide](./USER_GUIDE.md)
- Working on the code or styling? → [Architecture](./ARCHITECTURE.md), [Data Model & API](./DATA_MODEL_AND_API.md), [Styling & UI](./STYLING_AND_UI.md)
- Building and deploying to Firebase? → [Deployment & Operations](./DEPLOYMENT_AND_OPERATIONS.md)
