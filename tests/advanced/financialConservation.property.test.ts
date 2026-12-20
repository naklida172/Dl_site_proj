import { describe, it, expect } from 'vitest';
import {
  getOrderItemUnitTotal,
  getOrderItemLineTotal,
  calcItemsTotals,
} from '../../src/utils/orderMath';
import { computeIngredientDeductions } from '../../src/utils/inventoryMath';
import { roundQty } from '../../src/utils/dateTime';
import { SEED_DISHES, SEED_INGREDIENTS, SEED_TECHCARDS } from '../../src/data/mockData';
import type { DiscountRule, IngredientStock, OrderItem } from '../../src/types';

/**
 * Deterministic PRNG (Mulberry32).
 * Using a fixed seed guarantees every randomized property trial is 100% reproducible
 * on any machine or during a live capstone defense demo.
 */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function generateRandomOrder(rng: () => number, maxItems = 8, maxSeats = 4): OrderItem[] {
  const count = randInt(rng, 0, maxItems);
  const items: OrderItem[] = [];

  for (let i = 0; i < count; i++) {
    const modCount = randInt(rng, 0, 4);
    const modifiers = Array.from({ length: modCount }, (_, mIdx) => ({
      optionId: `mod-${i}-${mIdx}`,
      name: `Mod ${mIdx + 1}`,
      priceDelta: randInt(rng, -300, 400),
    }));

    items.push({
      id: `oi-${i}`,
      dishId: `dish-${i}`,
      name: { ru: `Блюдо ${i}`, ky: `Тамак ${i}` },
      unitPrice: randInt(rng, 0, 5000),
      qty: randInt(rng, 0, 6),
      guestSeat: randInt(rng, 1, maxSeats),
      course: 1,
      modifiers,
      note: '',
      sentToKitchen: rng() > 0.5,
      stationId: 'hot',
    });
  }

  return items;
}

describe('Advanced Suite 1: Property-Based & Conservation-Law Testing', () => {
  it('Property 1 — holds accounting conservation and boundary invariants across 250 random orders', () => {
    const rng = createRng(20261220);

    for (let trial = 0; trial < 250; trial++) {
      const items = generateRandomOrder(rng);
      const hasRule = rng() > 0.25;
      const rule: DiscountRule | undefined = hasRule
        ? {
            id: `rule-${trial}`,
            name: `Rule ${trial}`,
            kind: rng() > 0.5 ? 'discount' : 'surcharge',
            percent: randInt(rng, 0, 150),
            condition: 'fuzz',
            active: rng() > 0.2,
          }
        : undefined;
      const isHouseComp = rng() > 0.85;

      // Per-item invariants: non-negative safe integers
      let expectedSubtotal = 0;
      for (const item of items) {
        const unit = getOrderItemUnitTotal(item);
        const line = getOrderItemLineTotal(item);
        expect(unit, `trial ${trial}: unit total >= 0`).toBeGreaterThanOrEqual(0);
        expect(Number.isSafeInteger(line), `trial ${trial}: line integer-safe`).toBe(true);
        expect(line, `trial ${trial}: line == unit * qty`).toBe(unit * item.qty);
        expectedSubtotal += line;
      }

      const totals = calcItemsTotals(items, rule, isHouseComp);

      expect(totals.subtotal, `trial ${trial}: subtotal conservation`).toBe(expectedSubtotal);
      expect(totals.discountAmount, `trial ${trial}: 0 <= discount <= subtotal`).toBeGreaterThanOrEqual(0);
      expect(totals.discountAmount, `trial ${trial}: discount <= subtotal`).toBeLessThanOrEqual(
        totals.subtotal
      );
      expect(totals.surchargeAmount, `trial ${trial}: surcharge >= 0`).toBeGreaterThanOrEqual(0);
      expect(totals.finalTotal, `trial ${trial}: final == computed`).toBe(totals.computedTotal);
      expect(totals.finalTotal, `trial ${trial}: final >= 0`).toBeGreaterThanOrEqual(0);

      if (isHouseComp) {
        expect(totals.discountAmount, `trial ${trial}: comp zeroes discount`).toBe(0);
        expect(totals.surchargeAmount, `trial ${trial}: comp zeroes surcharge`).toBe(0);
        expect(totals.finalTotal, `trial ${trial}: comp zeroes payable`).toBe(0);
      } else {
        expect(totals.finalTotal, `trial ${trial}: accounting balance`).toBe(
          Math.max(0, totals.subtotal - totals.discountAmount + totals.surchargeAmount)
        );
      }
    }
  });

  it('Property 2 — satisfies metamorphic partition additivity and discount monotonicity across 150 trials', () => {
    const rng = createRng(20261221);

    for (let trial = 0; trial < 150; trial++) {
      const items = generateRandomOrder(rng, 10, 4);
      const wholeTotals = calcItemsTotals(items);

      // Partition arbitrarily by guestSeat (simulating split-by-guest billing)
      const seats = new Map<number, OrderItem[]>();
      for (const item of items) {
        const bucket = seats.get(item.guestSeat) ?? [];
        bucket.push(item);
        seats.set(item.guestSeat, bucket);
      }

      let partitionSum = 0;
      for (const seatItems of seats.values()) {
        partitionSum += calcItemsTotals(seatItems).subtotal;
      }

      expect(partitionSum, `trial ${trial}: exact zero-drift split sum`).toBe(wholeTotals.subtotal);

      // Monotonicity: raising an active discount % can never increase finalTotal
      const rawA = randInt(rng, 0, 100);
      const rawB = randInt(rng, 0, 100);
      const p1 = Math.min(rawA, rawB);
      const p2 = Math.max(rawA, rawB);

      const rule1: DiscountRule = {
        id: `d1-${trial}`,
        name: 'Low',
        kind: 'discount',
        percent: p1,
        condition: 'mono',
        active: true,
      };
      const rule2: DiscountRule = { ...rule1, id: `d2-${trial}`, percent: p2 };

      const t1 = calcItemsTotals(items, rule1, false);
      const t2 = calcItemsTotals(items, rule2, false);
      expect(t2.finalTotal, `trial ${trial}: discount monotonicity (${p1}% -> ${p2}%)`).toBeLessThanOrEqual(
        t1.finalTotal
      );
    }
  });

  it('Property 3 — guarantees inventory mass-balance, immutability, cost-ledger equivalence, and exact alert iff across 150 batches', () => {
    const rng = createRng(20261222);

    for (let trial = 0; trial < 150; trial++) {
      // Clone seeded ingredients with randomized initial stock and thresholds
      const ingredients: IngredientStock[] = SEED_INGREDIENTS.map((ing) => ({
        ...ing,
        inStock: roundQty(randInt(rng, 0, 200) / 10),
        minStock: roundQty(randInt(rng, 10, 80) / 10),
      }));
      const snapshotBefore = JSON.stringify(ingredients);
      const initialById = new Map(ingredients.map((i) => [i.id, i]));

      // Sample 1..5 real TechCard dishes
      const itemCount = randInt(rng, 1, 5);
      const items: OrderItem[] = Array.from({ length: itemCount }, (_, idx) => {
        const tc = SEED_TECHCARDS[randInt(rng, 0, SEED_TECHCARDS.length - 1)];
        const dish = SEED_DISHES.find((d) => d.id === tc.dishId);
        return {
          id: `batch-${trial}-${idx}`,
          dishId: tc.dishId,
          name: tc.dishName,
          unitPrice: dish?.price ?? tc.sellingPrice,
          qty: randInt(rng, 1, 4),
          guestSeat: 1,
          course: 1,
          modifiers: [],
          note: '',
          sentToKitchen: true,
          stationId: dish?.stationId ?? 'hot',
        };
      });

      const result = computeIngredientDeductions({
        items,
        techCards: SEED_TECHCARDS,
        ingredients,
        docType: 'check_deduction',
        date: '15.12.2026',
        time: '19:00',
        actorName: 'PropertyTest',
        checkNumber: `PT-${trial}`,
      });

      // 1. Pure immutability of input array
      expect(JSON.stringify(ingredients), `trial ${trial}: input array mutated`).toBe(snapshotBefore);

      // 2. Cost-ledger equivalence
      const usageCostSum = result.usageList.reduce((sum, u) => sum + u.totalCost, 0);
      const movementCostSum = result.movements.reduce((sum, m) => sum + m.totalCost, 0);
      expect(result.totalCost, `trial ${trial}: totalCost == sum(usageList)`).toBe(usageCostSum);
      expect(result.totalCost, `trial ${trial}: totalCost == sum(movements)`).toBe(movementCostSum);

      // 3. Per-movement sign and step invariants
      const deltaByIng = new Map<string, number>();
      for (const m of result.movements) {
        expect(m.qtyDelta, `trial ${trial}: qtyDelta <= 0`).toBeLessThanOrEqual(0);
        expect(m.stockAfter, `trial ${trial}: stockAfter == before + delta`).toBe(
          roundQty(m.stockBefore + m.qtyDelta)
        );
        deltaByIng.set(m.ingredientId, roundQty((deltaByIng.get(m.ingredientId) ?? 0) + m.qtyDelta));
      }

      // 4. Mass-balance conservation & exact alert bi-implication (iff)
      const expectedAlertCount = new Set<string>();
      for (const nextIng of result.nextIngredients) {
        const init = initialById.get(nextIng.id)!;
        const netDelta = deltaByIng.get(nextIng.id) ?? 0;

        expect(nextIng.inStock, `trial ${trial}: non-negative stock`).toBeGreaterThanOrEqual(0);
        expect(nextIng.inStock, `trial ${trial}: mass balance for ${nextIng.id}`).toBe(
          roundQty(init.inStock + netDelta)
        );

        if (init.inStock >= init.minStock && nextIng.inStock < init.minStock) {
          expectedAlertCount.add(nextIng.id);
        }
      }

      // Check deduplicated alert count matches exact threshold crossings
      expect(result.lowAlerts.length, `trial ${trial}: exact iff alert count`).toBe(
        expectedAlertCount.size
      );
      const alertTitles = result.lowAlerts.map((a) => (typeof a.title === 'string' ? a.title : a.title.ru));
      expect(new Set(alertTitles).size, `trial ${trial}: alerts deduplicated`).toBe(alertTitles.length);
    }
  });
});
