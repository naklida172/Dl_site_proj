# Modules Reference

CRM24 organizes business workflows into **9 modules** totaling **50 sub-tabs**, configured centrally in `MODULES` (`src/i18n/translations.ts`) and rendered via `ActiveModuleView` (`src/App.tsx`).

## 1. CRM (`crm` · 7 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `deals` | Сделки | Бүтүмдөр | Toggle Kanban / list view, move deals across 5 stages (`new`, `prep`, `invoice`, `progress`, `won`), create deals | Horizontal snap Kanban (`84vw`); list mode uses `.mobile-record-card` |
| `leads` | Лиды | Лиддер | Create leads, filter by global search, one-click convert (`convertLeadToDeal`) into CRM deal | Card list with clickable `tel:` phone link and `"В сделку"` action |
| `clients` | Клиенты | Кардарлар | Switch between `contacts` and `companies` sub-tabs, add contacts | Card list with `tel:` and `mailto:` quick buttons for contacts |
| `products` | Товары | Товарлар | View SKUs, categories, som prices, and stock balances; add products | Card list showing SKU badge, stock, and price |
| `sales` | Продажи | Сатуулар | Create invoices, toggle status (`pending` / `paid` / `overdue`) inline | Card list with clickable status badge toggle |
| `analytics` | Аналитика | Аналитика | Revenue KPIs, conversion funnel metrics | 2-column `.kpi-grid` summary cards |
| `smart` | Смарт-процессы | Смарт-процесстер | Filter across custom business pipelines and create pipeline items | Card list showing stage, initiator, date, and amount |

## 2. Мессенджер (`messenger` · 6 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `chats` | Чаты | Чаттар | Direct/group threads, reset unread count, send messages | Two-step view: conversation list -> back button + full thread (`.mobile-chat-pane`) |
| `channels` | Каналы | Каналдар | Internal broadcast channels with thread view | Two-step `list` / `thread` navigation |
| `collabs` | Коллабы | Коллабдар | Cross-team collaboration chats | Two-step `list` / `thread` navigation |
| `calls` | Звонки | Чалуулар | Call log (incoming/outgoing/missed) and initiate call modal | `.mobile-record-list` cards |
| `openlines` | Открытые линии | Ачык линиялар | Omnichannel customer inquiries queue | Two-step `list` / `thread` navigation |
| `notifications` | Уведомления | Билдирмелер | System alerts with read/unread state & mark-all-read | Wrapping header actions (`flexWrap: 'wrap'`) |

## 3. Календарь (`calendar` · 5 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `my` | Мой календарь | Менин календарым | Monthly calendar grid, select date, create events | Stacked `.cal-split`; cells show compact `.cal-event-dots` |
| `company` | Календарь компании | Компаниянын календары | Shared organization calendar grid | Compact dot cells + day detail list below |
| `slots` | Свободные слоты | Бош убакыттар | Manage bookable consultation windows (`toggleSlotBooked`) | Single-column `.cards-grid` |
| `rooms` | Переговорные | Жыйын залдары | Toggle meeting room reservation (`toggleRoomReserved`) | Single-column `.cards-grid` |
| `schedule` | Расписание | Жүгүртмө | Chronological event list | `.mobile-record-list` cards |

## 4. Задачи и проекты (`tasks` · 6 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `list` | Задачи | Тапшырмалар | Task registry, priority filter/badges, move stage, add task | `.mobile-record-list` cards |
| `kanban` | Канбан | Канбан | 4-column task board (`new`, `in_progress`, `review`, `done`) | Horizontal scroll-snap columns |
| `projects` | Проекты | Долбоорлор | Project overview cards and progress tracking | Single-column `.cards-grid` |
| `scrum` | Скрам | Скрам | Sprint board view | Stacked/snapped sprint layout |
| `flows` | Потоки | Агымдар | Workload distribution queues | Single-column `.cards-grid` |
| `efficiency` | Эффективность | Натыйжалуулук | Team completion metrics | `.mobile-record-list` cards |

## 5. Онлайн-запись (`booking` · 5 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `records` | Запись | Жазылуу | 8 fixed time slots (`09:00`–`17:00`) across resources; book free slots | `.hscroll-strip` resource chips above vertical time-slot cards |
| `resources` | Ресурсы | Ресурстар | Specialist/equipment availability toggles (`toggleResourceActive`) | Single-column `.cards-grid` |
| `services` | Услуги | Кызматтар | Service catalog with duration & som pricing; add service | `.mobile-record-list` cards |
| `waitlist` | Лист ожидания | Күтүү тизмеси | Queued clients; one-click `promoteWaitlist` to booking grid | Cards with `tel:` link and full-width `"Записать"` button |
| `widget` | Виджет записи | Жазылуу виджети | Public embed preview card | Responsive single-column stack |

## 6. Складской учёт (`warehouse` · 6 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `docs` | Документы | Документтер | Combined warehouse ledger; toggle draft/conducted (`toggleDocStatus`) | `.mobile-record-list` with interactive status badge |
| `receipt` | Приход | Кирим | Filtered view for incoming stock receipts | `.mobile-record-list` |
| `shipment` | Реализация | Сатуу | Filtered view for outgoing shipments | `.mobile-record-list` |
| `transfer` | Перемещение | Которуу | Filtered view for inter-warehouse transfers | `.mobile-record-list` |
| `warehouses` | Склады | Кампалар | Storage locations and stock summaries | Single-column `.cards-grid` |
| `balances` | Остатки | Калдыктар | Available vs reserved quantities and low-stock flags (`available < minLimit`) | `.mobile-record-list` cards |

## 7. Маркетинг (`marketing` · 5 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `campaigns` | Рассылки | Жөнөтүүлөр | Email/SMS/Messenger broadcasts, open/click rates, create campaign | `.mobile-record-list` cards |
| `segments` | Сегменты | Сегменттер | Audience segmentation cards | Single-column `.cards-grid` |
| `ads` | Реклама | Жарнама | Ad channel budgets, leads, CPL, ROI; toggle active (`toggleAdActive`) | Cards with switch toggle |
| `templates` | Шаблоны | Калыптар | Message templates and preview | Single-column `.cards-grid` |
| `analytics` | Аналитика | Аналитика | Campaign performance metrics | 2-column `.kpi-grid` |

## 8. Автоматизация (`automation` · 5 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `robots` | Роботы | Роботтор | CRM stage robots; toggle active (`toggleRobot`) & add new robot | Single-column `.cards-grid` |
| `workflows` | Бизнес-процессы | Бизнес-процесстер | Manual workflow runner (`runWorkflow`) logging runs | Single-column `.cards-grid` |
| `triggers` | Триггеры | Триггерлер | Event-to-stage triggers; toggle (`toggleTrigger`) | `.mobile-record-list` with switch toggle |
| `logs` | Журнал запусков | Иштөө журналы | Execution audit log | `.mobile-record-list` cards |
| `integrations` | Интеграции | Интеграциялар | External connectors toggle (`toggleIntegration`) | Single-column `.cards-grid` |

## 9. Сотрудники (`employees` · 5 Sub-Tabs)

| Tab ID | RU Label | KY Label | Key Capabilities | Mobile Adaptation (`<= 768px`) |
| --- | --- | --- | --- | --- |
| `directory` | Сотрудники | Кызматкерлер | Filter by department, invite employee, status badges | Full-width select; cards with `tel:` & `mailto:` actions |
| `structure` | Структура компании | Компания түзүмү | Interactive department hierarchy viewer | Fluid root node (`width: 100%; maxWidth: 340`) |
| `timetrack` | Время и отчёты | Убакыт жана отчёттор | Start/end workday button, weekly hours vs 40h target | Full-width workday button + `.mobile-record-list` |
| `absences` | График отсутствий | Жок болуу графиги | Vacations/sick leave/business trips; add record | `.mobile-record-list` cards |
| `kb` | База знаний | Билим базасы | Internal articles & knowledge creation modal | Single-column `.cards-grid` |
