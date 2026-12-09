# User Guide

This guide covers common workflows across CRM24 on both desktop (`> 768px`) and mobile (`<= 768px`) screens.

## Navigating CRM24

### Desktop
- Use the left **Sidebar** to switch between all 9 modules (`CRM`, `Мессенджер`, `Календарь`, `Задачи и проекты`, `Онлайн-запись`, `Складской учёт`, `Маркетинг`, `Автоматизация`, `Сотрудники`).
- Collapse or expand the sidebar via the header toggle button.
- Switch sub-tabs along the top navigation strip, or filter records with the topbar search field.
- Toggle **RU / КЫР** in the topbar utilities at any time.

### Mobile (`<= 768px`) & Installed PWA
- **Bottom Navigation Bar**: Tap `CRM`, `Чаты`, `Задачи`, or `Календарь` directly.
- **"Ещё" Drawer**: Tap `Ещё` (rightmost bottom tab; shows unread notification badge count) to access `Онлайн-запись`, `Складской учёт`, `Маркетинг`, `Автоматизация`, and `Сотрудники`, start/finish your workday, or toggle `RU` / `КЫР`.
- **Sub-tabs**: Swipe horizontally across the sub-tab strip directly beneath the mobile header.
- **Search**: Tap the magnifying glass button in the top-right header to reveal `.mobile-search-bar` and filter active module items.

## Key Business Workflows

### 1. Working with Leads & Deals (`CRM`)
- **Deals Kanban**: View deals grouped into 5 stages (`Новая заявка`, `Подготовка КП`, `Счёт выставлен`, `В работе`, `Успешно`). On mobile, swipe horizontally across snapped columns (`84vw` width) or switch to **Список** for stacked cards.
- **Convert a Lead**: Open **CRM -> Лиды** and tap **В сделку** on any unconverted lead. On mobile, tap the phone number link (`tel:`) to dial the prospect directly.
- **Invoices (`CRM -> Продажи`)**: Tap an invoice status badge (`Оплачен` / `Ожидает оплаты`) to toggle payment state inline.

### 2. Messaging & Calls (`Мессенджер`)
- On mobile (`<= 768px`), opening `Чаты`, `Каналы`, `Коллабы`, or `Открытые линии` shows the conversation list first; tap a conversation to enter the thread view, then use the back arrow button to return to the list.
- Unread chat counters reset automatically when opened, updating both the sidebar and bottom-nav badges.

### 3. Online Booking & Waitlist (`Онлайн-запись`)
- **Schedule Grid (`Запись`)**: On desktop, click any free slot cell in the resource-by-hour table. On mobile, pick a resource chip in the horizontal strip above the time slots (`09:00`–`17:00`), then tap **Записать на это время** on a free slot.
- **Waitlist Promotion (`Лист ожидания`)**: Click **Записать** on a queued entry to automatically place the client into the schedule and trigger a toast confirmation.

### 4. Inventory Ledger (`Складской учёт`)
- Switch between combined **Документы** or operation-specific tabs (**Приход**, **Реализация**, **Перемещение**).
- Tap any document status badge to toggle draft vs conducted status.
- Check **Остатки** to spot items below `minLimit` (`Мало на складе`).

### 5. Installing CRM24 as a PWA (Android / Desktop Chromium / iOS)
- **Chromium / Android**: When eligible (`beforeinstallprompt` fired and not already installed), open **Ещё** and tap the install app button, or accept the browser install prompt.
- **iOS Safari**: Tap **Share -> Add to Home Screen** (`На экран «Домой»`); CRM24 uses `apple-mobile-web-app-capable` and standalone viewport metadata.

> [!NOTE]
> Because CRM24 is an in-memory prototype backed by `src/data/mockData.ts`, reloading the page restores all initial seed data.
