# 3. Deployment Architecture Diagram

This document shows two setups side by side: **how the app is deployed right now** (a free-tier static prototype on Firebase Hosting) and **how it will be deployed later** once we connect a real backend server and PostgreSQL database for live restaurants in Kyrgyzstan.

## 3.1 Current Deployment (Temporary Free-Tier Prototype)

```mermaid
flowchart LR
    subgraph Dev["Developer Machine (Windows / Node v22)"]
        src["Source Code (React 18 + TS 5.6 + Vite 5.4)"]
        vitest["Vitest Unit Tests (npm test)"]
        build["Build Pipeline (tsc && vite build)"]
        dist["Static Bundle (dist/ + public/sw.js + icons/)"]
        src --> vitest
        src --> build
        build --> dist
    end

    subgraph Cloud["Firebase Hosting (Temp Free Tier - crm-cafe-5a57c)"]
        cli["firebase-tools CLI (npm run deploy)"]
        cdn["Global HTTPS CDN (crm-cafe-5a57c.web.app)"]
        cfg["firebase.json Rules (SPA Rewrite -> /index.html, no-cache sw.js & manifest)"]
        dist --> cli
        cli --> cdn
        cfg --- cdn
    end

    subgraph Devices["Client Devices (Restaurant Staff)"]
        desk["Desktop / POS Browser (> 768px)"]
        phone["Mobile Phone / Tablet PWA (<= 768px)"]
        sw["Service Worker (public/sw.js - rcrm-pwa-v1)"]
        ls["Browser localStorage (rcrm_accounts_v2, rcrm_active_account_v2, rcrm_hardware_settings_v1, rcrm_receipt_archive_v1)"]
        mem["Tab RAM (React Context State)"]
    end

    subgraph LocalIO["Client-Side Hardware & Links"]
        printer["Thermal / OS Printer (window.print dual-copy)"]
        wa["WhatsApp App / Web (wa.me URL handoff)"]
        txt["Text Export (.txt receipt / report download)"]
    end

    cdn --> desk
    cdn --> phone
    desk --- sw
    phone --- sw
    desk --> mem
    phone --> mem
    mem --> ls
    desk --> printer
    phone --> wa
    desk --> txt
```

### How the Current Build and Cache Rules Work

- **Build step (`package.json`):** Running `npm run build` runs `tsc` first for strict type checking and then `vite build` to output static files into `dist/`. Running `npm run deploy` builds and pushes `dist/` to Firebase project `crm-cafe-5a57c` (defined in `.firebaserc`).
- **SPA routing (`firebase.json`):** Every unknown URL path is rewritten to `/index.html` so the single-page app loads cleanly on any route.
- **PWA caching (`public/sw.js`, cache bucket `rcrm-pwa-v1`):**
  - **Install:** Pre-caches `/`, `/index.html`, `/manifest.webmanifest`, `/icons/icon.svg`, `/icons/icon-192.png`, and `/icons/icon-512.png`.
  - **Page navigation (`request.mode === 'navigate'`):** Uses **network-first** and falls back to cached `/index.html` when offline.
  - **Static files (`/assets/*`, `/icons/*`, `/manifest.webmanifest`):** Uses **stale-while-revalidate**, serving fast from cache while updating in the background.
  - **Cache headers (`firebase.json`):** Forces `no-cache, no-store, must-revalidate` on `/sw.js` and `no-cache` on `/manifest.webmanifest` so devices always detect new releases.

### Honest Limits of Temporary Hosting

- There is **no server database** behind Firebase Hosting right now. Two tablets in the same cafe do **not** share live orders or stock counts.
- Clearing browser storage deletes the saved accounts, hardware settings, and receipt archive stored in `localStorage`.
- PIN checks run on the client side only, which is fine for demo testing but **not safe** for real money or live restaurant accounts.

---

## 3.2 Target Production Deployment (Full PostgreSQL Backend)

When moving from prototype to real cafe use in Bishkek, the static frontend stays lightweight as a PWA while all business data, security, and local integrations move behind a proper server.

```mermaid
flowchart TB
    subgraph Venue["Restaurant Venue (Bishkek)"]
        pos_dev["POS Terminal / Tablet PWA (IndexedDB Offline Outbox)"]
        kds_dev["Kitchen Display Screen (KDS Tablet)"]
        staff_ph["Waiter & Loader Phones (PWA)"]
        lan["Optional Local LAN Relay (Mini-PC / Raspberry Pi for Printers & KDS)"]
        prn["Thermal Kitchen & Receipt Printers"]
        pos_dev --- lan
        kds_dev --- lan
        lan --> prn
    end

    subgraph Edge["Edge & Static Hosting"]
        waf["HTTPS Load Balancer / Reverse Proxy (TLS)"]
        pwa_cdn["CDN (Compiled React/Vite PWA Static Assets)"]
    end

    subgraph App["Backend Application Layer"]
        api["REST + WebSocket API (Auth, Orders, Stock, Reports, Compliance)"]
        auth_svc["Auth & RBAC Service (Argon2/bcrypt PIN Hash + JWT Cookies)"]
        worker["Background Job Worker (Price-Spike Alerts, Daily Backups, Webhooks)"]
    end

    subgraph Data["Persistent Storage Layer"]
        pg["PostgreSQL Primary DB (ACID Orders, Stock Lots, Audit Log)"]
        bak["Automated Off-Site Backups (Daily Snapshots)"]
        obj["Object Storage (Loader Bazaar Receipt Photos)"]
    end

    subgraph External["External Kyrgyz & Messaging Services"]
        fpo["GNS FPO / Accredited OFD Provider (Fiscal Receipts)"]
        elqr["Bank / IPC ELQR Switch (Dynamic QR + Webhook Confirmation)"]
        tg["Telegram Bot API & Mini App (Owner, Staff & Guests)"]
        waba["WhatsApp Business API (Automated Shift & Guest Messages)"]
    end

    pos_dev --> waf
    kds_dev --> waf
    staff_ph --> waf
    waf --> pwa_cdn
    waf --> api
    api --> auth_svc
    api --> pg
    api --> obj
    worker --> pg
    pg --> bak

    api --> fpo
    api --> elqr
    elqr --> api
    worker --> tg
    worker --> waba
```

### What Changes in Production

| Area | Current Prototype | Target Full-DB Production |
| --- | --- | --- |
| **Multi-device sync** | Single browser tab only | Shared PostgreSQL + WebSocket push to POS, KDS, and manager phones |
| **Offline safety** | Shell cached by `sw.js`; no server sync | `IndexedDB` outbox with UUID idempotency keys + optional local LAN relay for Bishkek internet drops |
| **Auth security** | Plain PIN check in browser `localStorage` | Server-side Argon2/bcrypt hashing, JWT/HTTP-only cookies, API-level RBAC locks |
| **Receipt & tax compliance** | Dual-copy browser print + archive | Certified `GNS FPO/OFD` API state machine (`precheck -> paid -> fiscalized`) |
| **QR payments** | Manual QR payment button | Dynamic per-check `ELQR` + bank webhook auto-close (no fake transfer screenshots) |
| **Loader photo proof** | Text lines in `supplyReports` | Compressed mobile photo upload to Object Storage linked to PostgreSQL stock batches |
| **Messaging** | Client-side `wa.me` link | Official Telegram Bot / Mini App webhooks + WhatsApp Business API |
