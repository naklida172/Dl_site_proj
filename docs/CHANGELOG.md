# Changelog

Notable milestones and updates for **CRM24** (`crm24-prototype`), aligned with repository commit history.

## [Unreleased] — Full-App Documentation Audit & Polish

### Changed
- Rewrote [Condensed Guide](./CONDENSED_GUIDE.md) as an informal, practical cheat sheet highlighting commands, file map, mobile behavior, and known prototype quirks.
- Aligned all 11 documentation files in `docs/` with verified source code across `AppDataContext.tsx`, `types/index.ts`, `mockData.ts`, `AppShell.tsx`, `translations.ts`, `theme.css`, `firebase.json`, `.firebaserc`, `.gitignore`, and all 9 module components.
- Corrected documented mutator signatures (`addChatMessage`, `addNewChat`, `addCallLog`, `markAllNotificationsRead`, `toggleOpenSlot`, `addRoomBooking`, etc.), seed record counts (39 `SEED_*` arrays / 139 records), read-only slices, static KPI placeholders, and Firebase Hosting config (`crm-general-9f301`).

## [7bf2ca4] — Mobile Web UI, Installable PWA & Initial Documentation

### Added
- **Responsive Mobile Shell (`src/components/Layout/AppShell.tsx`, `Modal.tsx`, `src/styles/theme.css`)**:
  - Bottom 5-tab mobile navigation (`crm`, `messenger`, `tasks`, `calendar`, `Ещё`) active below `768px`.
  - Slide-up `"Ещё"` drawer housing `booking`, `warehouse`, `marketing`, `automation`, `employees`, workday shortcut chip, `RU` / `КЫР` switch, and conditional PWA install CTA.
  - Toggleable `.mobile-search-bar`, swipeable top sub-tabs, bottom-sheet modal styling (`.modal-sheet-handle`), and `16px` mobile form controls.
- **PWA Infrastructure (`public/`, `index.html`, `src/main.tsx`)**:
  - `public/manifest.webmanifest` (`CRM24 — Корпоративная CRM`), `public/sw.js` (`CACHE_NAME = 'crm24-pwa-v1'`), and icon suite (`icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`).
  - Production-only (`import.meta.env.PROD`) Service Worker registration in `src/main.tsx`.
- **Responsive Hooks & Module Adaptations**:
  - Added `useIsMobile(768)` and `usePwaInstall()`, plus `ModuleDef.shortLabel` and `UI.mobile`.
  - Converted wide tables across all 9 modules into `.mobile-record-card` stacks; added two-step `list` / `thread` views in `MessengerModule`, `.cal-event-dots` in `CalendarModule`, and `.hscroll-strip` resource selector in `BookingModule`.
- **Documentation Suite (`docs/`)**:
  - Created 11 Markdown documentation files following the Diátaxis structure.

## [1b8e471] — Firebase Hosting Integration

### Added
- Added `.firebaserc` (project `crm-general-9f301`), `firebase.json` (`dist` output + SPA rewrite to `/index.html`), and `"deploy"` script in `package.json`.

## [1.0.0] (`b1caea7`) — General CRM Baseline

### Added
- Initial React 18 + TypeScript + Vite corporate CRM prototype with 9 modules, 50 sub-tabs, `AppDataProvider` in-memory store, 39 `SEED_*` arrays (`139` top-level records), bilingual `ru` / `ky` UI, monochrome design system (`theme.css`), modals, and toast notifications.
