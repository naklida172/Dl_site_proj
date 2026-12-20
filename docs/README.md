# Restaurant CRM — Documentation Hub

| Field | Value |
| --- | --- |
| **Document Type** | Index / Documentation Hub |
| **Project** | `restaurant-crm-prototype` (`Restaurant CRM — POS & Back`) |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-21` |
| **Audience** | Stakeholders, Restaurant Staff, Frontend Engineers, Release/DevOps |
| **Status** | Active |

> **Looking for the quick summary?** Read the **[Condensed Guide](./CONDENSED_GUIDE.md)** for a 2-minute plain-language overview of what this application does, how to run it, and where everything lives.

---

## Purpose

This directory contains the complete technical, architectural, operational, and end-user documentation for **Restaurant CRM — Прототип** (`restaurant-crm-prototype`), a bilingual (`ru` / `ky`) restaurant front-of-house and back-office prototype built with React 18, TypeScript, and Vite, adapted for both desktop terminals and mobile PWA usage.

All documentation in `docs/` is structured according to the **Diátaxis** framework (Tutorials, How-To Guides, Reference, Explanation) plus Release History.

---

## Audience Navigation Matrix

| Role / Goal | Start Here | Next Recommended Reading |
| --- | --- | --- |
| **Executives / Stakeholders** (quick overview) | [Condensed Guide](./CONDENSED_GUIDE.md) | [Modules Reference](./MODULES_REFERENCE.md), [Changelog](./CHANGELOG.md) |
| **New Developers** (setup & run locally) | [Getting Started](./GETTING_STARTED.md) | [Architecture](./ARCHITECTURE.md), [Contributing & Maintenance](./CONTRIBUTING_AND_MAINTENANCE.md) |
| **Frontend Engineers** (types, state, styling) | [Architecture](./ARCHITECTURE.md) | [Data Model & API](./DATA_MODEL_AND_API.md), [Styling & UI](./STYLING_AND_UI.md) |
| **Restaurant Staff / QA** (daily workflows) | [User Guide](./USER_GUIDE.md) | [Modules Reference](./MODULES_REFERENCE.md), [Condensed Guide](./CONDENSED_GUIDE.md) |
| **DevOps / Release** (build, PWA, Firebase) | [Deployment & Operations](./DEPLOYMENT_AND_OPERATIONS.md) | [Getting Started](./GETTING_STARTED.md), [Changelog](./CHANGELOG.md) |

---

## Documentation Catalog (Diátaxis Framework)

### Quick Overview (Executive & Onboarding Summary)
- **[CONDENSED_GUIDE.md](./CONDENSED_GUIDE.md)** — Simple, scannable 2–3 minute overview covering purpose, commands (`dev`, `build`, `test`), modules, desktop vs. mobile behavior, and project map.
- **[RECENT_CHANGES_OVERVIEW.md](./RECENT_CHANGES_OVERVIEW.md)** — Complete summary of recent feature upgrades (split/merge, accounts/PIN/RBAC, deep checks, cashflow/P&L), modular refactor/optimizations, bug fixes, and the starter `tests/` suite.
- **[COMMIT_8b6039d_DOCUMENTATION.md](./COMMIT_8b6039d_DOCUMENTATION.md)** — Detailed technical reference for split payments, house comps, bar/bakery warehouses, dual receipts, WhatsApp, and online menu.

### Testing
- **[ADVANCED_TESTING.md](./ADVANCED_TESTING.md)** — Year-4 Bachelor's presentation report covering property-based conservation tests, formal RBAC lattice verification, adversarial deserialization fuzzing, and defense Q&A.
- **[TESTING.md](./TESTING.md)** — Full Vitest testing guide, type-checking setup (`tsconfig.test.json`), coverage map across the 8 core test files (79 tests), and honest limitations/roadmap.
- **[../tests/README.md](../tests/README.md)** — Quick-start testing index (`npm test`, `npm run test:watch`, `npm run test:typecheck`).

### Tutorials (Learning-Oriented)
- **[GETTING_STARTED.md](./GETTING_STARTED.md)** — Prerequisites, installation, npm scripts (`dev`, `build`, `preview`, `deploy`), dependency inventory, local mobile/PWA testing, and troubleshooting.

### How-To Guides (Task-Oriented)
- **[USER_GUIDE.md](./USER_GUIDE.md)** — Role-based operational workflows (Host, Waiter/Cashier, Kitchen KDS, Delivery Dispatcher, Back-Office Manager) and mobile PWA installation on Android/iOS.
- **[DEPLOYMENT_AND_OPERATIONS.md](./DEPLOYMENT_AND_OPERATIONS.md)** — Production build pipeline, Firebase Hosting (`firebase.json`, `.firebaserc`), Service Worker caching (`rcrm-pwa-v1`), prototype security limits, and production readiness checklist.
- **[SDLC_AND_CICD.md](./SDLC_AND_CICD.md)** — Iterative SDLC, feature development lifecycle, layered STLC testing lifecycle, and current vs. planned automated CI/CD graphs.
- **[CONTRIBUTING_AND_MAINTENANCE.md](./CONTRIBUTING_AND_MAINTENANCE.md)** — Strict TypeScript rules, step-by-step extension guides (new module, sub-tab, bilingual `LText`, mobile layout parity), verification checklist, and technical roadmap.

### Reference (Information-Oriented)
- **[MODULES_REFERENCE.md](./MODULES_REFERENCE.md)** — Complete specification of all 10 modules, 37 sub-tabs, badge rules, modals, cross-module side effects, and desktop vs. mobile (`<= 768px`) views.
- **[DATA_MODEL_AND_API.md](./DATA_MODEL_AND_API.md)** — Domain types (`src/types/index.ts`), all 38 seed exports (`src/data/mockData.ts`), `RestaurantContextType` state/actions, and custom hooks (`useIsMobile`, `usePwaInstall`).
- **[STYLING_AND_UI.md](./STYLING_AND_UI.md)** — Monochrome design tokens (`src/styles/theme.css`), shared UI primitives, responsive breakpoints (`1024px`, `768px`, `420px`), and `ru`/`ky` localization helpers.

### Explanation (Understanding-Oriented)
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — System architecture, component hierarchy, cross-module data flow diagrams, responsive dual-mode design, PWA architecture, and Architecture Decision Records (ADR-001 to ADR-004).
- **[Architecture_Diagrams/README.md](./Architecture_Diagrams/README.md)** — Detailed Mermaid diagram pack: Conceptual, Component, Deployment, Sequence, and Data Flow Diagrams (`DFD`).

### Release History
- **[CHANGELOG.md](./CHANGELOG.md)** — Keep a Changelog history mapped directly to Git commits and unreleased mobile/PWA changes.

---

## Documentation Standards & Git Exclusion Policy

1. **Metadata Header**: Every full document opens with standardized metadata (`Document Type`, `Version`, `Last Updated`, `Audience`, `Status`).
2. **Traceability to Code**: All file paths, TypeScript symbols, CSS tokens, npm scripts, and seed counts reflect verified source files as of `2026-12-06`.
3. **Git Exclusion**: The `docs/` directory is explicitly excluded from Git commits in [`.gitignore`](../.gitignore). Keeping documentation accurate requires updating relevant `.md` files whenever modules, types, scripts, or styling tokens change.
