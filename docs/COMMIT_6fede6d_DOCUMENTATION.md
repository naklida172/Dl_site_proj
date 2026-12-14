# Commit `6fede6d` (`general-crm`) — mebel.kg Admin CRM Documentation

| Field | Value |
| --- | --- |
| **Document Type** | Commit Reference & Feature Specification |
| **Branch** | `general-crm` |
| **Commit** | `6fede6df4b51e019e3d9ab1525f3a1deb6ac5012` (`6fede6d`) |
| **Commit Message** | `upgrade general-crm to mebel.kg admin CRM (moderation, RFQ, finance, support, AM, RBAC, audit) --experimental` |
| **Author** | `naklida172 <homewer2016@gmail.com>` |
| **Commit Date** | `2026-12-13 14:30:58 +0600` |
| **Application Brand** | `admin.mebel.kg — CRM` (bilingual `ru` / `ky`, PWA-enabled) |
| **Change Footprint** | 34 files changed (`+6,742` / `-8,102` lines): 10 new source files, 9 deleted legacy module files, 10 modified source/config files + 5 rebuilt `dist/` files |
| **Status** | Experimental (`--experimental`) |

---

## 1. Executive Summary

Commit `6fede6d` replaces the legacy 9-module generic CRM on the `general-crm` branch with a specialized **mebel.kg Admin CRM** (`admin.mebel.kg`), implementing the classifieds marketplace operations blueprint across three rollout stages (`M1`, `M2`, `Э2`):

1. **Replaced All 9 Legacy Modules with Marketplace Modules** — Removed `CrmModule`, `TasksModule`, `MessengerModule`, `CalendarModule`, `BookingModule`, `WarehouseModule`, `MarketingModule`, `EmployeesModule`, and `AutomationModule`, and replaced them with 9 domain-specific modules (**28 sub-tabs total**): `DashboardModule`, `ModerationModule`, `UsersModule`, `RfqModule`, `FinanceModule`, `SupportModule`, `AccountManagerModule`, `ContentModule`, and `SystemModule`.
2. **RBAC Matrix & Security Controls (`FR-CRM-01`, `FR-CRM-02`, `FR-CRM-03`)** — Introduces 3 strict staff roles (`admin`, `financier`, `account_manager`) with `full` / `view` / `none` module access gating, private-phone masking for financiers (`maskPrivatePhone`), two-step admin approval for refunds above threshold (`5 000 сом`), 2FA/IP fields, and automatic **before → after** audit logging (`appendAudit`) across every write action.
3. **High-Throughput Moderation & No-Code Directories (`FR-CRM-20..24`, `FR-CRM-50/51`)** — Unified SLA-sorted moderation queue for listings, company verification, complaints, and Q&A, featuring keyboard hotkeys (`A`/`R`/`J`/`K`), photo 2× zoom, bulk operations up to 100 items, complaint auto-hide thresholds (`3/3`), and live management of categories, stop-words, rejection templates, platform limits, and feature flags.
4. **360° Accounts, Verification & Blacklist (`FR-CRM-11..15`)** — Account & company directory with verification workflow (`Проверенный продавец`), linked-account/device fraud indicators, account blocking + phone/device blacklist, manual tariff/founder/bonus assignment, and embedded catalog import & calltracking logs.
5. **RFQ Order Control & Lead Disputes (`FR-CRM-30..33`)** — Monitors custom furniture requests (`RFQ`), manual triage of suspicious requests (`pass` / `reject` / `blacklist` / `forward`), per-category lead routing rules (`auction` / `queue` / `broadcast`) & pricing, and 48-hour SLA lead dispute resolution with automatic balance refunds.
6. **Finance, Reconciliation, Invoices & 1C Export (`FR-CRM-40..44`)** — Payment journal with CSV export, rule-enforced manual operations (no direct balance edits), dual-control refunds, downloadable HTML/PDF invoices & acts with e-mail dispatch, aggregator reconciliation mismatch resolution, `1CClientBankExchange` `.txt` export, and tariff/promo management.
7. **Omnichannel Support, Account Management & Live Site Content (`FR-CRM-52..54`, `FR-CRM-70..73`, `FR-CRM-80..82`)** — Ticket queue & live chat with embedded zero-search context cards and 1-click RU/KY templates, AM company portfolio + Kanban onboarding pipeline + auto-renewal tasks + downloadable client ROI reports, and live homepage block rules, FAQ/SEO editor with RU/KY preview, and ad banner scheduling.

---

## 2. File Change Inventory

### 2.1 Added Source Files (10)

| File | Lines | Purpose |
| --- | ---: | --- |
| [`src/utils/crmUtils.ts`](../src/utils/crmUtils.ts) | 131 | `ROLE_ACCESS` RBAC matrix, `getAccess`, `maskPrivatePhone`, `downloadCsv`, `download1CExport`, and `downloadHtmlDoc` helpers. |
| [`src/components/Modules/DashboardModule.tsx`](../src/components/Modules/DashboardModule.tsx) | 322 | Executive dashboard: M1 KPIs & monetization threshold bars (`2 000 / 100 / 300`), demand/RFQ funnel, and M2 revenue & churn tracking. |
| [`src/components/Modules/ModerationModule.tsx`](../src/components/Modules/ModerationModule.tsx) | 663 | SLA-sorted moderation queue with hotkeys, photo zoom, bulk moderation (up to 100), complaint threshold testing, and no-code directories. |
| [`src/components/Modules/UsersModule.tsx`](../src/components/Modules/UsersModule.tsx) | 505 | All accounts, companies, blacklist, 360° account card modal, verification, blocking, linked accounts, staff notes, and manual tariff modal. |
| [`src/components/Modules/RfqModule.tsx`](../src/components/Modules/RfqModule.tsx) | 287 | RFQ orders monitor, suspicious RFQ review, M2 lead disputes with auto-refunds, and per-category lead distribution & pricing rules. |
| [`src/components/Modules/FinanceModule.tsx`](../src/components/Modules/FinanceModule.tsx) | 476 | Payments journal, manual operations & admin refund approval queue, HTML/PDF invoices & acts, aggregator reconciliation + 1C/CSV export, tariffs & promo codes. |
| [`src/components/Modules/SupportModule.tsx`](../src/components/Modules/SupportModule.tsx) | 280 | Support tickets queue, Э2 live chat filter, embedded context cards, 1-click RU/KY reply templates, and template editor. |
| [`src/components/Modules/AccountManagerModule.tsx`](../src/components/Modules/AccountManagerModule.tsx) | 305 | Э2 AM module: assigned companies table, downloadable 30-day client report, 4-stage onboarding Kanban pipeline, and manual/auto-renewal tasks. |
| [`src/components/Modules/ContentModule.tsx`](../src/components/Modules/ContentModule.tsx) | 272 | Live homepage block configurator, bilingual FAQ/SEO article editor with live RU/KY preview, and scheduled ad banners with CTR metrics. |
| [`src/components/Modules/SystemModule.tsx`](../src/components/Modules/SystemModule.tsx) | 321 | Staff accounts (2FA, IP, active toggle, "login as"), live RBAC matrix table, before→after audit log viewer, platform integrations, and mock catalog import simulator. |

### 2.2 Deleted Legacy Module Files (9)

`AutomationModule.tsx`, `BookingModule.tsx`, `CalendarModule.tsx`, `CrmModule.tsx`, `EmployeesModule.tsx`, `MarketingModule.tsx`, `MessengerModule.tsx`, `TasksModule.tsx`, `WarehouseModule.tsx`.

### 2.3 Modified Source & Config Files (10)

| File | Summary of Changes |
| --- | --- |
| [`src/types/index.ts`](../src/types/index.ts) | Replaced generic CRM types with complete mebel.kg domain model (`ModuleId`, `CrmRole`, `AccessLevel`, `StaffAccount`, `AuditLogEntry`, `UserAccount`, `ModerationQueueItem`, `RfqOrder`, `FinanceOperation`, `SupportTicket`, `AmTask`, `HomepageBlockRule`, `AdBanner`, `PlatformIntegration`, etc.). |
| [`src/i18n/translations.ts`](../src/i18n/translations.ts) | Replaced `MODULES` (9 mebel.kg modules, 28 sub-tabs) and `UI` bilingual (`ru`/`ky`) label dictionaries (`roles`, `accountStatuses`, `listingStatuses`, `rfqStatuses`, `financeTypes`, `ticketStatuses`, `amStages`, `mobile`). |
| [`src/store/AppDataContext.tsx`](../src/store/AppDataContext.tsx) | Rebuilt global context around 25 domain state slices, RBAC navigation guards, `appendAudit` logging on every mutation, and 40+ domain actions. |
| [`src/data/mockData.ts`](../src/data/mockData.ts) | Replaced all seed data with 25 realistic mebel.kg datasets (furniture companies in Bishkek/Osh/Karakol/Jalal-Abad, moderation items, RFQs, finance ops, invoices, reconciliation rows, tickets, banners, integrations, and audit entries). |
| [`src/App.tsx`](../src/App.tsx) | Routed the 9 new modules, enforced top-level `getAccess(currentStaff.role, activeModule) === 'none'` fallback screen, and updated `document.title` to `admin.mebel.kg — CRM`. |
| [`src/components/Layout/AppShell.tsx`](../src/components/Layout/AppShell.tsx) | Rebranded shell to `mebel.kg` / `admin.mebel.kg`, added RBAC-filtered sidebar & mobile bottom nav (`dashboard`, `moderation`, `users`, `rfq` + `More`), urgent SLA/refund alert bell, live module badges, and RBAC Role Switcher modal. |
| [`src/components/Layout/Modal.tsx`](../src/components/Layout/Modal.tsx) | Added optional `wide?: boolean` prop applying `.modal-wide` (`max-width: 740px`) for rich modals like the 360° Account Card. |
| [`src/styles/theme.css`](../src/styles/theme.css) | Appended `+265` lines of mebel.kg UI utilities: `.sync-pill`, `.staff-switch-btn`, `.stage-pill` (`m1`/`m2`/`e2`), `.sla-urgent`/`.sla-ok`, `.diff-before`/`.diff-after`, `.inspect-split`, `.photo-zoom-box`, `.progress-track`, `.role-card`, `.context-card`, `.bar-track`, `.toolbar-row`, `.subnav-pill`, `.hscroll-strip`, `.mobile-record-*`, and `.modal-wide`. |
| [`index.html`](../index.html) & [`public/manifest.webmanifest`](../public/manifest.webmanifest) | Updated title, Apple mobile title, and PWA manifest metadata to `admin.mebel.kg — CRM` / `mebel.kg CRM`. |
| `dist/*` | Rebuilt production Vite bundle (`index-DuWGgsgS.js`, `index-MK2pstPX.css`, `index.html`, `manifest.webmanifest`). |

---

## 3. Navigation, RBAC & Audit Architecture

### 3.1 Role-Based Access Control Matrix (`src/utils/crmUtils.ts`)

Every module checks access via `getAccess(currentStaff.role, moduleId)` returning `'full' | 'view' | 'none'`:

| Module (`ModuleId`) | `admin` (Администратор / Модератор) | `financier` (Финансист · M2) | `account_manager` (Аккаунт-менеджер · Э2) |
| --- | :---: | :---: | :---: |
| `dashboard` — Дашборд | `full` | `view` | `full` |
| `moderation` — Модерация | `full` | `none` | `view` |
| `users` — Пользователи и компании | `full` | `view` *(private phones masked)* | `view` *(cannot block; can manage tariff)* |
| `rfq` — Заявки (RFQ) и лиды | `full` | `view` | `view` |
| `finance` — Финансы и тарифы | `full` | `full` *(refunds > threshold need admin)* | `view` |
| `support` — Жалобы и поддержка | `full` | `none` | `view` |
| `account_mgr` — Аккаунт-менеджер | `full` | `none` | `full` |
| `content` — Контент сайта | `full` | `none` | `none` |
| `system` — Сотрудники и система | `full` | `none` | `none` |

- **Navigation Enforcement**: `AppShell` filters sidebar items and mobile navigation to modules where access `!== 'none'`; `switchStaff` automatically redirects to the first accessible module if the current one becomes hidden; `App.tsx` renders a `ShieldAlert` blocked card if an unauthorized module is ever active.
- **Role Switcher Modal (`AppShell.tsx`)**: Accessible from the top-right staff chip (desktop) and inside the Mobile "More" sheet, displaying each staff account's initials, role, active state, and 2FA/IP status.
- **Private Phone Masking (`maskPrivatePhone`)**: When `role === 'financier'` and `user.type === 'private'`, phone numbers are masked as `+996 *** **-XX` so financiers see company requisites without exposing private individuals' raw phone numbers.
- **Universal Audit Trail (`appendAudit`)**: Every mutation in `AppDataContext` prepends an `AuditLogEntry` recording `timestamp`, `actorName`, `actorRole`, `module`, `entityId`, `entityLabel`, `action`, `beforeVal`, and `afterVal`.

### 3.2 Shell Badges & Urgent Signal Bell (`AppShell.tsx`)

| Module | Live Sidebar / Mobile Badge Rule |
| --- | --- |
| `moderation` | Total items in `moderationQueue` |
| `users` | Accounts with `status === 'pending_verify'` |
| `rfq` | Suspicious RFQs (`r.suspicious`) + open lead disputes (`d.status === 'open'`) |
| `finance` | Finance ops awaiting admin approval (`status === 'pending_admin'`) |
| `support` | Unresolved tickets (`status !== 'resolved'`) |
| `account_mgr` | Open AM tasks (`!t.done`) |
| `content` | Active ad banners (`b.active`) |
| `system` | Total `auditLogs` count |
| Topbar Bell (`urgentAlertCount`) | Moderation items with `slaMinutesLeft <= 20` + `pending_admin` refunds + `overdue` support tickets. Clicking jumps to `finance/manual_ops` (if admin with pending refunds) or `moderation/queue`. |

---

## 4. Module-by-Module Functional Reference

### 4.1 Dashboard (`DashboardModule.tsx`) — 3 Sub-Tabs
Global filter bar supports **Period** (`7d`, `30d`, `90d`), **City** (`Бишкек`, `Ош`, `Каракол`, `Джалал-Абад`, or all), and **Category**.
- **`overview` (`Сводка (M1)`)**: 4 M1 KPI cards (Active listings, Verified companies, Moderation queue + avg time/rejection rate, Monthly RFQs), **M2 Monetization Readiness Progress Bars** against configurable targets (`2 000` listings / `100` companies / `300` monthly RFQs), and rejection reason distribution bars.
- **`funnel` (`Спрос и воронка`)**: 4-step conversion funnel (Catalog visitors → Contact phone clicks → RFQ orders → Claimed by workshops) and Top-10 categories bar chart.
- **`finance_churn` (`Деньги и отток (M2)`)**: 4 M2 KPI cards computed from `financeOps` (Tariffs & bank transfers, Promo, RFQ Leads, Refunds + pending admin count), expiring-soon company risk cards, and churn highlight block.

### 4.2 Moderation (`ModerationModule.tsx`) — 2 Sub-Tabs
- **`queue` (`Очередь проверки`)**:
  - Filters by type (`all`, `listing`, `company_verify`, `complaint`, `qa`), category, and global search; automatically sorted ascending by `slaMinutesLeft` (`<= 20 min` highlighted `.sla-urgent`).
  - **Keyboard Hotkeys** *(when `full` access & no input focused)*: `A` (Approve), `R` (Open Reject modal), `J` / `K` (Next / Previous item).
  - **Inspection Panel**: Displays stage pill (`M1`/`Э2`), SLA badge, triggered `autoFlags` (`FR-AF`), clickable 2× `.photo-zoom-box`, description, Q&A question block, complaint counter (`count / autoHideComplaintsCount`) + 48h `sold` prompt note, listing attributes, and seller history.
  - **Actions**: Approve (`approveModerationItem` — also verifies company if `itemType === 'company_verify'`), Reject with bilingual template + custom hint (`rejectModerationItem`), inline Category move (`changeModerationCategory`), **Bulk Moderation** up to 100 selected items (`bulkModerateListings`: approve / reject / move category — writes a single audit log entry per batch), and complaint simulator buttons (`+ Жалоба «Продано» (FR-CRM-51)` and `+ Жалоба (тест порога 3/3)` triggering auto-hide at threshold).
- **`directories` (`Справочники и правила`)**:
  - **Categories & Attributes**: View counts/attributes and add bilingual categories (`addCategory`).
  - **Stop-Words**: Add/remove auto-check stop-words (`addStopWord` / `removeStopWord`).
  - **Platform Limits**: Live numeric editors for `refundApprovalThreshold`, `autoHideComplaintsCount`, and `maxFreeListingsPerUser` (`updateLimits`).
  - **Feature Flags**: Toggle switches (`toggleFeatureFlag`) tagged `M1` / `M2` / `Э2` (`paid_tariffs_enabled`, `rfq_auto_dispatch`, `public_listing_qa`, `live_support_chat`).
  - **Rejection Templates**: Bilingual RU/KY rejection reason cards + creation form (`addRejectionTemplate`).

### 4.3 Users & Companies (`UsersModule.tsx`) — 3 Sub-Tabs
- **`all` (`Все аккаунты`) & `companies` (`Компании`)**:
  - Filters by status (`verified`, `pending_verify`, `active`, `blocked`), tariff (`free`, `start`, `business`, `premium`), city, and search (phone, name, company, INN, ID). Renders responsive `.mobile-record-card` list on mobile and `.data-table` on desktop.
  - **360° Account Card Modal (`wide`)**: Displays profile/contacts/requisites (respecting `maskPrivatePhone`), 30-day contacts/RFQ metrics, balance & complaints, **Company Verification controls** (`Подтвердить`, `Запросить документы`, `Отказать`, `Снять бейдж` via `verifyCompany`), clickable **Linked Accounts** (`deviceId`/photo fraud links), active listings/RFQs/recent payments, **Catalog Import reports & Calltracking logs**, internal **Staff Notes** (`addUserStaffNote`), **Block / Unblock modal** (`24h` / `7d` / `forever`, hides seller's moderation items & adds to blacklist), and **Manual Tariff / Founder / Bonus modal** (`setUserTariffManual`, requiring mandatory audit comment; available to `admin` and `account_manager`).
- **`blacklist` (`Чёрный список`)**: Table of blocked phones, `deviceId`, reason, duration, date, and actor.

### 4.4 RFQ & Leads (`RfqModule.tsx`) — 4 Sub-Tabs
- **`orders` (`Заявки на заказ`)**: Searchable table of all RFQs showing number, date, category, budget, buyer info, recipient companies, claiming company, buyer survey answer, and status/suspicious badge.
- **`suspicious` (`Подозрительные`)**: Triage cards for flagged RFQs (`r.suspicious`) with 4 actions (`reviewSuspiciousRfq`): **Пропустить** (`pass`), **Отклонить** (`reject`), **Номер в ЧС** (`blacklist` — rejects & adds buyer phone to blacklist), and **Переслать компании** (`forward` to a selected active company).
- **`disputes` (`Споры лидов (M2)`)**: 48-hour SLA dispute cards comparing company complaint vs. buyer survey response. **Вернуть на баланс** (`resolveLeadDispute(..., 'refund')`) automatically credits the company's `balance` and inserts a completed `refund_balance` record into `financeOps`.
- **`lead_settings` (`Правила и цены`)**: Inline editable table per category for distribution mode (`auction` / `queue` / `broadcast`), `maxRecipients` (1–15), and `leadPrice` in som (`updateLeadRule`).

### 4.5 Finance & Tariffs (`FinanceModule.tsx`) — 5 Sub-Tabs
- **`payments` (`Журнал платежей`)**: Filterable by operation type (`tariff`, `promo`, `lead`, `bank_transfer`, `refund_card`, `refund_balance`) and search, with color-coded amounts and **Экспорт Excel (CSV)** (`downloadCsv` with UTF-8 BOM and `;` delimiter).
- **`manual_ops` (`Ручные операции`)**:
  - Enforces two-rule governance: balances are never edited directly, only via documented operations (`bank_transfer`, `bonus`, `refund_balance`, `refund_card`) with mandatory comment (`createManualFinanceOp`).
  - **Dual Control (`FR-CRM-03`)**: If a `financier` submits a refund (`refund_balance` or `refund_card`) exceeding `limits.refundApprovalThreshold` (`5 000 сом`), it enters `status: 'pending_admin'` without modifying the balance until an `admin` clicks **Подтвердить возврат** or **Отклонить** (`reviewPendingRefund`).
- **`invoices` (`Счета и акты PDF`)**: Create invoices (`СЧ-2026-xxx`) or monthly acts (`АКТ-2026-xxx`) (`createInvoiceOrAct`), download formatted printable HTML documents (`downloadHtmlDoc`), and send via e-mail (`emailInvoice`, recording `emailedAt` and setting status to `sent`).
- **`reconciliation` (`Сверка и 1С`)**: Daily payment aggregator reconciliation table highlighting `mismatch` rows in red with a **Отметить сверенным** action (`resolveReconRow`), plus one-click **Выгрузка для 1С** (`download1CExport` generating `1CClientBankExchange` v1.03 `.txt`) and **Экспорт Excel (CSV)**.
- **`tariffs` (`Тарифы и промокоды`)**: Live monthly price editing for `free`, `start`, `business`, `premium` (`updateTariffPrice`, scoped to new purchases) and promo code creation (`addPromoCode`).

### 4.6 Support & Complaints (`SupportModule.tsx`) — 3 Sub-Tabs
- **`tickets` (`Очередь обращений`) & `live_chat` (`Чат поддержки (Э2)`)**: Split-pane ticket queue (`live_chat` filters to `channel === 'live_chat'`), overdue SLA highlighting, status selector (`new` / `in_work` / `resolved`), **Embedded Zero-Search Context Card** showing linked user profile/phone/city, linked listing/RFQ/account, and count of previous tickets, message thread, **1-click RU/KY reply template buttons**, and reply composer supporting `telegram` / `email` / `live_chat` channels (`replySupportTicket`).
- **`templates` (`Шаблоны RU / KY`)**: Bilingual support reply template cards + form to add new RU/KY templates (`addReplyTemplate`).

### 4.7 Account Manager (`AccountManagerModule.tsx`) — 3 Sub-Tabs
- **`my_companies` (`Мои компании`)**: Portfolio table showing tariff/expiry, 30-day contacts & RFQs, pipeline stage, and **Что вы получили** button opening a 30-day client ROI preview modal with **Скачать отчёт клиенту** (`downloadHtmlDoc`).
- **`pipeline` (`Воронка подключений`)**: 4-column Kanban board (`contact`, `negotiation`, `connected`, `declined`); moving a company to `declined` opens a modal capturing `amDeclineReason` (`updateAmPipeline`).
- **`tasks` (`Задачи и продления`)**: Manual task creation (`call` / `meeting` / `renewal`), completion toggles (`toggleAmTask`), and **Авто-задачи на продление (`<= 14 дн.`)** (`generateAutoRenewalTasks`) generating non-duplicate renewal tasks for companies with expiring paid tariffs.

### 4.8 Site Content (`ContentModule.tsx`) — 3 Sub-Tabs
- **`homepage` (`Главная страница`)**: Live cards for 5 homepage blocks (`popular_cats`, `new_arrivals`, `best_deals`, `top_makers`, `promos`) with enable switch, `sortRule` input, and `maxItems` (2–24) control (`updateHomepageBlock`).
- **`faq` (`Помощь (FAQ) и SEO`)**: Launch readiness counter (`N / 20` published articles), bilingual RU/KY editor (`buyer` / `seller` / `seo`) with side-by-side **RU/KY Live Preview** (`saveHelpArticle`), and published articles list.
- **`banners` (`Баннеры и реклама`)**: Create ad banners (`home_top`, `catalog_mid`, `listing_side`) with start/end dates, target URL, mandatory `Реклама` marking (`isAdMarked: true`), impressions/clicks/CTR display, and active toggle (`saveAdBanner`, `toggleAdBanner`).

### 4.9 Staff & System (`SystemModule.tsx`) — 3 Sub-Tabs
- **`staff` (`Сотрудники и RBAC`)**: Staff directory with e-mail, last login, role badge, allowed IP, 2FA switch (`toggleStaff2fa`), active access switch (`toggleStaffActive`, preventing self-disable), inline **Войти / Активен** session switch (`switchStaff`), **Добавить сотрудника** modal (`addStaff`), and a live read-only **RBAC Matrix** table rendered from `getAccess`.
- **`audit` (`Журнал действий`)**: Filterable by module and search query, displaying timestamp, actor + role, entity + module badge, action text, and styled `.diff-before` → `.diff-after` pills.
- **`integrations` (`Интеграции`)**: 5 platform integration cards (`SMS/E-mail/Telegram`, `FreedomPay/MBank/Элкарт`, `1С: Бухгалтерия`, `Excel/CSV/XML Import`, `Виртуальные номера / Коллтрекинг`) with stage pills and admin toggle switches (`toggleIntegration`), plus an admin **Catalog Import Simulator** (`runMockCatalogImport`) that appends realistic import reports to the selected company's 360° card.

---

## 5. Export & Utility API (`src/utils/crmUtils.ts`)

| Export | Signature | Behavior |
| --- | --- | --- |
| `ROLE_ACCESS` | `Record<CrmRole, Record<ModuleId, AccessLevel>>` | Canonical RBAC lookup table for `admin`, `financier`, `account_manager`. |
| `getAccess` | `(role: CrmRole, moduleId: ModuleId) => AccessLevel` | Returns `'full'`, `'view'`, or `'none'` (defaults to `'none'`). |
| `maskPrivatePhone` | `(phone, userType, role) => string` | Masks private individual phone numbers for `financier` (`+996 *** **-XX`). |
| `downloadCsv` | `(filename, headers, rows) => void` | Exports UTF-8 BOM semicolon-delimited `.csv` suitable for Russian Excel. |
| `download1CExport` | `(filename, operations) => void` | Generates a `1CClientBankExchange` v1.03 UTF-8 `.txt` payment order batch for `1С: Бухгалтерия`. |
| `downloadHtmlDoc` | `(filename, htmlContent) => void` | Wraps HTML markup in a styled printable document template and triggers download (used for invoices, acts, and AM client reports). |

---

## 6. Seed Datasets Summary (`src/data/mockData.ts`)

Commit `6fede6d` defines **25 seed exports**:

- **Staff & Audit**: `SEED_STAFF` (3: Салтанат Асанова `admin`, Бакыт Эргешов `financier`, Айгерим Токтогулова `account_manager`), `SEED_AUDIT_LOGS` (3).
- **Moderation & Directories**: `SEED_MODERATION_QUEUE` (7), `SEED_CATEGORIES` (8 furniture categories), `SEED_STOP_WORDS` (6), `SEED_REJECTION_TEMPLATES` (4), `SEED_LIMITS` (`refundApprovalThreshold: 5000`, `autoHideComplaintsCount: 3`, `duplicatePriceAnomalyPct: 60`, `maxFreeListingsPerUser: 5`, `monetizationTargets: { listings: 2000, companies: 100, rfqMonth: 300 }`), `SEED_FEATURE_FLAGS` (4).
- **Users & Blacklist**: `SEED_USERS` (8 accounts: companies + private sellers + blocked account), `SEED_BLACKLIST` (2).
- **RFQ & Leads**: `SEED_RFQS` (5), `SEED_LEAD_RULES` (6 category pricing/routing rules), `SEED_DISPUTES` (2).
- **Finance**: `SEED_FINANCE_OPS` (5), `SEED_INVOICES` (3), `SEED_RECON_ROWS` (3, including 1 mismatch `PAY-99408`), `SEED_TARIFFS` (4: `free` 0 / `start` 2 900 / `business` 5 900 / `premium` 9 900 сом), `SEED_PROMOCODES` (2: `MEBEL2026`, `FOUNDER50`).
- **Support & AM**: `SEED_SUPPORT_TICKETS` (3: form, telegram, live_chat), `SEED_REPLY_TEMPLATES` (3 RU/KY), `SEED_AM_TASKS` (3).
- **Content & Integrations**: `SEED_HOMEPAGE_BLOCKS` (5), `SEED_HELP_ARTICLES` (3), `SEED_BANNERS` (3), `SEED_INTEGRATIONS` (5).

---

## 7. Experimental Status & Known Caveats

1. **Client-Side In-Memory Prototype**: All state lives in React context (`AppDataProvider`) without a backend API or `localStorage` persistence; refreshing the browser resets data to seed values.
2. **Demo RBAC Switching Without Server Auth**: Switching roles via `AppShell` or `SystemModule` does not enforce passwords, real 2FA verification, or `allowedIp` filtering.
3. **Projected Dashboard Metrics**: `DashboardModule` scales seed counts using fixed multipliers (`* 41`, `* 48`) to illustrate progress toward the `2 000 / 100 / 300` M2 monetization thresholds, and renders static percentages for the funnel and moderation rejection breakdown.
4. **Feature Flags Are State-Only**: Toggling `SEED_FEATURE_FLAGS` in `ModerationModule → directories` logs to the audit trail and updates flag state, but does not yet conditionally hide Q&A, live chat, tariffs, or RFQ dispatch in other modules.
5. **Private Phone Masking Scope**: `maskPrivatePhone` is applied in `UsersModule` (list and 360° modal), while `RfqModule` currently renders `r.buyerPhone` without masking even though `financier` has `view` access to `rfq`.
6. **Auto-Renewal Date Check**: `generateAutoRenewalTasks` creates renewal tasks for all paid companies having a non-empty `tariffExpiresAt` string rather than parsing whether expiry is strictly within `<= 14` days.
7. **Mobile Card vs. Scrollable Table Layout**: `UsersModule` uses dedicated `.mobile-record-card` views via `useIsMobile()`, whereas `RfqModule`, `FinanceModule`, `AccountManagerModule`, `ContentModule`, and `SystemModule` rely on responsive `.table-wrap` horizontal scrolling on mobile viewports.
