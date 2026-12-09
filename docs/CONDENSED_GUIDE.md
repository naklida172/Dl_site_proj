# CRM24 — Condensed Guide

**CRM24** (`crm24-prototype` v1.0.0) is a client-side React + TypeScript + Vite corporate CRM prototype styled in a neutral monochrome palette, with full bilingual switching (`ru` / `ky`), responsive mobile web UI (`<= 768px`), and installable PWA support.

## Stack & Commands

| Item | Value |
| --- | --- |
| Framework | React `^18.3.1`, TypeScript `^5.6.3` (`strict: true`), Vite `^5.4.11` |
| Icons | `lucide-react` `^0.468.0` |
| Font | `Inter` (loaded via Google Fonts in `index.html`) |
| Dev server | `npm run dev` (port `5173` configured in `vite.config.ts`) |
| Production build | `npm run build` (`tsc && vite build` -> outputs `dist/`) |
| Local preview | `npm run preview` |

## What Was Built

1. **In-Memory Multi-Module Workspace**: `AppDataProvider` (`src/store/AppDataContext.tsx`) hydrates 39 `SEED_*` arrays (`src/data/mockData.ts`) and drives 9 functional modules across 50 sub-tabs.
2. **Responsive Mobile UI (`<= 768px`)**:
   - Collapsible desktop sidebar hides below `768px`; a 5-tab fixed `.mobile-bottom-nav` (`crm`, `messenger`, `tasks`, `calendar`, `Ещё`) takes over.
   - Slide-up `.mobile-more-sheet` houses the remaining 5 modules (`booking`, `warehouse`, `marketing`, `automation`, `employees`), workday toggle chip, `RU` / `КЫР` language switcher, and conditional PWA install button.
   - `.mobile-search-bar` toggles from the mobile header; modals convert to bottom sheets (`.modal-sheet-handle`); wide tables switch to `.mobile-record-card` lists via `useIsMobile()`.
   - Two-pane chat views in `MessengerModule` switch between conversation list and active thread; `CalendarModule` displays compact dot indicators (`.cal-event-dots`); `BookingModule` shows a horizontal `.hscroll-strip` resource selector above vertical slot cards.
3. **Installable PWA**:
   - Manifest: `public/manifest.webmanifest` (`name: "CRM24 — Корпоративная CRM"`, `short_name: "CRM24"`, `theme_color: "#2A313C"`, `background_color: "#F3F4F6"`).
   - Service Worker: `public/sw.js` (`CACHE_NAME = 'crm24-pwa-v1'`) registered only in production (`import.meta.env.PROD`) inside `src/main.tsx`.
   - Icons: `public/icons/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`.

## Navigation Map

- **Bottom Bar (Mobile)**: `CRM` | `Чаты` (`messenger`) | `Задачи` (`tasks`) | `Календарь` (`calendar`) | `Ещё` (drawer with unread notification badge)
- **Drawer Modules (`Ещё`)**: `Онлайн-запись` (`booking`) | `Складской учёт` (`warehouse`) | `Маркетинг` (`marketing`) | `Автоматизация` (`automation`) | `Сотрудники` (`employees`)

> [!NOTE]
> All data lives in React state (`AppDataContext`). Reloading the browser restores all seed records from `src/data/mockData.ts`.
