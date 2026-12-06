# Changelog

| Field | Value |
| --- | --- |
| **Document Type** | Release History ([Keep a Changelog](https://keepachangelog.com/en/1.0.0/)) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | All Stakeholders, Engineers, Release Maintainers |
| **Status** | Active |

---

## [Unreleased] — 2026-12-06

### Added (Mobile Web UI & Installable PWA)
- **Mobile Navigation Shell (`src/components/Layout/AppShell.tsx`)**:
  - Added 5-item bottom navigation bar on viewports `<= 768px` (`Зал`, `Касса`, `Кухня`, `Доставка`, `Ещё`).
  - Added slide-up **Ещё** sheet housing the remaining 6 modules (`comms`, `menu`, `inventory`, `guests`, `operations`, `reports`), Shift `#42` shortcut, `RU` / `КЫР` language switcher, Quick Order button, and conditional PWA install button.
  - Added expandable mobile search bar (`.mobile-search-bar`) toggled from the top command bar.
- **Bottom-Sheet Modals (`src/components/Layout/Modal.tsx`)**:
  - Added `.modal-sheet-handle` and bottom-anchored modal styling on mobile viewports.
- **Responsive Hooks & Bilingual Labels**:
  - Added `useIsMobile(breakpoint = 768)` (`src/hooks/useIsMobile.ts`) and `usePwaInstall()` (`src/hooks/usePwaInstall.ts`).
  - Added `ModuleDef.shortLabel` (`src/types/index.ts`) and `UI.mobile` translations (`src/i18n/translations.ts`).
- **Mobile Module Adaptations (`src/components/Modules/*` & `src/styles/theme.css`)**:
  - **Floor**: 2-column card list default with `Список` / `Карта` toggle, bottom-sheet table inspector, and mobile reservation cards with `tel:` links.
  - **POS**: `Меню` / `Заказ` mobile pane switcher, sticky bottom checkout bar, horizontal order/category strips, and mobile order/check card lists.
  - **Kitchen, Delivery, Menu, Inventory, Guests, Operations, Reports**: Horizontal filter strips, `.mobile-record-card` lists replacing wide tables, 2-step list → thread mobile comms navigation, swipeable banquet Kanban columns, compact calendar event dots, 2×2 shift action/permission grids, and 7-day tap-to-cycle staff schedule cards.
  - Added `16px` mobile input sizing, `env(safe-area-inset-*)` support, and `touch-action: manipulation`.
- **PWA Assets & Hosting Headers**:
  - Added `public/manifest.webmanifest`, `public/sw.js` (`rcrm-pwa-v1`), and monochrome icons in `public/icons/` (`icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`).
  - Updated `index.html` with PWA/Apple mobile meta tags and `src/main.tsx` with production-only Service Worker registration (`import.meta.env.PROD`).
  - Updated `firebase.json` with `Cache-Control: no-cache` headers for `/sw.js` and `/manifest.webmanifest`.
- **Documentation Suite (`docs/`, excluded from Git via `.gitignore`)**:
  - Created standards-based documentation directory (`docs/`) and condensed guide (`docs/CONDENSED_GUIDE.md`).

---

## Commit `ad4327c` — 2026-12-06 (`firebase server`)
### Added
- Configured Firebase Hosting in `firebase.json` (`public: "dist"`, SPA rewrite `** → /index.html`) and `.firebaserc` (default project `crm-cafe-5a57c`).
- Added `"deploy": "npm run build && npx -y firebase-tools@latest deploy --only hosting"` script to `package.json`.

---

## Commit `f2e66fd` — 2026-11-20 (`r_keeper`)
### Changed
- Refactored the general CRM prototype into a dedicated **r_keeper 7 / StoreHouse** inspired Restaurant CRM (`src/store/RestaurantContext.tsx`, `src/types/index.ts`, `src/data/mockData.ts`, `src/i18n/translations.ts`).
- Replaced initial CRM modules with the 10 specialized restaurant modules (`FloorModule`, `PosModule`, `KitchenModule`, `DeliveryModule`, `CommsModule`, `MenuDirectoryModule`, `InventoryModule`, `GuestsModule`, `OperationsModule`, `ReportsModule`) and monochrome theme (`src/styles/theme.css`).

---

## Commit `b1caea7` — 2026-11-20 (`General crm`)
### Added
- Initial React `18.3.1` + TypeScript `5.6.3` + Vite `5.4.11` CRM prototype with `AppShell`, `Modal`, `Toast`, `AppDataContext`, bilingual `ru`/`ky` translations, and initial seed data.
