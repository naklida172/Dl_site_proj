# Architecture

CRM24 (`crm24-prototype` v1.0.0) is a client-side single-page application built with React 18, TypeScript (`strict: true`), and Vite 5, configured for Firebase Hosting (`crm-general-9f301`) and installable Progressive Web App (PWA) distribution. All state lives in React Context memory seeded at startup, rendered through a dual-mode desktop (`> 768px`) and mobile (`<= 768px`) shell.

## Project Structure

```text
Dl_site_proj/
├── .firebaserc                   # Firebase project alias (default: "crm-general-9f301")
├── .gitignore                    # Currently empty (all docs/ files are tracked in Git)
├── firebase.json                 # Firebase Hosting config (public: "dist", SPA rewrite to /index.html)
├── index.html                    # Root HTML, Inter Google Font, viewport-fit=cover, PWA/Apple meta tags
├── package.json                  # Scripts (dev, build, preview, deploy); React 18 + Lucide deps
├── tsconfig.json                 # Strict TypeScript compiler configuration
├── vite.config.ts                # Vite + React plugin (dev server port 5173)
├── Ref/
│   └── 0.png                     # Desktop shell visual reference screenshot
├── public/
│   ├── manifest.webmanifest      # Web App Manifest ("CRM24 — Корпоративная CRM")
│   ├── sw.js                     # Service Worker (CACHE_NAME = 'crm24-pwa-v1')
│   └── icons/                    # icon.svg, icon-192.png, icon-512.png, icon-maskable-512.png
├── docs/                         # 11 Markdown documentation files (tracked in Git)
└── src/
    ├── main.tsx                  # React root mount + production-only /sw.js registration
    ├── App.tsx                   # AppDataProvider wrapper, ActiveModuleView switch, document title/lang sync
    ├── types/index.ts            # Shared types, unions, and domain interfaces for all 9 modules
    ├── i18n/translations.ts      # tx(), formatSom(), MODULES (9 modules / 50 tabs), UI strings
    ├── data/mockData.ts          # 39 exported SEED_* arrays totaling 139 top-level seed records
    ├── hooks/
    │   ├── useIsMobile.ts        # Reactive window.matchMedia hook (default breakpoint = 768)
    │   └── usePwaInstall.ts      # Captures beforeinstallprompt and tracks standalone display mode
    ├── store/
    │   └── AppDataContext.tsx    # AppDataProvider state store, notify(), nowHHMM(), and domain mutators
    ├── styles/
    │   └── theme.css             # Monochrome CSS tokens, desktop & <= 768px mobile stylesheets
    └── components/
        ├── Layout/
        │   ├── AppShell.tsx      # Desktop sidebar + topbar, mobile bottom nav, "Ещё" sheet, search toggle
        │   ├── Modal.tsx         # Centered dialog on desktop / slide-up bottom sheet on mobile
        │   └── Toast.tsx         # ToastStack (.toast-stack) showing timed feedback banners
        └── Modules/              # CrmModule, MessengerModule, CalendarModule, TasksModule,
                                  # BookingModule, WarehouseModule, MarketingModule, AutomationModule, EmployeesModule
```

## Component Hierarchy & Data Flow

```mermaid
flowchart TD
    Main["src/main.tsx"] --> App["src/App.tsx"]
    Main -->|"import.meta.env.PROD only"| SW["public/sw.js"]
    App --> Provider["AppDataProvider (src/store/AppDataContext.tsx)"]
    Provider --> Seed["src/data/mockData.ts (39 SEED arrays / 139 records)"]
    Provider --> Shell["AppShell (Layout)"]
    Shell --> DesktopNav["Desktop Sidebar + Topbar"]
    Shell --> MobileNav["Mobile Bottom Nav + More Sheet"]
    Shell --> ActiveMod["ActiveModuleView (9 Module Views)"]
    ActiveMod --> UIModals["Modal (Bottom Sheet on <= 768px)"]
    Provider --> ToastStack["ToastStack (.toast-stack)"]
```

- `App.tsx` wraps `<AppShell>` and `<ActiveModuleView>` in `<AppDataProvider>`, keeping `document.title` (`CRM24 — Прототип` / `CRM24 — Прототип (КЫР)`) and `document.documentElement.lang` synchronized with `lang`.
- Switching modules via `setActiveModule(m, tabId?)` sets `activeTab` to `tabId ?? modDef.tabs[0].id` and clears `searchQuery` to `''`.

## Navigation Badge Count Rules (`AppShell.getBadgeCount`)

| Module (`ModuleId`) | Desktop Sidebar & Bottom Nav Badge Calculation |
| --- | --- |
| `crm` | `deals.length` |
| `messenger` | `chats.reduce((acc, c) => acc + c.unread, 0)` |
| `calendar` | `events.length` |
| `tasks` | `tasks.filter((t) => t.stage !== 'done').length` |
| `booking` | `bookings.length` |
| `warehouse` | `warehouseDocs.length` |
| `marketing` | `campaigns.length` |
| `automation` | `robots.filter((r) => r.enabled).length` |
| `employees` | `employees.length` |

Additionally, `unreadNotifs = notifications.filter((n) => !n.read).length` populates both the topbar bell badge and the mobile **Ещё** bottom-nav badge. Clicking the bell jumps straight to `messenger` / `notifications`.

## Responsive Dual-Mode Strategy

CRM24 combines **CSS media queries** (`src/styles/theme.css`) with the **JavaScript `useIsMobile(768)` hook** (`src/hooks/useIsMobile.ts`):

1. **CSS Breakpoints**:
   - `@media (max-width: 980px)`: `.cal-split` stacks vertically.
   - `@media (max-width: 900px)`: `.split-2` stacks vertically; desktop `.topbar-search` hides.
   - `@media (max-width: 768px)`: Desktop `.sidebar`, `.desktop-only-flex`, `.anchor-burger`, `.anchor-divider`, `.anchor-chevron`, and `.anchor-brand-desktop` hide; `.topbar` wraps with `.topbar-tabs-wrap` dropped to `order: 3`; `.mobile-bottom-nav` fixes to the bottom (`crm`, `messenger`, `tasks`, `calendar`, `Ещё`); `.modal-backdrop` aligns modals to `flex-end` with `.modal-sheet-handle`; `.kanban-board` uses `scroll-snap-type: x mandatory` (`84vw` columns); `.kpi-grid` uses 2 columns; form controls force `16px` font size to prevent iOS Safari focus zoom.
2. **Component-Level Conditional Rendering (`useIsMobile()`)**:
   - Wide HTML `<table className="data-table">` views are replaced by `.mobile-record-list` / `.mobile-record-card` stacks with `tel:` / `mailto:` quick actions where applicable.
   - `MessengerModule` isolates two-pane layouts into sequential `mobileView` (`'list'` <-> `'thread'`) screens on `chats`, `channels`, `collabs`, and `openlines`.
   - `CalendarModule` hides `.cal-event-chip` labels and reveals `.cal-event-dots` inside grid cells.
   - `BookingModule` replaces the resource-by-slot matrix with a horizontal `.hscroll-strip` selector above vertical slot cards.

## PWA & Service Worker Lifecycle

```mermaid
sequenceDiagram
    participant Browser
    participant Main as "src/main.tsx"
    participant SW as "public/sw.js"
    participant Cache as "Cache (crm24-pwa-v1)"

    Browser->>Main: Load built bundle in production
    Main->>SW: navigator.serviceWorker.register('/sw.js')
    SW->>Cache: install -> cache.addAll(SHELL_URLS) + skipWaiting
    SW->>Cache: activate -> delete stale cache keys + clients.claim
    Browser->>SW: fetch navigation request
    SW-->>Browser: Network-first, fallback to /index.html if offline
    Browser->>SW: fetch /assets/*, /icons/*, /manifest.webmanifest
    SW-->>Browser: Stale-while-revalidate from Cache
```

## Prototype Boundaries & Architectural Trade-offs

Because CRM24 is an interactive front-end prototype rather than a production API client, several deliberate boundaries exist:
- **In-memory persistence only**: No `localStorage`, `IndexedDB`, or backend database calls exist in `src/`. All changes reset on full page reload.
- **Hardcoded demo dates & actor**: Demo actions operate against **November 2026** (day `20` highlighted as today), stamp fixed creation dates (`'20.11.2026'`, `'21.11.2026'`), and attribute actions to `'Азамат Беков'` (`АБ`). `nowHHMM()` supplies real clock timestamps only for chat/call/log/workday events.
- **Read-only reference slices**: `balances` (Warehouse), `templates` (Marketing), `departments` (Employees), and `kbArticles` (Employees) have no mutators in `AppDataContextType`; warehouse documents do not recalculate stock quantities.
- **Static placeholder KPIs & simulated action**: CRM `analytics` lead conversion (`34%`), Marketing `analytics` average Open Rate (`67%`), Tasks `efficiency` headline (`91%`), and Calendar `slots` "Copy link" toast are static/simulated prototype elements.
- **Scoped global search**: Switching modules resets `searchQuery` to `''`, and only table/list-heavy tabs filter against it (`AutomationModule` does not read `searchQuery`).
