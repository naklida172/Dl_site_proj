# Architecture

CRM24 is a client-side single-page application built with React 18, TypeScript (`strict: true`), and Vite. All application state is managed in memory through a central React Context provider and rendered inside a responsive shell that adapts automatically between desktop (`> 768px`) and mobile/PWA (`<= 768px`) layouts.

## Project Structure

```text
Dl_site_proj/
├── .gitignore                 # Excludes docs/ from Git commits
├── index.html                 # Entry HTML, Inter font, PWA & Apple mobile meta tags
├── package.json               # Scripts: dev, build, preview; React + Lucide deps
├── tsconfig.json              # Strict TypeScript compiler configuration
├── vite.config.ts             # Vite + React plugin (dev port 5173)
├── public/
│   ├── manifest.webmanifest   # Web App Manifest ("CRM24 — Корпоративная CRM")
│   ├── sw.js                  # Service Worker (cache name: crm24-pwa-v1)
│   └── icons/                 # icon.svg, icon-192.png, icon-512.png, icon-maskable-512.png
├── docs/                      # Local Diátaxis documentation suite (git-ignored)
└── src/
    ├── main.tsx               # React root mount + production /sw.js registration
    ├── App.tsx                # Root provider, active module switcher, document title sync
    ├── types/index.ts         # Domain interfaces, ModuleId, ModuleDef, LText
    ├── i18n/translations.ts   # tx(), formatSom(), MODULES (9 modules / 50 tabs), UI strings
    ├── data/mockData.ts       # 39 SEED_* arrays for initial workspace hydration
    ├── hooks/
    │   ├── useIsMobile.ts     # Reactive matchMedia hook (default max-width: 768px)
    │   └── usePwaInstall.ts   # captures beforeinstallprompt & standalone detection
    ├── store/
    │   └── AppDataContext.tsx # AppDataProvider, state, and domain mutation actions
    ├── styles/
    │   └── theme.css          # Monochrome CSS variables, desktop & <=768px mobile styles
    └── components/
        ├── Layout/
        │   ├── AppShell.tsx   # Desktop sidebar + topbar, mobile bottom nav & "Ещё" sheet
        │   ├── Modal.tsx      # Centered desktop modal / mobile bottom-sheet modal
        │   └── Toast.tsx      # Transient notification stack (.toast-stack)
        └── Modules/           # 9 domain module components
```

## Component & State Data Flow

```mermaid
flowchart TD
    Main["src/main.tsx"] --> App["src/App.tsx"]
    Main -->|"PROD only"| SW["public/sw.js"]
    App --> Provider["AppDataProvider (src/store/AppDataContext.tsx)"]
    Provider --> Seed["src/data/mockData.ts (39 SEED arrays)"]
    Provider --> Shell["AppShell (Layout)"]
    Shell --> DesktopNav["Desktop Sidebar + Topbar"]
    Shell --> MobileNav["Mobile Bottom Nav + More Sheet"]
    Shell --> ActiveMod["ActiveModuleView (9 Modules)"]
    ActiveMod --> UIModals["Modal (Bottom Sheet on <= 768px)"]
    Provider --> ToastStack["ToastStack (.toast-stack)"]
```

## Responsive Dual-Mode Strategy

CRM24 combines **CSS media-query layout adaptation** with a **JavaScript viewport hook** (`useIsMobile(768)`) so neither desktop density nor mobile ergonomics is compromised:

1. **CSS Breakpoints (`src/styles/theme.css`)**:
   - `<= 980px`: `.cal-split` stacks vertically.
   - `<= 900px`: `.split-2` stacks vertically; desktop `.topbar-search` hides.
   - `<= 768px`: Desktop `.sidebar` hides, `.mobile-bottom-nav` displays 5 items (`crm`, `messenger`, `tasks`, `calendar`, `Ещё`), `.topbar-tabs-wrap` drops to a horizontally scrollable second header row, modals render anchored to the bottom (`modal-sheet-handle`), `.kpi-grid` uses 2 columns, Kanban columns snap horizontally (`84vw`), and form inputs enforce `16px` font size to prevent iOS Safari auto-zoom.
2. **Conditional Component Rendering (`useIsMobile`)**:
   - Wide tables (`data-table`) are replaced on mobile with vertical `.mobile-record-card` lists featuring clickable `tel:` / `mailto:` actions.
   - `MessengerModule` uses two-step mobile navigation (`list` vs `thread`) on chat, channel, collaboration, and open-line tabs.
   - `CalendarModule` swaps verbose `.cal-event-chip` labels for compact `.cal-event-dots` inside grid cells.
   - `BookingModule` replaces the multi-column resource matrix with a horizontal `.hscroll-strip` resource selector above per-slot cards.

## PWA & Service Worker Lifecycle

```mermaid
sequenceDiagram
    participant Browser
    participant Main as "src/main.tsx"
    participant SW as "public/sw.js"
    participant Cache as "Cache (crm24-pwa-v1)"

    Browser->>Main: Load app in production
    Main->>SW: navigator.serviceWorker.register('/sw.js')
    SW->>Cache: install -> precache SHELL_URLS
    SW->>Cache: activate -> delete old caches & claim clients
    Browser->>SW: fetch navigation request
    SW-->>Browser: Network-first, fallback to /index.html on offline
    Browser->>SW: fetch /assets/* or /icons/*
    SW-->>Browser: Stale-while-revalidate from Cache
```

> [!IMPORTANT]
> Service worker registration is skipped when `import.meta.env.PROD` is `false` so local development builds never serve cached assets unexpectedly.
