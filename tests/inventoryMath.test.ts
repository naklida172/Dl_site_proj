import { describe, it, expect } from 'vitest';
import { computeIngredientDeductions } from '../src/utils/inventoryMath';
import type { IngredientStock, OrderItem, TechCard } from '../src/types';

function makeIngredient(
  id: string,
  inStock: number,
  minStock: number,
  costPerUnit: number,
  nameRu = id
): IngredientStock {
  return {
    id,
    code: id.toUpperCase(),
    name: { ru: nameRu, ky: nameRu },
    warehouse: { ru: 'Кухня', ky: 'Ашкана' },
    warehouseId: 'kitchen',
    unit: 'кг',
    inStock,
    minStock,
    costPerUnit,
  };
}

function makeTechCard(dishId: string, parts: { ingredientId: string; grossQty: number }[]): TechCard {
  return {
    id: `tc-${dishId}`,
    dishId,
    dishName: { ru: dishId, ky: dishId },
    outputWeight: '350 г',
    sellingPrice: 400,
    ingredients: parts.map((p) => ({
      ingredientId: p.ingredientId,
      name: { ru: p.ingredientId, ky: p.ingredientId },
      unit: 'кг',
      grossQty: p.grossQty,
      netQty: p.grossQty * 0.9,
      costPerUnit: 0,
    })),
  };
}

function makeOrderItem(dishId: string, qty: number): OrderItem {
  return {
    id: `oi-${dishId}-${qty}`,
    dishId,
    name: { ru: `Блюдо ${dishId}`, ky: `Тамак ${dishId}` },
    unitPrice: 400,
    qty,
    guestSeat: 1,
    course: 1,
    modifiers: [],
    note: '',
    sentToKitchen: true,
    stationId: 'hot',
  };
}

describe('basic TechCard deductions', () => {
  it('deducts grossQty * item.qty and records movements without mutating input array', () => {
    const ingredients = [makeIngredient('meat', 10, 2, 600, 'Говядина')];
    const techCards = [makeTechCard('plov', [{ ingredientId: 'meat', grossQty: 0.25 }])];
    const items = [makeOrderItem('plov', 2)];

    const result = computeIngredientDeductions({
      items,
      techCards,
      ingredients,
      docType: 'writeoff',
      date: '15.12.2026',
      time: '14:30',
      actorName: 'Кассир',
      checkNumber: 'Ч-001',
    });

    // Original input must stay untouched
    expect(ingredients[0].inStock).toBe(10);

    // Output stock and cost
    expect(result.nextIngredients[0].inStock).toBe(9.5);
    expect(result.totalCost).toBe(300);
    expect(result.usageList).toHaveLength(1);
    expect(result.usageList[0]).toMatchObject({
      ingredientId: 'meat',
      qtyUsed: 0.5,
      totalCost: 300,
      stockAfter: 9.5,
    });

    expect(result.movements).toHaveLength(1);
    expect(result.movements[0]).toMatchObject({
      direction: 'out',
      type: 'writeoff',
      stockBefore: 10,
      stockAfter: 9.5,
      qtyDelta: -0.5,
      checkNumber: 'Ч-001',
      actorName: 'Кассир',
    });
    expect(result.lowAlerts).toHaveLength(0);
  });
});

describe('shared ingredients and edge cases', () => {
  it('accumulates deductions when two dishes share the same ingredient', () => {
    const ingredients = [makeIngredient('rice', 5, 1, 200, 'Рис')];
    const techCards = [
      makeTechCard('plov', [{ ingredientId: 'rice', grossQty: 0.3 }]),
      makeTechCard('shavla', [{ ingredientId: 'rice', grossQty: 0.2 }]),
    ];
    const items = [makeOrderItem('plov', 2), makeOrderItem('shavla', 3)];

    const result = computeIngredientDeductions({
      items,
      techCards,
      ingredients,
      docType: 'writeoff',
      date: '15.12.2026',
      time: '15:00',
      actorName: 'Повар',
    });

    expect(result.nextIngredients[0].inStock).toBe(3.8);
    expect(result.totalCost).toBe(240);
    expect(result.movements).toHaveLength(2);
  });

  it('clamps remaining stock at zero instead of going negative', () => {
    const ingredients = [makeIngredient('oil', 0.2, 1, 250, 'Масло')];
    const techCards = [makeTechCard('fries', [{ ingredientId: 'oil', grossQty: 0.5 }])];

    const result = computeIngredientDeductions({
      items: [makeOrderItem('fries', 1)],
      techCards,
      ingredients,
      docType: 'writeoff',
      date: '15.12.2026',
      time: '16:00',
      actorName: 'Повар',
    });

    expect(result.nextIngredients[0].inStock).toBe(0);
    expect(result.movements[0].stockBefore).toBe(0.2);
    expect(result.movements[0].stockAfter).toBe(0);
    expect(result.movements[0].qtyDelta).toBe(-0.2);
  });

  it('skips dishes without a TechCard or with zero quantity safely', () => {
    const ingredients = [makeIngredient('flour', 10, 2, 80, 'Мука')];
    const techCards = [makeTechCard('bread', [{ ingredientId: 'flour', grossQty: 0.5 }])];

    const result = computeIngredientDeductions({
      items: [makeOrderItem('unknown-dish', 3), makeOrderItem('bread', 0)],
      techCards,
      ingredients,
      docType: 'writeoff',
      date: '15.12.2026',
      time: '16:15',
      actorName: 'Повар',
    });

    expect(result.nextIngredients[0].inStock).toBe(10);
    expect(result.movements).toHaveLength(0);
    expect(result.totalCost).toBe(0);
  });

  it('skips missing ingredient IDs safely and preserves custom movement notes and warehouses', () => {
    const barIng: IngredientStock = {
      ...makeIngredient('mint', 4, 1, 300, 'Мята'),
      warehouseId: 'bar',
    };
    const techCards = [
      makeTechCard('mojito', [
        { ingredientId: 'mint', grossQty: 0.1 },
        { ingredientId: 'deleted-item', grossQty: 0.5 },
      ]),
    ];

    const customNote = { ru: 'Особое списание', ky: 'Атайын чыгыш' };
    const result = computeIngredientDeductions({
      items: [makeOrderItem('mojito', 2)],
      techCards,
      ingredients: [barIng],
      docType: 'writeoff',
      date: '15.12.2026',
      time: '16:40',
      actorName: 'Бармен',
      note: customNote,
    });

    expect(result.movements).toHaveLength(1);
    expect(result.movements[0].warehouseId).toBe('bar');
    expect(result.movements[0].note).toEqual(customNote);
    expect(result.usageList[0].warehouseId).toBe('bar');

    const noNoteResult = computeIngredientDeductions({
      items: [makeOrderItem('mojito', 1)],
      techCards,
      ingredients: [barIng],
      docType: 'writeoff',
      date: '15.12.2026',
      time: '16:45',
      actorName: 'Бармен',
    });
    expect(noNoteResult.movements[0].note).toBeUndefined();
  });
});

describe('low-stock alert generation', () => {
  it('fires exactly one alert when stock crosses below minStock even across multiple dishes', () => {
    const ingredients = [makeIngredient('flour', 2.5, 2, 100, 'Мука')];
    const techCards = [
      makeTechCard('samsa', [{ ingredientId: 'flour', grossQty: 0.6 }]),
      makeTechCard('naan', [{ ingredientId: 'flour', grossQty: 0.5 }]),
    ];

    const result = computeIngredientDeductions({
      items: [makeOrderItem('samsa', 1), makeOrderItem('naan', 1)],
      techCards,
      ingredients,
      docType: 'writeoff',
      date: '15.12.2026',
      time: '17:00',
      actorName: 'Пекарь',
    });

    expect(result.nextIngredients[0].inStock).toBe(1.4);
    expect(result.lowAlerts).toHaveLength(1);
    expect(result.lowAlerts[0].read).toBe(false);
    expect(result.lowAlerts[0].title).toMatchObject({
      ru: expect.stringContaining('Мука'),
      ky: expect.stringContaining('Мука'),
    });
  });

  it('does not re-fire an alert when stock was already below minStock', () => {
    const ingredients = [makeIngredient('flour', 1.5, 2, 100, 'Мука')];
    const techCards = [makeTechCard('naan', [{ ingredientId: 'flour', grossQty: 0.5 }])];

    const result = computeIngredientDeductions({
      items: [makeOrderItem('naan', 1)],
      techCards,
      ingredients,
      docType: 'writeoff',
      date: '15.12.2026',
      time: '17:30',
      actorName: 'Пекарь',
    });

    expect(result.nextIngredients[0].inStock).toBe(1);
    expect(result.lowAlerts).toHaveLength(0);
  });
});
