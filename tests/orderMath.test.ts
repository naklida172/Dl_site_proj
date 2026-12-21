import { describe, it, expect } from 'vitest';
import {
  getOrderItemUnitTotal,
  getOrderItemLineTotal,
  calcItemsTotals,
} from '../src/utils/orderMath';
import type { DiscountRule, OrderItem } from '../src/types';

function makeItem(
  unitPrice: number,
  qty: number,
  modifierDeltas: number[] = [],
  guestSeat = 1
): OrderItem {
  return {
    id: `oi-${unitPrice}-${qty}-${guestSeat}`,
    dishId: 'd-test',
    name: { ru: 'Тест блюдо', ky: 'Сыноо тамак' },
    unitPrice,
    qty,
    guestSeat,
    course: 1,
    modifiers: modifierDeltas.map((priceDelta, idx) => ({
      optionId: `mod-${idx}`,
      name: `Добавка ${idx + 1}`,
      priceDelta,
    })),
    note: '',
    sentToKitchen: false,
    stationId: 'hot',
  };
}

function makeRule(kind: 'discount' | 'surcharge', percent: number, active = true): DiscountRule {
  return {
    id: `rule-${kind}-${percent}-${active}`,
    name: `${kind} ${percent}%`,
    kind,
    percent,
    condition: 'Test rule',
    active,
  };
}

describe('item unit and line totals', () => {
  it('returns plain unit and line totals when there are no modifiers', () => {
    const item = makeItem(350, 3);
    expect(getOrderItemUnitTotal(item)).toBe(350);
    expect(getOrderItemLineTotal(item)).toBe(1050);
  });

  it('adds single and multiple modifiers to the unit price before multiplying by qty', () => {
    expect(getOrderItemUnitTotal(makeItem(400, 2, [50]))).toBe(450);
    expect(getOrderItemLineTotal(makeItem(400, 2, [50]))).toBe(900);

    expect(getOrderItemUnitTotal(makeItem(400, 2, [50, 30, 20]))).toBe(500);
    expect(getOrderItemLineTotal(makeItem(400, 2, [50, 30, 20]))).toBe(1000);
  });

  it('returns 0 line total when quantity is zero', () => {
    const item = makeItem(500, 0, [50]);
    expect(getOrderItemUnitTotal(item)).toBe(550);
    expect(getOrderItemLineTotal(item)).toBe(0);
  });

  it('clamps unit total at zero if negative modifiers exceed base price', () => {
    const item = makeItem(200, 2, [-350]);
    expect(getOrderItemUnitTotal(item)).toBe(0);
    expect(getOrderItemLineTotal(item)).toBe(0);
  });
});

describe('check totals with discounts and surcharges', () => {
  it('returns zeros for an empty order', () => {
    expect(calcItemsTotals([])).toEqual({
      subtotal: 0,
      discountAmount: 0,
      surchargeAmount: 0,
      computedTotal: 0,
      finalTotal: 0,
    });
  });

  it('sums multiple items with different prices and modifiers', () => {
    const items = [makeItem(500, 2), makeItem(250, 1, [50])];
    expect(calcItemsTotals(items)).toEqual({
      subtotal: 1300,
      discountAmount: 0,
      surchargeAmount: 0,
      computedTotal: 1300,
      finalTotal: 1300,
    });
  });

  it('applies active percentage discounts and surcharges accurately', () => {
    const vipDiscount = makeRule('discount', 10);
    const serviceSurcharge = makeRule('surcharge', 15);

    expect(calcItemsTotals([makeItem(1000, 1)], vipDiscount)).toMatchObject({
      subtotal: 1000,
      discountAmount: 100,
      surchargeAmount: 0,
      computedTotal: 900,
      finalTotal: 900,
    });

    expect(calcItemsTotals([makeItem(1000, 1)], serviceSurcharge)).toMatchObject({
      subtotal: 1000,
      discountAmount: 0,
      surchargeAmount: 150,
      computedTotal: 1150,
      finalTotal: 1150,
    });
  });

  it('rounds fractional discount amounts to whole soms', () => {
    const totals = calcItemsTotals([makeItem(333, 1)], makeRule('discount', 10));
    expect(totals.discountAmount).toBe(33);
    expect(totals.finalTotal).toBe(300);
  });

  it('ignores inactive discount and surcharge rules', () => {
    const offDiscount = makeRule('discount', 50, false);
    const offSurcharge = makeRule('surcharge', 20, false);

    expect(calcItemsTotals([makeItem(600, 1)], offDiscount).finalTotal).toBe(600);
    expect(calcItemsTotals([makeItem(600, 1)], offSurcharge).finalTotal).toBe(600);
  });

  it('clamps discounts above 100% and ignores zero or negative percentages', () => {
    const overDiscount = makeRule('discount', 150, true);
    expect(calcItemsTotals([makeItem(500, 1)], overDiscount)).toMatchObject({
      subtotal: 500,
      discountAmount: 500,
      finalTotal: 0,
    });

    const zeroRule = makeRule('discount', 0, true);
    const negativeRule = makeRule('surcharge', -10, true);
    expect(calcItemsTotals([makeItem(500, 1)], zeroRule).discountAmount).toBe(0);
    expect(calcItemsTotals([makeItem(500, 1)], negativeRule).surchargeAmount).toBe(0);
  });
});

describe('House Comp and partial split checks', () => {
  it('keeps nominal subtotal on House Comp checks while zeroing the payable total', () => {
    const totals = calcItemsTotals([makeItem(600, 2)], makeRule('discount', 10), true);
    expect(totals).toEqual({
      subtotal: 1200,
      discountAmount: 0,
      surchargeAmount: 0,
      computedTotal: 0,
      finalTotal: 0,
    });
  });

  it('preserves full subtotal when splitting a multi-guest order into partial checks', () => {
    const fullOrder = [
      makeItem(400, 1, [50], 1),
      makeItem(250, 2, [], 1),
      makeItem(700, 1, [], 2),
      makeItem(150, 2, [], 2),
    ];
    const guest1 = fullOrder.filter((i) => i.guestSeat === 1);
    const guest2 = fullOrder.filter((i) => i.guestSeat === 2);

    const fullTotal = calcItemsTotals(fullOrder).subtotal;
    const splitSum = calcItemsTotals(guest1).subtotal + calcItemsTotals(guest2).subtotal;

    expect(splitSum).toBe(fullTotal);
    expect(fullTotal).toBe(1950);
  });
});
