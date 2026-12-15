import { DiscountRule, OrderItem } from '../types';

export interface ItemsTotals {
  subtotal: number;
  discountAmount: number;
  surchargeAmount: number;
  computedTotal: number;
  finalTotal: number;
}

export function getOrderItemUnitTotal(item: OrderItem): number {
  const modSum = item.modifiers.reduce((sum, mod) => sum + mod.priceDelta, 0);
  return Math.max(0, item.unitPrice + modSum);
}

export function getOrderItemLineTotal(item: OrderItem): number {
  return getOrderItemUnitTotal(item) * item.qty;
}

export function calcItemsTotals(
  items: OrderItem[],
  discountRule?: DiscountRule,
  isHouseComp = false
): ItemsTotals {
  const subtotal = items.reduce((sum, item) => sum + getOrderItemLineTotal(item), 0);

  if (isHouseComp) {
    return {
      subtotal,
      discountAmount: 0,
      surchargeAmount: 0,
      computedTotal: 0,
      finalTotal: 0,
    };
  }

  const activeRule = discountRule && discountRule.active ? discountRule : undefined;
  let discountAmount = 0;
  let surchargeAmount = 0;

  if (activeRule && activeRule.percent > 0) {
    const rawDelta = Math.round((subtotal * activeRule.percent) / 100);
    if (activeRule.kind === 'discount') {
      discountAmount = Math.min(subtotal, Math.max(0, rawDelta));
    } else {
      surchargeAmount = Math.max(0, rawDelta);
    }
  }

  const computedTotal = Math.max(0, subtotal - discountAmount + surchargeAmount);
  return {
    subtotal,
    discountAmount,
    surchargeAmount,
    computedTotal,
    finalTotal: computedTotal,
  };
}
