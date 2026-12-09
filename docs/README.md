# CRM24 Documentation Suite

Welcome to the documentation for **CRM24** (`crm24-prototype` v1.0.0) — a bilingual (Russian / Kyrgyz) Bitrix24-style corporate CRM single-page web application with responsive mobile web UI (`<= 768px`), installable Progressive Web App (PWA) support, and Firebase Hosting configuration.

If you want a **fast, informal, practical cheat sheet** without formal specs, start directly with [Condensed Guide](./CONDENSED_GUIDE.md). The rest of this folder follows the **Diátaxis** framework (tutorials, how-to guides, reference, and explanation).

## Which Document Should I Open?

| If you want to... | Open | Style |
| --- | --- | --- |
| Get a quick plain-English rundown, commands & prototype quirks | [Condensed Guide](./CONDENSED_GUIDE.md) | Informal / practical cheat sheet |
| Install dependencies, run Vite dev/preview, or verify PWA build | [Getting Started](./GETTING_STARTED.md) | Step-by-step tutorial |
| Use CRM, Messenger, Calendar, Tasks, Booking, Warehouse, etc. | [User Guide](./USER_GUIDE.md) | Task-based how-to guide |
| Look up every module and all 50 sub-tabs, modals, and search rules | [Modules Reference](./MODULES_REFERENCE.md) | Technical reference |
| Inspect interfaces, `AppDataContext`, hooks, i18n, and 39 `SEED_*` arrays | [Data Model & API](./DATA_MODEL_AND_API.md) | Technical reference |
| Check CSS tokens, breakpoints (`980px`, `900px`, `768px`), and mobile classes | [Styling & UI System](./STYLING_AND_UI.md) | Technical reference |
| Understand component hierarchy, state flow, and `crm24-pwa-v1` SW | [Architecture](./ARCHITECTURE.md) | System explanation |
| Build `dist/`, deploy to Firebase Hosting (`crm-general-9f301`), or bust SW cache | [Deployment & Operations](./DEPLOYMENT_AND_OPERATIONS.md) | Operational how-to guide |
| Add a module, tab, translation, icon set, or update `.gitignore` | [Contributing & Maintenance](./CONTRIBUTING_AND_MAINTENANCE.md) | Developer how-to guide |
| Review release history across baseline, Firebase, mobile/PWA, and doc updates | [Changelog](./CHANGELOG.md) | Change log |

## Diátaxis Navigation Map

```mermaid
flowchart LR
    subgraph Quick["Informal Cheat Sheet"]
        CG["Condensed Guide"]
    end
    subgraph Learning["Tutorials (Learning-Oriented)"]
        GS["Getting Started"]
    end
    subgraph Tasks["How-To Guides (Task-Oriented)"]
        UG["User Guide"]
        DO["Deployment & Operations"]
        CM["Contributing & Maintenance"]
    end
    subgraph Reference["Reference (Information-Oriented)"]
        MR["Modules Reference"]
        DM["Data Model & API"]
        SU["Styling & UI System"]
    end
    subgraph Explanation["Explanation (Understanding-Oriented)"]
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
