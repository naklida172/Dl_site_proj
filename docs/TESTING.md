# Testing Guide & Coverage Report

| Field | Value |
| --- | --- |
| **Document Type** | Testing Reference & How-To (Diátaxis) |
| **Project** | `restaurant-crm-prototype` (`Restaurant CRM — POS & Back`) |
| **Version** | `1.0.0` |
| **Last Updated** | `2026-12-20` |
| **Audience** | Developers, QA, Diploma / Internship Reviewers |
| **Status** | Active |

---

## 1. Overview & Testing Philosophy

The `tests/` directory holds a fast, zero-extra-dependency **Vitest** suite (`vitest` `2.1.9`) covering calculations, RBAC rules, translations, hardware/receipt formatting, `localStorage` fallback recovery, seed data integrity across all 10 modules, and core cross-module workflows.

The tests are intentionally **basic-leaning and readable**:

- Plain `describe`, `it`, and `expect` blocks with small factory helpers (`makeItem`, `makeIngredient`, `makeSampleCheck`, `installMockLocalStorage`).
- Zero extra DOM/browser dependencies (no React Testing Library, jsdom, or Playwright installed).
- Every test runs cleanly in Node in under 1 second.

---

## 2. Commands

```bash
npm test                # Run all 8 test files once (vitest run)
npm run test:watch      # Re-run tests automatically while editing
npm run test:typecheck  # Type-check both src/ and tests/ via tsconfig.test.json
npm run build           # Type-check src/ only (tsconfig.json) and build dist/
```

### Why `tsconfig.test.json` Exists

- [`tsconfig.json`](../tsconfig.json) includes only `["src"]`, keeping `npm run build` strictly isolated from test files.
- [`tsconfig.test.json`](../tsconfig.test.json) extends `tsconfig.json` and includes `["src", "tests"]`.
- Running `npm run test:typecheck` catches broken mock shapes or renamed fields in `tests/` that Vitest's runtime strip-types loader would otherwise miss. (In fact, adding `tsconfig.test.json` immediately caught 6 fixture mismatches across `IngredientStock`, `TechCard`, and `CheckLineSnapshot`.)

---

## 3. Coverage Map (8 Files, 79 Tests)

| Test File | Tests | Target Module / Area | Key Checks |
| --- | --- | --- | --- |
| [`tests/orderMath.test.ts`](../tests/orderMath.test.ts) | `12` | `src/utils/orderMath.ts` | Unit/line totals, modifiers, negative modifier clamp (`0`), zero qty, empty order, percentage discounts/surcharges, `>100%` discount clamp, zero/negative percentages, fractional rounding, inactive rules, `House Comp` (`0 сом`), split-check sums |
| [`tests/inventoryMath.test.ts`](../tests/inventoryMath.test.ts) | `7` | `src/utils/inventoryMath.ts` | `grossQty * qty` deductions, input immutability, shared ingredients, zero stock clamp, missing TechCard/zero qty/missing ingredient safety, custom vs default movement notes, warehouse zone preservation (`bar`), single deduplicated low-stock alerts |
| [`tests/permissions.test.ts`](../tests/permissions.test.ts) | `13` | `src/utils/permissions.ts` & `ROLE_DEFAULT_PERMISSIONS` | All 7 roles across all 10 modules, tab locks (`loader` strictly limited to `inventory → supply_reports`), landing modules, cross-check that all role/tab IDs exist in `RESTAURANT_MODULES`, blocked-module fallback, permission presets |
| [`tests/dateTime.test.ts`](../tests/dateTime.test.ts) | `10` | `src/utils/dateTime.ts` | `roundQty` precision & `NaN`/`Infinity`, ISO ↔ `DD.MM.YYYY` formatting with whitespace trimming, non-date passthrough, descending sort (mixed formats, cross-month/year, equal dates), `TODAY_ISO`/`TODAY_DISPLAY`, `nowHHMM()`, unique prefixed IDs |
| [`tests/translations.test.ts`](../tests/translations.test.ts) | `9` | `src/i18n/translations.ts` | `tx()` (`ru`/`ky`/plain/`null`/`undefined`), `formatSom()` (zero, rounding, thousands, negatives, `NaN`/`Infinity`), exact **10 modules / 44 sub-tabs** unique IDs and bilingual labels (`label`, `shortLabel`, tab labels), all 5 `STATION_NAMES`, and **recursive check of every entry in `UI`** |
| [`tests/posHardware.test.ts`](../tests/posHardware.test.ts) | `11` | `src/utils/posHardware.ts` | Foreign currency conversion (`KGS`/`USD`/`EUR`/`KZT`/`RUB`), dual-copy `RU`/`KY` receipt text (splits, `House Comp`, `Foreign Guest`, empty snapshot fallback, positive surcharge), `playPosChime` safety, mocked `localStorage` round-trips, corrupt JSON/array recovery, malformed account sanitization, auto-seeding missing `loader`, nested `whatsappAutoNotify` merge, no-`window` SSR safety |
| [`tests/seedDataIntegrity.test.ts`](../tests/seedDataIntegrity.test.ts) | `10` | `src/data/mockData.ts` | Referential integrity across floor/reservations, dishes/categories/stations/modifiers/limits, combos/price schedules, active orders/closed checks/payment sums/KDS, TechCards/ingredients/stock docs/movements/suppliers/`SEED_SUPPLY_REPORTS`, delivery zones/couriers, CRM/banquets/comms/alerts/checklists/events/rules/integrations/SOPs, staff/unique logins/PINs/`owner`/`loader`, cash ops, 7-day weekly shifts, absences, expenses, audit log |
| [`tests/workflows.test.ts`](../tests/workflows.test.ts) | `7` | Cross-module pure flows | Order → TechCard deduction → dual-copy receipt, partial split check showing `previousPaidItems`, `House Comp` zeroed total with tracked COGS, every seeded staff member's landing module/tab (`loader`), Daily P&L procurement separation, OLAP pro-rated revenue & `ABC` ranking reconciliation, shift refund & `House Comp` separation |

---

## 4. Honest Limitations & Future Test Roadmap

To keep this documentation accurate for thesis/internship review, the following are **not tested automatically yet**:

1. **React UI / DOM Rendering:** No component render tests (`AppShell`, `PosModule`, `FloorModule`, `AccountAuthModal`, etc.) or mobile breakpoint (`<= 768px`) visual checks exist yet. Adding `@testing-library/react` + `jsdom` or `Playwright` E2E tests is recommended for future work.
2. **State Hook / Context Actions:** Workflows inside `tests/workflows.test.ts` test the **pure math/helper pipeline** directly rather than mounting `RestaurantProvider` state callbacks (`mergeOrdersToTable`, `voidClosedCheck`, `registerAccount`, `verifySupplyDeliveryReport`).
3. **Browser Hardware & Print APIs:** Real thermal printer output (`window.print`), `AudioContext` sound playback, `.txt` file downloads (`Blob`/`URL.createObjectURL`), and `public/sw.js` offline Service Worker caching are verified manually in a browser.
4. **Backend / PostgreSQL Integration:** Because the app is currently a client-side prototype (in-memory state + `localStorage`), there are no API endpoint, authentication hash, concurrency, or PostgreSQL ACID transaction tests yet.

---

## 5. Adding a New Test File

1. Create a `*.test.ts` file inside `tests/`.
2. Import `{ describe, it, expect }` from `'vitest'` and test pure helpers or seed invariants cleanly.
3. Run both commands before committing:

```bash
npm run test:typecheck
npm test
```

## Related Documents

- [`./ADVANCED_TESTING.md`](./ADVANCED_TESTING.md) — Year-4 Bachelor's advanced verification suites (property-based conservation laws, RBAC lattice proof, adversarial persistence fuzzing) and live presentation guide
- [`../tests/README.md`](../tests/README.md) — Quick-start testing index
- [`./ARCHITECTURE.md`](./ARCHITECTURE.md) — System architecture & ADRs
- [`./Architecture_Diagrams/README.md`](./Architecture_Diagrams/README.md) — Conceptual, Component, Deployment, Sequence, and DFD diagrams
