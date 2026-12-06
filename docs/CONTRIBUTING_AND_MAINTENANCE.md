# Contributing & Maintenance Guide

| Field | Value |
| --- | --- |
| **Document Type** | How-To Guide (Diátaxis) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | Frontend Engineers, Maintainers |
| **Status** | Active |

---

## 1. TypeScript & Code Quality Standards

`tsconfig.json` enforces strict compiler checks across `src/`:
- `"strict": true`
- `"noUnusedLocals": true`
- `"noUnusedParameters": true`
- `"noFallthroughCasesInSwitch": true`
- `"isolatedModules": true`

### Project Conventions
- **Bilingual Strings**: Always represent user-facing labels as `LText` (`{ ru: string; ky: string }`) in shared dictionaries or seed objects, and render them with `tx(value, lang)`. Avoid hardcoding single-language static UI labels without checking `lang`.
- **Currency**: Format all monetary figures using `formatSom(amount)`.
- **Styling Reuse**: Reuse shared classes in `src/styles/theme.css` (`.btn`, `.card`, `.pill`, `.toolbar-row`, `.seg-control`, `.mobile-record-card`, `.hscroll-strip`) and CSS variables (`--bg-*`, `--ink-*`, `--accent`) instead of introducing external CSS libraries or inconsistent colors.
- **No Unchecked Horizontal Overflow**: Wrap tabular or multi-column content cleanly; ensure grid children allow shrinking (`min-width: 0`) and provide mobile card layouts via `useIsMobile()`.

---

## 2. Extension Checklists

### 2.1 How to Add a New Module
1. **Register Module ID**: Add the new string literal to `RestaurantModuleId` in `src/types/index.ts`.
2. **Define Module Metadata**: Append a `ModuleDef` entry to `RESTAURANT_MODULES` in `src/i18n/translations.ts` with `id`, `group` (`'front' | 'back'`), `label`, `shortLabel`, `icon`, `searchPlaceholder`, and `tabs`.
3. **Wire Icon & Badge Counter**: Add the Lucide icon key to `ICON_MAP` and add a `case` in `getModuleCount()` inside `src/components/Layout/AppShell.tsx`. Decide whether it belongs in `BOTTOM_NAV_IDS` or appears in the mobile **More** sheet automatically.
4. **Implement Module Component**: Create `src/components/Modules/<Name>Module.tsx` consuming `useRestaurant()` and `useIsMobile()`.
5. **Mount in Router**: Add the `case` inside `ActiveRestaurantView` (`src/App.tsx`).

### 2.2 How to Add a Sub-Tab to an Existing Module
1. Add `{ id: 'new_tab', label: { ru: '...', ky: '...' } }` to the module's `tabs` array in `RESTAURANT_MODULES` (`src/i18n/translations.ts`).
2. Add the corresponding `if (activeTab === 'new_tab')` branch inside that module's component in `src/components/Modules/`.
3. Verify both desktop table/grid layout and mobile (`<= 768px`) card/scroll layout.

### 2.3 How to Support Mobile Layout Parity
1. Import `useIsMobile` from `../../hooks/useIsMobile`.
2. Replace wide `.data-table` views with `.mobile-record-list` / `.mobile-record-card` when `isMobile` is `true`.
3. Replace wrapped horizontal filter bars that may grow tall with `.hscroll-strip`.
4. Keep interactive controls `>= 32px–38px` tall and form inputs at `16px` on mobile (handled automatically for `.input`, `.select`, `.textarea` in `src/styles/theme.css`).

---

## 3. Pre-Release Verification Checklist

Run these checks after any code or CSS modification:

1. **Strict Type Check & Production Build**:
   ```bash
   npm run build
   ```
   Must exit with code `0`.
2. **PWA Output Check**:
   Confirm `dist/manifest.webmanifest`, `dist/sw.js`, and `dist/icons/*` exist in `dist/`.
3. **Visual & Viewport Verification** (`npm run dev` or `npx vite preview --port 4173`):
   - **Desktop (`1280 × 800`)**: Sidebar rail expands/collapses, mobile bottom nav is hidden, Floor dot-grid map + inspector and POS 2-pane terminal render cleanly.
   - **Mobile (`390 × 844`)**: Sidebar rail is hidden, 5-tab bottom bar + **Ещё** drawer work, modals open as bottom sheets, and `document.documentElement.scrollWidth <= window.innerWidth` holds across active views.
   - **Localization**: Toggling `RU` ↔ `КЫР` updates module titles, sub-tabs, status pills, and `document.title`.

---

## 4. Technical Roadmap (Future Enhancements)

- **Backend & Real-Time Sync**: Connect `RestaurantContext` actions to Firebase Firestore / Cloud Functions or a REST API for multi-terminal state sharing across waiters, kitchen KDS, and cashiers.
- **Role-Based Auth & PIN Lock**: Enforce staff PIN sign-in and `StaffPermissions` checks before privileged operations.
- **Offline Write Queue**: Extend `public/sw.js` or IndexedDB queueing to buffer POS/KDS mutations while offline.
- **Automated Testing**: Add Vitest unit tests for `RestaurantContext` order/shift math (`calcOrderTotals`, `payAndCloseOrder`, `sendOrderToKitchen`) and Playwright responsive E2E suites.

---

## Related Documents
- [Getting Started](./GETTING_STARTED.md) — Setup and troubleshooting
- [Data Model & API](./DATA_MODEL_AND_API.md) — Types and `RestaurantContextType` API
- [Styling & UI](./STYLING_AND_UI.md) — Tokens, layout classes, and localization helpers
