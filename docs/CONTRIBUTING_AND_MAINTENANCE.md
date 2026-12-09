# Contributing & Maintenance

Guidelines for extending **CRM24** cleanly while maintaining TypeScript strictness, bilingual completeness (`ru` / `ky`), desktop/mobile parity, and clean Git hygiene.

## Compiler & Code Standards

`tsconfig.json` enforces strict compile-time hygiene:
- `"strict": true`
- `"noUnusedLocals": true`
- `"noUnusedParameters": true`
- `"noFallthroughCasesInSwitch": true`

Always run `npm run build` (`tsc && vite build`) after edits—unused Lucide icon imports or state helpers fail the build immediately.

## Adding a New Module or Sub-Tab

1. **Types (`src/types/index.ts`)**: Update `ModuleId` if adding a top-level module, and define entity interfaces using `LText` (`string | { ru: string; ky: string }`) for user-facing bilingual fields.
2. **Translations (`src/i18n/translations.ts`)**: Add the entry to `MODULES` with both `label` and concise `shortLabel` (used on mobile bottom nav buttons and "Ещё" drawer tiles), plus every sub-tab `{ id, label: { ru, ky } }`.
3. **Icons (`src/components/Layout/AppShell.tsx`)**: Add any new `lucide-react` icon key to `ICON_MAP`, and verify badge counting inside `getBadgeCount`.
4. **Seed Data & Store (`src/data/mockData.ts`, `src/store/AppDataContext.tsx`)**: Export `SEED_*` initial arrays, wire `useState` and mutator callbacks in `AppDataProvider`, and expose them via `AppDataContextType`.
5. **Routing (`src/App.tsx`)**: Render the component in `ActiveModuleView`.
6. **Mobile Responsiveness**:
   - Import `useIsMobile` from `../../hooks/useIsMobile`.
   - Avoid wide multi-column HTML tables on `<= 768px`; render `.mobile-record-list` and `.mobile-record-card` stacks instead.
   - Ensure `<input>`, `<select>`, and `<textarea>` keep `16px` font size on mobile (`theme.css`) to prevent iOS Safari zoom.

## Regenerating App Icons

If branding changes, update `public/icons/icon.svg` and regenerate `public/icons/icon-192.png`, `public/icons/icon-512.png`, and `public/icons/icon-maskable-512.png` with matching manifest dimensions (`192x192` and `512x512`). Update `SHELL_URLS` and bump `CACHE_NAME` in `public/sw.js` if file paths change.

## Git Hygiene (`.gitignore`)

The local `docs/` directory is ignored via `.gitignore`:

```gitignore
# Ignored local documentation folder
docs/
```

Check ignore status before committing:

```bash
git check-ignore -v docs/README.md docs/CONDENSED_GUIDE.md
git status --short
```

## Verification Checklist Before Submitting Changes

- [ ] `npm run build` (`tsc && vite build`) completes with zero TypeScript or Vite errors.
- [ ] Desktop layout (`> 768px`) preserves fixed sidebar, multi-column grids, and full data tables.
- [ ] Mobile layout (`<= 768px`) hides `.sidebar`, displays 5-tab `.mobile-bottom-nav`, opens `.mobile-more-sheet` via `Ещё`, toggles `.mobile-search-bar`, and opens modals as bottom sheets.
- [ ] Both `RU` and `КЫР` UI strings display without missing keys or clipped text.
- [ ] Internal links inside `docs/*.md` point to valid local filenames.
