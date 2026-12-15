import { describe, it, expect } from 'vitest';
import {
  getOrderItemUnitTotal,
  getOrderItemLineTotal,
  calcItemsTotals,
} from '../src/utils/orderMath';
import type { DiscountRule, OrderItem } from '../src/types';

const makeItem = (unitPrice: number, qty: number, extraDelta = 0): OrderItem => ({
  id: 'oi-test',
  dishId: 'd-test',
  name: { ru: 'Тест блюдо', ky: 'Сыноо тамак' },
  unitPrice,
  qty,
  guestSeat: 1,
  course: 1,
  modifiers: extraDelta
    ? [{ optionId: 'mod-1', name: 'Добавка', priceDelta: extraDelta }]
    : [],
  note: '',
  sentToKitchen: false,
  stationId: 'hot',
});

describe('order math helpers', () => {
  it('computes unit total and line total including modifiers', () => {
    const item = makeItem(400, 2, 50);
    expect(getOrderItemUnitTotal(item)).toBe(450);
    expect(getOrderItemLineTotal(item)).toBe(900);
  });

  it('calculates plain subtotal when no discount or surcharge is active', () => {
    const totals = calcItemsTotals([makeItem(500, 2)]);
    expect(totals).toEqual({
      subtotal: 1000,
      discountAmount: 0,
      surchargeAmount: 0,
      computedTotal: 1000,
      finalTotal: 1000,
    });
  });

  it('applies active percentage discounts and surcharges accurately', () => {
    const discount: DiscountRule = {
      id: 'disc-1',
      name: 'VIP 10%',
      kind: 'discount',
      percent: 10,
      condition: 'VIP',
      active: true,
    };
    const surcharge: DiscountRule = {
      id: 'sur-1',
      name: 'Service 15%',
      kind: 'surcharge',
      percent: 15,
      condition: 'Banquet',
      active: true,
    };

    expect(calcItemsTotals([makeItem(1000, 1)], discount)).toMatchObject({
      subtotal: 1000,
      discountAmount: 100,
      surchargeAmount: 0,
      finalTotal: 900,
    });

    expect(calcItemsTotals([makeItem(1000, 1)], surcharge)).toMatchObject({
      subtotal: 1000,
      discountAmount: 0,
      surchargeAmount: 150,
      finalTotal: 1150,
    });
  });

  it('ignores inactive rules and zeros out House Comp checks', () => {
    const inactiveRule: DiscountRule = {
      id: 'disc-off',
      name: 'Inactive',
      kind: 'discount',
      percent: 50,
      condition: 'None',
      active: false,
    };

    expect(calcItemsTotals([makeItem(600, 1)], inactiveRule).finalTotal).toBe(600);
    expect(calcItemsTotals([makeItem(600, 2)], undefined, true)).toEqual({
      subtotal: 1200,
      discountAmount: 0,
      surchargeAmount: 0,
      computedTotal: 0,
      finalTotal: 0,
    });
  });
});
