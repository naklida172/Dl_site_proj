# Commit `8b6039d` — Feature & Technical Documentation (Single-Venue Scope)

| Field | Value |
| --- | --- |
| **Document Type** | Feature Reference & Technical Specification |
| **Base Commit** | `8b6039d64a8e9cf17511ebfd9c7dd69eb8d1eb38` (`8b6039d`) |
| **Project** | `restaurant-crm-prototype` (`Restaurant CRM — POS & Back`) |
| **Scope** | Single-venue restaurant with separate **Bar** (`Склад бара`) and **Bakery** (`Склад выпечки`) warehouses (plus Main Kitchen & Cold Storage) |
| **Status** | Experimental (`--experimental`) |

---

## 1. Executive Summary

This experimental feature set expands POS checkout, hardware/receipt handling, department-level warehouse inventory (Bar, Bakery, Kitchen, Cold), role-based access control (RBAC), online menu management, WhatsApp reporting, and live OLAP analytics for a single venue:

1. **Split Payments, House Comps & Foreign Guests** — Adds mixed-tender checkout (`cash` + `card` + `qr`), zero-sum owner/house comp checks (`Дом / Хозяева · 0 сом`) that bypass cash revenue while still deducting stock, foreign guest tagging with multi-currency display (`USD`, `EUR`, `KZT`, `RUB`), and automatic mobile-entry tagging (`takenViaMobile`).
2. **Dual-Copy Receipts, Local PC Archiving & Mute Controls** — Introduces [`src/utils/posHardware.ts`](../src/utils/posHardware.ts) for 2-copy monospace thermal receipts (`ORIGINAL` + `COPY`), `@media print` sheet rendering, `.txt` single-receipt and archive-bundle exports, `localStorage` persistence, and Web Audio chime synthesis with a global mute toggle.
3. **Dedicated Bar & Bakery Warehouses & Auto Check Deduction** — Organizes inventory into 4 warehouse zones (`kitchen`, `bar`, `bakery`, `cold`), tracks bakery batches and bar stock separately, and automatically deducts ingredients via TechCards on every closed check.
4. **RBAC, Staff Switcher, Shared Bakery Pair Account & Flagged Dishes** — Adds 4 role keys (`admin`, `head_chef`, `waiter`, `bakery_cook`), 4 new granular permissions, module- and action-level access gating, an in-app staff/role switcher modal, a shared two-operator bakery account (`sharedPairNames` / `activeBakeryOperator`), and privileged flagged-dish annotations.
5. **Synchronized Online Menu & Full Dish CRUD** — Adds an `Онлайн-меню` sub-tab with `Редактор` (Editor) and `Вид гостя` (Guest QR preview) modes plus full create/edit/delete dish management synced directly with POS and stop-lists.
6. **WhatsApp Control Center** — Adds a `WhatsApp-центр` sub-tab in Communications with configurable manager phone, quick-dispatch templates, custom message sender, auto-notification toggles, and an in-app dispatch log backed by `https://wa.me/` deep links.
7. **Live OLAP & Shift Reporting** — Replaces hardcoded OLAP sales/ABC numbers with live calculations derived from closed check `itemsSnapshot` records, adding dedicated reporting for House Comps, Foreign Guests, and check-based stock deductions.

---

## 2. File Change Inventory

| File | Change | Summary |
| --- | --- | --- |
| [`src/utils/posHardware.ts`](../src/utils/posHardware.ts) | **Added** | Currency rates/formatting, Web Audio POS chimes, dual-copy receipt formatter, `localStorage` archive & hardware settings helpers, `.txt` download helpers, and WhatsApp URL builder. |
| [`src/types/index.ts`](../src/types/index.ts) | Modified | Added types for foreign currency, guest origin, `house_comp` payment, `CheckLineSnapshot`, `WarehouseZoneId`, extended `StockDocType`, `StaffRoleKey`, 4 new `StaffPermissions`, `HardwareSettings`, `WhatsAppDispatchLog`, and extended `MenuDish`, `OrderTicket`, `ClosedCheck`, `CashShift`, `StaffMember`. |
| [`src/i18n/translations.ts`](../src/i18n/translations.ts) | Modified | Added `whatsapp` and `online_menu` sub-tabs; renamed `stocks`/`docs`/`pastry` labels; added bilingual dictionaries for `house_comp`, `guestOrigin`, `roles`, `warehouseZones`, `production`, and `check_deduction`. |
| [`src/styles/theme.css`](../src/styles/theme.css) | Modified | Added styles for `.dual-receipt-grid`, `.receipt-paper`, `.online-menu-grid`, `.online-dish-card`, `.flag-badge`, `.role-switcher-item`, mobile responsive overrides, and `@media print` `.receipt-print-sheet` isolation. |
| [`src/data/mockData.ts`](../src/data/mockData.ts) | Modified | Added `DEFAULT_HARDWARE_SETTINGS`, online menu metadata and flagged notes on dishes, 2 bakery dishes (`d15`, `d16`), house comp & foreign check snapshots, 12 warehouse-tagged ingredients (Kitchen, Cold, Bar, Bakery), 3 new TechCards (`tc5`–`tc7`), `production` stock doc, updated shift totals, RBAC roles/permissions, and shared bakery staff (`st6`). |
| [`src/store/RestaurantContext.tsx`](../src/store/RestaurantContext.tsx) | Modified | Added role/hardware/WhatsApp/archive state, menu CRUD + flagging actions, `setOrderMeta`, enhanced `payAndCloseOrder` (split/house comp, snapshots, TechCard auto-deduction, low-stock alerts, local archive, file download, chime, WhatsApp dispatch), and Z-shift WhatsApp reporting. |
| [`src/components/Layout/AppShell.tsx`](../src/components/Layout/AppShell.tsx) | Modified | Added `isModuleAllowed` RBAC module filtering and auto-redirect, global print-sound mute button (desktop + mobile), interactive Role & Staff Switcher modal with shared bakery operator selector, and `takenViaMobile` tagging on quick orders. |
| [`src/components/Modules/PosModule.tsx`](../src/components/Modules/PosModule.tsx) | Modified | Added 3-mode payment modal (`single` / `split` / `house_comp`), foreign guest & house comp quick toggles on live ticket, Dual-Copy Receipt preview/print/download/WhatsApp modal, Closed Checks filter pills + PC archive bundle export, flagged-dish badges, and `Телефон` mobile order badges. |
| [`src/components/Modules/FloorModule.tsx`](../src/components/Modules/FloorModule.tsx) | Modified | Added quick-open table buttons for `Хозяева / Дом (0 сом)` (permission-gated) and `Иностранцы (USD)`, `takenViaMobile` propagation, and `ДОМ · 0` / `ИН` / currency indicators on floor cards and floor canvas. |
| [`src/components/Modules/KitchenModule.tsx`](../src/components/Modules/KitchenModule.tsx) | Modified | Added shared bakery operator switcher banner + auto-filter to `pastry` station for `bakery_cook`, 4-toggle Hardware/Sound/Archive settings card on Printers tab, and RBAC-gated stop-list editing and flagged-dish filter/toggle controls. |
| [`src/components/Modules/InventoryModule.tsx`](../src/components/Modules/InventoryModule.tsx) | Modified | Redesigned `stocks` tab (`Склады: Бар и Выпечка`) with Bar/Bakery/Low-stock KPIs and warehouse zone pills; added 6-type document filters and warehouse dropdown to `docs` tab. |
| [`src/components/Modules/MenuDirectoryModule.tsx`](../src/components/Modules/MenuDirectoryModule.tsx) | Modified | Added `online_menu` tab (`Редактор` / `Вид гостя` + WhatsApp share), unified Create/Edit/Delete dish modal synced with POS, RBAC gating (`canManageOnlineMenu`, `canViewFlaggedDishes`), and flagged-dish filter/toggle controls. |
| [`src/components/Modules/CommsModule.tsx`](../src/components/Modules/CommsModule.tsx) | Modified | Added `whatsapp` tab (`WhatsApp-центр`) with manager phone input, 4 quick-send report buttons, custom message form, 4 auto-notification switches, and dispatch history log. |
| [`src/components/Modules/ReportsModule.tsx`](../src/components/Modules/ReportsModule.tsx) | Modified | Added module-level RBAC access guard, Shift KPIs & X-Report lines for House Comps and Foreign Guests + WhatsApp send button, dynamic `closedChecks`-driven OLAP analytics, expanded 8-permission staff matrix with `roleDefaults`, shared pair input, and inline `Войти` role switching. |

---

## 3. Feature Documentation

### 3.1 Split Payments, House Comps (`0 сом`), Foreign Guests & Mobile Tagging

#### Three-Mode Checkout (`PosModule.tsx`)
The payment modal (`pos-pay-form`) supports three checkout modes via a segmented selector (`PayMode = 'single' | 'split' | 'house_comp'`):

- **Single Payment (`single`)**: Select one method (`card`, `cash`, `qr`, `bonus`); cash retains tendered amount and change calculation.
- **Split Payment (`split` — `Нал + Безнал`)**: Splits the check total across **Cash (`cash`)**, **Card (`card`)**, and **QR / MBank (`qr`)**.
  - Defaults to an initial 50/50 cash/card split rounded down to 100 som (`Math.floor(total / 2 / 100) * 100`) and `0` for QR.
  - Each field provides a `=` quick-fill button that assigns the current remaining balance (`splitRemainder`) to that tender.
  - Displays live remainder (`Остаток к распределению`) and disables submission until `splitRemainder === 0`.
- **House Comp (`house_comp` — `Дом / Хозяева · 0 сом`)**: Gated by `currentStaff.permissions.canUseHouseComp`.
  - Requires a reason (`compReason`, default `'Визит хозяев / друзей владельца'`).
  - Closes the check with `total: 0`, `payments: [{ method: 'house_comp', amount: 0 }]`, `isHouseComp: true`, and stores the dish subtotal in `compNominalValue`.
  - **Financial isolation**: Does **not** increment `cashTotal`, `cardTotal`, `qrTotal`, or `bonusTotal` in `CashShift`; instead increments `compChecksCount` and `compTotal`.
  - **Inventory integrity**: Still runs full TechCard stock deduction and creates a `check_deduction` stock document.
  - **Auto WhatsApp**: Logs a dispatch under `'Хозяева (0 сом)'` when `hardwareSettings.whatsappAutoNotify.houseComp` is enabled.

#### Foreign Guest Tagging & Currency Conversion
- Orders and closed checks carry `guestOrigin?: 'local' | 'foreign'` and `foreignCurrency?: 'KGS' | 'USD' | 'EUR' | 'KZT' | 'RUB'`.
- Can be toggled directly on the active POS ticket bar or pre-selected when opening a free table from `FloorModule` (`Иностранцы (USD)`).
- Converted approximations (`≈ $41.71`) are computed using `CURRENCY_RATES` in `src/utils/posHardware.ts` and displayed in:
  - POS ticket footer and Payment modal
  - Closed Checks table
  - Printed/downloaded receipts (`formatReceiptText`)
  - Shift KPIs (`foreignChecksCount`, `foreignRevenueTotal`), X-Report, and OLAP analytics.

#### Floor & Mobile Order Tagging
- `FloorModule` adds quick-open actions on free tables: `Хозяева / Дом (0 сом)` (if `canUseHouseComp`) and `Иностранцы (USD)`, and displays `ДОМ · 0`, `ИН`, and currency indicators on both card view and floor canvas.
- Opening a table or creating a fast check from a mobile viewport (`useIsMobile()`) sets `takenViaMobile: true`, rendered as a `Телефон` badge in POS active orders and ticket headers.

---

### 3.2 Dual-Copy Receipts, Local PC Archiving, Print Styles & Sound Mute

#### Receipt Preview & Dual Printing (`PosModule.tsx`, `posHardware.ts`, `theme.css`)
- Closing any order immediately opens the **Dual-Copy Receipt Modal** (`renderReceiptModal`), which can also be reopened for any check from **POS → Закрытые чеки** via the `2 экз.` button.
- When `hardwareSettings.printTwoCopies` is enabled, renders two side-by-side 40-column monospace receipts inside `.dual-receipt-grid`:
  - **Copy 1**: `ЭКЗЕМПЛЯР 1 · ОРИГИНАЛ (КЛИЕНТУ)` / `НУСКА 1 · ОРИГИНАЛ (КАРДАРГА)`
  - **Copy 2**: `ЭКЗЕМПЛЯР 2 · КОПИЯ (В КАССУ / АРХИВ)` / `НУСКА 2 · КӨЧҮРМӨ (КАССАГА / АРХИВ)`
- Modal footer actions:
  - **Печать (2 копии)** — triggers `window.print()`; `@media print` in `src/styles/theme.css` hides everything except `.receipt-print-sheet`.
  - **Скачать (.txt)** — downloads `receipt_<checkNumber>.txt` containing both copies (or original only if `printTwoCopies === false`).
  - **WhatsApp** — dispatches check summary to the configured manager phone and opens `wa.me`.

#### Local PC Archiving
- When `hardwareSettings.autoArchiveLocal` is enabled, closed checks are prepended to `archivedChecks` and persisted in `localStorage` (`rcrm_receipt_archive_v1`).
- When `hardwareSettings.autoDownloadReceiptFile` is enabled, `payAndCloseOrder` automatically triggers a `.txt` download on every checkout.
- **POS → Закрытые чеки** includes a `Выгрузить архив ПК (N)` button that exports all archived copies into `receipts_archive_YYYY-MM-DD.txt`, plus filter pills (`Все`, `Оплаченные`, `Хозяева / Дом (0)`, `Иностранцы`).

#### Audio Chime Synthesis & Mute Controls
- `playPosChime(muted, kind)` uses the browser Web Audio API to play a short synthesized tone on `requestPrecheck` (`print`, 880 Hz sine), `sendOrderToKitchen` (`kitchen`, 740 Hz sine), and `payAndCloseOrder` (`print`, 880 Hz sine), unless `hardwareSettings.mutePrintSounds` is `true`.
- Mute and hardware settings are accessible from three places:
  1. **AppShell** top bar icon (`Volume2` / `VolumeX`) and Mobile "More" sheet toggle.
  2. **POS Payment Modal** quick toggles (`2 копии`, `Архив на ПК`, `Звук`).
  3. **Kitchen → Принтеры** (`HardwareSettings` panel with all 4 switches: `mutePrintSounds`, `printTwoCopies`, `autoArchiveLocal`, `autoDownloadReceiptFile`).

---

### 3.3 Dedicated Bar & Bakery Warehouses & Auto Check Deduction

#### Warehouse Zones (`InventoryModule.tsx`)
- Inventory items (`IngredientStock`) are organized into 4 dedicated warehouse zones within the restaurant:
  - `warehouseId: 'kitchen' | 'bar' | 'bakery' | 'cold'`
- **Inventory → Склады: Бар и Выпечка (`stocks`)** displays 3 KPI cards (`Склад бара`, `Склад выпечки`, `Ниже минимума`) and horizontal warehouse zone filter pills (`Все`, `Основная кухня`, `Склад бара`, `Склад выпечки`, `Холодильная камера`) in both desktop table and mobile card views.

#### Automatic Check-Based Inventory Deduction
- On every `payAndCloseOrder` call (paid or house comp):
  1. Looks up matching `TechCard` records for each ordered dish and aggregates `grossQty * qty` per `ingredientId`.
  2. Subtracts consumed quantities from `ingredients` (rounded to 3 decimals, floored at `0`).
  3. If an ingredient crosses from `>= minStock` to `< minStock`, appends a bilingual `RestaurantAlert` (`Низкий остаток после чека ...`).
  4. Creates a conducted `check_deduction` (`СЧ-xxxx`) `StockDocument` linked via `checkNumber` with total deducted ingredient cost.
- **Inventory → Накладные и чеки (`docs`)** supports filtering across all 6 document types (`check_deduction`, `production`, `transfer`, `receipt`, `writeoff`, `inventory`), displays linked `checkNumber` and `note`, and uses a 4-warehouse `<select>` (`Основная кухня`, `Склад бара`, `Склад выпечки`, `Холодильная камера`) in the document creation modal.

---

### 3.4 RBAC, Staff Switcher, Shared Bakery Account & Flagged Dishes

#### Role Access Matrix (`AppShell.tsx` & `ReportsModule.tsx`)

| Role Key (`StaffRoleKey`) | Bilingual Label (`ru`) | Allowed Modules (`isModuleAllowed`) | Default Permissions (`roleDefaults` in `ReportsModule`) |
| --- | --- | --- | --- |
| `admin` | Администратор | All 10 modules | All 8 permissions `true` |
| `head_chef` | Шеф-повар | All except `delivery`, `guests` | `canEditStopList`, `canViewFlaggedDishes`, `canManageOnlineMenu`, `canManageInventory` |
| `waiter` | Официант | `floor`, `pos`, `kitchen`, `delivery`, `comms`, `menu` | `canUseHouseComp` *(see Caveats regarding seeded vs newly added waiters)* |
| `bakery_cook` | Повар выпечки (для двоих) | `kitchen`, `inventory`, `comms`, `operations` | `canEditStopList`, `canManageInventory` |

- `AppShell` runs a `useEffect` whenever `currentStaff.roleKey` changes: if the currently active module is no longer allowed, it automatically navigates to the first permitted module.
- `ReportsModule` enforces a secondary guard rendering a `ShieldAlert` notice if the current user is not `admin`/`head_chef` and lacks both `canCloseShift` and `canViewFlaggedDishes`.

#### Granular Permission Gating
Four new permissions were added to `StaffPermissions`:
- `canViewFlaggedDishes` — reveals red `.flag-badge` indicators, flag notes, flag toggle buttons, and `Отмеченные блюда` filters in `MenuDirectoryModule`, `KitchenModule`, `PosModule`, and `CommsModule` (`whatsapp`).
- `canManageOnlineMenu` — enables Create/Edit/Delete dish controls, dish active switch, modifier/combo creation, price schedule toggles, and the `Редактор` mode in `MenuDirectoryModule → online_menu` (without it, `online_menu` is locked to `Вид гостя`).
- `canManageInventory` — stored in the RBAC matrix for Admin, Head Chef, Bartender, and Bakery Cook.
- `canUseHouseComp` — enables `Хозяева / Дом (0 сом)` quick-open in `FloorModule`, ticket toggle in `PosModule`, and the `Дом (0 сом)` payment tab.

#### Interactive Role Switcher & Shared Bakery Account (`bakery_cook`)
- Clicking the staff chip in the desktop header or mobile "More" sheet opens the **Role & Staff Switcher Modal** (`AppShell.tsx`). Users can also click `Войти` on any staff row in `ReportsModule → Персонал`.
- For shared pair accounts (`roleKey === 'bakery_cook'` with `sharedPairNames`, seeded as `Алина Бекова` & `Гульмира Таалайбекова`), an operator toggle appears in both the `AppShell` switcher modal and a dedicated banner at the top of `KitchenModule → KDS`.
- Switching to `bakery_cook` automatically filters Kitchen KDS to the `pastry` (`Выпечка / Кондитерская`) station.
- Context derives `actorName` (`activeBakeryOperator` when `bakery_cook`, otherwise `currentStaff.name`) and uses it for opened orders and reopened shifts.

#### Flagged Dishes
- `MenuDish` supports `flagged?: boolean` and `flagNote?: LText`.
- Three dishes are pre-flagged in seed data (`d1` Бешбармак, `d7` Том Ям, `d8` Стейк Рибай) for chef/admin quality and food-cost control.
- Privileged staff (`canViewFlaggedDishes`) can toggle flags in `MenuDirectoryModule` (table, cards, or dish modal) and `KitchenModule` (stop-list tab), and filter exclusively by flagged items.

---

### 3.5 Synchronized Online Menu & Unified Dish CRUD (`MenuDirectoryModule.tsx`)

- New sub-tab **Онлайн-меню (`online_menu`)** renders a responsive card showcase (`.online-menu-grid`, `.online-dish-card`) driven by the same `dishes` state as POS and stop-lists.
- **Dual Modes**:
  - **Редактор (`editor`)** *(requires `canManageOnlineMenu`)*: displays all dishes including hidden/stopped items, with per-card controls to toggle `Онлайн: ВКЛ / Скрыто` (`toggleDishOnlineVisible`), toggle `Стоп-лист / В наличии` (`toggleDishStopList`), or open the edit modal (`openEditDish`).
  - **Вид гостя (`guest`)**: filters out dishes where `onlineVisible === false || !active`, displaying station, weight, price, bilingual description, and `Нет в наличии (Стоп)` status.
- **Unified Dish Create / Edit / Delete Modal** (`renderDishModal`): shared between `dishes` and `online_menu` tabs. Supports code, category, RU & KY names, online description, weight, kitchen print name, price, print station, `onlineVisible` toggle, privileged `flagged` + `flagNote` controls, and a `Удалить` (`deleteMenuDish`) action when editing.
- **WhatsApp Share**: Sends up to 6 active, in-stock, online-visible dishes via `dispatchWhatsApp('Онлайн-меню', ...)`.

---

### 3.6 WhatsApp Control Center (`CommsModule.tsx`)

- New sub-tab **WhatsApp-центр (`whatsapp`)** in Communications:
  - **Manager Phone**: Editable `hardwareSettings.whatsappManagerPhone` (default `+996 555 100 200`), persisted to `localStorage`.
  - **Quick Actions**: One-click formatted reports for:
    1. `Сводка смены` (revenue, checks count, house comp count, foreign checks count)
    2. `Стоп-лист` (current stop-listed dishes)
    3. `Дефицит складов` (ingredients where `inStock <= minStock`)
    4. `Отмеченные` *(only if `canViewFlaggedDishes`)*
  - **Custom Message Form**: Sends any ad-hoc text under category `'Ручное сообщение'`.
  - **Auto-Notification Toggles**: 4 switches mapped to `hardwareSettings.whatsappAutoNotify` (`shiftClose`, `houseComp`, `lowStock`, `flaggedDish`).
  - **Dispatch Log (`whatsappLogs`)**: Reverse-chronological log of every manual and automatic WhatsApp dispatch (category, target phone, timestamp, full message).
- Every manual trigger calls `dispatchWhatsApp(...)` and opens the returned `https://wa.me/<digits>?text=<encoded>` link in a new tab.
- Additional WhatsApp send buttons are available in the **Dual Receipt modal** (`PosModule`), **X-Report modal** (`ReportsModule`), and **Online Menu toolbar** (`MenuDirectoryModule`).

---

### 3.7 Dynamic OLAP & Shift Reporting (`ReportsModule.tsx`)

- **Shift Tab (`shift`)**:
  - Adds two KPI cards: **Дом / Хозяева (0 сом)** (`compChecksCount` + `compTotal` nominal outside revenue) and **Иностранцы** (`foreignRevenueTotal` + `foreignChecksCount`).
  - Adds matching rows to the **X-отчёт** modal plus an **Отправить в WhatsApp** footer button.
  - Closing an open shift via `toggleCashShift` automatically logs a `'Закрытие смены Z'` WhatsApp dispatch when `whatsappAutoNotify.shiftClose` is enabled, and reopening a shift resets `compTotal`, `compChecksCount`, `foreignChecksCount`, and `foreignRevenueTotal` to `0`.
- **OLAP Tab (`olap`)**:
  - Live aggregation over non-refunded `closedChecks`:
    - Separates `paidChecks` vs `compChecks` vs `foreignChecks`.
    - Computes live **Paid Revenue**, **Average Check**, **House Comps count & nominal**, **Foreign Guest revenue & check list**, and **`check_deduction` stock document count**.
    - Aggregates category bar chart and top-8 ABC dish table (`i < 2 → A`, `i < 5 → B`, else `C`) directly from `ClosedCheck.itemsSnapshot`.
    - Adds a 3-column summary card: `Учёт чеков: Дом / Хозяева (0 сом) и Иностранцы`.

---

## 4. Data Model & Type Extensions (`src/types/index.ts`)

| Type / Interface | Status | Fields / Values Added |
| --- | --- | --- |
| `GuestOriginType` | Added | `'local' \| 'foreign'` |
| `ForeignCurrency` | Added | `'KGS' \| 'USD' \| 'EUR' \| 'KZT' \| 'RUB'` |
| `PaymentMethod` | Extended | Added `'house_comp'` |
| `CheckLineSnapshot` | Added | `{ dishId, categoryId, name: LText, qty, lineTotal }` |
| `MenuDish` | Extended | `flagged?`, `flagNote?`, `onlineVisible?`, `description?`, `weight?`, `imageUrl?` |
| `OrderTicket` | Extended | `isHouseComp?`, `compReason?`, `guestOrigin?`, `foreignCurrency?`, `takenViaMobile?` |
| `ClosedCheck` | Extended | `isHouseComp?`, `compReason?`, `compNominalValue?`, `guestOrigin?`, `foreignCurrency?`, `itemsSnapshot?`, `copiesPrinted?`, `archivedLocally?`, `archivedAt?` |
| `WarehouseZoneId` | Added | `'kitchen' \| 'bar' \| 'bakery' \| 'cold'` |
| `IngredientStock` | Extended | `warehouseId: WarehouseZoneId` |
| `StockDocType` | Extended | Added `'production' \| 'check_deduction'` |
| `StockDocument` | Extended | `note?`, `checkNumber?` |
| `CashShift` | Extended | `compTotal`, `compChecksCount`, `foreignChecksCount`, `foreignRevenueTotal` |
| `StaffRoleKey` | Added | `'admin' \| 'head_chef' \| 'waiter' \| 'bakery_cook'` |
| `StaffPermissions` | Extended | `canViewFlaggedDishes`, `canManageOnlineMenu`, `canManageInventory`, `canUseHouseComp` |
| `StaffMember` | Extended | `roleKey: StaffRoleKey`, `sharedPairNames?: string[]` |
| `HardwareSettings` | Added | `{ mutePrintSounds, printTwoCopies, autoArchiveLocal, autoDownloadReceiptFile, whatsappManagerPhone, whatsappAutoNotify: { shiftClose, houseComp, lowStock, flaggedDish } }` |
| `WhatsAppDispatchLog` | Added | `{ id, time, phone, category, message }` |

---

## 5. Hardware & Export Utilities (`src/utils/posHardware.ts`)

| Export | Signature / Value | Purpose |
| --- | --- | --- |
| `CURRENCY_RATES` | `{ KGS: 1, USD: 87.5, EUR: 94.5, KZT: 0.18, RUB: 0.92 }` | Static exchange rates (som per 1 foreign unit) for guest display. |
| `formatForeignAmount` | `(som: number, currency: ForeignCurrency) => string` | Converts KGS to formatted foreign string (`$XX.XX`, `€XX.XX`, rounded `₸`/`₽`). |
| `playPosChime` | `(muted: boolean, kind?: 'print' \| 'kitchen' \| 'alert') => void` | Synthesizes a 150 ms Web Audio beep (`880`/`740`/`520` Hz) unless muted; silently ignores autoplay errors. |
| `formatReceiptText` | `(check: ClosedCheck, lang: Lang, copyLabel: 'ORIGINAL' \| 'COPY') => string` | Builds bilingual 40-char monospace receipt text for customer original or cashier archive copy. |
| `loadArchivedReceipts` / `saveArchivedReceipts` | `localStorage` key `rcrm_receipt_archive_v1` | Persists and restores archived `ClosedCheck[]`. |
| `loadHardwareSettings` / `saveHardwareSettings` | `localStorage` key `rcrm_hardware_settings_v1` | Persists and merges `HardwareSettings` (including nested `whatsappAutoNotify`). |
| `downloadReceiptFile` | `(check: ClosedCheck, lang: Lang, dualCopy?: boolean) => void` | Downloads `receipt_<safeNum>.txt` via `Blob`. |
| `downloadArchiveBundle` | `(checks: ClosedCheck[], lang: Lang) => void` | Downloads all archived check copies as `receipts_archive_YYYY-MM-DD.txt`. |
| `buildWhatsAppUrl` | `(phone: string, message: string) => string` | Strips non-digits and constructs `https://wa.me/<digits>?text=<encoded>`. |

---

## 6. State & Context API Additions (`src/store/RestaurantContext.tsx`)

### New Context State
- `archivedChecks: ClosedCheck[]` (hydrated from `localStorage`, falls back to `SEED_CLOSED_CHECKS`)
- `currentStaffId: string`, `currentStaff: StaffMember`
- `activeBakeryOperator: string`
- `hardwareSettings: HardwareSettings` (hydrated from `localStorage`, falls back to `DEFAULT_HARDWARE_SETTINGS`)
- `whatsappLogs: WhatsAppDispatchLog[]` (seeded with initial shift-open log entry `wal-1`)

### New & Updated Context Actions
- `openTableOrder(tableId, opts?)` & `createFastOrder(opts?)` — accept `{ isHouseComp?, guestOrigin?, foreignCurrency?, takenViaMobile? }` and assign `actorName` as waiter.
- `setOrderMeta(orderId, patch)` — updates order-level comp, foreign guest, currency, or mobile flags.
- `payAndCloseOrder(orderId, payments, opts?) => ClosedCheck | null` — returns the created `ClosedCheck`, handles `house_comp` zero-total accounting, builds `itemsSnapshot`, writes local archive / auto `.txt` download, deducts TechCard ingredients + logs `check_deduction` doc + low-stock alerts, logs WhatsApp comp dispatch, and plays chime.
- `updateMenuDish(dishId, patch)`, `deleteMenuDish(dishId)`, `toggleDishFlagged(dishId, flagNote?)`, `toggleDishOnlineVisible(dishId)` — full dish lifecycle and online/flag management.
- `switchStaff(staffId)`, `setActiveBakeryOperator(name)` — RBAC session switching and shared bakery operator selection.
- `updateHardwareSettings(patch)` — merges and persists hardware/WhatsApp preferences.
- `dispatchWhatsApp(category, message, customPhone?) => string` — appends to `whatsappLogs` and returns the `wa.me` URL.

---

## 7. Seed Data Updates (`src/data/mockData.ts`)

- **`DEFAULT_HARDWARE_SETTINGS`**: `mutePrintSounds: false`, `printTwoCopies: true`, `autoArchiveLocal: true`, `autoDownloadReceiptFile: false`, `whatsappManagerPhone: '+996 555 100 200'`, with `shiftClose`, `houseComp`, `lowStock` enabled and `flaggedDish` disabled.
- **Menu & Bakery**: Category `cat_des` renamed to `Выпечка и десерты`; `pastry` print station set `online: true` and renamed `Выпечка / Кондитерская`; added `d15` (`Самса слоёная с говядиной`, 140 сом) and `d16` (`Круассан миндальный`, 260 сом); enriched all 16 dishes with `onlineVisible`, `weight`, and bilingual `description`; flagged `d1`, `d7`, `d8`.
- **Closed Checks & Shift**: Added `chk4` (`Ч-04219`, House Comp `0 сом`, nominal `1920 сом`), tagged `chk3` as foreign (`USD`), added `itemsSnapshot` + archive metadata to all 4 seed checks, and initialized `SEED_SHIFT` with `compTotal: 1920`, `compChecksCount: 1`, `foreignChecksCount: 1`, `foreignRevenueTotal: 3650`.
- **Inventory & TechCards**: Expanded `SEED_INGREDIENTS` to 12 SKUs across `kitchen`, `cold`, `bar`, and `bakery` warehouses; added `tc5` (Облепиховый чай), `tc6` (Самса), and `tc7` (Круассан); added seed `production` document `ВП-0019`.
- **Staff**: Assigned `roleKey` and 8 permissions to `st1`–`st5`, and added `st6` (`Алина Б. & Гульмира Т.`, `roleKey: 'bakery_cook'`, `sharedPairNames: ['Алина Бекова', 'Гульмира Таалайбекова']`) plus their weekly schedule row.

---

## 8. Experimental Status & Known Caveats

1. **Unwired WhatsApp Auto-Notify Toggles**: `hardwareSettings.whatsappAutoNotify` exposes 4 switches (`shiftClose`, `houseComp`, `lowStock`, `flaggedDish`), but automatic `dispatchWhatsApp` calls in `RestaurantContext.tsx` are currently wired only for `shiftClose` and `houseComp`. `lowStock` creates an in-app `RestaurantAlert` without calling `dispatchWhatsApp`, and `toggleDishFlagged` does not yet invoke `dispatchWhatsApp`.
2. **Waiter `canUseHouseComp` Seed vs. Role Default Mismatch**: In `SEED_STAFF`, waiters (`st2`, `st3`, `st5`) have `canUseHouseComp: false`, whereas `ReportsModule`'s `roleDefaults.waiter` assigns `canUseHouseComp: true` when creating new waiter profiles.
3. **Shift `checksCount` Includes House Comps**: `payAndCloseOrder` increments `cashShift.checksCount` for every closed check (including `isHouseComp`), while the Shift KPI sub-label reads `оплаченных чеков`.
4. **Hardcoded Prototype Dates**: `payAndCloseOrder` writes `'20.11.2026'` into `archivedAt` and `StockDocument.date`, while `downloadArchiveBundle` uses the live system date (`new Date().toISOString().slice(0, 10)`).
5. **Client-Side RBAC Without PIN Auth**: The Role & Staff Switcher modal switches `currentStaffId` directly without validating `pinCode` (PINs are shown in the modal for demo convenience).
6. **Static Exchange Rates**: `CURRENCY_RATES` in `src/utils/posHardware.ts` are hardcoded constants and do not fetch live FX rates.
