# Styling & UI System

CRM24 uses a neutral monochrome design system defined in `src/styles/theme.css` with zero external UI component frameworks.

## Color & Surface Palette (`:root`)

| Token | Value | Role |
| --- | --- | --- |
| `--bg-canvas` | `#F3F4F6` | Main application canvas |
| `--bg-sidebar` | `#F8F9FA` | Left navigation sidebar background |
| `--bg-surface` | `#FFFFFF` | Cards, topbar, modals, bottom nav |
| `--bg-surface-alt` | `#F9FAFB` | Secondary surfaces & workday chip |
| `--bg-well` | `#ECEFF3` | Highlighted slot tiles & active icon pills |
| `--bg-hover` | `#F1F3F6` | Hover background state |
| `--bg-active-soft` | `#E8EBEF` | Active item soft fill |
| `--border` | `#E2E5EA` | Standard structural hairline border |
| `--border-strong` | `#D0D5DD` | Emphasized controls & sheet handle |
| `--text-primary` | `#181C22` | Primary headings and body copy |
| `--text-secondary` | `#525B69` | Metadata and secondary labels |
| `--text-muted` | `#8590A0` | Muted timestamps and captions |
| `--accent` | `#2A313C` | Primary CTA buttons, badges, PWA theme color |
| `--accent-hover` | `#181C22` | Hover state for primary buttons |
| `--accent-fg` | `#FFFFFF` | Text on dark accent surfaces |

## Shell Dimensions & Typography

- Primary typeface: `'Inter'` (loaded via Google Fonts in `index.html`)
- Desktop sidebar width: `--sidebar-width: 244px`
- Desktop topbar height: `--topbar-height: 56px`
- Viewport shell height: `100vh` / `100dvh` (`overflow-x: hidden` on mobile)
- Interactive buttons apply `touch-action: manipulation` to eliminate 300ms mobile double-tap zoom delays.
- Grid children inside `.split-2`, `.form-row-2`, and `.cal-split` apply `min-width: 0` to prevent table/card overflow.

## Responsive Breakpoints

### `@media (max-width: 980px)`
- `.cal-split` collapses into a single vertical column.

### `@media (max-width: 900px)`
- `.split-2` collapses into a single vertical column.
- Desktop `.topbar-search` hides (mobile users use the toggleable `.mobile-search-bar`).

### `@media (max-width: 768px)`
Mobile layout activation:
- **Chrome hiding**: `.sidebar`, `.desktop-only-flex`, `.anchor-burger`, `.anchor-divider`, `.anchor-chevron`, and `.anchor-brand-desktop` hide.
- **Header rearrangement**: `.topbar` wraps (`height: auto`, `padding-top: env(safe-area-inset-top)`), `.mobile-header-title` shows current module, `.topbar-tabs-wrap` moves to `order: 3` across the full width as a swipeable sub-tab strip.
- **Mobile Bottom Navigation**: `.mobile-bottom-nav` displays a 5-column grid anchored at the bottom with `padding-bottom: calc(6px + env(safe-area-inset-bottom))` and `.mobile-nav-badge` counters.
- **Slide-up Sheets & Bottom Modals**:
  - `.mobile-more-backdrop` / `.mobile-more-sheet` (`max-height: 86dvh`, rounded `16px 16px 0 0`) hosts 2-column `.mobile-more-grid` tiles, workday toggle, language toggle, and conditional PWA install button.
  - `.modal-backdrop` aligns items to `flex-end` so `.modal-box` (`max-height: 92dvh`) slides up like a native sheet with `.modal-sheet-handle` (`38px × 4px`).
- **Toast Stacking**: `.toast-stack` offsets above the bottom bar (`bottom: calc(70px + env(safe-area-inset-bottom))`).
- **Touch & Form Ergonomics**:
  - `.input`, `.select`, `.textarea`, and `.mobile-search-bar input` enforce `font-size: 16px` to prevent iOS auto-zoom.
  - `.btn` (`min-height: 38px`), `.btn-icon` (`34px × 34px`), `.switch-btn` (`42px × 24px`).
- **Grids & Cards**:
  - `.kpi-grid` uses 2 columns; `.cards-grid` and `.form-row-2` stack to 1 column.
  - `.kanban-board` sets `scroll-snap-type: x mandatory` with `84vw` `.kanban-col` columns.
  - `.cal-cell` compresses to `min-height: 48px`, hiding `.cal-event-chip` labels and revealing `.cal-event-dots`.

## Shared Mobile Card Classes

| Class | Role |
| --- | --- |
| `.hscroll-strip` | Horizontal touch-scrollable pill/chip strip with hidden scrollbars |
| `.mobile-record-list` | Vertical flex stack (`gap: 10px`) replacing dense HTML tables on mobile |
| `.mobile-record-card` | Surface card (`padding: 12px 14px`) for single records |
| `.mobile-record-head` | Title + primary status badge row |
| `.mobile-record-title` | Bold record headline (`overflow-wrap: anywhere`) |
| `.mobile-record-meta` | Wrapped secondary metadata row |
| `.mobile-record-foot` / `.mobile-record-actions` | Top-bordered bottom row for price summaries or `tel:` / `mailto:` / CTA buttons |
