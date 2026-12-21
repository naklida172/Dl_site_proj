# Test Suite (`tests/`)

Basic-leaning, clean Vitest unit and light workflow tests covering core calculations, RBAC, storage, translations, seed data, and main flows across the **Restaurant CRM** app.

See the full report in [docs/TESTING.md](../docs/TESTING.md) and the Year-4 advanced verification presentation guide in [docs/ADVANCED_TESTING.md](../docs/ADVANCED_TESTING.md).

## Commands

```bash
npm test                        # Run all 10 test files once (85 tests)
npx vitest run tests/advanced   # Run only the 2 advanced Year-4 suites (6 tests)
npm run test:watch              # Re-run tests automatically while editing
npm run test:typecheck          # Type-check src/ and tests/ via tsconfig.test.json
npm run build                   # Type-check src/ only and build dist/
```

## Advanced Suites (`tests/advanced/`, 2 Files, 6 Tests)

| File | Tests | Technique |
| --- | --- | --- |
| `advanced/financialConservation.property.test.ts` | `3` | Deterministic seeded PRNG (`Mulberry32`), 550 randomized trials checking accounting conservation, metamorphic split additivity, discount monotonicity, inventory mass balance, immutability, and exact `iff` low-stock alerts |
| `advanced/securityAndStorageResilience.test.ts` | `3` | Exhaustive RBAC lattice proof (413 policy states), adversarial prototype-chain deserialization fuzzing (`constructor`, `toString`, `__proto__`), `QuotaExceededError` fault injection, and 50 bijective receipt round-trips |

## Core Suites (`tests/`, 8 Files, 79 Tests)

| File | Tests | Area Covered | What It Checks |
| --- | --- | --- | --- |
| `orderMath.test.ts` | `12` | `src/utils/orderMath.ts` | Modifiers, negative clamp, zero qty, discounts/surcharges, `>100%` clamp, rounding, inactive rules, `House Comp` (`0 сом`), split sums |
| `inventoryMath.test.ts` | `7` | `src/utils/inventoryMath.ts` | TechCard deductions, immutability, shared ingredients, zero clamp, missing ingredient/dish safety, custom notes, `bar` zone, deduplicated low-stock alerts |
| `permissions.test.ts` | `13` | `src/utils/permissions.ts` & `ROLE_DEFAULT_PERMISSIONS` | All 7 roles across 10 modules, tab locks (`loader` → `supply_reports`), landing pages, real module/tab ID cross-check, permission presets |
| `dateTime.test.ts` | `10` | `src/utils/dateTime.ts` | `roundQty`, ISO/display date conversion & trimming, descending sort, `TODAY_*`, `nowHHMM()`, unique IDs |
| `translations.test.ts` | `9` | `src/i18n/translations.ts` | `tx()`, `formatSom()`, all 10 modules / 44 sub-tabs, all 5 `STATION_NAMES`, recursive check of every `UI` entry |
| `posHardware.test.ts` | `11` | `src/utils/posHardware.ts` | Foreign currency formatting, dual-copy `RU/KY` receipt text, `playPosChime`, mocked `localStorage`, malformed/corrupt recovery, SSR safety |
| `seedDataIntegrity.test.ts` | `10` | `src/data/mockData.ts` | Cross-references & constraints across all 10 modules (floor, menu, combos, orders, checks, KDS, stock, movements, supply reports, delivery, CRM, staff, cash ops, 7-day shifts, audit) |
| `workflows.test.ts` | `7` | Cross-module pure flows | Order → deduction → receipt, split check & `House Comp`, staff role landing (`loader`), Daily P&L separation, OLAP `ABC` ranking, refund separation |

## Writing a New Test

Create a `*.test.ts` file inside `tests/` using this pattern, then run `npm run test:typecheck` and `npm test`:

```ts
import { describe, it, expect } from 'vitest';

describe('my feature', () => {
  it('does something basic', () => {
    expect(2 + 2).toBe(4);
  });
});
```
