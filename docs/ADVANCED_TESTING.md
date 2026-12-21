# Advanced Software Verification Report & Presentation Guide

| Field | Value |
| --- | --- |
| **Document Type** | Advanced Verification Report & Final Presentation Guide |
| **Academic Level** | Year 4 Bachelor's — Software Engineering / Computer Science |
| **Project** | `restaurant-crm-prototype` (`Restaurant CRM — POS & Back`) |
| **Last Updated** | `2026-12-20` |
| **Test Suites** | `tests/advanced/financialConservation.property.test.ts`, `tests/advanced/securityAndStorageResilience.test.ts` |
| **Status** | Verified (`npm run test:typecheck`, `npx vitest run tests/advanced`, `npm test`, `npm run build` — all exit `0`) |

---

## 1. Why Advanced Verification Goes Beyond Basic Unit Tests

Standard example-based unit tests verify a handful of hand-picked inputs (for example: *"does a 10% discount on 1,000 сом return 900 сом?"*). While useful, hand-picked tests miss unexpected combinations, rounding drift across repeated mutations, permission inversions introduced during refactors, and malicious or corrupted persisted data.

To demonstrate Year-4 Software Engineering rigor in a final presentation, [`tests/advanced/`](../tests/advanced/) adds **two complementary verification suites** with **zero external testing dependencies**:

| Suite | Verification Technique | Scope Checked | Core Value |
| --- | --- | --- | --- |
| **Suite 1** — [`financialConservation.property.test.ts`](../tests/advanced/financialConservation.property.test.ts) | **Property-Based, Metamorphic & Conservation-Law Testing** | `250` random orders + `150` split/discount trials + `150` TechCard inventory batches (`550` deterministic trials) | Proves algebraic, financial, and mass-balance invariants hold for *arbitrary* valid inputs, not just cherry-picked examples. |
| **Suite 2** — [`securityAndStorageResilience.test.ts`](../tests/advanced/securityAndStorageResilience.test.ts) | **Formal RBAC Lattice Verification, Adversarial Deserialization & Fault Injection** | `7 × 44` route checks + `7 × 15` permission checks (`413` policy states), hostile JSON payloads, `QuotaExceededError`, `50` receipt round-trips | Exhaustively proves least-privilege boundaries, catches prototype-chain deserialization vulnerabilities, and verifies graceful degradation under storage failure. |

---

## 2. Advanced Suite 1 — Property-Based & Conservation-Law Testing

**File:** [`tests/advanced/financialConservation.property.test.ts`](../tests/advanced/financialConservation.property.test.ts)

### 2.1 Deterministic Seeded PRNG (`Mulberry32`)
Instead of `Math.random()`, the suite uses a 32-bit deterministic PRNG (**Mulberry32**) initialized with fixed seeds (`20261220`, `20261221`, `20261222`).

- **Why this matters academically:** Randomized property tests must be **100% reproducible**. If trial #137 ever fails in CI or during a live defense demo, any reviewer gets the exact same counterexample on every machine.

### 2.2 Formal Invariants Verified

1. **Property 1 — Accounting Conservation & Bounds (`250` randomized orders)**
   Generates `0..8` items per order, prices `0..5000`, quantities `0..6`, `0..4` modifiers (including negative deltas `-300..+400`), random active/inactive discount or surcharge rules (`0..150%`), and random `isHouseComp`. For every order:
   - $\text{unitTotal}(i) \ge 0$, $\text{lineTotal}(i) = \text{unitTotal}(i) \times \text{qty}(i) \in \mathbb{Z}_{\text{safe}}$.
   - $\text{subtotal} = \sum_i \text{lineTotal}(i)$, $0 \le \text{discountAmount} \le \text{subtotal}$, $\text{surchargeAmount} \ge 0$.
   - If `isHouseComp`: $\text{finalTotal} = \text{discountAmount} = \text{surchargeAmount} = 0$, while `subtotal` preserves nominal value.
   - Else: $\text{finalTotal} = \max(0, \text{subtotal} - \text{discountAmount} + \text{surchargeAmount})$.

2. **Property 2 — Metamorphic Partition Additivity & Monotonicity (`150` trials)**
   A **metamorphic relation** checks consistency *across related inputs* even without knowing the expected value in advance:
   - **Partition Additivity (Split-Bill Exactness):** Splitting any random multi-item order across arbitrary guest seats `1..4` must satisfy $\sum_{s} \text{subtotal}(\text{items}_s) = \text{subtotal}(\text{allItems})$ with zero rounding drift.
   - **Discount Monotonicity:** For any non-comp order and any $0 \le p_1 \le p_2 \le 100$, increasing an active discount percentage never increases the payable total: $\text{finalTotal}(p_2) \le \text{finalTotal}(p_1)$.

3. **Property 3 — Inventory Mass-Balance, Immutability & Alert Bi-Implication (`150` batches)**
   Samples `1..5` real recipes from `SEED_TECHCARDS` against cloned `SEED_INGREDIENTS` with randomized starting stocks (`0..20`) and reorder thresholds (`1..8`). Asserts:
   - **Mass-Balance Conservation:** $\forall g:\; \text{stock}_{\text{final}}(g) = \text{roundQty}(\text{stock}_{\text{init}}(g) + \sum_{m \in M_g} \Delta q_m)$ with $\text{stock}_{\text{final}}(g) \ge 0$.
   - **Ledger Cost Equivalence:** `result.totalCost` equals both $\sum \text{usageList.totalCost}$ and $\sum \text{movements.totalCost}$.
   - **Pure Immutability:** Serialized input array before the call equals serialized input array after the call (critical for React state safety).
   - **Threshold Alert Bi-Implication ($\iff$):** An ingredient triggers a low-stock alert **if and only if** $\text{stock}_{\text{init}} \ge \text{minStock} \land \text{stock}_{\text{final}} < \text{minStock}$, and never produces duplicate alerts within the same batch.

### 2.3 60-Second Defense Script & Likely Committee Q&A

> **Presentation Script:** *"Instead of testing only three hardcoded bills, Suite 1 uses a deterministic seeded generator (`Mulberry32`) to run 550 randomized trials against our POS pricing and warehouse deduction engines. Rather than asserting one magic answer per trial, it checks mathematical invariants—exact accounting conservation, zero-drift split-bill additivity, discount monotonicity, inventory mass balance, input immutability, and an exact if-and-only-if rule for low-stock alerts."*

- **Q: Why not use a full library like `fast-check`?**
  **A:** Writing a minimal deterministic `Mulberry32` harness kept `package.json` zero-dependency and transparent for inspection, while acknowledging that a production CI pipeline could add `fast-check` for automatic counterexample shrinking.
- **Q: What happens if a trial fails?**
  **A:** Every assertion prints the exact `trial` index and invariant name, and because the PRNG seed is fixed, re-running reproduces the exact failing case deterministically.

---

## 3. Advanced Suite 2 — Formal RBAC Lattice Verification & Adversarial Persistence Fuzzing

**File:** [`tests/advanced/securityAndStorageResilience.test.ts`](../tests/advanced/securityAndStorageResilience.test.ts)

### 3.1 Formal RBAC Lattice & Least-Privilege Proof (`413` Policy States)
Models the system's authorization policy as a finite lattice over:
- 7 roles (`owner`, `admin`, `cashier`, `head_chef`, `waiter`, `bakery_cook`, `loader`)
- 44 `(moduleId, tabId)` navigation endpoints (`7 × 44 = 308` checks)
- 15 granular boolean `StaffPermissions` flags (`7 × 15 = 105` checks)

Total exhaustive state space verified: **`308 + 105 = 413` authorization decisions**, proving:
1. **Top-Element Equivalence & Dominance:** `owner` and `admin` are identical top elements spanning all 44 tabs and 15 permissions; every other role is a **strict subset** ($\subset$) of `owner` in both reachable tabs and permissions (zero privilege inversion).
2. **Strict Least-Privilege Proof for `loader` (`Грузчик`):** Reaches **exactly 1 tab** (`inventory:supply_reports`) and holds **exactly 1 permission** (`canReportSupplyDelivery`).
3. **Deadlock-Free Reachability:** For every role $r$, the landing module and tab returned by `getFirstAllowedModule(r)` / `getFirstAllowedTab(r, ...)` are guaranteed to be permitted by `isModuleAllowed` / `isTabAllowed`.
4. **Separation of Duties:** Non-financial roles (`waiter`, `bakery_cook`, `head_chef`, `loader`) hold zero access to `canViewFinancials`, `canCloseShift`, `canVoidCheck`, or `canManageAccounts`.

### 3.2 Adversarial Deserialization & Real Defect Caught + Fixed

While designing Suite 2, we audited `loadStoredAccounts()` in [`src/utils/posHardware.ts`](../src/utils/posHardware.ts) and uncovered **three real deserialization weaknesses**, which were fixed and locked down by adversarial tests:

| Real Vulnerability Found in Original Code | Risk | Hardening Fix Applied in `src/utils/posHardware.ts` |
| --- | --- | --- |
| Truthy prototype lookup: `ROLE_DEFAULT_PERMISSIONS[m.roleKey]` | Passing `"constructor"`, `"toString"`, `"__proto__"`, or `"valueOf"` as `roleKey` resolves to an inherited `Object.prototype` function/object (truthy!), causing `ROLE_DEFAULT_PERMISSIONS[roleKey]` to corrupt permissions instead of falling back to `'waiter'`. | Replaced with strict own-property check: `typeof rawRole === 'string' && Object.prototype.hasOwnProperty.call(ROLE_DEFAULT_PERMISSIONS, rawRole)`. |
| Unvalidated spread: `{ ...defaults, ...(m.permissions ?? {}) }` | Non-object values (`"invalid"`, `[true]`) or injected unknown keys (`{ isRoot: true, canVoidCheck: "yes" }`) pollute the permissions object and break boolean invariants. | Iterates strictly over known keys of `ROLE_DEFAULT_PERMISSIONS[roleKey]` and accepts values only when `typeof rawPerms[key] === 'boolean'`. |
| Unchecked empty `mapped` array & array entries | `JSON.stringify([null, 42, []])` passed `Array.isArray(parsed)` and returned an empty/broken account list instead of falling back. | Filters `!Array.isArray(item)` and returns `fallback` whenever `mapped.length === 0`. |

### 3.3 Fault Injection (`QuotaExceededError`) & Bijective Receipt Round-Trip
- **Fault Injection:** Simulates a full browser storage quota (`localStorage.setItem` throws `QuotaExceededError`) and verifies all four persistence writers (`saveStoredAccounts`, `saveActiveAccountId`, `saveArchivedReceipts`, `saveHardwareSettings`) degrade gracefully without crashing active POS workflows.
- **Bijective Round-Trip & Determinism (`50` diverse checks):** Generates 50 varied `ClosedCheck` objects (normal, partial split with `previousPaidItems`, `House Comp`, `Foreign Guest` across all 5 currencies `KGS`/`USD`/`EUR`/`KZT`/`RUB`, refunded checks), verifies `saveArchivedReceipts → loadArchivedReceipts` preserves exact JSON structure, confirms both `ru` `ORIGINAL` and `ky` `COPY` outputs contain core check numbers/markers, and verifies `formatReceiptText` is deterministic (calling it twice yields byte-identical text).

### 3.4 Honest Security Boundary (Important for Defense Q&A)

> **Critical honesty note:** Passing Suite 2 proves the **client-side RBAC policy model and storage sanitization layer** are consistent and hardened against malformed browser data. It does **not** make browser-side authentication secure against an attacker with DevTools access. In production, authentication (Argon2/bcrypt PIN hashing), RBAC enforcement, and audit integrity **must** be moved to the backend API and PostgreSQL database.

### 3.5 60-Second Defense Script & Likely Committee Q&A

> **Presentation Script:** *"Suite 2 treats security and browser storage adversarially. First, it exhaustively checks all 413 RBAC policy states to prove strict dominance, deadlock-free landing routes, separation of duties, and exact least-privilege isolation for the temporary `loader` role. Second, it fuzzes account deserialization with prototype keys like `constructor` and `__proto__`, which actually exposed a real prototype-lookup bug in `posHardware.ts` that we fixed. Finally, it injects `QuotaExceededError` failures and runs 50 bijective receipt round-trips to verify resilience."*

- **Q: Is `constructor` really a security issue in plain TypeScript?**
  **A:** Yes. TypeScript types disappear at runtime, so `ROLE_DEFAULT_PERMISSIONS['constructor']` evaluates to `Function Object()`—which is truthy. Using `Object.prototype.hasOwnProperty.call(...)` is standard defensive coding at trust boundaries like `JSON.parse`.
- **Q: What is missing before deploying this to a real restaurant?**
  **A:** Server-side RBAC verification on every REST/WebSocket endpoint, hashed PINs/passwords, HTTP-only session cookies/JWTs, and PostgreSQL ACID row locks.

---

## 4. Running Live During Your Presentation

```bash
npx vitest run tests/advanced   # Run only the two Year-4 advanced suites (~1s)
npm run test:typecheck          # Strict TypeScript check across src/ and tests/
npm test                        # Run all 10 test files (85 tests total)
npm run build                   # Full production build verification
```

### Latest Verified Run (`2026-12-20`)
- `npm run test:typecheck` → **exit `0`**
- `npx vitest run tests/advanced` → **`2 passed (2)`, `6 passed (6)`** in `987ms`
- `npm test` → **`10 passed (10)`, `85 passed (85)`** in `1.33s`
- `npm run build` → **exit `0`** (`1626 modules transformed`, built in `5.94s`)

## Related Documents
- [`./TESTING.md`](./TESTING.md) — Core 8-file / 79-test suite report
- [`../tests/README.md`](../tests/README.md) — Quick-start test guide
- [`./Architecture_Diagrams/README.md`](./Architecture_Diagrams/README.md) — Conceptual, Component, Deployment, Sequence, and DFD diagrams
