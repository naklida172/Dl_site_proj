# Architecture Diagrams (`Restaurant CRM — POS & Back`)

This folder holds the full architecture diagram pack for the **Restaurant CRM** project (`restaurant` branch). To keep everything clear and honest for both development and diploma defense, every document separates what is **working right now** in the prototype from what is **planned** once the full PostgreSQL backend is connected.

## What Is Inside

| # | Document | What It Covers |
| --- | --- | --- |
| 1 | [01_Conceptual_Architecture_Diagram.md](./01_Conceptual_Architecture_Diagram.md) | Big-picture view of the users, devices, 4 functional pillars, current temporary storage, and planned Kyrgyz integrations. |
| 2 | [02_Component_Architecture_Diagram.md](./02_Component_Architecture_Diagram.md) | Real React/TypeScript component tree, all 10 modules (44 sub-tabs), shared modals, hooks, pure `src/utils/` files, RBAC checks, and `Vitest` tests. |
| 3 | [03_Deployment_Architecture_Diagram.md](./03_Deployment_Architecture_Diagram.md) | Current Firebase Hosting + PWA Service Worker deployment (`crm-cafe-5a57c`) alongside the target production server + PostgreSQL deployment. |
| 4 | [04_Sequence_Diagram.md](./04_Sequence_Diagram.md) | Step-by-step message flows for dine-in orders/KDS/split billing, PIN login & restricted `Грузчик` (`loader`) intake, order merge & voids, and future PostgreSQL/`ELQR`/`GNS FPO` checkout. |
| 5 | [05_Data_Flow_Diagram_DFD.md](./05_Data_Flow_Diagram_DFD.md) | Level 0 Context Diagram, Level 1 Detailed DFD (`1.0`–`8.0`, data stores `D1`–`D7`), full data dictionary mapping `localStorage`/memory to future PostgreSQL tables, and cross-module rules. |

## Honest Scope Legend

Throughout these diagrams, every part is clearly labeled:

- **Current Prototype (Working Now):** React `18.3.1` + TypeScript `5.6.3` + Vite `5.4.11` web/PWA app, running in-memory React state plus 4 browser `localStorage` keys (`rcrm_accounts_v2`, `rcrm_active_account_v2`, `rcrm_hardware_settings_v1`, `rcrm_receipt_archive_v1`). Hosted temporarily on Firebase Hosting (`crm-cafe-5a57c.web.app`).
- **Temporary Role / Decision:** Features intentionally marked temporary during development, such as the restricted `Грузчик` (`loader`) supply-reporting role, client-side storage, and free-tier static hosting.
- **Planned Production Scope:** Target backend API, **PostgreSQL** relational database, server-side hashed authentication, offline `IndexedDB` sync, `GNS FPO/KKM` fiscalization, `IPC ELQR` payment webhooks, Telegram Bot / Mini App, and WhatsApp Business API.

## Related Project Docs

- [../ARCHITECTURE.md](../ARCHITECTURE.md)
- [../MODULES_REFERENCE.md](../MODULES_REFERENCE.md)
- [../RECENT_CHANGES_OVERVIEW.md](../RECENT_CHANGES_OVERVIEW.md)
- [../Research/Kyrgyzstan_Market_Gap_and_Feature_Roadmap.md](../Research/Kyrgyzstan_Market_Gap_and_Feature_Roadmap.md)
