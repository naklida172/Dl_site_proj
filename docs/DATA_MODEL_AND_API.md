# Data Model, Seed Data & Context API

| Field | Value |
| --- | --- |
| **Document Type** | Reference (Diátaxis) |
| **Project** | `restaurant-crm-prototype` |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-06` |
| **Audience** | Frontend Engineers, QA, Backend Integrators |
| **Status** | Active |

---

## 1. Core Localization & Navigation Types (`src/types/index.ts`)

| Type | Definition | Purpose |
| --- | --- | --- |
| `Lang` | `'ru' \| 'ky'` | Active UI language code. |
| `LText` | `{ ru: string; ky: string } \| string` | Bilingual object or runtime plain string. |
| `RestaurantModuleId` | `'floor' \| 'pos' \| 'kitchen' \| 'delivery' \| 'comms' \| 'menu' \| 'inventory' \| 'guests' \| 'operations' \| 'reports'` | Route identifier for the 10 workspace modules. |
| `SubTabDef` | `{ id: string; label: { ru: string; ky: string } }` | Sub-navigation pill definition inside a module. |
| `ModuleDef` | `{ id, group: 'front' \| 'back', label, shortLabel?, icon, searchPlaceholder, tabs }` | Module registry metadata (`shortLabel` used in mobile bottom nav). |
| `ToastMessage` | `{ id: string; text: string }` | Transient notification item. |

---

## 2. Domain Model Summary (13 Type Groups)

All interfaces are exported from `src/types/index.ts`:

| # | Domain Group | Key Types & Unions | Key Fields / Relationships |
| --- | --- | --- | --- |
| 1 | **Floor & Reservations** | `HallZoneId` (`'main' \| 'terrace_vip'`), `TableStatus` (`'free' \| 'occupied' \| 'reserved' \| 'precheck'`), `TableShape` (`'square' \| 'round' \| 'wide'`), `RestaurantTable`, `Reservation` | `x`/`y` (`0..100` canvas %), `activeOrderId` links table to `OrderTicket`; `Reservation.status` (`'confirmed' \| 'seated' \| 'cancelled'`). |
| 2 | **Menu Directory (RK7)** | `MenuCategory`, `ModifierOption`, `ModifierGroup`, `PrintStationId` (`'hot' \| 'cold' \| 'grill' \| 'bar' \| 'pastry'`), `MenuDish`, `ComboSet`, `PriceSchedule` | `MenuDish` carries `code`, `altCode`, `printName`, `taxRate`, `stationId`, `modifierGroupIds`, `active`, `stopListed`, `remainingLimit?`. |
| 3 | **POS & Orders** | `CourseNumber` (`1 \| 2 \| 3`), `OrderItem`, `OrderTicket`, `PaymentMethod` (`'cash' \| 'card' \| 'qr' \| 'bonus'`), `PaymentSplit`, `ClosedCheck` | `OrderTicket.type` (`'dine_in' \| 'fast_check'`); `OrderItem` tracks `guestSeat`, `course`, `modifiers`, `sentToKitchen`, `stationId`; `ClosedCheck` tracks `refunded`. |
| 4 | **Kitchen (KDS)** | `KitchenStatus` (`'new' \| 'cooking' \| 'ready' \| 'served'`), `KitchenTicket`, `PrintStation` | `KitchenTicket` groups items by `(stationId, course)`; `PrintStation` tracks `printerName`, `backupPrinter`, `online`, `printedCount`. |
| 5 | **Delivery** | `DeliveryStatus` (`'accepted' \| 'cooking' \| 'on_way' \| 'delivered'`), `DeliveryOrder`, `Courier`, `DeliveryZone` | `DeliveryOrder` links `zoneId` and optional `courierId`/`courierName`, `paymentType` (`'cash' \| 'card' \| 'online'`), `eta`. |
| 6 | **Inventory & Tech Cards** | `IngredientStock`, `TechCardIngredient`, `TechCard`, `StockDocType` (`'receipt' \| 'writeoff' \| 'transfer' \| 'inventory'`), `StockDocument` | `TechCard` links `dishId` to weighted `grossQty`/`netQty` ingredients; `StockDocument.status` (`'conducted' \| 'draft'`). |
| 7 | **Guests & Loyalty** | `GuestProfile` (`tier`: `'Standard' \| 'Silver' \| 'Gold' \| 'VIP'`), `DiscountRule` (`kind`: `'discount' \| 'surcharge'`), `GuestReview` | Tracks `bonusBalance`, `visitsCount`, `avgCheck`, `favoriteDish`, `handled` review flag. |
| 8 | **Cash Shifts & Staff** | `CashShift`, `CashDrawerOp` (`type`: `'in' \| 'out'`), `StaffPermissions`, `StaffMember` | `CashShift` totals by payment method + `checksCount` + `refundsTotal`; `StaffPermissions`: `canVoidCheck`, `canApplyDiscount`, `canEditStopList`, `canCloseShift`. |
| 9 | **Comms** | `ShiftChatMessage`, `ShiftChatChannel`, `GuestInboxThread`, `RestaurantAlert` | `GuestInboxThread` supports `'WhatsApp' \| 'Instagram' \| 'Telegram'` and `status`: `'new' \| 'replied' \| 'converted'`. |
| 10 | **Suppliers** | `SupplierItem` | Stores `name`, `category`, `contact`, `phone`, `deliveryDays`, `leadTime`. |
| 11 | **Marketing & Banquets** | `GuestSegment`, `MarketingCampaign` (`'WhatsApp' \| 'SMS' \| 'Telegram'`), `BanquetStage` (`'inquiry' \| 'menu_prep' \| 'prepaid' \| 'done'`), `BanquetDeal` | Pipeline Kanban stages for events with `guestsCount`, `amount`, and `hall`. |
| 12 | **Operations** | `ChecklistItem` (`'hall' \| 'kitchen' \| 'bar'`), `ShiftTask`, `RestaurantEvent` (`'banquet' \| 'music' \| 'delivery' \| 'meeting'`), `AutoRule`, `RestIntegration`, `SopArticle` | Daily checklists, shift tasks (`priority`: `'high' \| 'medium' \| 'low'`), November 2026 calendar events, automation rules, and SOP articles. |
| 13 | **Weekly Schedule & Absences** | `ShiftSlotType` (`'morning' \| 'evening' \| 'off'`), `StaffWeeklyShift`, `StaffAbsence` (`'vacation' \| 'sick' \| 'day_off'`) | `StaffWeeklyShift.days` holds 7 `ShiftSlotType` entries (`Mon..Sun`). |

---

## 3. Seed Dataset Inventory (`src/data/mockData.ts`)

`mockData.ts` exports 38 `SEED_*` constants used to initialize `RestaurantProvider`:

| Category | Exports & Initial Counts |
| --- | --- |
| **Floor** | `SEED_TABLES` (12), `SEED_RESERVATIONS` (3) |
| **Menu** | `SEED_CATEGORIES` (6), `SEED_MODIFIER_GROUPS` (3), `SEED_DISHES` (14), `SEED_COMBOS` (3), `SEED_PRICE_SCHEDULES` (4) |
| **POS & Kitchen** | `SEED_ORDERS` (4), `SEED_CLOSED_CHECKS` (3), `SEED_KITCHEN_TICKETS` (3), `SEED_PRINT_STATIONS` (5) |
| **Delivery** | `SEED_DELIVERY_ORDERS` (4), `SEED_COURIERS` (3), `SEED_DELIVERY_ZONES` (4) |
| **Comms** | `SEED_SHIFT_CHATS` (3), `SEED_GUEST_INBOX` (3), `SEED_ALERTS` (4) |
| **Inventory** | `SEED_INGREDIENTS` (7), `SEED_TECHCARDS` (4), `SEED_STOCK_DOCS` (3), `SEED_SUPPLIERS` (4) |
| **Guests & Banquets** | `SEED_GUESTS` (5), `SEED_DISCOUNTS` (4), `SEED_REVIEWS` (3), `SEED_SEGMENTS` (4), `SEED_CAMPAIGNS` (3), `SEED_BANQUETS` (4) |
| **Operations** | `SEED_CHECKLISTS` (6), `SEED_SHIFT_TASKS` (4), `SEED_REST_EVENTS` (5), `SEED_AUTO_RULES` (5), `SEED_REST_INTEGRATIONS` (6), `SEED_SOPS` (3) |
| **Shifts & Staff** | `SEED_SHIFT` (object: Shift `#42`, `'open'`, opened `'09:00'`, cashier `'Айжан Садыкова'`, cash `18 450`, card `34 200`, qr `12 800`, bonus `1 450`, `27` checks, `0` refunds), `SEED_CASH_OPS` (2), `SEED_STAFF` (5), `SEED_WEEKLY_SHIFTS` (5), `SEED_STAFF_ABSENCES` (2) |

---

## 4. `RestaurantContext` API Contract (`src/store/RestaurantContext.tsx`)

Access via `useRestaurant()` (throws if called outside `<RestaurantProvider>`).

### Shell & Global State
| Member | Type / Signature | Description |
| --- | --- | --- |
| `lang`, `setLang` | `Lang`, `(l: Lang) => void` | Active language (`'ru'` / `'ky'`). |
| `activeModule`, `setActiveModule` | `RestaurantModuleId`, `(m, tabId?) => void` | Switches active module, resets `activeTab` (or sets `tabId`), clears `searchQuery`. |
| `activeTab`, `setActiveTab` | `string`, `(t: string) => void` | Active sub-tab within current module. |
| `railCollapsed`, `setRailCollapsed` | `boolean`, `Dispatch<SetStateAction<boolean>>` | Desktop rail collapse toggle. |
| `searchQuery`, `setSearchQuery` | `string`, `(q: string) => void` | Global module-scoped filter string. |
| `toasts`, `notify` | `ToastMessage[]`, `(text: string) => void` | Adds toast auto-removed after `2600ms`. |

### Domain Actions by Area
| Area | State Fields | Action Methods |
| --- | --- | --- |
| **Floor** | `tables`, `reservations` | `openTableOrder(tableId)`, `createFastOrder()`, `addReservation(res)`, `seatReservation(resId)` |
| **POS** | `orders`, `selectedOrderId`, `setSelectedOrderId`, `closedChecks` | `addDishToOrder(orderId, dish, guestSeat, course, modifiers, note)`, `updateOrderItemQty(orderId, itemId, delta)`, `removeOrderItem(orderId, itemId)`, `moveOrderItemToGuest(orderId, itemId, seat)`, `transferOrderToTable(orderId, targetTableId)`, `applyOrderDiscount(orderId, discountId)`, `requestPrecheck(orderId)`, `sendOrderToKitchen(orderId)`, `payAndCloseOrder(orderId, payments)`, `voidClosedCheck(checkId)` |
| **Kitchen** | `kitchenTickets`, `printStations` | `advanceKitchenTicket(ticketId)`, `togglePrintStation(stationId)` |
| **Menu** | `categories`, `modifierGroups`, `dishes`, `combos`, `priceSchedules` | `toggleDishStopList(dishId)`, `setDishLimit(dishId, limit)`, `toggleDishActive(dishId)`, `addMenuDish(dish)`, `addModifierOption(groupId, name, priceDelta)`, `addComboSet(name, dishIds, price, desc)`, `togglePriceSchedule(id)` |
| **Delivery** | `deliveryOrders`, `couriers`, `deliveryZones` | `addDeliveryOrder(d)`, `advanceDeliveryOrder(id)`, `assignCourier(orderId, courierId)`, `toggleCourierAvail(courierId)`, `toggleDeliveryZone(zoneId)` |
| **Comms** | `shiftChats`, `guestInbox`, `alerts` | `sendShiftChatMessage(channelId, text)`, `replyGuestInbox(threadId, text)`, `convertInboxToReservation(threadId)`, `convertInboxToDelivery(threadId)`, `markAlertRead(id)`, `markAllAlertsRead()` |
| **Inventory** | `ingredients`, `techCards`, `stockDocs`, `suppliers` | `addTechCardIngredient(tcId, ingredientId, grossQty)`, `addStockDocument(doc)`, `toggleStockDocStatus(docId)`, `addSupplier(s)`, `orderFromSupplier(supplierId)` |
| **Guests** | `guests`, `discounts`, `reviews`, `guestSegments`, `marketingCampaigns`, `banquets` | `addGuest(g)`, `addDiscountRule(d)`, `toggleDiscountRule(id)`, `markReviewHandled(id)`, `addGuestSegment(s)`, `addMarketingCampaign(c)`, `addBanquetDeal(b)`, `moveBanquetStage(id, stage)` |
| **Operations** | `checklists`, `shiftTasks`, `restEvents`, `autoRules`, `restIntegrations`, `sopArticles` | `toggleChecklistItem(id)`, `addShiftTask(t)`, `toggleShiftTask(id)`, `addRestaurantEvent(ev)`, `toggleAutoRule(id)`, `addAutoRule(r)`, `toggleRestIntegration(id)`, `addSopArticle(a)` |
| **Shift & Staff** | `cashShift`, `cashOps`, `staff`, `weeklyShifts`, `staffAbsences` | `addCashDrawerOp(type, amount, reason)`, `toggleCashShift()`, `addStaffMember(s)`, `toggleStaffOnShift(id)`, `toggleStaffPermission(id, key)`, `cycleStaffShift(staffId, dayIndex)`, `addStaffAbsence(ab)` |

---

## 5. Custom Hooks API (`src/hooks/`)

| Hook | File | Signature | Behavior |
| --- | --- | --- | --- |
| `useIsMobile` | `src/hooks/useIsMobile.ts` | `useIsMobile(breakpoint = 768): boolean` | Reads `window.matchMedia(\`(max-width: ${breakpoint}px)\`)` and subscribes to viewport changes. |
| `usePwaInstall` | `src/hooks/usePwaInstall.ts` | `usePwaInstall(): { canInstall: boolean; isInstalled: boolean; promptInstall: () => Promise<boolean> }` | Captures `beforeinstallprompt`, detects standalone mode (`display-mode: standalone` or `navigator.standalone`), and exposes `promptInstall()`. |

---

## Related Documents
- [Architecture](./ARCHITECTURE.md) — Cross-module sequence flow and state architecture
- [Modules Reference](./MODULES_REFERENCE.md) — UI behaviors consuming this API
- [Contributing & Maintenance](./CONTRIBUTING_AND_MAINTENANCE.md) — Extending types and context cleanly
