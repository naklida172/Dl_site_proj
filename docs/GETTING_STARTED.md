# Getting Started

This tutorial walks through setting up **CRM24** locally, running the development server, producing a strict TypeScript + Vite production build, and verifying mobile and PWA behavior.

## Prerequisites

- **Node.js** (LTS recommended, e.g. 18+ or 20+) and **npm**
- A modern Chromium, Firefox, or Safari browser (with DevTools Device Toolbar for `<= 768px` testing)

## 1. Install Dependencies

From the repository root (`Dl_site_proj/`):

```bash
npm install
```

Dependencies installed from `package.json`:
- Runtime: `react`, `react-dom`, `lucide-react`
- Tooling: `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`

## 2. Start the Development Server

```bash
npm run dev
```

- Vite serves the app on `http://localhost:5173` (per `vite.config.ts`).
- Note: Service worker registration in `src/main.tsx` is gated behind `import.meta.env.PROD`, so `/sw.js` is intentionally skipped during `npm run dev` to prevent stale cache interference during HMR.

## 3. Run Type-Checking and Production Build

```bash
npm run build
```

This runs two sequential checks:
1. `tsc` with `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, and `noFallthroughCasesInSwitch: true` (`tsconfig.json`).
2. `vite build`, bundling the app and copying `public/` assets into `dist/`.

Expected output assets in `dist/`:
- `dist/index.html`
- `dist/assets/*`
- `dist/manifest.webmanifest`
- `dist/sw.js`
- `dist/icons/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`

## 4. Preview the Production PWA Build Locally

```bash
npm run preview
```

Because `npm run preview` serves the compiled production bundle (`dist/`), `src/main.tsx` registers `/sw.js` when served on `localhost` or HTTPS:
1. Open the preview URL in Chrome/Edge DevTools.
2. Verify **Application -> Manifest** detects `CRM24 — Корпоративная CRM` and all 4 icon entries.
3. Verify **Application -> Service Workers** shows `sw.js` active and caching under `crm24-pwa-v1`.
4. Toggle **Toggle device toolbar** to a mobile viewport (e.g. `390x844`) to verify the bottom navigation bar, slide-up "Ещё" drawer, search toggle, and card layouts.

## Next Steps

- Read [Architecture](./ARCHITECTURE.md) to understand the context store and responsive shell.
- Browse [Modules Reference](./MODULES_REFERENCE.md) for every module and sub-tab.
- Follow [User Guide](./USER_GUIDE.md) for day-to-day workflows.
