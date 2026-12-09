# Getting Started

This tutorial walks through installing dependencies, running the Vite dev server, compiling the strict TypeScript + Vite production bundle, and verifying the mobile UI and installable PWA locally.

## Prerequisites

- **Node.js** (LTS 18+ or 20+ recommended) and **npm**
- A modern Chromium, Firefox, or Safari browser (Chrome/Edge DevTools recommended for mobile viewport and PWA inspection)
- Optional (for deployment only): Firebase CLI authentication (`firebase-tools`) configured for project `crm-general-9f301`

## 1. Install Dependencies

From the repository root (`Dl_site_proj/`):

```bash
npm install
```

Key packages declared in `package.json`:
- **Runtime**: `react` (`^18.3.1`), `react-dom` (`^18.3.1`), `lucide-react` (`^0.468.0`)
- **Dev / Build**: `typescript` (`^5.6.3`), `vite` (`^5.4.11`), `@vitejs/plugin-react` (`^4.3.4`), `@types/react` (`^18.3.12`), `@types/react-dom` (`^18.3.1`)

## 2. Available npm Scripts (`package.json`)

| Script | Underlying Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Launches local dev server on `http://localhost:5173` (`vite.config.ts`) |
| `npm run build` | `tsc && vite build` | Type-checks `src/` strictly and bundles production assets to `dist/` |
| `npm run preview` | `vite preview` | Serves `dist/` locally to test the compiled app and Service Worker |
| `npm run deploy` | `npm run build && npx -y firebase-tools@latest deploy --only hosting` | Builds `dist/` and deploys to Firebase Hosting (`crm-general-9f301`) |

## 3. Start the Development Server

```bash
npm run dev
```

- Opens on port `5173` (`vite.config.ts`).
- `src/main.tsx` registers `/sw.js` only when `import.meta.env.PROD` is `true`, so **Service Worker caching is inactive during `npm run dev`** and HMR updates apply cleanly.

## 4. Compile & Check the Production Build

```bash
npm run build
```

1. `tsc` validates all files in `src/` against `tsconfig.json` (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`).
2. `vite build` bundles JS/CSS into `dist/assets/` and copies `public/` assets into `dist/`:
   - `dist/index.html`
   - `dist/assets/index-*.js` and `dist/assets/index-*.css`
   - `dist/manifest.webmanifest`
   - `dist/sw.js`
   - `dist/icons/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`

## 5. Verify Mobile UI & PWA Locally

```bash
npm run preview
```

Open the printed local URL in Chrome or Edge:
1. Open **DevTools -> Toggle device toolbar** and pick a phone width such as `390x844` (threshold is `<= 768px`):
   - Sidebar hides; 5-tab `.mobile-bottom-nav` (`CRM`, `Чаты`, `Задачи`, `Календарь`, `Ещё`) appears at the bottom.
   - Open **Ещё** to inspect the remaining 5 modules (`Онлайн-запись`, `Складской учёт`, `Маркетинг`, `Автоматизация`, `Сотрудники`), workday shortcut chip, `RU` / `КЫР` switch, and install button (if `beforeinstallprompt` fires).
2. Open **DevTools -> Application -> Manifest**:
   - Confirm name `CRM24 — Корпоративная CRM`, `short_name: CRM24`, and all 4 icon entries load without error.
3. Open **DevTools -> Application -> Service Workers** & **Cache Storage**:
   - Confirm `/sw.js` is activated and `crm24-pwa-v1` holds cached shell URLs.

## Troubleshooting

- **`tsc` fails during `npm run build` with `TS6133` (declared but its value is never read)**: Remove unused imports or variables — `noUnusedLocals` and `noUnusedParameters` are enforced in `tsconfig.json`.
- **Service Worker does not show up under `npm run dev`**: Expected behavior. Registration is gated behind `if ('serviceWorker' in navigator && import.meta.env.PROD)` in `src/main.tsx`. Run `npm run build` followed by `npm run preview`.
- **Old UI appears in `npm run preview` after rebuilding**: In DevTools **Application -> Service Workers**, click **Unregister**, delete cache `crm24-pwa-v1` under **Cache Storage**, and hard-reload.

## Next Steps

- Skim [Condensed Guide](./CONDENSED_GUIDE.md) for practical quirks or [User Guide](./USER_GUIDE.md) for feature walkthroughs.
- Review [Architecture](./ARCHITECTURE.md) and [Modules Reference](./MODULES_REFERENCE.md) for code structure.
