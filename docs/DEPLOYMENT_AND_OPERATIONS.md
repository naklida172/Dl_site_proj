# Deployment & Operations

CRM24 builds into a completely self-contained static site (`dist/`) via `tsc && vite build`. No backend database or runtime server is required.

## Production Build

Run from the repository root:

```bash
npm run build
```

1. `tsc` validates the entire project against `tsconfig.json` (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`).
2. `vite build` bundles JS/CSS into `dist/assets/` and copies `public/` verbatim into `dist/`:
   - `dist/index.html`
   - `dist/manifest.webmanifest`
   - `dist/sw.js`
   - `dist/icons/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`

Verify locally before publishing:

```bash
npm run preview
```

## Static Hosting Requirements

Any static host (Nginx, Caddy, Cloudflare Pages, Netlify, Vercel, GitHub Pages, or object storage CDN) can serve `dist/`:

- **HTTPS Required for PWA**: Service workers (`navigator.serviceWorker.register('/sw.js')`) and `beforeinstallprompt` require HTTPS in production (`localhost` is exempt for local preview).
- **SPA Routing**: Serve `/index.html` cleanly at the site root (`/`).
- **Mime Types & Headers**:
  - Serve `/manifest.webmanifest` as `application/manifest+json`.
  - Serve `/sw.js` with `Cache-Control: no-cache` (or short TTL) so browsers promptly detect Service Worker updates.
  - Serve hashed files under `/assets/*` with long immutable cache headers.

## Service Worker (`public/sw.js`) Operations

| Behavior | Strategy | Target |
| --- | --- | --- |
| `install` | Precache shell (`SHELL_URLS`) + `self.skipWaiting()` | `/`, `/index.html`, `/manifest.webmanifest`, `/icons/icon.svg`, `/icons/icon-192.png`, `/icons/icon-512.png` |
| `activate` | Purge caches not matching `CACHE_NAME` + `self.clients.claim()` | Previous versions |
| `fetch` (`navigate`) | Network-first, storing fresh `/index.html` on success, fallback to cached `/index.html` offline | HTML page loads |
| `fetch` (static) | Stale-while-revalidate | `/assets/*`, `/icons/*`, `/manifest.webmanifest` |

### Cache Busting Checklist
Whenever you ship breaking shell or static asset changes, bump `CACHE_NAME` in `public/sw.js`:

```js
const CACHE_NAME = 'crm24-pwa-v1'; // Increment to crm24-pwa-v2, etc.
```

On next activation, `sw.js` automatically deletes all older cache buckets.

## Resetting Browser State During QA

- If old assets appear during testing on `npm run preview`, open **DevTools -> Application -> Service Workers -> Unregister** and clear **Storage -> Cache Storage** (`crm24-pwa-v1`).
- Remember `src/main.tsx` only registers `/sw.js` when `import.meta.env.PROD` is `true`, leaving `npm run dev` unaffected.
