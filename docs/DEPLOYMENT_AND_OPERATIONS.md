# Deployment & Operations

CRM24 builds into a self-contained static bundle (`dist/`) via `tsc && vite build` and includes preconfigured **Firebase Hosting** deployment targeting project `crm-general-9f301`.

---

## Production Build

```bash
npm run build
```

1. `tsc` checks all source files under `src/` with strict TypeScript flags (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`).
2. `vite build` emits production bundles into `dist/`:
   - `dist/index.html`
   - `dist/assets/*`
   - `dist/manifest.webmanifest`
   - `dist/sw.js`
   - `dist/icons/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`

Test the compiled build locally before publishing:

```bash
npm run preview
```

---

## Deploying to Firebase Hosting

### Repository Configuration
- **Project Alias (`.firebaserc`)**: `default` -> `crm-general-9f301`
- **Hosting Config (`firebase.json`)**:
  - `public`: `"dist"`
  - `ignore`: `["firebase.json", "**/.*", "**/node_modules/**"]`
  - `rewrites`: `source: "**"` -> `destination: "/index.html"` (SPA fallback)

### Deploy Command (`package.json`)

```bash
npm run deploy
```

Runs `npm run build && npx -y firebase-tools@latest deploy --only hosting`. Authenticate beforehand (`firebase login` or CI `FIREBASE_TOKEN` / Google credentials).

### Optional Cache Header Recommendation (`firebase.json`)
Currently `firebase.json` defines `hosting.public`, `hosting.ignore`, and `hosting.rewrites` only. If your team wants browsers to check for Service Worker updates even more aggressively on repeat visits, you can optionally add a `headers` block in `firebase.json`:

```json
"headers": [
  {
    "source": "/sw.js",
    "headers": [{ "key": "Cache-Control", "value": "no-cache" }]
  }
]
```

---

## Deploying to Any Other Static Host

If you deploy `dist/` to Nginx, Caddy, Cloudflare Pages, Netlify, Vercel, or GitHub Pages instead of Firebase Hosting:
- **Serve over HTTPS**: Browsers require HTTPS for Service Worker registration and PWA installation (`localhost` is exempt for `npm run preview`).
- **Configure SPA fallback**: Rewrite unknown routes to `/index.html`.
- **Verify MIME types & cache control**:
  - `/manifest.webmanifest` -> `application/manifest+json`
  - `/sw.js` -> `Cache-Control: no-cache`
  - `/assets/*` -> long-lived cache headers (filenames are content-hashed by Vite)

---

## Service Worker (`public/sw.js`) Operations

`src/main.tsx` registers `/sw.js` only when `import.meta.env.PROD` is `true`.

### Caching Rules (`CACHE_NAME = 'crm24-pwa-v1'`)
- **Precached `SHELL_URLS` on `install`**: `'/'`, `'/index.html'`, `'/manifest.webmanifest'`, `'/icons/icon.svg'`, `'/icons/icon-192.png'`, `'/icons/icon-512.png'`, followed by `self.skipWaiting()`.
- **Cleanup on `activate`**: Deletes any cache key `!== CACHE_NAME` and calls `self.clients.claim()`.
- **Fetch handling (`GET` & same-origin only)**:
  - `request.mode === 'navigate'`: **Network-first**; caches successful responses under `'/index.html'` and falls back to `caches.match('/index.html')` when offline.
  - `/assets/*`, `/icons/*`, `/manifest.webmanifest`: **Stale-while-revalidate** (serves cached copy immediately while updating in background).

### Cache-Busting Checklist
When shipping changes to `SHELL_URLS` or static public files, bump `CACHE_NAME` in `public/sw.js`:

```js
const CACHE_NAME = 'crm24-pwa-v1'; // Bump to 'crm24-pwa-v2', etc.
```

### Clearing Cached SW State During QA
1. Open Chrome/Edge DevTools -> **Application -> Service Workers** -> click **Unregister**.
2. Open **Application -> Storage -> Cache Storage** -> delete `crm24-pwa-v1`.
3. Hard-reload the page (`Ctrl+Shift+R` / `Cmd+Shift+R`).
