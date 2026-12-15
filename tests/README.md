# Starter Testing Folder (`tests/`)

Basic, beginner-friendly unit tests for the core utility functions in `src/`.

## Commands

```bash
npm test         # Run all starter tests once
npm run test:watch  # Re-run tests automatically while editing
```

## What Is Tested

| File | Target | What It Checks |
| --- | --- | --- |
| `dateTime.test.ts` | `src/utils/dateTime.ts` | Rounding quantities, ISO/display date conversion, descending date sorting, unique IDs |
| `orderMath.test.ts` | `src/utils/orderMath.ts` | Item unit/line totals with modifiers, discounts, surcharges, inactive rules, and House Comp (`0 сом`) |
| `permissions.test.ts` | `src/utils/permissions.ts` | Role-based module visibility and default landing module lookup |
| `translations.test.ts` | `src/i18n/translations.ts` | Bilingual `ru`/`ky` text lookup (`tx`) and Kyrgyz som formatting (`formatSom`) |

## Writing a New Beginner Test

Create a `*.test.ts` file inside `tests/` using this pattern:

```ts
import { describe, it, expect } from 'vitest';

describe('my feature', () => {
  it('does something basic', () => {
    expect(2 + 2).toBe(4);
  });
});
```
