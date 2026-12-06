# Styling, Design System & Localization

| Field | Value |
| --- | --- |
| **Document Type** | Reference (Diátaxis) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | Frontend Engineers, UI/UX Designers |
| **Status** | Active |

---

## 1. Visual Philosophy

The UI uses a **monochrome architectural slate** design inspired by **r_keeper 7** POS clarity (`src/styles/theme.css`). High-contrast neutral surfaces (`#FFFFFF`, `#F6F7F9`, `#F1F3F6`) paired with crisp `1px` borders (`#E2E5EB`) and a deep slate accent (`#252C37`) emphasize live order figures, table states, and kitchen status without visual noise.

Typography uses `'Inter'`, loaded from Google Fonts in `index.html`, with system fallbacks (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif`) at a `13px` desktop base (`1.45` line-height).

---

## 2. CSS Design Tokens (`:root`)

All tokens are defined in `:root` inside `src/styles/theme.css`:

### Colors & Surfaces
| Token | Value | Usage |
| --- | --- | --- |
| `--bg-canvas` | `#F6F7F9` | Main workspace background |
| `--bg-rail` | `#FFFFFF` | Desktop navigation rail background |
| `--bg-surface` | `#FFFFFF` | Cards, command bar, tables, modals |
| `--bg-surface-soft` | `#F9FAFB` | Soft nested panels, table headers, message thread area |
| `--bg-well` | `#F1F3F6` | Active nav items, segmented control tracks, Kanban columns |
| `--bg-hover` | `#F3F4F6` | Hover state for navigation items and sub-pills |
| `--bg-selected` | `#ECEFF3` | Selected row/element emphasis |
| `--border` | `#E2E5EB` | Default hairline borders and dividers |
| `--border-strong` | `#CFD4DD` | Inputs, buttons, table outlines, dashed empty states |
| `--ink-primary` | `#1A1F27` | Primary headings, numbers, active labels |
| `--ink-secondary` | `#555F6E` | Subtitles, metadata, inactive nav items |
| `--ink-muted` | `#848E9C` | Group labels, timestamps, placeholders |
| `--accent` | `#252C37` | Primary buttons, active pills, dark badges, precheck tables |
| `--accent-hover` | `#14181F` | Primary button hover fill |
| `--accent-fg` | `#FFFFFF` | Text/icons over `--accent` |
| `--pill-bg` | `#EEF0F4` | Default neutral pill background |
| `--pill-fg` | `#343C47` | Default neutral pill text |
| `--pill-mid` | `#E0E4EA` | Medium-emphasis pill background |

### Elevation, Radii & Layout Dimensions
| Token | Value | Usage |
| --- | --- | --- |
| `--shadow-xs` | `0 1px 2px rgba(16, 24, 40, 0.04)` | Cards, active segmented tabs |
| `--shadow-sm` | `0 2px 6px rgba(16, 24, 40, 0.06)` | Floor table nodes |
| `--shadow-md` | `0 10px 28px rgba(16, 24, 40, 0.14)` | Modals, toasts, mobile bottom sheets, sticky bar |
| `--radius-sm` | `7px` | Buttons, inputs, search bar, rail items |
| `--radius-md` | `10px` | Cards, KPI boxes, POS dish tiles, table wraps |
| `--radius-lg` | `12px` | Floor canvas, modal dialog boxes (`16px 16px 0 0` on mobile) |
| `--rail-open` | `240px` | Expanded desktop sidebar rail width |
| `--rail-collapsed` | `68px` | Collapsed desktop sidebar rail width |
| `--cmdbar-height` | `60px` | Top command bar height on desktop |

---

## 3. Shared Layout Components & CSS Primitives

### Layout Components (`src/components/Layout/`)
- **`AppShell.tsx`**: Renders the desktop `.rcrm-rail` (collapsible via `railCollapsed`), `.rcrm-cmdbar`, `.subnav-bar`, `.rcrm-workspace`, plus mobile `.mobile-search-bar`, `.mobile-bottom-nav`, and `.mobile-more-sheet`.
- **`Modal.tsx`**: Accessible dialog (`role="dialog"`, `aria-modal="true"`) supporting backdrop-click dismissal, `Escape` key closing, optional `footer`, and `.modal-sheet-handle` on mobile.
- **`Toast.tsx`**: Renders `.toast-stack` (`aria-live="polite"`) displaying transient notifications pushed by `notify()` (`2600ms` lifetime).

### Core Reusable CSS Classes
| Class | Purpose |
| --- | --- |
| `.btn`, `.btn-primary`, `.btn-sm`, `.btn-icon` | Standard, primary (`--accent`), compact, and square icon buttons (`touch-action: manipulation`). |
| `.card`, `.card-pad` | White bordered surface container with `--shadow-xs` and `16px` padding. |
| `.toolbar-row` | Flex header row with space-between alignment and wrapping for section titles + action buttons. |
| `.kpi-grid`, `.kpi-card`, `.kpi-label`, `.kpi-value`, `.kpi-sub` | Responsive metric cards (`auto-fit, minmax(185px, 1fr)` on desktop; 2 columns on mobile). |
| `.seg-control`, `.seg-btn`, `.seg-btn.active` | Segmented toggle strip (auto-scrolls horizontally if overflowing on mobile). |
| `.pill`, `.pill-mid`, `.pill-dark`, `.pill-outline` | Monochrome status badges and counters. |
| `.table-wrap`, `.data-table` | Scrollable wrapper and styled desktop data table. |
| `.form-grid`, `.form-row-2`, `.field`, `.input`, `.select`, `.textarea` | Form layout and controls (`font-size: 16px` on `<= 768px` to prevent iOS zoom). |
| `.switch-btn`, `.switch-btn.on`, `.switch-thumb` | Pill toggle switches (enlarged from `36×20px` to `42×24px` on mobile). |
| `.hscroll-strip` | Horizontal swipeable filter/tab strip with hidden scrollbar. |
| `.mobile-record-list`, `.mobile-record-card`, `.mobile-record-head`, `.mobile-record-meta`, `.mobile-record-foot` | Card-list replacement for wide tables on mobile viewports. |
| `.floor-cards-grid`, `.floor-card`, `.floor-canvas-scroll` | 2-column mobile table cards and horizontal-scroll floor map wrapper. |
| `.pos-mobile-tabs`, `.pos-mobile-context`, `.pos-mobile-sticky-bar` | Mobile POS segmented switcher (`Меню` / `Заказ`), context bar, and sticky bottom CTA. |
| `.kanban-board`, `.kanban-col`, `.kanban-card` | Banquet pipeline board (`84vw` snap-scrolling columns on mobile). |
| `.cal-grid`, `.cal-cell`, `.cal-event-chip`, `.cal-event-dots` | Monthly calendar grid swapping text event chips for dot indicators on mobile. |
| `.schedule-day-grid`, `.schedule-day-btn` | 7-column compact shift-cycling grid for mobile weekly staff schedules. |

---

## 4. Responsive Breakpoints

| Breakpoint | Target | Key Layout Changes |
| --- | --- | --- |
| **`> 1024px`** | Desktop | Full expanded/collapsible left `.rcrm-rail`, `300px` inline `.smart-search`, 2-column `.floor-layout`, `.pos-layout`, `.split-2`, and `.cal-split`. |
| **`<= 1024px`** | Tablet / Narrow Desktop | `.floor-layout`, `.pos-layout`, `.split-2`, and `.cal-split` collapse to `1fr`; `.smart-search` shrinks to `190px`. |
| **`<= 768px`** | Mobile Web & PWA | Hides `.rcrm-rail`, `.desktop-only-flex`, `.smart-search`, `.subnav-meta`. Enables `.mobile-bottom-nav` (5 columns), `.mobile-more-sheet`, `.mobile-search-bar`, bottom-sheet modals, safe-area padding (`env(safe-area-inset-top)` / `bottom`), toast elevation above bottom nav (`calc(70px + env(safe-area-inset-bottom))`), `16px` form inputs, 2-col `.kpi-grid` and `.pos-menu-grid`, 1-col `.cards-grid` / `.kds-grid` / `.form-row-2`, `.mobile-chat-pane`, and `.mobile-action-grid`. |
| **`<= 420px`** | Compact Phones | Hides `.cmd-quick-label` inside the top-bar Quick Order button, leaving a compact `+` button. |

> **Overflow Protection:** Direct children of `.split-2`, `.form-row-2`, `.pos-layout`, `.floor-layout`, and `.cal-split` explicitly apply `min-width: 0` so nested tables or long strings never trigger horizontal page scrolling.

---

## 5. Localization & Formatting (`src/i18n/translations.ts`)

### Language Switching
- Supported languages: `'ru'` (Russian, default) and `'ky'` (Kyrgyz).
- Switchable via the desktop top-bar toggle or the mobile **Ещё** drawer.
- `App.tsx` updates `document.documentElement.lang` and `document.title` (`'Restaurant CRM — Прототип'` vs. `'Restaurant CRM — Прототип (КЫР)'`).

### Core Helpers
- **`tx(value: LText, lang: Lang): string`**:
  - Returns `value` directly if it is a runtime `string` (such as user-created names/notes).
  - Returns `value[lang] ?? value.ru` if `value` is a `{ ru: string; ky: string }` dictionary object.
- **`formatSom(amount: number): string`**:
  - Formats rounded integers in Russian locale grouping with the Kyrgyz som suffix: e.g., `1850` → `'1 850 сом'`.

### Static Translation Dictionaries
- **`RESTAURANT_MODULES`**: Array of 10 `ModuleDef` objects defining `id`, `group`, `label`, `shortLabel` (used on mobile bottom nav), `icon`, `searchPlaceholder`, and `tabs`.
- **`STATION_NAMES`**: Bilingual labels for the 5 `PrintStationId` values (`hot`, `cold`, `grill`, `bar`, `pastry`).
- **`UI`**: Grouped dictionary (`groups`, `common`, `tableStatus`, `paymentMethods`, `kitchenStatus`, `deliveryStatus`, `docTypes`, `docStatus`, `banquetStages`, `shiftSlots`, `absenceTypes`, `eventTypes`, `mobile`).

---

## Related Documents
- [Architecture](./ARCHITECTURE.md) — Dual-mode responsive architecture and ADRs
- [Modules Reference](./MODULES_REFERENCE.md) — How each module adapts on mobile vs. desktop
- [Contributing & Maintenance](./CONTRIBUTING_AND_MAINTENANCE.md) — Guidelines for extending styles and translations
