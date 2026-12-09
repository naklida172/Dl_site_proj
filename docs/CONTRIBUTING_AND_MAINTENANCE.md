# Contributing & Maintenance

Practical standards and step-by-step recipes for extending **CRM24** without breaking strict TypeScript compilation, bilingual parity, or mobile layouts.

---

## TypeScript Compiler Rules (`tsconfig.json`)

The build runs `tsc` before Vite with strict checks enabled:
- `"strict": true`
- `"noUnusedLocals": true`
- `"noUnusedParameters": true`
- `"noFallthroughCasesInSwitch": true`

Always run `npm run build` before committing—any unused Lucide icon import or unreferenced variable fails `tsc`.

---

## Adding a Module or Sub-Tab

1. **Types (`src/types/index.ts`)**:
   - Add any new module key to `ModuleId` and define entity interfaces using `LText` (`{ ru: string; ky: string } | string`) for translatable text.
2. **Translations & Navigation (`src/i18n/translations.ts`)**:
   - Register the module/tab inside `MODULES`, providing `label: { ru, ky }` and concise `shortLabel: { ru, ky }` for the 5-button mobile bar.
   - Add shared status/action dictionaries under `UI`.
3. **Seed Data & Store (`src/data/mockData.ts`, `src/store/AppDataContext.tsx`)**:
   - Export any initial `SEED_*` arrays in `src/data/mockData.ts`.
   - Declare state, mutators, and types in `AppDataContextType` and expose them from `AppDataProvider`. Remember `setActiveModule` automatically activates the first tab and clears `searchQuery`.
4. **Shell Icons & Routing (`src/components/Layout/AppShell.tsx`, `src/App.tsx`)**:
   - Map any new Lucide icon key inside `ICON_MAP` and add a badge rule inside `getBadgeCount`.
   - Add a `case` branch for the module in `ActiveModuleView` (`src/App.tsx`).
5. **Mobile Parity (`<= 768px`)**:
   - Import `useIsMobile` from `../../hooks/useIsMobile`.
   - Render `.mobile-record-list` / `.mobile-record-card` stacks (with `.mobile-record-head`, `.mobile-record-title`, `.mobile-record-meta`, `.mobile-record-actions`) instead of wide `<table className="data-table">` views on mobile.
   - Use shared `.form-grid` / `.form-row-2` inside `<Modal>` so dialogs automatically adapt into bottom sheets on mobile.
   - Test both `RU` and `КЫР` text lengths in mobile header titles and cards.

---

## Updating PWA Branding & Icons

If the CRM24 logo or theme colors change:
1. Update `public/icons/icon.svg`.
2. Regenerate matching PNGs at exact sizes (`192x192` -> `icon-192.png`, `512x512` -> `icon-512.png`, maskable `512x512` -> `icon-maskable-512.png`).
3. Keep `public/manifest.webmanifest` (`theme_color`, `background_color`, `icons`) and `index.html` (`theme-color`, `apple-touch-icon`) aligned.
4. Increment `CACHE_NAME` (`crm24-pwa-v1` -> `crm24-pwa-v2`, etc.) in `public/sw.js`.

---

## Git Hygiene (`.gitignore` & `docs/`)

At the current commit baseline, `.gitignore` is empty and all 11 files in `docs/` are **tracked in Git** (added in commit `7bf2ca4`).

If you ever want to convert `docs/` back to local-only documentation excluded from Git commits:
1. Add `docs/` to `.gitignore`.
2. Untrack existing files from Git index without deleting them locally:

```bash
git rm -r --cached docs
```

---

## Pre-Merge Verification Checklist

- [ ] `npm run build` (`tsc && vite build`) passes with exit code `0`.
- [ ] Desktop (`> 768px`): fixed/collapsible sidebar (`244px` <-> `172px` header anchor), full data tables, and centered modals render cleanly.
- [ ] Mobile (`<= 768px`): sidebar hides, 5-tab bottom bar shows `CRM`, `Чаты`, `Задачи`, `Календарь`, `Ещё`, `"Ещё"` slide-up sheet opens the remaining 5 modules, mobile search bar toggles, and modals render with `.modal-sheet-handle`.
- [ ] Language switch (`RU` <-> `КЫР`) updates labels across header tabs, cards, modals, and `document.title` without overflowing or breaking layout.
- [ ] `npm run preview` loads `/manifest.webmanifest` and registers `/sw.js` (`crm24-pwa-v1`) cleanly.
- [ ] All relative Markdown links inside `docs/*.md` resolve cleanly.
