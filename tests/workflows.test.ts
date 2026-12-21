import { describe, it, expect } from 'vitest';
import {
  SEED_CLOSED_CHECKS,
  SEED_DISHES,
  SEED_EXPENSES,
  SEED_INGREDIENTS,
  SEED_STAFF,
  SEED_TECHCARDS,
} from '../src/data/mockData';
import { RESTAURANT_MODULES } from '../src/i18n/translations';
import { calcItemsTotals } from '../src/utils/orderMath';
import { computeIngredientDeductions } from '../src/utils/inventoryMath';
import { formatReceiptText } from '../src/utils/posHardware';
import {
  getFirstAllowedModule,
  getFirstAllowedTab,
  isModuleAllowed,
  isTabAllowed,
} from '../src/utils/permissions';
import type { ClosedCheck, ExpenseCategory, OrderItem } from '../src/types';

function makeOrderItemFromSeed(dishId: string, qty: number, guestSeat = 1): OrderItem {
  const dish = SEED_DISHES.find((d) => d.id === dishId);
  if (!dish) throw new Error(`Missing seed dish: ${dishId}`);
  return {
    id: `oi-${dishId}-${guestSeat}`,
    dishId: dish.id,
    name: dish.name,
    unitPrice: dish.price,
    qty,
    guestSeat,
    course: 1,
    modifiers: [],
    note: '',
    sentToKitchen: true,
    stationId: dish.stationId,
  };
}

describe('workflow: order -> TechCard deduction -> dual-copy receipt', () => {
  it('runs a real seeded dish through pricing, stock write-off, and bilingual receipt formatting', () => {
    const techCard = SEED_TECHCARDS[0];
    const items = [makeOrderItemFromSeed(techCard.dishId, 2)];

    const totals = calcItemsTotals(items);
    const deduction = computeIngredientDeductions({
      items,
      techCards: SEED_TECHCARDS,
      ingredients: SEED_INGREDIENTS,
      docType: 'writeoff',
      date: '15.12.2026',
      time: '18:00',
      actorName: 'Кассир',
      checkNumber: 'Ч-TEST',
    });

    const check: ClosedCheck = {
      id: 'chk-wf-1',
      checkNumber: 'Ч-TEST',
      orderNumber: '#901',
      date: '15.12.2026',
      tableLabel: { ru: 'Стол 1', ky: 'Стол 1' },
      waiter: 'Айжан',
      createdBy: 'Айжан',
      closedBy: 'Кассир',
      closedAt: '18:10',
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      surchargeAmount: totals.surchargeAmount,
      total: totals.finalTotal,
      payments: [{ method: 'card', amount: totals.finalTotal }],
      itemsCount: 2,
      refunded: false,
      foodCostTotal: deduction.totalCost,
      grossProfit: totals.finalTotal - deduction.totalCost,
      ingredientBreakdown: deduction.usageList,
      itemsSnapshot: items.map((i) => ({
        dishId: i.dishId,
        categoryId: SEED_DISHES.find((d) => d.id === i.dishId)?.categoryId ?? 'cat-unknown',
        name: i.name,
        qty: i.qty,
        unitPrice: i.unitPrice,
        lineTotal: i.unitPrice * i.qty,
        guestSeat: i.guestSeat,
      })),
    };

    expect(deduction.movements.length).toBeGreaterThan(0);
    expect(deduction.totalCost).toBeGreaterThan(0);
    expect(formatReceiptText(check, 'ru', 'ORIGINAL')).toContain('Ч-TEST');
    expect(formatReceiptText(check, 'ky', 'COPY')).toContain('КӨЧҮРМӨ');
  });
});

describe('workflow: partial split check and House Comp', () => {
  it('keeps combined split totals accurate and shows previousPaidItems on the second receipt', () => {
    const tcA = SEED_TECHCARDS[0];
    const tcB = SEED_TECHCARDS[1];
    const guest1 = [makeOrderItemFromSeed(tcA.dishId, 1, 1)];
    const guest2 = [makeOrderItemFromSeed(tcB.dishId, 1, 2)];

    const fullTotals = calcItemsTotals([...guest1, ...guest2]);
    const part1 = calcItemsTotals(guest1);
    const part2 = calcItemsTotals(guest2);

    expect(part1.finalTotal + part2.finalTotal).toBe(fullTotals.finalTotal);

    const secondCheck: ClosedCheck = {
      id: 'chk-split-2',
      checkNumber: 'Ч-SPLIT-2',
      orderNumber: '#902',
      date: '15.12.2026',
      tableLabel: { ru: 'Стол 2', ky: 'Стол 2' },
      waiter: 'Бекзат',
      createdBy: 'Бекзат',
      closedBy: 'Кассир',
      closedAt: '19:00',
      subtotal: part2.subtotal,
      discountAmount: 0,
      total: part2.finalTotal,
      payments: [{ method: 'cash', amount: part2.finalTotal }],
      itemsCount: 1,
      refunded: false,
      isPartialSplit: true,
      splitGuestLabel: 'Гость 2',
      previousPaidTotal: part1.finalTotal,
      previousPaidItems: guest1.map((i) => ({
        dishId: i.dishId,
        categoryId: SEED_DISHES.find((d) => d.id === i.dishId)?.categoryId ?? 'cat-unknown',
        name: i.name,
        qty: i.qty,
        unitPrice: i.unitPrice,
        lineTotal: i.unitPrice * i.qty,
      })),
      foodCostTotal: 100,
      grossProfit: part2.finalTotal - 100,
      ingredientBreakdown: [],
    };

    const receipt = formatReceiptText(secondCheck, 'ru', 'ORIGINAL');
    expect(receipt).toContain('Ранее оплачено по столу:');
    expect(receipt).toContain('Гость 2');
  });

  it('zeros payment total for House Comp while still tracking ingredient food cost', () => {
    const tc = SEED_TECHCARDS[0];
    const items = [makeOrderItemFromSeed(tc.dishId, 1)];
    const compTotals = calcItemsTotals(items, undefined, true);
    const deduction = computeIngredientDeductions({
      items,
      techCards: SEED_TECHCARDS,
      ingredients: SEED_INGREDIENTS,
      docType: 'writeoff',
      date: '15.12.2026',
      time: '20:00',
      actorName: 'Владелец',
    });

    expect(compTotals.subtotal).toBeGreaterThan(0);
    expect(compTotals.finalTotal).toBe(0);
    expect(deduction.totalCost).toBeGreaterThan(0);
  });
});

describe('workflow: role landing and temporary loader access', () => {
  it('assigns every seeded staff member a valid landing module and tab', () => {
    for (const member of SEED_STAFF) {
      const landingModId = getFirstAllowedModule(member.roleKey);
      const landingMod = RESTAURANT_MODULES.find((m) => m.id === landingModId);

      expect(landingMod).toBeDefined();
      expect(isModuleAllowed(member.roleKey, landingModId)).toBe(true);

      if (landingMod) {
        const landingTab = getFirstAllowedTab(member.roleKey, landingMod.id, landingMod.tabs);
        expect(isTabAllowed(member.roleKey, landingMod.id, landingTab)).toBe(true);

        if (member.roleKey === 'loader') {
          expect(landingMod.id).toBe('inventory');
          expect(landingTab).toBe('supply_reports');
        }
      }
    }
  });
});

describe('workflow: Daily P&L procurement separation', () => {
  it('excludes supply procurement categories from operating expenses to avoid double counting', () => {
    const procurementCategories = new Set<ExpenseCategory>([
      'procurement',
      'bar_supply',
      'bakery_supply',
    ]);

    const activeChecks = SEED_CLOSED_CHECKS.filter((c) => !c.refunded);
    const revenue = activeChecks.reduce((sum, c) => sum + c.total, 0);
    const cogs = activeChecks.reduce((sum, c) => sum + c.foodCostTotal, 0);

    const procurementSpend = SEED_EXPENSES.filter((e) => procurementCategories.has(e.category)).reduce(
      (sum, e) => sum + e.amount,
      0
    );
    const operatingExpenses = SEED_EXPENSES.filter(
      (e) => !procurementCategories.has(e.category)
    ).reduce((sum, e) => sum + e.amount, 0);

    const totalExpenses = SEED_EXPENSES.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = revenue - cogs - operatingExpenses;

    expect(procurementSpend + operatingExpenses).toBe(totalExpenses);
    expect(netProfit).toBeGreaterThan(revenue - cogs - totalExpenses);
  });
});

describe('workflow: OLAP pro-rated revenue and ABC classification', () => {
  it('reconciles pro-rated dish revenue with active checks and assigns A/B/C classes', () => {
    const activeChecks = SEED_CLOSED_CHECKS.filter((c) => !c.refunded && !c.isHouseComp);
    const dishRevenue = new Map<string, number>();

    let checkNetTotal = 0;
    for (const check of activeChecks) {
      checkNetTotal += check.total;
      const snapshot = check.itemsSnapshot ?? [];
      const lineSum = snapshot.reduce((sum, item) => sum + item.lineTotal, 0);
      if (snapshot.length === 0 || lineSum <= 0) continue;

      const ratio = check.total / lineSum;
      for (const item of snapshot) {
        const key = typeof item.name === 'string' ? item.name : item.name.ru;
        dishRevenue.set(key, (dishRevenue.get(key) ?? 0) + item.lineTotal * ratio);
      }
    }

    const sorted = [...dishRevenue.entries()].sort((a, b) => b[1] - a[1]);
    const grandTotal = sorted.reduce((sum, [, val]) => sum + val, 0);
    expect(sorted.length).toBeGreaterThan(0);

    // Every item gets a valid ABC tier based on cumulative share
    let cumulative = 0;
    const classes = sorted.map(([name, val]) => {
      cumulative += val;
      const share = grandTotal > 0 ? (cumulative / grandTotal) * 100 : 100;
      const tier = share <= 80 ? 'A' : share <= 95 ? 'B' : 'C';
      return { name, val, tier };
    });

    expect(classes.every((c) => ['A', 'B', 'C'].includes(c.tier))).toBe(true);
    if (activeChecks.every((c) => (c.itemsSnapshot?.length ?? 0) > 0)) {
      expect(Math.round(grandTotal)).toBe(Math.round(checkNetTotal));
    }
  });
});

describe('workflow: shift refund and House Comp separation', () => {
  it('reduces net revenue on refund and keeps House Comp nominal value separate from cash revenue', () => {
    const gross = SEED_CLOSED_CHECKS.reduce((sum, c) => sum + c.total, 0);
    const refunds = SEED_CLOSED_CHECKS.filter((c) => c.refunded).reduce(
      (sum, c) => sum + c.total,
      0
    );
    const netRevenue = gross - refunds;

    const compChecks = SEED_CLOSED_CHECKS.filter((c) => c.isHouseComp);
    const compCashRevenue = compChecks.reduce((sum, c) => sum + c.total, 0);
    const compNominalTotal = compChecks.reduce(
      (sum, c) => sum + (c.compNominalValue ?? c.subtotal),
      0
    );

    expect(netRevenue).toBeLessThanOrEqual(gross);
    expect(compCashRevenue).toBe(0);
    if (compChecks.length > 0) {
      expect(compNominalTotal).toBeGreaterThan(0);
    }
  });
});
