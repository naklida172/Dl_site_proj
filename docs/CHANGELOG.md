# Changelog

All notable updates to **CRM24** (`crm24-prototype`) on this branch.

## [Unreleased] — Mobile Web UI, Installable PWA & Local Docs

### Added
- **Responsive Mobile Navigation (`src/components/Layout/AppShell.tsx`, `src/styles/theme.css`)**:
  - Bottom 5-tab mobile bar (`crm`, `messenger`, `tasks`, `calendar`, `Ещё`) active below `768px`.
  - Slide-up **Ещё** bottom sheet (`booking`, `warehouse`, `marketing`, `automation`, `employees`, workday status toggle chip, `RU` / `КЫР` switch, and conditional PWA install CTA).
  - Toggleable `.mobile-search-bar` inside mobile header and horizontally scrollable sub-tab strip.
- **PWA Infrastructure**:
  - `public/manifest.webmanifest` (`CRM24 — Корпоративная CRM`, `#2A313C` theme color, `#F3F4F6` background color).
  - `public/icons/icon.svg`, `icon-192.png`, `icon-512.png`, and `icon-maskable-512.png`.
  - `public/sw.js` (`crm24-pwa-v1`) with precached shell, network-first navigation fallback, and stale-while-revalidate static assets.
  - Production-only `/sw.js` registration in `src/main.tsx` and mobile/PWA viewport meta tags in `index.html`.
- **Responsive Hooks & Translations**:
  - `src/hooks/useIsMobile.ts` (`768px` `matchMedia` hook) and `src/hooks/usePwaInstall.ts` (`beforeinstallprompt` + standalone detection).
  - `shortLabel` across all 9 `MODULES` and `UI.mobile` keys in `src/i18n/translations.ts` (`ModuleDef.shortLabel` in `src/types/index.ts`).
- **Mobile Module Adaptations (`src/components/Modules/*`)**:
  - Replaced wide data tables with `.mobile-record-card` stacks across `CrmModule`, `MessengerModule`, `CalendarModule`, `TasksModule`, `BookingModule`, `WarehouseModule`, `MarketingModule`, `AutomationModule`, and `EmployeesModule`.
  - Added two-step `list` / `thread` mobile view to `MessengerModule`, compact `.cal-event-dots` cells to `CalendarModule`, `.hscroll-strip` resource selector + vertical slots to `BookingModule`, interactive `tel:` / `mailto:` actions, and bottom-sheet modal handles in `Modal.tsx`.
- **Local Documentation (`docs/`, ignored in `.gitignore`)**:
  - Added `.gitignore` excluding `docs/`.
  - Added 11 Diátaxis documentation files including `docs/README.md` and `docs/CONDENSED_GUIDE.md`.

## [1.0.0] — Initial General CRM Baseline (`b1caea7`)

### Added
- React 18 + TypeScript + Vite prototype implementing 9 corporate modules and 50 sub-tabs backed by `AppDataContext` (`src/store/AppDataContext.tsx`) and 39 `SEED_*` arrays (`src/data/mockData.ts`).
- Bilingual Russian / Kyrgyz interface (`src/i18n/translations.ts`), monochrome design tokens (`src/styles/theme.css`), centered modals (`Modal.tsx`), and toast notifications (`Toast.tsx`).
