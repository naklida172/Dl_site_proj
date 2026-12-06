# Restaurant CRM — Condensed Guide (Quick Overview)

> **Reading time:** ~2 minutes · **Project:** `restaurant-crm-prototype` (`v1.0.0`) · **Full Index:** [README.md](./README.md)

---

## What Is This App?

**Restaurant CRM** is an interactive web and installable mobile (PWA) prototype for managing an entire restaurant—from seating guests and taking table orders to kitchen cooking displays, delivery dispatch, warehouse inventory, and shift closing. Inspired by **r_keeper 7** and **StoreHouse**, it runs in **Russian (`ru`)** and **Kyrgyz (`ky`)**, displays prices in Kyrgyz som (`сом`), and works seamlessly on both desktop POS monitors and staff smartphones.

---

## Quick Start (3 Commands)

```bash
npm install        # 1. Install dependencies (first time only)
npm run dev        # 2. Start local dev server at http://localhost:5173
npm run build      # 3. Type-check and build production files into dist/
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
| **План зала** (`floor`) | Interactive floor map (Main Hall, Terrace & VIP), live table statuses, reservation log, and guest booking widget. |
| **Касса и Заказы** (`pos`) | Order terminal with guest seats (`Г1`–`Г8`), courses, modifiers, table transfers, split checks, prechecks, payments, and refunds. |
| **Кухня (KDS)** (`kitchen`) | Kitchen Display System tickets (`New → Cooking → Ready → Served`), print stations/backup printers, and portion stop-list. |
| **Доставка** (`delivery`) | Delivery order tracking (`Accepted → Cooking → On Way → Delivered`), courier assignment, and delivery zones. |
| **Чат и обращения** (`comms`) | Internal shift chat channels, guest inbox (WhatsApp/Instagram/Telegram) with 1-click convert to booking/delivery, and alerts. |

### Back-Office (Management & Analytics)

| Module | What It Does |
| --- | --- |
| **Справочник «Меню»** (`menu`) | Dishes, categories, modifier schemas, combo sets, and time-based price schedules. |
| **Склад и техкарты** (`inventory`) | Technical recipe cards (Food Cost & margin), stock levels with low-stock alerts, stock documents, and supplier ordering. |
| **Гости и лояльность** (`guests`) | Guest CRM & loyalty tiers, discounts/surcharges, customer segments & campaigns, banquet Kanban pipeline, and NPS reviews. |
| **Операции и авто** (`operations`) | Shift checklists & tasks, restaurant event calendar, automation triggers, external integrations, and SOP knowledge base. |
| **Смены и отчёты** (`reports`) | Cash shift X/Z reports & cash drawer ops, OLAP analytics & ABC dish ranking, staff PINs/permissions, and weekly shift grid. |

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
└── src/
    ├── main.tsx                  # React root mount + production SW registration
    ├── App.tsx                   # Module router + document lang/title sync
    ├── types/index.ts            # All TypeScript domain interfaces
    ├── i18n/translations.ts      # RU/KY dictionary, module list, formatSom()
    ├── data/mockData.ts          # Initial in-memory demo data (38 SEED_* exports)
    ├── store/RestaurantContext.tsx # Central React Context state + all business actions
    ├── hooks/                    # useIsMobile() and usePwaInstall()
    ├── styles/theme.css          # Monochrome design system + responsive/mobile CSS
    └── components/
        ├── Layout/               # AppShell, Modal, Toast
        └── Modules/              # 10 feature modules (*Module.tsx)
```

---

## Important Prototype Notes

- **In-memory state only**: All changes (new orders, checkouts, stop-list edits, new dishes) live in React state (`RestaurantContext`) and reset when you refresh the browser.
- **No backend or login yet**: There is no server database or authentication; the active operator defaults to **Айжан Садыкова** on **Shift #42**.
- **Not in Git**: This `docs/` folder is excluded from Git commits via `.gitignore`.

---

## Need More Detail?

- Setting up locally? → [Getting Started](./GETTING_STARTED.md)
- How the modules work in detail? → [Modules Reference](./MODULES_REFERENCE.md) or [User Guide](./USER_GUIDE.md)
- Working on the code or styling? → [Architecture](./ARCHITECTURE.md), [Data Model & API](./DATA_MODEL_AND_API.md), [Styling & UI](./STYLING_AND_UI.md)
- Building and deploying to Firebase? → [Deployment & Operations](./DEPLOYMENT_AND_OPERATIONS.md)
