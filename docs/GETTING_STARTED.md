# Getting Started — Developer Onboarding

| Field | Value |
| --- | --- |
| **Document Type** | Tutorial (Diátaxis) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | Frontend Developers, QA Engineers |
| **Status** | Active |

---

## 1. Prerequisites

Before running or building the application locally, ensure you have:

- **Node.js**: Version `18.x` or `20.x` LTS (required by Vite 5 and TypeScript 5.6).
- **npm**: Bundled with Node.js (uses `package-lock.json`).
- **Modern Web Browser**: Chrome, Edge, Safari, or Firefox (with DevTools for mobile emulation).
- **Firebase CLI** *(optional, for deployment only)*: Invoked automatically via `npx -y firebase-tools@latest`.

---

## 2. Installation & Local Development

Clone or open the repository directory (`Dl_site_proj`), then install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

Vite serves the application on **`http://localhost:5173`** (configured in `vite.config.ts`) with Hot Module Replacement (HMR).

> **Note:** In development mode (`npm run dev`), the Service Worker (`/sw.js`) is **not** registered because registration in `src/main.tsx` is gated on `import.meta.env.PROD`. This prevents stale caches during active development.

---

## 3. Available NPM Scripts

All project scripts are defined in `package.json`:

| Script | Command Executed | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Launches the local dev server with HMR on port `5173`. |
| `npm run build` | `tsc && vite build` | Runs strict TypeScript type checking, then bundles CSS/JS and copies `public/` assets into `dist/`. |
| `npm run preview` | `vite preview` | Serves the production `dist/` directory locally for testing. |
| `npm run deploy` | `npm run build && npx -y firebase-tools@latest deploy --only hosting` | Builds production assets and deploys `dist/` to Firebase Hosting (`crm-cafe-5a57c`). |

> **Windows / PowerShell Flag Note:** When passing flags such as `--port` to `vite preview` via `npm run preview`, use `npx vite preview --port 4173` directly. Running `npm run preview -- --port 4173` on some npm/Windows shells may pass `4173` as a positional root directory instead of a flag.

---

## 4. Dependency Inventory

The prototype intentionally keeps runtime dependencies minimal (zero UI frameworks, zero external state libraries, zero CSS preprocessors):

### Runtime Dependencies
| Package | Version | Role |
| --- | --- | --- |
| `react` | `^18.3.1` | Core UI library (StrictMode root, Context API, Hooks). |
| `react-dom` | `^18.3.1` | DOM renderer (`ReactDOM.createRoot`). |
| `lucide-react` | `^0.468.0` | Monochrome vector icons across rails, tabs, and action buttons. |

### Development Dependencies
| Package | Version | Role |
| --- | --- | --- |
| `vite` | `^5.4.11` | Fast ES module bundler and dev/preview server. |
| `@vitejs/plugin-react` | `^4.3.4` | React Fast Refresh and JSX transform plugin. |
| `typescript` | `^5.6.3` | Static type checker (`tsconfig.json` strict mode). |
| `@types/react` | `^18.3.12` | TypeScript declarations for React. |
| `@types/react-dom` | `^18.3.12` | TypeScript declarations for ReactDOM. |

---

## 5. Testing Mobile View & PWA Behavior Locally

### Testing the Responsive Mobile UI (`<= 768px`)
1. Run `npm run dev` and open `http://localhost:5173`.
2. Open Browser DevTools (`F12`) and toggle **Device Toolbar / Responsive Mode** (`Ctrl+Shift+M`).
3. Select a mobile viewport such as **iPhone 14 Pro (`390 × 844`)** or **360 × 800**.
4. Verify:
   - The desktop left sidebar disappears and the 5-button bottom navigation bar (`Зал`, `Касса`, `Кухня`, `Доставка`, `Ещё`) appears.
   - Tapping **Ещё** opens the slide-up drawer with the remaining 6 modules, shift status, and `RU` / `КЫР` switcher.
   - Modals open as bottom sheets with a top drag handle.

### Testing the PWA & Offline Service Worker
Because `/sw.js` only registers in production builds (`import.meta.env.PROD === true`):

1. Build and serve production files:
   ```bash
   npm run build
   npx vite preview --port 4173
   ```
2. Open `http://localhost:4173` in Chrome.
3. In DevTools → **Application**:
   - Check **Manifest** to inspect `RestCRM` metadata and all 4 icon entries (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `icon.svg`).
   - Check **Service Workers** to confirm `/sw.js` is activated and controlling the page.
   - Check **Offline** and reload the page to verify the cached shell (`/index.html` via `rcrm-pwa-v1`) loads cleanly.

---

## 6. Troubleshooting

| Symptom | Cause | Resolution |
| --- | --- | --- |
| `npm run build` fails with `TS6133: ... is declared but its value is never read` | `tsconfig.json` enforces `noUnusedLocals: true` and `noUnusedParameters: true`. | Remove unused imports, variables, or parameters before building. |
| `vite preview` fails with `Error: The directory "dist" does not exist` | Either `npm run build` has not been run yet, or a port number was passed as a positional argument (`vite preview 4173`). | Run `npm run build`, then start preview with `npx vite preview --port 4173`. |
| Changes to `/sw.js` or `index.html` do not appear during preview | Previous `rcrm-pwa-v1` Service Worker is still controlling the origin. | In DevTools → **Application → Service Workers**, click **Unregister** and hard-reload (`Ctrl+Shift+R`), or bump `CACHE_NAME` in `public/sw.js`. |
| Prototype data resets after refreshing the page | State is held strictly in React memory (`RestaurantContext`) without localStorage or backend persistence. | Expected prototype behavior; reload restores initial `SEED_*` values from `src/data/mockData.ts`. |

---

## Related Documents
- [Condensed Guide](./CONDENSED_GUIDE.md) — 2-minute overview
- [Architecture](./ARCHITECTURE.md) — System design and ADRs
- [Deployment & Operations](./DEPLOYMENT_AND_OPERATIONS.md) — Firebase Hosting and PWA lifecycle
