# Modules Reference

CRM24 organizes corporate workflows into **9 modules** totaling **50 sub-tabs**, configured in `MODULES` (`src/i18n/translations.ts`) and routed by `ActiveModuleView` (`src/App.tsx`).

---

## 1. CRM (`crm` · 7 Sub-Tabs)

**Component**: `src/components/Modules/CrmModule.tsx`

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `deals` | Сделки | Бүтүмдөр | Toggle Kanban / list view (`dealView`); move deals across 5 stages (`moveDealStage`); create deal modal (`addDeal`) | Yes (`title`, `client`, `company`) | Horizontal snap Kanban (`84vw` columns); list mode switches to `.mobile-record-card` |
| `leads` | Лиды | Лиддер | Create lead modal (`addLead`); one-click convert (`convertLeadToDeal` -> creates `new` deal, sets `status: 'converted'`) | Yes (`title`, `name`) | `.mobile-record-card` with clickable `tel:` link and `"В сделку"` button |
| `clients` | Клиенты | Кардарлар | Switch `contacts` / `companies` sub-tabs (`clientTab`); dynamic modal creates Contact (`addContact`) or Company (`addCompany`) matching active sub-tab | Yes (`name`, `company` for contacts; `name` for companies) | Contact cards expose `tel:` + `mailto:` buttons; Company cards expose `tel:` + revenue |
| `products` | Товары | Товарлар | View SKU, category, som price, stock; create product modal (`addProduct`) | Yes (`name`, `sku`) | `.mobile-record-card` list |
| `sales` | Продажи | Сатуулар | Issue invoice modal (`addInvoice`, `СЧ-2026-...`); click status badge inline (`toggleInvoiceStatus`: `paid` <-> `pending`) | Yes (`number`, `title`) | `.mobile-record-card` with inline clickable status button |
| `analytics` | Аналитика | Аналитика | Live funnel stage breakdown bars + revenue KPIs (`totalDealsSum`, `wonSum`, `avgCheck`); `34%` conversion metric is static | No | 2-column `.kpi-grid` summary |
| `smart` | Смарт-процессы | Смарт-процесстер | Filter across `contracts`, `procurement`, `service` pipelines (`smartPipe`); create item modal (`addSmartItem`) | Yes (`title`) | `.mobile-record-card` list |

---

## 2. Мессенджер (`messenger` · 6 Sub-Tabs)

**Component**: `src/components/Modules/MessengerModule.tsx`

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `chats` | Чаты | Чаттар | Select dialog; create chat modal (`addNewChat`); send reply (`addChatMessage` — clears `unread` to `0` on send) | Yes (`name`, `role`) | Two-step `mobileView` (`list` -> tap -> `thread` with **Назад** button in `.mobile-chat-pane`) |
| `channels` | Каналы | Каналдар | Select broadcast channel; publish post modal (`addChannelPost`) | No | Two-step `list` / `thread` navigation |
| `collabs` | Коллабы | Коллабдар | Select partner room; send message (`addCollabMessage`) | No | Two-step `list` / `thread` navigation |
| `calls` | Звонки | Чалуулар | Call log (`incoming`, `outgoing`, `missed`); log new call modal (`addCallLog`, missed = `'00:00'`, active = `'01:24'`) | Yes (`contact`, `note`) | `.mobile-record-list` cards |
| `openlines` | Открытые линии | Ачык линиялар | Omnichannel queue (`WhatsApp`, `Telegram`, `Instagram`, `Web-чат`); send reply (`replyOpenLine`, sets `status: 'active'`) | No | Two-step `list` / `thread` navigation |
| `notifications` | Уведомления | Билдирмелер | Mark individual item read (`markNotificationRead`) or mark all (`markAllNotificationsRead`) | No | Card rows wrap cleanly (`flexWrap: 'wrap'`) |

---

## 3. Календарь (`calendar` · 5 Sub-Tabs)

**Component**: `src/components/Modules/CalendarModule.tsx` · Fixed demo month: **November 2026** (day `20` highlighted)

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `my` | Мой календарь | Менин календарым | Select day in month grid; create personal/shared event modal (`addCalendarEvent`) | Yes (`title`) | `.cal-split` stacks vertically; `.cal-cell` swaps text chips for `.cal-event-dots` |
| `company` | Календарь компании | Компаниянын календары | Shared company calendar grid; create company-scoped event (`addCalendarEvent`) | Yes (`title`) | Stacked `.cal-split` + `.cal-event-dots` |
| `slots` | Свободные слоты | Бош убакыттар | Toggle slot availability per weekday (`toggleOpenSlot`); **Скопировать ссылку** triggers demo toast via `notify()` (no Clipboard API) | No | Single-column `.cards-grid` |
| `rooms` | Переговорные | Жыйын залдары | Inspect room schedules and book via modal (`addRoomBooking`) | No | Single-column `.cards-grid` |
| `schedule` | Расписание | Жүгүртмө | Chronological list with category segmented filter (`all`, `meeting`, `call`, `deadline`) | Yes (`title`) | `.mobile-record-list` cards |

---

## 4. Задачи и проекты (`tasks` · 6 Sub-Tabs)

**Component**: `src/components/Modules/TasksModule.tsx`

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `list` | Задачи | Тапшырмалар | Segmented filter (`all`, `in_progress`, `review`, `overdue`, `done`); inline completion toggle (`toggleTaskDone`); 5-field create modal (`addTask`) | Yes (`title`, `assignee`) | `.mobile-record-list` cards with inline checkbox toggle |
| `kanban` | Канбан | Канбан | 4-column board (`new`, `in_progress`, `review`, `done`); move arrows (`moveTaskStage`); compact 2-field create modal (`addTask`) | Yes (`title`) | Horizontal snap columns (`84vw`) |
| `projects` | Проекты | Долбоорлор | Project cards with completion progress bar; create project modal (`addProject`) | No | Single-column `.cards-grid` |
| `scrum` | Скрам | Скрам | Sprint #14 (`16.11 – 29.11`) SP progress bar + sprint vs backlog split cards | No | Stacked `.form-row-2` (2 -> 1 column) |
| `flows` | Потоки | Агымдар | Queue cards with active toggle switches (`toggleFlowActive`) | No | Single-column `.cards-grid` |
| `efficiency` | Эффективность | Натыйжалуулук | Headline `91%` static metric + live per-employee task counts and computed efficiency bars | No | `.mobile-record-list` cards + 2-col `.kpi-grid` |

---

## 5. Онлайн-запись (`booking` · 5 Sub-Tabs)

**Component**: `src/components/Modules/BookingModule.tsx`

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `records` | Запись | Жазылуу | 8 daily slots (`09:00`–`12:00`, `14:00`–`17:00`) for `20.11.2026`; click free slot to prefill `addBooking` modal (disabled when resource inactive) | Yes (`client`, `resourceName`) | `.hscroll-strip` resource selector above vertical slot `.mobile-record-card` list |
| `resources` | Ресурсы | Ресурстар | Toggle specialist availability (`toggleResourceActive`) | No | Single-column `.cards-grid` |
| `services` | Услуги | Кызматтар | Duration & som pricing table/cards; add service modal (`addService`) | No | `.mobile-record-list` cards |
| `waitlist` | Лист ожидания | Күтүү тизмеси | Queued clients; click **Записать** (`promoteWaitlist`) to book on first active resource | No | Cards with `tel:` link and full-width `"Записать"` CTA |
| `widget` | Виджет записи | Жазылуу виджети | Live embed form (filtered to active resources) — submitting creates a real booking via `addBooking` | No | Centered single-column form (`maxWidth: 480`) |

---

## 6. Складской учёт (`warehouse` · 6 Sub-Tabs)

**Component**: `src/components/Modules/WarehouseModule.tsx`

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `docs` | Документы | Документтер | Combined ledger (shows all 4 `WarehouseDocType`s incl. `writeoff`); click status badge (`toggleDocStatus`: `conducted` <-> `draft`); create modal (`addWarehouseDoc`) | Yes (`number`, `warehouseTo`) | `.mobile-record-list` with interactive status button |
| `receipt` | Приход | Кирим | Filtered view (`type === 'receipt'`) + create receipt modal (`addWarehouseDoc`) | Yes (`number`, `warehouseTo`) | `.mobile-record-list` |
| `shipment` | Реализация | Сатуу | Filtered view (`type === 'shipment'`) + create shipment modal (`addWarehouseDoc`) | Yes (`number`, `warehouseTo`) | `.mobile-record-list` |
| `transfer` | Перемещение | Которуу | Filtered view (`type === 'transfer'`) with source -> destination warehouses (`addWarehouseDoc`) | Yes (`number`, `warehouseTo`) | `.mobile-record-list` |
| `warehouses` | Склады | Кампалар | Warehouse locations & inventory value summary; create modal (`addWarehouse`) | No | Single-column `.cards-grid` |
| `balances` | Остатки | Калдыктар | Read-only stock balances flagging `available < minLimit` (`Мало на складе`) | Yes (`productName`, `sku`) | `.mobile-record-list` cards |

---

## 7. Маркетинг (`marketing` · 5 Sub-Tabs)

**Component**: `src/components/Modules/MarketingModule.tsx`

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `campaigns` | Рассылки | Жөнөтүүлөр | Broadcast list with channel, segment, open/click rates; schedule campaign modal (`addCampaign`) | Yes (`name`) | `.mobile-record-list` cards |
| `segments` | Сегменты | Сегменттер | Audience segment cards; create segment modal (`addSegment`) | No | Single-column `.cards-grid` |
| `ads` | Реклама | Жарнама | Channel budget, leads, CPL, ROI, active switch (`toggleAdActive`) | No | `.mobile-record-list` cards with switch toggle |
| `templates` | Шаблоны | Калыптар | Read-only message template cards + preview modal (`previewTpl`) | No | Single-column `.cards-grid` |
| `analytics` | Аналитика | Аналитика | Totals across all `ads` + channel breakdown bars (`67%` Open Rate is static) | No | 2-column `.kpi-grid` |

---

## 8. Автоматизация (`automation` · 5 Sub-Tabs)

**Component**: `src/components/Modules/AutomationModule.tsx`

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `robots` | Роботы | Роботтор | **5-column Kanban board** grouped by `DealStage`; toggle switches (`toggleRobot`) + create robot modal (`addRobot`) | No | Horizontal snap Kanban (`84vw` columns) |
| `workflows` | Бизнес-процессы | Бизнес-процесстер | Manual workflow cards; **Запустить** (`runWorkflow`) increments `runsCount`, updates `lastRun`, and prepends to `automationLogs` | No | Single-column `.cards-grid` |
| `triggers` | Триггеры | Триггерлер | Event-to-stage trigger rules with switch toggles (`toggleTrigger`) | No | `.mobile-record-list` cards with switch toggle |
| `logs` | Журнал запусков | Иштөө журналы | Chronological automation run history (`automationLogs`) | No | `.mobile-record-list` cards |
| `integrations` | Интеграции | Интеграциялар | External connectors with connection toggle switches (`toggleIntegration`) | No | Single-column `.cards-grid` |

---

## 9. Сотрудники (`employees` · 5 Sub-Tabs)

**Component**: `src/components/Modules/EmployeesModule.tsx`

| Tab ID | RU Label | KY Label | Key Interactive Features & Context Mutators | Searchable | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- | --- |
| `directory` | Сотрудники | Кызматкерлер | Department filter `<select>` (`depFilter`) + invite employee modal (`addEmployee`) | Yes (`name`, `role`) | Full-width `<select>`; `.mobile-record-card` with `tel:` & `mailto:` |
| `structure` | Структура компании | Компания түзүмү | Interactive hierarchy (`departments[0]` root + child departments) selecting bottom staff panel | No | Fluid root card (`width: '100%', maxWidth: 340`) |
| `timetrack` | Время и отчёты | Убакыт жана отчёттор | Start/finish workday button (`toggleWorkday`) + weekly hours vs 40h norm | No | Full-width workday CTA button + `.mobile-record-list` |
| `absences` | График отсутствий | Жок болуу графиги | Vacations/sick leave/business trips + create modal (`addAbsence`) | No | `.mobile-record-list` cards |
| `kb` | База знаний | Билим базасы | Read-only article cards opening full-text reader modal (`selectedKb`) | No | Single-column `.cards-grid` |

---

## Global Search Support Matrix

`AppDataContext` stores a single `searchQuery` string (reset automatically whenever `setActiveModule` changes modules):
- **Filtered tabs (17 / 50)**: `crm/deals`, `crm/leads`, `crm/clients`, `crm/products`, `crm/sales`, `crm/smart`, `messenger/chats`, `messenger/calls`, `calendar/my`, `calendar/company`, `calendar/schedule`, `tasks/list`, `tasks/kanban`, `booking/records`, `warehouse/docs|receipt|shipment|transfer`, `warehouse/balances`, `marketing/campaigns`, `employees/directory`.
- **Unfiltered tabs**: All remaining tabs across the app, including every tab in `AutomationModule`.
