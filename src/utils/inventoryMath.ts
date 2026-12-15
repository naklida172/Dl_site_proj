import {
  CheckIngredientUsage,
  IngredientStock,
  LText,
  OrderItem,
  RestaurantAlert,
  StockDocType,
  StockMovement,
  TechCard,
} from '../types';
import { nextId, roundQty } from './dateTime';

export interface DeductionInput {
  items: OrderItem[];
  techCards: TechCard[];
  ingredients: IngredientStock[];
  docType: StockDocType;
  date: string;
  time: string;
  actorName: string;
  checkNumber?: string;
  note?: LText;
}

export interface DeductionResult {
  nextIngredients: IngredientStock[];
  usageList: CheckIngredientUsage[];
  movements: StockMovement[];
  totalCost: number;
  lowAlerts: RestaurantAlert[];
}

export function computeIngredientDeductions({
  items,
  techCards,
  ingredients,
  docType,
  date,
  time,
  actorName,
  checkNumber,
  note,
}: DeductionInput): DeductionResult {
  const ingMap = new Map<string, IngredientStock>(
    ingredients.map((ing) => [ing.id, { ...ing }])
  );
  const usageList: CheckIngredientUsage[] = [];
  const movements: StockMovement[] = [];
  const lowAlerts: RestaurantAlert[] = [];
  const alertedIds = new Set<string>();
  let totalCost = 0;

  items.forEach((item) => {
    const tc = techCards.find((t) => t.dishId === item.dishId);
    if (!tc) return;

    tc.ingredients.forEach((tcIng) => {
      const current = ingMap.get(tcIng.ingredientId);
      if (!current) return;

      const qtyUsed = roundQty(tcIng.grossQty * item.qty);
      if (qtyUsed <= 0) return;

      const before = roundQty(current.inStock);
      const after = Math.max(0, roundQty(before - qtyUsed));
      const actualDelta = roundQty(after - before); // <= 0
      const lineCost = Math.round(qtyUsed * current.costPerUnit);
      totalCost += lineCost;

      current.inStock = after;

      usageList.push({
        ingredientId: current.id,
        name: current.name,
        warehouseId: current.warehouseId,
        qtyUsed,
        unit: current.unit,
        unitCost: current.costPerUnit,
        totalCost: lineCost,
        stockAfter: after,
        dishName: item.name,
      });

      movements.push({
        id: nextId('sm'),
        date,
        time,
        direction: 'out',
        type: docType,
        ingredientId: current.id,
        ingredientName: current.name,
        warehouseId: current.warehouseId,
        qtyDelta: actualDelta,
        unit: current.unit,
        unitCost: current.costPerUnit,
        totalCost: lineCost,
        stockBefore: before,
        stockAfter: after,
        checkNumber,
        dishName: item.name,
        actorName,
        note: note ?? (checkNumber ? { ru: `Списание по чеку ${checkNumber}`, ky: `${checkNumber} чек боюнча чыгыш` } : undefined),
      });

      if (before >= current.minStock && after < current.minStock && !alertedIds.has(current.id)) {
        alertedIds.add(current.id);
        lowAlerts.push({
          id: nextId('al'),
          source: { ru: 'Склад', ky: 'Кампа' },
          title: {
            ru: `Низкий остаток: ${typeof current.name === 'string' ? current.name : current.name.ru} (${after} < ${current.minStock})`,
            ky: `Аз калдык: ${typeof current.name === 'string' ? current.name : current.name.ky} (${after} < ${current.minStock})`,
          },
          time,
          read: false,
        });
      }
    });
  });

  const nextIngredients = ingredients.map((orig) => ingMap.get(orig.id) ?? orig);

  return {
    nextIngredients,
    usageList,
    movements,
    totalCost,
    lowAlerts,
  };
}
