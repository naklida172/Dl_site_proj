# Data Model & API Reference

This document details CRM24's TypeScript interfaces (`src/types/index.ts`), application context state and actions (`src/store/AppDataContext.tsx`), custom hooks (`src/hooks/`), i18n utilities (`src/i18n/translations.ts`), and initial seed dataset (`src/data/mockData.ts`).

## Core Shared Types (`src/types/index.ts`)

| Type | Definition / Members | Purpose |
| --- | --- | --- |
| `Lang` | `'ru' \| 'ky'` | Active UI language |
| `LText` | `string \| { ru: string; ky: string }` | Bilingual or invariant text field |
| `ModuleId` | `'crm' \| 'messenger' \| 'calendar' \| 'tasks' \| 'booking' \| 'warehouse' \| 'marketing' \| 'automation' \| 'employees'` | Top-level navigation identifiers |
| `TabDef` | `{ id: string; label: { ru: string; ky: string } }` | Sub-tab metadata |
| `ModuleDef` | `{ id: ModuleId; label: { ru: string; ky: string }; shortLabel?: { ru: string; ky: string }; icon: string; tabs: TabDef[] }` | Module registry item; `shortLabel` powers mobile nav & drawer tiles |
| `ToastMessage` | `{ id: string; text: string }` | Notification toast item (auto-dismissed after `2800ms`) |

### Stage & Status Enums
- `DealStage`: `'new' | 'prep' | 'invoice' | 'progress' | 'won'`
- `TaskStage`: `'new' | 'in_progress' | 'review' | 'done'`
- `WarehouseDocType`: `'receipt' | 'shipment' | 'transfer'`
- `SmartProcessItem`: CRM dynamic pipeline record interface

## Context Store (`src/store/AppDataContext.tsx`)

Consume state and mutators anywhere inside `<AppDataProvider>` via `useAppData()`.

### Navigation & Shell State
- `lang`, `setLang`
- `activeModule`, `setActiveModule` (automatically sets `activeTab` to the module's first tab)
- `activeTab`, `setActiveTab`
- `sidebarOpen`, `setSidebarOpen`
- `searchQuery`, `setSearchQuery`
- `toasts`, `notify(text: string)`
- `workdayActive`, `workdayStart` (default `'09:05'`), `toggleWorkday`

### Primary Entity Collections & Actions
All collections are stored in React `useState` initialized from `SEED_*` arrays:
- **Messenger**: `chats`, `calls`, `notifications`, `sendChatMessage`, `markChatRead`, `addCall`, `markAllNotifsRead`
- **Calendar**: `events`, `slots`, `rooms`, `addEvent`, `toggleSlotBooked`, `toggleRoomReserved`
- **Tasks**: `tasks`, `projects`, `flows`, `addTask`, `moveTaskStage`, `addProject`
- **CRM**: `deals`, `leads`, `contacts`, `companies`, `products`, `invoices`, `smartItems`, `addDeal`, `moveDealStage`, `addLead`, `convertLeadToDeal`, `addContact`, `addProduct`, `addInvoice`, `toggleInvoiceStatus`, `addSmartItem`
- **Booking**: `resources`, `services`, `bookings`, `waitlist`, `addBooking`, `toggleResourceActive`, `addService`, `promoteWaitlist`
- **Warehouse**: `warehouses`, `warehouseDocs`, `balances`, `addWarehouseDoc`, `toggleDocStatus`
- **Marketing**: `campaigns`, `segments`, `ads`, `templates`, `addCampaign`, `toggleAdActive`, `addTemplate`
- **Automation**: `robots`, `workflows`, `triggers`, `automationLogs`, `integrations`, `toggleRobot`, `addRobot`, `runWorkflow`, `toggleTrigger`, `toggleIntegration`
- **Employees**: `employees`, `departments`, `absences`, `kbArticles`, `addEmployee`, `addAbsence`, `addKbArticle`

> [!NOTE]
> The active demo user defaults to `Азамат Беков` (initials `АБ`), shown in the desktop sidebar/topbar and mobile sheet.

## Custom Hooks (`src/hooks/`)

### `useIsMobile(breakpoint = 768): boolean` (`src/hooks/useIsMobile.ts`)
- Subscribes to `window.matchMedia(\`(max-width: ${breakpoint}px)\`)` via `MediaQueryList.addEventListener('change', ...)`.
- SSR-safe (`typeof window !== 'undefined'`).
- Used in all 9 module views to swap desktop tables/splits for touch-friendly cards and drawers.

### `usePwaInstall()` (`src/hooks/usePwaInstall.ts`)
Returns `{ canInstall, isInstalled, promptInstall }`:
- `canInstall: boolean` — `true` when Chromium fires and defers `beforeinstallprompt`.
- `isInstalled: boolean` — Checks `window.matchMedia('(display-mode: standalone)').matches` or `navigator.standalone` (iOS) plus `appinstalled` event.
- `promptInstall: () => Promise<boolean>` — Triggers native browser install prompt and resolves acceptance.

## Translation & Formatting Helpers (`src/i18n/translations.ts`)

- `tx(value: LText, lang: Lang): string`: Resolves either a plain string or `{ ru, ky }` object with Russian fallback.
- `formatSom(amount: number, lang: Lang): string`: Formats currency using `amount.toLocaleString('ru-RU')` suffixed with ` сом`.
- `UI`: Structured dictionary covering `common`, `dealStages`, `leadStatuses`, `taskStages`, `priorities`, `invoiceStatuses`, `docTypes`, and `mobile` labels.

## Seed Dataset Inventory (`src/data/mockData.ts`)

CRM24 hydrates from **39 exported `SEED_*` arrays** (130+ initial domain records):

| Group | Seed Arrays & Counts |
| --- | --- |
| Messenger | `SEED_CHATS` (4), `SEED_CHANNELS` (2), `SEED_COLLABS` (2), `SEED_CALLS` (3), `SEED_OPENLINES` (3), `SEED_NOTIFICATIONS` (3) |
| Calendar | `SEED_EVENTS` (5), `SEED_OPEN_SLOTS` (5), `SEED_ROOMS` (3) |
| Tasks | `SEED_TASKS` (5), `SEED_PROJECTS` (3), `SEED_FLOWS` (3) |
| CRM | `SEED_DEALS` (5), `SEED_LEADS` (3), `SEED_CONTACTS` (4), `SEED_COMPANIES` (4), `SEED_PRODUCTS` (4), `SEED_INVOICES` (3), `SEED_SMART_ITEMS` (4) |
| Booking | `SEED_RESOURCES` (3), `SEED_SERVICES` (3), `SEED_BOOKINGS` (3), `SEED_WAITLIST` (2) |
| Warehouse | `SEED_WAREHOUSES` (3), `SEED_WAREHOUSE_DOCS` (4), `SEED_BALANCES` (4) |
| Marketing | `SEED_CAMPAIGNS` (3), `SEED_SEGMENTS` (3), `SEED_ADS` (4), `SEED_TEMPLATES` (3) |
| Automation | `SEED_ROBOTS` (5), `SEED_WORKFLOWS` (3), `SEED_TRIGGERS` (3), `SEED_LOGS` (3), `SEED_INTEGRATIONS` (6) |
| Employees | `SEED_DEPARTMENTS` (5), `SEED_EMPLOYEES` (6), `SEED_ABSENCES` (2), `SEED_KB` (3) |
