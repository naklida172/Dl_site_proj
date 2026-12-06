# End-User Operational Manual

| Field | Value |
| --- | --- |
| **Document Type** | How-To Guide (Diátaxis) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | Hosts, Waiters, Cashiers, Kitchen Staff, Dispatchers, Restaurant Managers |
| **Status** | Active |

---

## 1. Navigation Overview & Language Switcher

- **Desktop (`> 768px`)**: Use the left navigation rail (collapsible via the top-left panel button) to switch between **Зал и касса** (Front-of-House) and **Управление** (Back-Office). Use the top bar to search within the current module, create a **Быстрый заказ** (Quick Order), switch **RU / КЫР**, or open **Оповещения** (Bell icon).
- **Mobile (`<= 768px`)**:
  - Bottom bar pins the 4 primary service modules: **Зал**, **Касса**, **Кухня**, **Доставка**, plus **Ещё**.
  - Tap **Ещё** to open the slide-up drawer containing **Чат**, **Меню**, **Склад**, **Гости**, **Операции**, **Отчёты**, Shift status (`Смена #42`), **RU / КЫР** toggle, **Быстрый заказ**, and **Установить приложение** (when PWA install is available).
  - Tap the magnifying-glass icon in the top bar to open/close module search.

---

## 2. Role-Based Workflows

### 2.1 Host / Floor Staff (`План зала`)
1. **Monitor Hall Status**: Switch between **Основной зал** and **Терраса и VIP**, or filter by status (`Все`, `Свободен`, `Занят`, `Бронь`, `Пречек`).
   - *Mobile*: Defaults to a 2-column table card grid (**Список**). Switch to **Карта** to scroll the architectural floor map. Tap any table to open the bottom-sheet inspector.
2. **Seat Guests & Open a Table**: Select a table and click **Открыть заказ** (or double-click on desktop). The app assigns the table to the active order and opens the POS terminal.
3. **Manage Reservations**:
   - Open the **Бронирование** tab, click **Новая бронь**, fill guest name, phone, table, time, guests, and deposit, then save (free tables automatically switch to `Бронь`).
   - When guests arrive, click **Посадить** on their reservation row/card to seat them and open their POS order immediately.
4. **Online Booking Widget**: Use the **Виджет брони** tab to simulate a guest website reservation; the system auto-assigns the first free table in the chosen zone.

### 2.2 Waiter & Cashier (`Касса и Заказы`)
1. **Select or Create Order**: Pick an open table/fast check from the top order strip or click **Быстрый заказ**.
   - *Mobile*: Use the **Меню / Заказ** toggle tabs. While picking dishes on **Меню**, a sticky bottom bar shows current item count and total with a **К заказу →** button.
2. **Set Guest Seat & Course**: Choose the guest seat pill (`Г1`, `Г2`, `Г3`, or tap `+` up to `Г8`) and course (`1 курс`, `2 курс`, `Десерт`) before tapping dishes.
3. **Add Dishes & Modifiers**:
   - Tap a dish tile to add it immediately (if it has no modifiers).
   - If a dish shows `+ мод.`, a modifier dialog opens with required options pre-selected, optional add-ons, and a kitchen note field.
   - Dishes marked **Стоп** are disabled until removed from the stop-list.
4. **Manage Ticket Items**: In the ticket pane, adjust quantities with `-` / `+`, reassign items to another guest seat, remove items, apply an active discount/surcharge, **Перенести на другой стол** (transfer to a free table), or **Разбить по гостям** (view per-guest split totals).
5. **Send to Kitchen & Precheck**:
   - Click **На кухню (N)** to print/send unsent items grouped by kitchen station and course.
   - Click **Пречек** when guests request the bill (updates the table status to `Пречек`).
6. **Checkout & Refunds**:
   - Click **Оплата · X сом**, choose payment method (`Банк. карта`, `Наличные`, `QR / MBank`, `Бонусы`; cash mode computes change from tendered cash), and click **Пробить чек**.
   - To issue a refund, open the **Закрытые чеки** tab and click **Возврат** on the receipt.

### 2.3 Kitchen Staff (`Кухня (KDS)`)
1. **Cook & Bump Tickets**: On **Экран повара (KDS)**, filter by station (`Все`, `Горячий цех`, `Холодный цех`, `Мангал / Гриль`, `Бар`, `Кондитерская`) and click **Готовить** → **Готово** → **Отдать** to advance each ticket.
2. **Service Print Stations**: On **Цехи и принтеры**, toggle a station offline to trigger its configured backup printer (`backupPrinter`) and review printed slip counts.
3. **Manage Stop-List & Portion Limits**: On **Стоп-лист**, enter a numeric portion limit (auto-stops when sold out on POS), click `∞` to clear the limit, or toggle the stop-list switch manually.

### 2.4 Delivery Dispatcher (`Доставка`)
1. **Create & Advance Delivery Orders**: On **Активные заказы**, click **Новый заказ доставки**, select a delivery zone (fee auto-applied), assign an available courier from the card dropdown, and click **Далее** to move through `Принят → Готовится → В пути → Доставлен`.
2. **Manage Couriers & Zones**: Toggle courier availability on **Курьеры** and activate/deactivate zones on **Зоны доставки**.

### 2.5 Shift & Back-Office Manager
- **Comms (`Чат и обращения`)**: Send quick-phrase or custom messages in **Чат смены**; reply to WhatsApp/Instagram/Telegram threads in **Сообщения гостей** and convert requests directly via **→ В бронь** or **→ В доставку**; clear notifications in **Оповещения**.
  - *Mobile*: Tap a channel/thread to open the conversation view, and tap **Назад** to return to the list.
- **Menu Directory (`Справочник «Меню»`)**: Add dishes (immediately available in POS), add modifier options, create combo sets, and toggle time-based price schedules.
- **Inventory & StoreHouse (`Склад и техкарты`)**: Review dish Food Cost and gross margin on **Техкарты (ТТК)**, add ingredients, inspect low-stock alerts on **Остатки продуктов**, toggle draft/conducted status on **Накладные**, and click **Заказать поставку** on **Поставщики** to create a draft receipt.
- **Guests & Banquets (`Гости и лояльность`)**: Add loyalty profiles, toggle discount rules, create segments/campaigns, advance banquet deals across stages on **Банкеты и кейтеринг** (swipeable Kanban columns on mobile), and mark **Отзывы и NPS** handled.
- **Operations (`Операции и авто`)**: Check off zone checklists and shift tasks, inspect/add events in **Календарь зала** (tap a date to view day events below on mobile), toggle automation rules/integrations, and read/create standards in **Стандарты (БЗ)**.
- **Shifts & Reports (`Смены и отчёты`)**:
  - **Кассовая смена (X / Z)**: Record cash-in (**Внесение**) or cash-out (**Изъятие**), preview **X-отчёт**, or close/reopen the shift (**Закрыть смену (Z)**).
  - **OLAP-отчёты**: View daily OLAP KPIs, category revenue bars, and ABC dish rankings.
  - **Персонал и права**: Add staff with PINs, toggle on-shift presence, and edit POS permissions (`Возврат чека`, `Скидки`, `Стоп-лист`, `Закрытие Z`).
  - **График смен**: Click/tap any employee's day cell to cycle `Утро (09–17) → Вечер (15–23) → Выходной` and log absences below.

---

## 3. Installing as a Mobile App (PWA)

When served over HTTPS (such as Firebase Hosting) or `http://localhost` in production mode (`npm run build` + preview):

- **Android (Chrome / Edge)**:
  1. Open **Ещё** in the bottom navigation bar and tap **Установить приложение** (visible when the browser triggers `beforeinstallprompt`), **or**
  2. Open Chrome's `⋮` menu and select **Install app** / **Add to Home screen**.
- **iOS (Safari)**:
  1. Open the app URL in Safari.
  2. Tap the **Share** icon, scroll down, and tap **Add to Home Screen** (**На экран «Домой»**).
  3. Launch **RestCRM** from the home screen for full-screen standalone mode (`apple-mobile-web-app-capable`).

---

## Related Documents
- [Condensed Guide](./CONDENSED_GUIDE.md) — 2-minute overview
- [Modules Reference](./MODULES_REFERENCE.md) — Detailed specification of every screen and field
- [Deployment & Operations](./DEPLOYMENT_AND_OPERATIONS.md) — Hosting, offline behavior, and prototype limits
