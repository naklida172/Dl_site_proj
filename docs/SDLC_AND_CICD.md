# SDLC, Development & Testing Lifecycle, and CI/CD

| Field | Value |
| --- | --- |
| **Document Type** | Process & Engineering Guide (Diátaxis) |
| **Project** | `restaurant-crm-prototype` (`Restaurant CRM — POS & Back`) |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-21` |
| **Audience** | Developers, QA, Diploma / Internship Reviewers |
| **Status** | Active |

---

## Overview

This document explains how **Restaurant CRM** is planned, built, tested, and released. Right now, this is a student diploma and internship project running as a React/TypeScript web app on Firebase Hosting. There is **no automated `.github/workflows/` CI/CD pipeline yet**, so every test and deploy step runs through clean local npm scripts. Below, you will see both how we work today and how the process will grow once the full PostgreSQL backend is added.

---

## 1. Software Development Life Cycle (SDLC)

This project follows an **Iterative and Incremental SDLC**, not a strict Waterfall plan. Waterfall assumes every requirement is frozen before coding starts, which did not fit a fast-moving diploma prototype. We started with a Bitrix24-style General CRM, pivoted to an `r_keeper`-inspired Restaurant CRM, and then added real local features in short rounds based on feedback and Bishkek market research.

### 1.1 Iterative SDLC Loop

```mermaid
flowchart LR
    s1["1. Research & Requirements (Bishkek Market + Feedback)"]
    s2["2. Design & Architecture (UI, Types, Diagrams)"]
    s3["3. Implementation (Pure Utils, State, RU/KY UI)"]
    s4["4. Verification & Testing (tsc, Vitest, QA)"]
    s5["5. Deployment & Demo (Firebase Hosting PWA)"]
    s6["6. Feedback & Next Round (Bugs, New Roles, Docs)"]

    s1 --> s2
    s2 --> s3
    s3 --> s4
    s4 --> s5
    s5 --> s6
    s6 --> s1
```

### 1.2 Real Iteration History in This Repo

| Date (`2026`) | Branch | What Happened in That Round |
| --- | --- | --- |
| `20/11` | `general-crm`, `restaurant` | Built the first Bitrix24-style General CRM, then pivoted `restaurant` to an `r_keeper`-inspired Restaurant CRM and set up initial Firebase hosting. |
| `06/12` – `09/12` | `restaurant`, `general-crm`, `main` | Added mobile responsive layouts, PWA support (`public/sw.js`), live Firebase deploy (`crm-cafe-5a57c.web.app`), and early documentation. |
| `13/12` – `15/12` | `restaurant`, `general-crm` | Upgraded `general-crm` to the `mebel.kg` admin CRM. On `restaurant`, added split/merge checks, `House Comp`, bar/bakery warehouses, dual receipts, PIN accounts/RBAC, cashflow/P&L, modular refactor, and starter `Vitest` tests. |
| `17/12` | `restaurant` | Added the temporary restricted `Грузчик` (`loader`) role locked to supply delivery reporting. |
| `20/12` | `restaurant` | Revised market research `.docx`, wrote the Kyrgyzstan market-gap roadmap, added 5 architecture diagram docs, expanded tests to **85**, added `tsconfig.test.json`, and fixed a prototype-chain lookup bug in `src/utils/posHardware.ts`. |
| **Next (Planned)** | `restaurant` / backend | Move temporary in-memory and `localStorage` data to **PostgreSQL**, turn off the default `+10%` hall fee (`disc4`), and add `GNS FPO/KKM`, `ELQR`, and Telegram support. |

---

## 2. Development Lifecycle (Idea to Working Feature)

Instead of dumping all code into one big file, new features move through a clear order. Not only does this keep the code easy to read, but it also makes moving to a real PostgreSQL backend later much easier.

### 2.1 Feature Development & Branch Flow

```mermaid
flowchart TD
    br["Git Branches (main / general-crm / restaurant)"] --> idea["Pick Next Task or Fix"]
    idea --> types["1. Update Domain Types (src/types/index.ts)"]
    types --> utils["2. Write Pure Logic Helpers (src/utils/*.ts)"]
    utils --> store["3. Wire State & Actions (src/store/RestaurantContext.tsx)"]
    store --> ui["4. Build Bilingual Desktop & Mobile UI (RU/KY + theme.css)"]
    ui --> tests["5. Add or Update Tests (tests/*.test.ts & tests/advanced/)"]
    tests --> gates["6. Run Local Checks (test:typecheck + npm test + npm run build)"]
    gates -- "Fix Found Issues" --> utils
    gates -- "All Checks Pass" --> docs["7. Update Relevant Docs (docs/)"]
    docs --> commit["8. Commit & Push to Branch"]
```

### 2.2 Why We Build in This Order

1. **Types first (`src/types/index.ts`):** When fields are typed first, TypeScript tells us every screen or seed record that needs an update.
2. **Pure helpers second (`src/utils/`):** Order math, stock deductions, date helpers, permissions, and receipt formatting do not depend on React. That makes them fast to test and easy to reuse on a server later.
3. **State third (`RestaurantContext.tsx`):** Components never edit raw arrays directly. They call clear actions like `payAndCloseOrder` or `addSupplyDeliveryReport`. Later, those actions can call REST API endpoints instead of editing browser memory.
4. **UI fourth (desktop + mobile + `RU/KY`):** Every screen supports both Russian and Kyrgyz through `src/i18n/translations.ts` and adjusts cleanly for phone screens (`<= 768px`) using `useIsMobile`.
5. **Tests and docs last:** Before calling a task done, we verify it with tests and update the docs so nothing falls out of date.

---

## 3. Software Testing Life Cycle (STLC)

Testing runs in layers, starting with the fastest checks and moving up to full workflows and security checks. Right now, all automated tests run in about **1.3 seconds** with zero extra testing libraries.

### 3.1 Layered Testing Lifecycle

```mermaid
flowchart TB
    g1["Gate 1: Strict TypeScript Checks (npm run test:typecheck & tsc in build)"]
    g2["Gate 2: Core Unit & Seed Integrity Suite (8 files, 79 tests in tests/)"]
    g3["Gate 3: Advanced Verification Suite (2 files, 6 tests in tests/advanced/)"]
    g4["Gate 4: Production Build & Manual QA (vite build + Desktop / Mobile PWA)"]
    g5["Gate 5 (Planned): React DOM Tests, Playwright E2E & PostgreSQL Integration"]

    g1 -- "Pass" --> g2
    g2 -- "Pass" --> g3
    g3 -- "Pass" --> g4
    g4 -. "Future Production Step" .-> g5
    g1 -- "Fail -> Fix Types" --> fix["Fix Code / Fixture & Re-run"]
    g2 -- "Fail -> Fix Bug" --> fix
    g3 -- "Fail -> Fix Invariant / Security Bug" --> fix
    fix --> g1
```

### 3.2 What Each Testing Gate Covers

- **Gate 1 — Static Type Checking (`tsconfig.json` & `tsconfig.test.json`):** `npm run test:typecheck` checks both `src/` and `tests/` strictly, while `npm run build` checks only `src/` so test files stay out of the production bundle.
- **Gate 2 — Core Suite (`tests/*.test.ts`, 8 files / 79 tests):** Checks order totals, `House Comp`, TechCard stock write-offs, date sorting, `RU/KY` translations, `localStorage` fallback recovery, referential integrity across all seeded arrays in `src/data/mockData.ts`, and core pure workflows.
- **Gate 3 — Advanced Verification (`tests/advanced/`, 2 files / 6 tests):** Runs `550` deterministic seeded property/conservation trials (`Mulberry32`), exhaustively verifies all `413` RBAC lattice states, fuzzes account deserialization against prototype keys (`constructor`, `toString`, `__proto__`), simulates `QuotaExceededError`, and checks `50` receipt round-trips.
- **Gate 4 — Build & Manual QA:** Runs `vite build` to make sure bundling succeeds cleanly, then checks desktop and mobile layouts, print previews, WhatsApp handoff links, and Service Worker caching manually.
- **Gate 5 — Planned Production Testing:** When a real backend is added, we plan to add React component render tests, Playwright end-to-end tests, and PostgreSQL transaction/API tests.

### 3.3 Real Defect Loops Caught by This Process

This testing lifecycle already caught two real classes of problems:

1. **Test fixture drift (`Gate 1`):** Adding `tsconfig.test.json` immediately caught **6 type mismatches** in test mocks (like `supplier` on `IngredientStock`, `yieldGrams` on `TechCard`, and missing `dishId`/`categoryId` on `CheckLineSnapshot`). Fixing those kept our tests honest.
2. **Prototype-chain lookup bug (`Gate 3`):** Writing the adversarial deserialization test showed that `ROLE_DEFAULT_PERMISSIONS[m.roleKey]` in `src/utils/posHardware.ts` treated inherited prototype keys like `"constructor"` as truthy. We fixed it with `Object.prototype.hasOwnProperty.call(...)` and strict boolean allowlist checks on `permissions`.

---

## 4. CI/CD Pipeline (Current Prototype vs. Planned Production)

Being honest about the repo today: there are **no GitHub Actions workflow files** in `.github/workflows/` yet (the `.github/modernize/` folder is only an internal tool cache). Today, we use a **scripted local CI/CD workflow** through `package.json`. Below is both what runs right now and what the automated pipeline will look like for production.

### 4.1 Current Pipeline (Local Scripted Build & Deploy)

```mermaid
flowchart LR
    edit["Local Code Edit (src/ & tests/)"] --> tc["npm run test:typecheck (tsc -p tsconfig.test.json)"]
    tc --> vt["npm test (Vitest: 10 files, 85 tests)"]
    vt --> bld["npm run build (tsc + vite build -> dist/)"]
    bld --> dep["npm run deploy (firebase-tools CLI)"]
    dep --> fb["Firebase Hosting CDN (crm-cafe-5a57c.web.app)"]
    fb --> pwa["Browser PWA Update (public/sw.js rcrm-pwa-v1)"]
```

**Important PWA release note:** Whenever `index.html`, `public/manifest.webmanifest`, icons, or `public/sw.js` change, bump `CACHE_NAME` in `public/sw.js` (for example, `rcrm-pwa-v1` to `rcrm-pwa-v2`) before deploying. `firebase.json` already serves `/sw.js` with `no-cache, no-store, must-revalidate` so phones and desktops pick up the new version cleanly.

### 4.2 Planned Automated CI/CD (GitHub Actions + PostgreSQL)

```mermaid
flowchart LR
    push["Git Push / Pull Request"] --> ci["GitHub Actions CI (npm ci, test:typecheck, npm test, vite build)"]
    ci --> pgtest["Backend API + Test PostgreSQL DB Integration Tests"]
    pgtest --> prev["Staging / Firebase Preview Channel"]
    prev --> appr["Review & Release Tag Approval"]
    appr --> mig["Safe PostgreSQL Migrations + Backend API Deploy"]
    mig --> prod["Production CDN + Hosting Deploy"]
    prod --> health["Health Check & Rollback on Failure"]
```

### 4.3 Side-by-Side Comparison

| Pipeline Step | Current Prototype (Today) | Planned Production (Full DB) |
| --- | --- | --- |
| **Trigger** | Manual local commands (`npm test`, `npm run deploy`) | Automatic on every Git push and Pull Request via GitHub Actions |
| **Type & Unit Checks** | `npm run test:typecheck` + `npm test` (85 tests) | Same checks plus backend API & PostgreSQL test suites in CI |
| **Secrets & Auth** | Local Firebase CLI session (`firebase login`) | GitHub Actions encrypted secrets (`FIREBASE_TOKEN`, DB URL, JWT keys, `FPO`/`ELQR` keys) |
| **Database Step** | None (temporary RAM + `localStorage`) | Versioned SQL migrations run safely before backend rollout |
| **Hosting Target** | Firebase Hosting free tier (`crm-cafe-5a57c.web.app`) | Production CDN + backend server + managed PostgreSQL with daily backups |
| **Rollback** | Re-deploy previous Git commit or Firebase release history | Automated rollback if health check fails after deploy |

---

## Related Documents

- [`./TESTING.md`](./TESTING.md) — Core 8-file / 79-test report
- [`./ADVANCED_TESTING.md`](./ADVANCED_TESTING.md) — Year-4 property-based, RBAC lattice, and adversarial testing guide
- [`./DEPLOYMENT_AND_OPERATIONS.md`](./DEPLOYMENT_AND_OPERATIONS.md) — Firebase Hosting config and Service Worker rules
- [`./Architecture_Diagrams/03_Deployment_Architecture_Diagram.md`](./Architecture_Diagrams/03_Deployment_Architecture_Diagram.md) — Deployment diagrams (prototype vs. production)
