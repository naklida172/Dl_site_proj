# CRM24 — Quick Cheat Sheet

This is the unofficial, skip-the-fluff cheat sheet for working on or testing **CRM24** (`crm24-prototype` v1.0.0). If you just want to know what the app does, which command to run, where things live, and what weird prototype quirks to watch out for, read this page and you are good to go.

---

## What this app is (in plain English)

CRM24 is a front-end corporate CRM prototype (Bitrix24-style) with a Russian / Kyrgyz language switch (`RU` / `КЫР`), 9 modules (50 sub-tabs), a responsive mobile layout (`<= 768px`), and an installable PWA setup.

- **No backend, no database, no login.** Everything sits in React memory (`AppDataContext`), preloaded with 139 demo records from `src/data/mockData.ts`.
- **Refreshing the page resets everything** back to the initial seed data.
- Desktop looks like a standard sidebar + top-tabs workspace; phones/narrow screens switch to a bottom tab bar, swipeable sub-tabs, card lists, and slide-up sheets.

---

## The 5 commands you will actually use

| Command | What it does | When to use it |
| --- | --- | --- |
| `npm install` | Installs React 18, Lucide icons, TypeScript, Vite | First time setting up the repo |
| `npm run dev` | Starts Vite dev server on `http://localhost:5173` | Everyday UI edits and hot reload |
| `npm run build` | Runs `tsc` (strict!) + `vite build` into `dist/` | Before testing PWA or shipping changes |
| `npm run preview` | Serves the built `dist/` folder locally | Testing the Service Worker / PWA install |
| `npm run deploy` | Runs `npm run build` + deploys `dist/` via `firebase-tools` | Publishing to Firebase Hosting (`crm-general-9f301`) |

> [!TIP]
> `npm run build` runs TypeScript **first** with `strict`, `noUnusedLocals`, and `noUnusedParameters` enabled. Leaving an unused icon import in a file will fail the build.

---

## If you want to change X, open Y

| What you want to touch | Open this file |
| --- | --- |
| Add/edit seed deals, chats, staff, products, etc. | `src/data/mockData.ts` |
| Change state logic or add a "create / toggle" action | `src/store/AppDataContext.tsx` |
| Change RU / KY wording, module names, or sub-tabs | `src/i18n/translations.ts` |
| Edit TypeScript interfaces or stage/status types | `src/types/index.ts` |
| Change sidebar, mobile bottom nav, or `"Ещё"` drawer | `src/components/Layout/AppShell.tsx` |
| Change screens inside one of the 9 sections | `src/components/Modules/*.tsx` |
| Change colors, spacing, breakpoints, or mobile cards | `src/styles/theme.css` |
| Change PWA name, icons, or offline caching | `public/manifest.webmanifest` & `public/sw.js` |
| Change Firebase Hosting config or project ID | `firebase.json` & `.firebaserc` |

---

## How the mobile layout flips (`<= 768px`)

Once the screen hits `768px` or narrower (checked both by CSS media queries and `useIsMobile(768)`):

- **Left sidebar disappears.** A fixed 5-button bottom bar appears instead: **CRM**, **Чаты**, **Задачи**, **Календарь**, and **Ещё**.
- **Top header compacts.** Sub-tabs move onto a swipeable second strip, and search collapses behind a magnifying-glass toggle button.
- **`"Ещё"` opens a slide-up sheet** containing the remaining 5 modules (**Онлайн-запись**, **Складской учёт**, **Маркетинг**, **Автоматизация**, **Сотрудники**), the workday chip, the `RU` / `КЫР` switch, and an **Install app** button (only shown when Chrome/Edge fires `beforeinstallprompt` and the app is not already installed).
- **Wide tables turn into stacked cards** (`.mobile-record-card`) with tap-to-call (`tel:`) and tap-to-email (`mailto:`) buttons where relevant.
- **Popups slide up from the bottom** like native sheets (with a drag-handle bar at the top).
- **Messenger threads split into 2 steps** (list screen -> tap -> thread screen + Back button).
- **Calendar cells switch to dots** instead of text chips, and **Booking** gives you horizontal resource chips above vertical time-slot cards.

---

## Quirks & gotchas (worth knowing upfront)

- **Hardcoded demo dates:** The calendar month is fixed to **November 2026** with day **20** highlighted as today, and most newly created records stamp `'20.11.2026'` as their date.
- **Unread chat badges only clear on reply:** Tapping into a chat switches to the conversation, but the unread counter resets to `0` when you actually send a reply (`addChatMessage`).
- **Two demo buttons only toast / look interactive:**
  - Calendar -> Free Slots -> **Copy link** triggers a confirmation toast without writing to the OS clipboard.
  - Some analytics numbers (`34%` lead conversion in CRM, `67%` Open Rate in Marketing, `91%` overall efficiency in Tasks) are static display placeholders.
- **Switching modules wipes the search bar:** Picking a different module calls `setActiveModule`, which resets `searchQuery` to empty string.
- **Not every tab filters by search:** Global search works on main lists (CRM deals/leads/clients/products/sales/smart, Messenger chats/calls, Calendar my/company/schedule, Tasks list/kanban, Booking records, Warehouse docs/balances, Marketing campaigns, Employees directory). **Automation** ignores search completely.
- **Warehouse documents don't update stock balances:** Creating or conducting a receipt/shipment/transfer changes document status, while the **Остатки** (`balances`) tab stays read-only. Write-offs (`writeoff`) can be created in the modal and appear under **Документы** (there is no separate write-off tab).
- **Workday chip in `"Ещё"` is a shortcut:** Tapping it takes you to **Сотрудники -> Время и отчёты** where the actual Start/Finish Workday button lives.
- **No Service Worker in dev mode:** `src/main.tsx` only registers `/sw.js` when `import.meta.env.PROD` is true. Use `npm run preview` to test caching (`crm24-pwa-v1`) or PWA install locally.

---

Want the structured technical reference, full 50-tab table, exact TypeScript interfaces, or Firebase deployment steps? Head over to [README.md](./README.md).
