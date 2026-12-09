# CRM24 Documentation Suite

Welcome to the local engineering and user documentation for **CRM24** (`crm24-prototype` v1.0.0) — a bilingual (Russian / Kyrgyz) Bitrix24-style corporate CRM single-page web application and installable Progressive Web App (PWA).

This documentation follows the **Diátaxis** framework, separating tutorials, how-to guides, technical reference, and architectural explanations. The entire `docs/` directory is excluded from Git commits via `.gitignore`.

## Quick Start & Summaries

| Document | Audience | Purpose |
| --- | --- | --- |
| [Condensed Guide](./CONDENSED_GUIDE.md) | Everyone | 3-minute overview of CRM24 architecture, modules, mobile UI, PWA setup, and commands |
| [Getting Started](./GETTING_STARTED.md) | Developers | Step-by-step tutorial to install dependencies, run Vite dev server, build, and preview |
| [User Guide](./USER_GUIDE.md) | End users & QA | Practical workflows across desktop and mobile (`<= 768px`) views |

## Reference

| Document | Scope |
| --- | --- |
| [Modules Reference](./MODULES_REFERENCE.md) | All 9 modules and 50 sub-tabs, interactive actions, search scopes, and mobile adaptations |
| [Data Model & API](./DATA_MODEL_AND_API.md) | `src/types/index.ts`, `AppDataContext` state & mutators, hooks, i18n helpers, and 39 `SEED_*` arrays |
| [Styling & UI System](./STYLING_AND_UI.md) | Monochrome CSS variables, layout shell, breakpoints (`980px`, `900px`, `768px`), and mobile sheet/card primitives |

## Explanation & Operations

| Document | Scope |
| --- | --- |
| [Architecture](./ARCHITECTURE.md) | Component hierarchy, `AppDataProvider` state flow, responsive switching, and PWA Service Worker lifecycle |
| [Deployment & Operations](./DEPLOYMENT_AND_OPERATIONS.md) | Production TypeScript/Vite build (`dist/`), static hosting requirements, and `crm24-pwa-v1` cache management |
| [Contributing & Maintenance](./CONTRIBUTING_AND_MAINTENANCE.md) | TypeScript strictness rules, adding modules/tabs/translations, icon generation, and QA checklist |
| [Changelog](./CHANGELOG.md) | Release notes covering the `v1.0.0` baseline and the responsive mobile + PWA + documentation additions |

## Documentation Map (Diátaxis)

```mermaid
flowchart LR
    subgraph Learning["Learning-Oriented"]
        GS["Getting Started"]
        CG["Condensed Guide"]
    end
    subgraph Tasks["Task-Oriented"]
        UG["User Guide"]
        DO["Deployment & Operations"]
        CM["Contributing & Maintenance"]
    end
    subgraph Information["Information-Oriented"]
        MR["Modules Reference"]
        DM["Data Model & API"]
        SU["Styling & UI System"]
    end
    subgraph Understanding["Understanding-Oriented"]
        AR["Architecture"]
        CL["Changelog"]
    end

    CG --> GS
    GS --> UG
    AR --> MR
    AR --> DM
    MR --> SU
    DO --> CM
```
