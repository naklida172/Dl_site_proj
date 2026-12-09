# User Guide

This guide explains how to navigate and operate CRM24 across desktop (`> 768px`) and mobile (`<= 768px`) layouts.

> [!NOTE]
> CRM24 stores all state in browser memory seeded from `src/data/mockData.ts`. Reloading the browser restores the initial demo dataset (November 2026, today = day 20, active user = `Азамат Беков`).

## Navigating CRM24

### Desktop (`> 768px`)
- **Left Sidebar**: Switch among all 9 modules (`CRM`, `Мессенджер`, `Календарь`, `Задачи и проекты`, `Онлайн-запись`, `Складской учёт`, `Маркетинг`, `Автоматизация`, `Сотрудники`). Toggle collapse/expand (`244px` <-> `172px` header anchor) with the menu burger or brand button.
- **Top Bar**: Select sub-tabs for the active module, type in `.topbar-search` (visible above `900px`), switch **RU / КЫР**, or click the bell icon to jump straight to **Мессенджер -> Уведомления**.

### Mobile (`<= 768px`) & Installed PWA
- **Bottom Bar (`.mobile-bottom-nav`)**: Direct 1-tap access to **CRM**, **Чаты** (`messenger`), **Задачи** (`tasks`), **Календарь** (`calendar`), and **Ещё** (displays the unread notification count badge).
- **Slide-Up "Ещё" Sheet**: Houses the other 5 modules (**Онлайн-запись**, **Складской учёт**, **Маркетинг**, **Автоматизация**, **Сотрудники**), a **workday status chip** (tapping navigates directly to **Сотрудники -> Время и отчёты**), the **RU / КЫР** toggle, and an **Install app** button whenever Chromium supplies `beforeinstallprompt`.
- **Sub-Tab Strip & Search**: Swipe horizontally across sub-tabs below the header; tap the top-right magnifying glass icon to toggle `.mobile-search-bar`.
- **Bottom-Sheet Modals**: Forms and previews slide up from the bottom edge with a top handle bar (`.modal-sheet-handle`).

## Using Global Search

- Typing in the topbar search (desktop) or `.mobile-search-bar` (mobile) filters the active tab immediately.
- **Switching modules automatically clears `searchQuery`** (`setActiveModule` in `AppDataContext.tsx`).
- **Tabs that filter by `searchQuery`**:
  - `CRM`: `deals`, `leads`, `clients` (`contacts` & `companies`), `products`, `sales`, `smart`
  - `Мессенджер`: `chats`, `calls`
  - `Календарь`: `my`, `company`, `schedule`
  - `Задачи и проекты`: `list`, `kanban`
  - `Онлайн-запись`: `records`
  - `Складской учёт`: `docs`, `receipt`, `shipment`, `transfer`, `balances`
  - `Маркетинг`: `campaigns`
  - `Сотрудники`: `directory`
- Other tabs (including all of **Автоматизация**) ignore `searchQuery`.

## Module Workflows

### 1. CRM (`crm`)
- **Сделки (`deals`)**: Switch between **Канбан** (move cards stage-by-stage with left/right arrows across 5 columns) and **Список** (table on desktop / stacked `.mobile-record-card` on mobile), or create a deal (`+ Добавить сделку`).
- **Лиды (`leads`)**: Add leads; click **В сделку** on any unconverted lead to mark it converted and create a matching `new`-stage deal. On mobile, tap the phone number (`tel:`) to call.
- **Клиенты (`clients`)**: Toggle between **Контакты** and **Компании** sub-views. Clicking the Add button opens either a Contact modal or a Company modal matching the selected sub-view. On mobile, contacts expose `tel:` and `mailto:` action buttons.
- **Товары (`products`)**: Browse SKUs, categories, som prices, and stock, or add items (`+ Добавить товар`).
- **Продажи (`sales`)**: Issue an invoice (`+ Выставить счёт`) or click any invoice status badge to toggle between `Оплачен` (`paid`) and `Ожидает оплаты` (`pending`).
- **Аналитика (`analytics`)**: View live funnel sums and closed-won revenue alongside the static `34%` lead conversion metric card.
- **Смарт-процессы (`smart`)**: Switch across **Согласование договоров**, **Закупки**, and **Сервисные заявки** pipelines and add items.

### 2. Мессенджер (`messenger`)
- **Чаты (`chats`)**: Select a dialog (desktop split pane; on mobile `<= 768px`, tapping opens the thread view with a **Назад** button). Sending a reply appends the message and clears `unread` to `0` for that chat. Use **+ Новый чат** to create a conversation.
- **Каналы (`channels`)** & **Коллабы (`collabs`)**: Browse channel posts or publish new posts; exchange messages inside partner collabs (two-step navigation on mobile).
- **Звонки (`calls`)**: Review incoming/outgoing/missed calls and log new entries via **Начать звонок**.
- **Открытые линии (`openlines`)**: Respond to incoming WhatsApp/Telegram/Instagram/Web-чат requests; replying sets the thread status to active.
- **Уведомления (`notifications`)**: Mark individual alerts read or click **Прочитать все**.

### 3. Календарь (`calendar`)
- **Мой календарь (`my`)** & **Календарь компании (`company`)**: Fixed to **November 2026** (day 20 highlighted). Select any day cell to inspect events (mobile cells display `.cal-event-dots` instead of text chips) or add a new event (`+ Создать событие`).
- **Свободные слоты (`slots`)**: Toggle individual consultation slots (`enabled` on/off) per weekday; **Скопировать ссылку** displays a simulated confirmation toast (does not write to the OS clipboard).
- **Переговорные (`rooms`)**: Inspect room capacities/floors and book slots via **+ Забронировать**.
- **Расписание (`schedule`)**: Filter events by category (`all`, `meeting`, `call`, `deadline`) chronologically.

### 4. Задачи и проекты (`tasks`)
- **Задачи (`list`)**: Filter by status (`all`, `in_progress`, `review`, `overdue`, `done`), toggle completion checkboxes inline, or add a task (defaults to stage `new`, `3` story points, `inSprint: true`).
- **Канбан (`kanban`)**: Move cards across `Новые`, `В работе`, `Ждут контроля`, `Завершены` with arrow buttons; swipe horizontally across `84vw` snapped columns on mobile.
- **Проекты (`projects`)**, **Скрам (`scrum`)**, **Потоки (`flows`)**, **Эффективность (`efficiency`)**: Track project progress and create projects; inspect Sprint #14 (`16.11 – 29.11`) burn progress; toggle flow switches; view per-employee task efficiency bars.

### 5. Онлайн-запись (`booking`)
- **Запись (`records`)**: Covers 8 fixed time slots (`09:00`–`12:00`, `14:00`–`17:00`) for `20.11.2026`. Desktop shows a resource-by-hour grid; mobile provides a horizontal `.hscroll-strip` of resources above slot cards. Free slots open the booking modal pre-filled with that resource and time (disabled when a resource is paused).
- **Ресурсы (`resources`)** & **Услуги (`services`)**: Toggle resource availability switches and add new billable or free services.
- **Лист ожидания (`waitlist`)**: Click **Записать** (`promoteWaitlist`) to move the client into the first active resource's schedule and remove the waitlist entry.
- **Виджет записи (`widget`)**: Live embed preview — submitting the form creates a real `BookingRecord` in the **Запись** grid.

### 6. Складской учёт (`warehouse`)
- **Документы / Приход / Реализация / Перемещение**: View all documents or filter by operation type; click any status badge to toggle `Проведён` <-> `Черновик`. Creating a document supports `receipt`, `shipment`, `transfer`, and `writeoff` (write-offs appear under **Документы**).
- **Склады (`warehouses`)** & **Остатки (`balances`)**: View/add warehouse locations; monitor available vs reserved quantities (`Мало на складе` when `available < minLimit`). Note: `balances` is read-only and does not recalculate from ledger documents.

### 7. Маркетинг (`marketing`) & 8. Автоматизация (`automation`)
- **Маркетинг**: Create scheduled broadcasts (`campaigns`), add audience segments (`segments`), toggle ad channel switches (`ads`), preview templates (`templates`), and check marketing KPIs (`analytics`).
- **Автоматизация**: Toggle/add stage robots in the 5-column deal-stage Kanban (`robots`), trigger manual workflow runs (`workflows` — increments `runsCount` and writes an entry to **Журнал запусков**), toggle event triggers (`triggers`), inspect execution logs (`logs`), and toggle external integrations (`integrations`).

### 9. Сотрудники (`employees`)
- **Сотрудники (`directory`)**: Filter by department and invite new colleagues (`+ Пригласить сотрудника`); mobile cards include `tel:` and `mailto:` buttons.
- **Структура компании (`structure`)**: Click any department card to inspect its head and assigned staff below.
- **Время и отчёты (`timetrack`)**: Click **Завершить рабочий день** / **Начать рабочий день** (`workdayStart` updates to current `HH:MM`) and compare employee hours against the 40h weekly norm.
- **График отсутствий (`absences`)** & **База знаний (`kb`)**: Add vacation/sick/business trip entries and read internal KB articles in a detail modal.

## Installing CRM24 as a PWA
- **Android / Desktop Chrome or Edge**: Tap **Установить приложение** inside **Ещё** (shown when `beforeinstallprompt` is active and not yet installed) or use the browser address-bar install prompt.
- **iOS Safari**: Tap **Share -> На экран «Домой» (Add to Home Screen)**.
