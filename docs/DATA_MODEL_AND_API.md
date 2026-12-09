# Data Model & API Reference

Complete technical reference for CRM24's domain types (`src/types/index.ts`), `AppDataContextType` state and actions (`src/store/AppDataContext.tsx`), custom hooks (`src/hooks/`), localization dictionary (`src/i18n/translations.ts`), and seed dataset (`src/data/mockData.ts`).

---

## Core Types (`src/types/index.ts`)

| Symbol | Definition | Purpose |
| --- | --- | --- |
| `Lang` | `'ru' \| 'ky'` | Active UI language |
| `LText` | `{ ru: string; ky: string } \| string` | Bilingual object or invariant text |
| `ModuleId` | `'messenger' \| 'calendar' \| 'tasks' \| 'crm' \| 'booking' \| 'warehouse' \| 'marketing' \| 'automation' \| 'employees'` | Primary module keys |
| `TabDef` | `{ id: string; label: { ru: string; ky: string } }` | Module sub-tab metadata |
| `ModuleDef` | `{ id: ModuleId; label: { ru: string; ky: string }; shortLabel?: { ru: string; ky: string }; icon: string; tabs: TabDef[] }` | Sidebar + mobile nav registry item |
| `ToastMessage` | `{ id: string; text: string }` | Transient toast banner item |

### Domain Unions & Interfaces by Module

- **Messenger**: `ChatMessage`, `ChatThread`, `ChannelItem`, `CollabRoom`, `CallRecord` (`direction: 'incoming' | 'outgoing' | 'missed'`), `OpenLineThread` (`channel: 'WhatsApp' | 'Telegram' | 'Instagram' | 'Web-чат'`, `status: 'new' | 'active' | 'closed'`), `NotificationItem`
- **Calendar**: `CalendarEvent` (`scope: 'personal' | 'company'`, `category: 'meeting' | 'call' | 'deadline' | 'other'`), `OpenSlotDay`, `MeetingRoom`
- **Tasks**: `TaskStage` (`'new' | 'in_progress' | 'review' | 'done'`), `TaskPriority` (`'high' | 'medium' | 'low'`), `TaskItem`, `ProjectItem`, `TaskFlow`
- **CRM**: `DealStage` (`'new' | 'prep' | 'invoice' | 'progress' | 'won'`), `DealItem`, `LeadStatus` (`'new' | 'in_work' | 'qualified' | 'converted'`), `LeadItem`, `ContactItem`, `CompanyItem`, `ProductItem`, `InvoiceItem` (`status: 'paid' | 'pending' | 'overdue'`), `SmartProcessItem` (`processId: 'contracts' | 'procurement' | 'service'`)
- **Booking**: `BookingRecord` (`status: 'confirmed' | 'waiting' | 'completed'`), `BookingResource`, `BookingService`, `WaitlistEntry`
- **Warehouse**: `WarehouseDocType` (`'receipt' | 'shipment' | 'transfer' | 'writeoff'`), `WarehouseDoc` (`status: 'conducted' | 'draft'`), `WarehouseLocation`, `StockBalanceItem`
- **Marketing**: `CampaignItem` (`channel: 'Email' | 'WhatsApp' | 'SMS' | 'Telegram'`, `status: 'sent' | 'scheduled' | 'draft'`), `AudienceSegment`, `AdChannelStat`, `MarketingTemplate`
- **Automation**: `RobotRule`, `WorkflowItem`, `TriggerRule`, `AutomationLog`, `IntegrationItem`
- **Employees**: `EmployeeItem` (`status: 'online' | 'vacation' | 'offline'`), `OrgDepartment`, `AbsenceRecord` (`type: 'vacation' | 'sick' | 'trip'`), `KnowledgeArticle`

---

## Context Store (`src/store/AppDataContext.tsx`)

Wrap the app in `<AppDataProvider>` and consume via `useAppData()` (throws `'useAppData must be used inside AppDataProvider'` if called outside).

### Internal Helpers & Behavior
- `nowHHMM()`: Formats current local `HH:MM` clock string for messages, call logs, workflow runs, automation logs, and workday start times.
- `notify(text)`: Appends a `ToastMessage` and auto-removes it via `setTimeout` after **`2800ms`**.
- `setActiveModule(m, tabId?)`: Sets `activeModule`, activates `tabId ?? modDef.tabs[0].id`, and clears `searchQuery` to `''`.

### Shell & Global State Members

| Member | Type / Signature | Default |
| --- | --- | --- |
| `lang`, `setLang` | `Lang` / `(l: Lang) => void` | `'ru'` |
| `activeModule`, `setActiveModule` | `ModuleId` / `(m: ModuleId, tabId?: string) => void` | `'crm'` |
| `activeTab`, `setActiveTab` | `string` / `(tab: string) => void` | `'deals'` |
| `sidebarOpen`, `setSidebarOpen` | `boolean` / `Dispatch<SetStateAction<boolean>>` | `true` |
| `searchQuery`, `setSearchQuery` | `string` / `(q: string) => void` | `''` |
| `toasts`, `notify` | `ToastMessage[]` / `(text: string) => void` | `[]` |

### Module Collections & Mutators (`AppDataContextType`)

| Domain | Read State | Mutator Signatures |
| --- | --- | --- |
| **Messenger** | `chats`, `channels`, `collabs`, `calls`, `openLines`, `notifications` | `addChatMessage(chatId, text)`, `addNewChat(name, role) => string`, `addChannelPost(channelId, title, body)`, `addCollabMessage(collabId, text)`, `addCallLog(contact, direction, note)`, `replyOpenLine(threadId, text)`, `markNotificationRead(id)`, `markAllNotificationsRead()` |
| **Calendar** | `events`, `openSlotDays`, `rooms` | `addCalendarEvent(ev)`, `toggleOpenSlot(dayId, time)`, `addRoomBooking(roomId, day, time, title, owner)` |
| **Tasks** | `tasks`, `projects`, `flows` | `addTask(t)`, `toggleTaskDone(id)`, `moveTaskStage(id, stage)`, `addProject(name, lead, deadline)`, `toggleFlowActive(id)` |
| **CRM** | `deals`, `leads`, `contacts`, `companies`, `products`, `invoices`, `smartItems` | `addDeal(d)`, `moveDealStage(id, stage)`, `addLead(l)`, `convertLeadToDeal(leadId)`, `addContact(c)`, `addCompany(c)`, `addProduct(p)`, `addInvoice(inv)`, `toggleInvoiceStatus(id)`, `addSmartItem(item)` |
| **Booking** | `bookings`, `resources`, `services`, `waitlist` | `addBooking(b)`, `toggleResourceActive(id)`, `addService(s)`, `promoteWaitlist(id)` |
| **Warehouse** | `warehouseDocs`, `warehouses`, `balances` *(read-only)* | `addWarehouseDoc(doc)`, `toggleDocStatus(id)`, `addWarehouse(wh)` |
| **Marketing** | `campaigns`, `segments`, `ads`, `templates` *(read-only)* | `addCampaign(c)`, `addSegment(s)`, `toggleAdActive(id)` |
| **Automation** | `robots`, `workflows`, `triggers`, `automationLogs`, `integrations` | `addRobot(r)`, `toggleRobot(id)`, `runWorkflow(id)`, `toggleTrigger(id)`, `toggleIntegration(id)` |
| **Employees** | `employees`, `departments` *(read-only)*, `workdayActive` (default `true`), `workdayStart` (default `'09:05'`), `absences`, `kbArticles` *(read-only)* | `addEmployee(emp)`, `toggleWorkday()`, `addAbsence(ab)` |

---

## Custom Hooks (`src/hooks/`)

### `useIsMobile(breakpoint = 768): boolean` (`src/hooks/useIsMobile.ts`)
- Checks `window.matchMedia(\`(max-width: ${breakpoint}px)\`)` on initialization and updates on `MediaQueryList` `'change'` events.
- Safe when `typeof window === 'undefined'` (returns `false`).

### `usePwaInstall()` (`src/hooks/usePwaInstall.ts`)
Returns `{ canInstall: boolean, isInstalled: boolean, promptInstall: () => Promise<boolean> }`:
- Intercepts `'beforeinstallprompt'` (`e.preventDefault()`) to populate `canInstall`.
- Detects standalone launch via `(display-mode: standalone)` media query, `navigator.standalone` (iOS), and `'appinstalled'` event.
- `promptInstall()` invokes `.prompt()`, awaits `.userChoice`, clears deferred event, and returns `true` when `outcome === 'accepted'`.

---

## Localization & Formatting (`src/i18n/translations.ts`)

- `tx(value: LText, lang: Lang): string`: Returns plain strings untouched or extracts `value[lang] ?? value.ru`.
- `formatSom(amount: number, _lang: Lang): string`: Formats `amount.toLocaleString('ru-RU')` + `' сом'` in both `'ru'` and `'ky'`.
- `MODULES`: Array of 9 `ModuleDef` entries totaling 50 `TabDef` entries, each providing `shortLabel` for compact mobile navigation.
- `UI`: Dictionary namespaces: `common`, `dealStages`, `leadStatuses`, `taskStages`, `priorities`, `invoiceStatuses`, `docTypes`, `docStatuses`, `absenceTypes`, and `mobile`.

---

## Seed Dataset Inventory (`src/data/mockData.ts`)

**Total: 39 exported `SEED_*` arrays containing 139 top-level seed records.**

| Domain | Seed Exports & Record Counts |
| --- | --- |
| Messenger (17) | `SEED_CHATS` (4), `SEED_CHANNELS` (2), `SEED_COLLABS` (2), `SEED_CALLS` (3), `SEED_OPENLINES` (3), `SEED_NOTIFICATIONS` (3) |
| Calendar (13) | `SEED_EVENTS` (5), `SEED_OPEN_SLOTS` (5), `SEED_ROOMS` (3) |
| Tasks (11) | `SEED_TASKS` (5), `SEED_PROJECTS` (3), `SEED_FLOWS` (3) |
| CRM (27) | `SEED_DEALS` (5), `SEED_LEADS` (3), `SEED_CONTACTS` (4), `SEED_COMPANIES` (4), `SEED_PRODUCTS` (4), `SEED_INVOICES` (3), `SEED_SMART_ITEMS` (4) |
| Booking (11) | `SEED_RESOURCES` (3), `SEED_SERVICES` (3), `SEED_BOOKINGS` (3), `SEED_WAITLIST` (2) |
| Warehouse (11) | `SEED_WAREHOUSES` (3), `SEED_WAREHOUSE_DOCS` (4), `SEED_BALANCES` (4) |
| Marketing (13) | `SEED_CAMPAIGNS` (3), `SEED_SEGMENTS` (3), `SEED_ADS` (4), `SEED_TEMPLATES` (3) |
| Automation (20) | `SEED_ROBOTS` (5), `SEED_WORKFLOWS` (3), `SEED_TRIGGERS` (3), `SEED_LOGS` (3), `SEED_INTEGRATIONS` (6) |
| Employees (16) | `SEED_DEPARTMENTS` (5), `SEED_EMPLOYEES` (6), `SEED_ABSENCES` (2), `SEED_KB` (3) |
