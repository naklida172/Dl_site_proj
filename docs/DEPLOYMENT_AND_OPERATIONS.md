# Deployment, PWA Operations & Security

| Field | Value |
| --- | --- |
| **Document Type** | How-To / Operations (Diátaxis) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | DevOps Engineers, Release Maintainers, Security Reviewers |
| **Status** | Active |

---

## 1. Production Build Pipeline

Running `npm run build` executes two sequential steps defined in `package.json`:

1. **`tsc`**: Compiles/checks all files in `src/` with zero emission (`noEmit: true`) under strict TypeScript settings (`tsconfig.json`). Any type error or unused local/parameter aborts the build.
2. **`vite build`**: Bundles application JS/CSS with hashed filenames into `dist/assets/`, processes `index.html`, and copies everything inside `public/` directly to `dist/`:
   - `dist/index.html`
   - `dist/manifest.webmanifest`
   - `dist/sw.js`
   - `dist/icons/icon.svg`, `dist/icons/icon-192.png`, `dist/icons/icon-512.png`, `dist/icons/icon-maskable-512.png`

---

## 2. Firebase Hosting Configuration

Firebase Hosting is configured in two root files:

- **`.firebaserc`**: Binds the `default` Firebase project alias to `crm-cafe-5a57c`.
- **`firebase.json`**:
  - **`public`**: `"dist"`
  - **`ignore`**: `["firebase.json", "**/.*", "**/node_modules/**"]`
  - **`headers`**:
    - `/sw.js` → `Cache-Control: no-cache, no-store, must-revalidate` (ensures browsers always check the server for Service Worker updates).
    - `/manifest.webmanifest` → `Content-Type: application/manifest+json; charset=utf-8` and `Cache-Control: no-cache`.
  - **`rewrites`**: Routes `**` to `/index.html` for SPA navigation support.

### Deploy Command
```bash
npm run deploy
```
This runs `npm run build && npx -y firebase-tools@latest deploy --only hosting`. Ensure Firebase CLI authentication is active (`firebase login` locally, or `FIREBASE_TOKEN` / `GOOGLE_APPLICATION_CREDENTIALS` in CI/headless sessions).

---

## 3. Service Worker & PWA Lifecycle (`public/sw.js`)

- **Registration**: `src/main.tsx` registers `/sw.js` inside `window.addEventListener('load', ...)` only when `import.meta.env.PROD` is truthy.
- **Cache Key**: `const CACHE_NAME = 'rcrm-pwa-v1';`
- **Pre-cached Shell (`SHELL_URLS`)**: `['/', '/index.html', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png']`.
- **Fetch Strategies** (same-origin `GET` requests only):
  - **HTML Navigations (`request.mode === 'navigate'`)**: Network-first; updates `/index.html` in cache on `200 OK`, falls back to cached `/index.html` when offline.
  - **Static Assets (`/assets/*`, `/icons/*`, `/manifest.webmanifest`)**: Stale-while-revalidate; returns cached copy immediately if available and refreshes the cache in the background.

### Releasing PWA Shell Updates
When modifying `index.html`, `public/manifest.webmanifest`, `public/icons/*`, or `public/sw.js` itself:
1. Increment `CACHE_NAME` in `public/sw.js` (e.g., `rcrm-pwa-v1` → `rcrm-pwa-v2`).
2. Run `npm run build` and `npm run deploy`.
3. `activate` automatically cleans up stale cache buckets and calls `self.clients.claim()`.

---

## 4. Security, Persistence & Prototype Limitations

Because this codebase is an **in-memory interactive prototype** (`restaurant-crm-prototype`), keep the following constraints in mind before any production rollout:

| Area | Current Prototype Behavior | Production Requirement |
| --- | --- | --- |
| **Persistence** | All mutations stay in React state (`RestaurantContext`) and reset on page refresh. | Persist orders, checks, inventory, guests, and shifts to a backend database (e.g., Firestore / PostgreSQL) with offline mutation queueing. |
| **Authentication & RBAC** | No login gate. Default active user is hardcoded (`Айжан Садыкова`, `АС`). Staff PINs and permission flags (`StaffPermissions`) exist in `src/data/mockData.ts` for display/toggling only. | Implement server-verified authentication, PIN login enforcement, and role-based authorization checks on sensitive actions (`voidClosedCheck`, `toggleCashShift`, discounts, stop-list). |
| **Input & Fiscal Compliance** | Form inputs are validated via HTML attributes (`required`, `type="number"`) with in-memory totals. | Add server-side validation, audit logs, and real KKM/fiscal printer & payment gateway integrations. |
| **External Integrations** | Integration switches (`Glovo`, `Yandex Eats`, `MBank QR`, `ККМ`, `StoreHouse`) toggle local mock flags only. | Replace toggles with authenticated API/webhook connectors and secret management. |

### Pre-Production Readiness Checklist
- [ ] Replace `src/data/mockData.ts` state initialization with authenticated API / Firestore queries.
- [ ] Add user login / PIN lock screen and enforce `StaffPermissions` before mutating state.
- [ ] Bump `CACHE_NAME` in `public/sw.js` on shell releases and verify `/sw.js` `no-cache` headers in deployed response headers.
- [ ] Add automated unit, integration, and responsive E2E tests (Playwright/Vitest).

---

## Related Documents
- [Getting Started](./GETTING_STARTED.md) — Local build and preview troubleshooting
- [Architecture](./ARCHITECTURE.md) — Component, state, and PWA diagrams
- [Contributing & Maintenance](./CONTRIBUTING_AND_MAINTENANCE.md) — Extending and verifying code changes
