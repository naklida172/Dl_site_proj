# Styling & UI System

CRM24 uses a custom monochrome stylesheet (`src/styles/theme.css`) modeled after the desktop reference screenshot (`Ref/0.png`), with zero external CSS frameworks.

---

## Design Tokens (`:root` in `src/styles/theme.css`)

### Colors & Surfaces
| Token | Value | Usage |
| --- | --- | --- |
| `--bg-canvas` | `#F3F4F6` | Application canvas & PWA `background_color` |
| `--bg-sidebar` | `#F8F9FA` | Collapsible desktop left navigation sidebar |
| `--bg-surface` | `#FFFFFF` | Cards, topbar, modals, bottom bar, tables |
| `--bg-surface-alt` | `#F9FAFB` | Alternate surface fill, message panes, `.workday-chip` |
| `--bg-well` | `#ECEFF3` | Highlighted slot tiles & active icon indicators |
| `--bg-hover` | `#F1F3F6` | Subtle hover highlight |
| `--bg-active-soft` | `#E8EBEF` | Active item soft tint |
| `--border` | `#E2E5EA` | Structural 1px borders and dividers |
| `--border-strong` | `#D0D5DD` | Emphasized controls and `.modal-sheet-handle` |
| `--text-primary` | `#181C22` | Headlines, body text, table cells |
| `--text-secondary` | `#525B69` | Subtitles, secondary metadata |
| `--text-muted` | `#8590A0` | Muted labels and timestamps |
| `--accent` | `#2A313C` | Primary CTA buttons, active states, PWA `theme_color` |
| `--accent-hover` | `#181C22` | Hover state for `.btn-primary` |
| `--accent-fg` | `#FFFFFF` | Foreground on dark accent fills |
| `--badge-bg` | `#EEF0F4` | Default pill badge background |
| `--badge-fg` | `#3B424D` | Default pill badge text |
| `--badge-mid-bg` | `#E2E6EC` | Mid-emphasis badge fill (`.badge-mid`) |
| `--badge-dark-bg` | `#2A313C` | Dark badge background (`.badge-dark`) |
| `--badge-dark-fg` | `#FFFFFF` | Dark badge text |

### Elevations, Radii & Layout Metrics
- `--shadow-xs`: `0 1px 2px rgba(16, 24, 40, 0.04)`
- `--shadow-sm`: `0 1px 3px rgba(16, 24, 40, 0.06), 0 1px 2px rgba(16, 24, 40, 0.04)`
- `--shadow-md`: `0 8px 24px rgba(16, 24, 40, 0.12)`
- `--radius-sm` / `-md` / `-lg`: `6px` / `8px` / `10px`
- `--sidebar-width`: `244px` (`172px` header anchor when collapsed `.topbar-anchor.closed`)
- `--topbar-height`: `56px`

---

## Typography, Shell & Touch Foundations

- Base font: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif` (`13px` base size, `1.45` line height).
- `.app-shell` sets `height: 100vh; height: 100dvh;` with `overflow: hidden`.
- All `<button>` elements set `touch-action: manipulation` and `-webkit-tap-highlight-color: transparent` to avoid double-tap zoom delays.
- Grid blowout prevention: `.split-2 > *`, `.form-row-2 > *`, and `.cal-split > *` enforce `min-width: 0`.

---

## Core Desktop & Shared UI Classes

| Group | Classes |
| --- | --- |
| **Shell Chrome** | `.app-shell`, `.topbar`, `.topbar-anchor` (`.open`/`.closed`), `.anchor-burger`, `.anchor-brand`, `.anchor-logo-box`, `.topbar-tabs-wrap`, `.topbar-tab`, `.topbar-utils`, `.topbar-search`, `.lang-switch`, `.lang-btn`, `.icon-btn`, `.notif-badge`, `.avatar-pill`, `.shell-body`, `.sidebar`, `.sidebar-nav`, `.sidebar-item`, `.sidebar-footer`, `.main-content` |
| **Page & Actions** | `.page-header`, `.page-title-wrap`, `.page-title`, `.page-subtitle`, `.page-actions`, `.btn`, `.btn-primary`, `.btn-sm`, `.btn-icon`, `.seg-control`, `.seg-btn` |
| **Data Display** | `.card`, `.card-pad`, `.cards-grid`, `.kpi-grid`, `.kpi-card`, `.kpi-label`, `.kpi-value`, `.kpi-meta`, `.table-wrap`, `.data-table`, `.badge`, `.badge-mid`, `.badge-dark`, `.badge-outline`, `.bar-track`, `.bar-fill`, `.empty-state` |
| **Kanban & Forms** | `.kanban-board`, `.kanban-col`, `.kanban-col-head`, `.kanban-card`, `.kanban-card-title`, `.kanban-card-meta`, `.kanban-card-foot`, `.form-grid`, `.form-row-2`, `.field`, `.input`, `.select`, `.textarea`, `.switch-btn`, `.switch-thumb` |
| **Splits, Modals & Toasts** | `.split-2`, `.cal-split`, `.modal-backdrop`, `.modal-box`, `.modal-head`, `.modal-title`, `.modal-body`, `.modal-foot`, `.toast-stack`, `.toast-item` |

---

## Responsive Breakpoints & Mobile Adaptation

### `@media (max-width: 980px)`
- `.cal-split` stacks calendar grid and selected-day event panel into 1 column (`grid-template-columns: 1fr`).

### `@media (max-width: 900px)`
- `.split-2` stacks split panes (chats, channels, collabs, open lines) into 1 column.
- Desktop `.topbar-search` hides in favor of the toggleable mobile search workflow.

### `@media (max-width: 768px)`
Activates full mobile shell & bottom-sheet ergonomics:
- **Hidden Desktop Elements**: `.sidebar`, `.desktop-only-flex`, `.anchor-burger`, `.anchor-divider`, `.anchor-chevron`, `.anchor-brand-desktop`.
- **Safe Areas & Header**: `.topbar` wraps (`height: auto`, `padding-top: env(safe-area-inset-top)`), reveals `.mobile-header-title`, and drops `.topbar-tabs-wrap` (`order: 3`, `height: 42px`) onto a horizontally scrollable second header row.
- **Bottom Navigation Bar**: `.mobile-bottom-nav` fixes a 5-column bar with `padding: 6px 4px calc(6px + env(safe-area-inset-bottom))`, `.mobile-nav-btn`, `.mobile-nav-icon-wrap`, `.mobile-nav-badge`, and truncated `.mobile-nav-label`.
- **"Ещё" Slide-Up Sheet**: `.mobile-more-backdrop` + `.mobile-more-sheet` (`max-height: 86dvh`, top radius `16px`) renders `.mobile-user-chip`, `.workday-chip`, `.mobile-more-actions-row` (`lang-switch` + conditional install CTA), and a 2-column `.mobile-more-grid` of `.mobile-more-tile` cards.
- **Bottom-Sheet Modals**: `.modal-backdrop` aligns `flex-end` with zero padding; `.modal-box` spans full width (`max-height: 92dvh`, top radius `16px`) with visible `.modal-sheet-handle` (`38px x 4px`) and equal-width `.modal-foot .btn` buttons plus bottom safe-area padding.
- **Toast Offset**: `.toast-stack` shifts above the bottom bar (`bottom: calc(70px + env(safe-area-inset-bottom))`).
- **Touch & iOS Zoom Prevention**: `.input`, `.select`, `.textarea`, and `.mobile-search-bar input` force `font-size: 16px`; `.btn` (`min-height: 38px`), `.btn-icon` (`34px`), `.switch-btn` (`42px x 24px`).
- **Compact Grids & Kanban**: `.kpi-grid` uses 2 columns; `.form-row-2` and `.cards-grid` collapse to 1 column; `.kanban-board` activates `scroll-snap-type: x mandatory` with `84vw` columns.
- **Calendar & Chat Panes**: `.cal-cell` shrinks (`min-height: 48px`), hides `.cal-event-chip`, and reveals `.cal-event-dots` (`.cal-dot`); `.mobile-chat-pane` fixes chat thread height to `calc(100dvh - 210px)` (`min-height: 360px`).

---

## Mobile Record Card & Strip Utilities

| Class | Purpose |
| --- | --- |
| `.hscroll-strip` | Horizontal touch-scrollable selector strip (`scrollbar-width: none`; e.g., Booking resources on mobile) |
| `.mobile-record-list` | Vertical `10px`-gapped container replacing wide data tables below `768px` |
| `.mobile-record-card` | Bordered surface card (`padding: 12px 14px`, `gap: 8px`) |
| `.mobile-record-head` | Top row aligning `.mobile-record-title` and status badge |
| `.mobile-record-title` | Bold record headline (`13.5px`, `overflow-wrap: anywhere`) |
| `.mobile-record-meta` | Wrapped secondary metadata items (`12px`, `--text-secondary`) |
| `.mobile-record-foot` / `.mobile-record-actions` | Top-bordered bottom row (`border-top: 1px solid var(--border)`) for summaries and action/dial buttons |
