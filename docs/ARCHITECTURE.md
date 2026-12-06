# Software Architecture & Design Decisions

| Field | Value |
| --- | --- |
| **Document Type** | Explanation (Diátaxis / arc42-style) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | Software Architects, Frontend Engineers |
| **Status** | Active |

---

## 1. Architectural Overview

**Restaurant CRM** is a client-side Single-Page Application (SPA) and installable Progressive Web App (PWA) simulating an integrated restaurant operating system modeled after **r_keeper 7** (front-of-house POS, menu directory, service printing, KDS) and **StoreHouse** (tech cards, food cost, warehouse inventory).

### Core Stack
- **UI Runtime**: React `18.3.1` (functional components, Hooks, Context API).
- **Language**: TypeScript `5.6.3` with strict compiler flags (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`).
- **Build & Tooling**: Vite `5.4.11` with `@vitejs/plugin-react` `4.3.4`.
- **Icons**: `lucide-react` `0.468.0`.
- **Styling**: Single CSS design token & layout stylesheet (`src/styles/theme.css`) using CSS custom properties and responsive media queries.
- **Hosting & PWA**: Static build served via Firebase Hosting (`firebase.json`) with a zero-dependency Service Worker (`public/sw.js`).

---

## 2. Component Hierarchy

The application mounts in `src/main.tsx`, wraps the tree in `RestaurantProvider`, renders `AppShell` (adaptive desktop rail / mobile bottom navigation), and switches the active module view inside `ActiveRestaurantView` (`src/App.tsx`).

```mermaid
flowchart TD
    Main["src/main.tsx (React Root + Prod SW Registration)"] --> App["src/App.tsx (RestaurantProvider)"]
    App --> Shell["AppShell.tsx (Nav Rail / Mobile Bottom Bar / More Sheet / Search / Toasts)"]
    App --> Router["ActiveRestaurantView (switch activeModule)"]

    Router --> Floor["FloorModule (floor)"]
    Router --> Pos["PosModule (pos)"]
    Router --> Kitchen["KitchenModule (kitchen)"]
    Router --> Delivery["DeliveryModule (delivery)"]
    Router --> Comms["CommsModule (comms)"]
    Router --> Menu["MenuDirectoryModule (menu)"]
    Router --> Inventory["InventoryModule (inventory)"]
    Router --> Guests["GuestsModule (guests)"]
    Router --> Ops["OperationsModule (operations)"]
    Router --> Reports["ReportsModule (reports)"]

    Shell --> Modal["Modal.tsx (Dialog / Mobile Bottom Sheet)"]
    Shell --> Toast["Toast.tsx (ToastStack)"]
```

### Repository Structure
```text
├── index.html                           # Document entry, Inter font, PWA meta tags
├── firebase.json                        # Hosting rewrites + SW/manifest Cache-Control headers
├── .firebaserc                          # Default Firebase project ("crm-cafe-5a57c")
├── public/
│   ├── manifest.webmanifest             # PWA manifest (standalone, theme #252C37)
│   ├── sw.js                            # Service worker (rcrm-pwa-v1)
│   └── icons/                           # icon.svg, icon-192.png, icon-512.png, icon-maskable-512.png
└── src/
    ├── main.tsx                         # Entry point & production SW registration
    ├── App.tsx                          # Module switcher & document lang/title effect
    ├── types/index.ts                   # Domain interfaces & unions
    ├── i18n/translations.ts             # Module definitions, RU/KY labels, tx(), formatSom()
    ├── data/mockData.ts                 # Seed arrays & shift object (38 SEED_* exports)
    ├── store/RestaurantContext.tsx      # Centralized in-memory state + business actions
    ├── hooks/
    │   ├── useIsMobile.ts               # Media query hook (default 768px)
    │   └── usePwaInstall.ts             # beforeinstallprompt + standalone detection
    ├── styles/theme.css                 # Tokens, desktop shell, responsive/mobile rules
    └── components/
        ├── Layout/                      # AppShell.tsx, Modal.tsx, Toast.tsx
        └── Modules/                     # 10 domain modules (*Module.tsx)
```

---

## 3. State Management & Cross-Module Data Flow

All domain state resides in `RestaurantContext` (`src/store/RestaurantContext.tsx`). Mutations made in one module immediately propagate to all other modules without page reloads or external stores.

```mermaid
sequenceDiagram
    participant Floor as FloorModule
    participant Store as RestaurantContext
    participant POS as PosModule
    participant KDS as KitchenModule
    participant Reports as ReportsModule

    Floor->>Store: openTableOrder(tableId)
    Store-->>Floor: Set table status = "occupied", activeOrderId
    Store-->>POS: Create OrderTicket & navigate to ("pos", "terminal")

    POS->>Store: addDishToOrder(orderId, dish, seat, course, mods, note)
    Store-->>POS: Append OrderItem (+ decrement dish.remainingLimit if set)

    POS->>Store: sendOrderToKitchen(orderId)
    Store-->>KDS: Group unsent items by (stationId, course) -> KitchenTickets
    Store-->>KDS: Increment PrintStation.printedCount
    Store-->>POS: Mark items sentToKitchen = true

    POS->>Store: payAndCloseOrder(orderId, payments)
    Store-->>POS: Create ClosedCheck, remove active OrderTicket
    Store-->>Floor: Reset table status = "free"
    Store-->>Reports: Update CashShift totals (cash/card/qr/bonus, checksCount)
```

### Notable Cross-Module Coupling Rules
- **Stop-list auto-trigger**: Calling `addDishToOrder()` decrements `dish.remainingLimit` if defined; reaching `0` automatically flips `dish.stopListed = true`.
- **Inbox conversion**: `convertInboxToReservation()` creates a `Reservation` on the first free table and marks the table `reserved`; `convertInboxToDelivery()` creates a new `DeliveryOrder` in `accepted` status.
- **Supplier procurement**: `orderFromSupplier()` creates a draft `receipt` `StockDocument` in Inventory.
- **Staff onboarding**: `addStaffMember()` automatically appends a default Monday–Friday morning weekly schedule row in `weeklyShifts`.

---

## 4. Responsive Dual-Mode Architecture

The UI uses a two-layer responsive strategy so desktop ergonomics (`> 768px`) remain intact while mobile devices (`<= 768px`) get native-feeling navigation and touch controls:

1. **CSS Breakpoint Layer (`src/styles/theme.css`)**:
   - **`<= 1024px` (Tablet)**: Multi-column split layouts (`.floor-layout`, `.pos-layout`, `.split-2`, `.cal-split`) collapse to single-column vertical flow; `.smart-search` narrows to `190px`.
   - **`<= 768px` (Mobile)**:
     - Hides `.rcrm-rail`, `.desktop-only-flex`, `.smart-search`, and `.subnav-meta`.
     - Switches `.rcrm-shell` to vertical `100dvh` flex layout with `.mobile-bottom-nav` pinned at the bottom (`env(safe-area-inset-bottom)`).
     - Transforms `.modal-box` into a bottom sheet with `.modal-sheet-handle`.
     - Forces `font-size: 16px` on `.input`, `.select`, and `.textarea` to prevent iOS Safari auto-zoom on focus.
     - Stacks `.form-row-2`, `.cards-grid`, and `.kds-grid` to 1 column; sets `.kpi-grid` and `.pos-menu-grid` to 2 columns; enables horizontal scroll-snap on `.kanban-board`.
   - **`<= 420px` (Compact Phone)**: Hides `.cmd-quick-label` so the Quick Order button renders as a compact `+` icon button.
2. **Structural Adaptation Layer (`src/hooks/useIsMobile.ts`)**:
   - `useIsMobile(768)` subscribes to `window.matchMedia('(max-width: 768px)')`.
   - Modules use `isMobile` to switch complex desktop layouts (multi-column `.data-table`, dual `.split-2` chat/directory views, dot-grid map + side inspector) into mobile-optimized patterns (`.mobile-record-card` lists, 2-step list → thread chat, `Меню` / `Заказ` POS pane switcher with sticky checkout bar, 7-day tap-to-cycle schedule grid, and bottom-sheet table inspector).

---

## 5. PWA & Offline Architecture

- **Web App Manifest (`public/manifest.webmanifest`)**: Configures `display: "standalone"`, `theme_color: "#252C37"`, `background_color: "#F6F7F9"`, `start_url: "/"`, and four icons (`192x192`, `512x512`, `512x512` maskable, and vector `icon.svg`).
- **Service Worker (`public/sw.js`)**:
  - Cache bucket: `rcrm-pwa-v1`.
  - **Install**: Pre-caches `['/', '/index.html', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png']` and calls `self.skipWaiting()`.
  - **Activate**: Deletes old cache keys and calls `self.clients.claim()`.
  - **Fetch** (same-origin `GET` only):
    - `request.mode === 'navigate'`: **Network-first**, updating `/index.html` cache on success and falling back to cached `/index.html` when offline.
    - `/assets/*`, `/icons/*`, `/manifest.webmanifest`: **Stale-while-revalidate**, serving cached entries immediately while refreshing in the background.
- **Install Prompt (`src/hooks/usePwaInstall.ts`)**: Intercepts `beforeinstallprompt` and detects standalone display mode so `AppShell` displays the **Установить приложение / Тиркемени орнотуу** button inside the mobile More drawer only when installable.

---

## 6. Localization Architecture

- Supported locales: `'ru'` (default) and `'ky'` (`Lang` type in `src/types/index.ts`).
- Bilingual strings use `LText = { ru: string; ky: string } | string`, allowing user-entered runtime items (strings) and seeded/UI labels (`{ ru, ky }` objects) to coexist seamlessly.
- `tx(value, lang)` resolves the active translation with a fallback to `.ru`.
- `formatSom(amount)` formats rounded integers using `toLocaleString('ru-RU')` followed by ` сом`.
- `App.tsx` synchronizes `document.title` and `document.documentElement.lang` whenever `lang` changes.

---

## 7. Architecture Decision Records (ADRs)

### ADR-001: Single In-Memory React Context (`RestaurantContext`)
- **Decision**: Consolidate all 10 modules' state and actions into one central `RestaurantContext` (`src/store/RestaurantContext.tsx`) seeded from `src/data/mockData.ts`.
- **Rationale**: Eliminates backend setup and external state libraries while enabling instantaneous cross-module workflows (Floor → POS → KDS → Shift Reports).
- **Consequences**: Data resets on page reload; moving to production requires splitting domain state or syncing actions to an API/database layer.

### ADR-002: Hybrid Responsive Design (`theme.css` + `useIsMobile`)
- **Decision**: Combine CSS media queries with a lightweight `useIsMobile(768)` hook instead of maintaining a separate mobile codebase or duplicate routes.
- **Rationale**: Preserves 100% feature parity across desktop and mobile while allowing structural swaps (such as replacing wide admin tables with touch cards and splitting POS panes on phones).
- **Consequences**: Modules that render different mobile structures carry conditional JSX branches (`isMobile ? ... : ...`).

### ADR-003: Custom Zero-Dependency Service Worker & Static Icons
- **Decision**: Author `public/sw.js`, `public/manifest.webmanifest`, and static `public/icons/*` files directly rather than adding `vite-plugin-pwa` / Workbox dependencies.
- **Rationale**: Keeps `package.json` lean, makes caching rules (`rcrm-pwa-v1`) fully explicit, and works predictably with Vite's `public/` asset copy and Firebase Hosting headers.
- **Consequences**: Shell cache version (`CACHE_NAME` in `public/sw.js`) must be bumped manually when pre-cached shell files change significantly.

### ADR-004: Custom Monochrome CSS Design System
- **Decision**: Implement all styling in `src/styles/theme.css` using semantic CSS variables (`--bg-*`, `--ink-*`, `--accent`) instead of Tailwind CSS or a component kit.
- **Rationale**: Enforces high-contrast r_keeper-inspired visual clarity, zero runtime CSS overhead, and full control over responsive layout primitives and safe-area insets.
- **Consequences**: New components must reuse existing utility classes (`.card`, `.btn`, `.pill`, `.mobile-record-card`) or extend `theme.css`.

---

## Related Documents
- [Modules Reference](./MODULES_REFERENCE.md) — Detailed behavior of all 10 modules
- [Data Model & API](./DATA_MODEL_AND_API.md) — Types, seed records, and context actions
- [Styling & UI](./STYLING_AND_UI.md) — CSS tokens, primitives, and localization
