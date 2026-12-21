import { describe, it, expect } from 'vitest';
import {
  SEED_TABLES,
  SEED_RESERVATIONS,
  SEED_CATEGORIES,
  SEED_MODIFIER_GROUPS,
  SEED_DISHES,
  SEED_COMBOS,
  SEED_PRICE_SCHEDULES,
  SEED_ORDERS,
  SEED_CLOSED_CHECKS,
  SEED_KITCHEN_TICKETS,
  SEED_PRINT_STATIONS,
  SEED_DELIVERY_ORDERS,
  SEED_COURIERS,
  SEED_DELIVERY_ZONES,
  SEED_INGREDIENTS,
  SEED_TECHCARDS,
  SEED_STOCK_DOCS,
  SEED_STOCK_MOVEMENTS,
  SEED_SUPPLIERS,
  SEED_SUPPLY_REPORTS,
  SEED_GUESTS,
  SEED_DISCOUNTS,
  SEED_REVIEWS,
  SEED_SHIFT,
  SEED_CASH_OPS,
  SEED_STAFF,
  SEED_WEEKLY_SHIFTS,
  SEED_STAFF_ABSENCES,
  SEED_SHIFT_CHATS,
  SEED_GUEST_INBOX,
  SEED_ALERTS,
  SEED_SEGMENTS,
  SEED_CAMPAIGNS,
  SEED_BANQUETS,
  SEED_CHECKLISTS,
  SEED_SHIFT_TASKS,
  SEED_REST_EVENTS,
  SEED_AUTO_RULES,
  SEED_REST_INTEGRATIONS,
  SEED_SOPS,
  SEED_EXPENSES,
  SEED_AUDIT_EVENTS,
} from '../src/data/mockData';
import { ROLE_DEFAULT_PERMISSIONS } from '../src/utils/posHardware';
import { tx } from '../src/i18n/translations';

describe('seed data integrity: floor and reservations', () => {
  it('has unique table IDs and valid order/reservation links', () => {
    const tableIds = new Set(SEED_TABLES.map((t) => t.id));
    expect(tableIds.size).toBe(SEED_TABLES.length);

    const orderIds = new Set(SEED_ORDERS.map((o) => o.id));
    for (const table of SEED_TABLES) {
      if (table.activeOrderId) {
        expect(orderIds.has(table.activeOrderId)).toBe(true);
      }
    }

    for (const res of SEED_RESERVATIONS) {
      expect(tableIds.has(res.tableId)).toBe(true);
      expect(res.guestsCount).toBeGreaterThan(0);
    }
  });
});

describe('seed data integrity: menu, modifiers, combos, and pricing', () => {
  it('links every dish to a valid category, print station, and modifier groups', () => {
    const catIds = new Set(SEED_CATEGORIES.map((c) => c.id));
    const stationIds = new Set(SEED_PRINT_STATIONS.map((s) => s.id));
    const modGroupIds = new Set(SEED_MODIFIER_GROUPS.map((g) => g.id));

    expect(SEED_DISHES.length).toBeGreaterThan(0);
    for (const dish of SEED_DISHES) {
      expect(catIds.has(dish.categoryId)).toBe(true);
      expect(stationIds.has(dish.stationId)).toBe(true);
      expect(dish.price).toBeGreaterThan(0);
      expect(tx(dish.name, 'ru').trim().length).toBeGreaterThan(0);
      expect(tx(dish.name, 'ky').trim().length).toBeGreaterThan(0);
      for (const mgId of dish.modifierGroupIds) {
        expect(modGroupIds.has(mgId)).toBe(true);
      }
    }
  });

  it('has populated combos and price schedules with valid dish links', () => {
    const dishIds = new Set(SEED_DISHES.map((d) => d.id));
    expect(new Set(SEED_DISHES.map((d) => d.id)).size).toBe(SEED_DISHES.length);
    for (const dish of SEED_DISHES) {
      if (dish.remainingLimit !== undefined) {
        expect(dish.remainingLimit).toBeGreaterThanOrEqual(0);
      }
    }

    expect(SEED_COMBOS.length).toBeGreaterThan(0);
    for (const combo of SEED_COMBOS) {
      expect(combo.price).toBeGreaterThan(0);
      expect(combo.dishIds.length).toBeGreaterThan(0);
      for (const dishId of combo.dishIds) {
        expect(dishIds.has(dishId)).toBe(true);
      }
    }
    expect(SEED_PRICE_SCHEDULES.length).toBeGreaterThan(0);
  });
});

describe('seed data integrity: orders, closed checks, and kitchen KDS', () => {
  it('references real dishes in active orders and real stations in KDS tickets', () => {
    const dishIds = new Set(SEED_DISHES.map((d) => d.id));
    const stationIds = new Set(SEED_PRINT_STATIONS.map((s) => s.id));

    for (const order of SEED_ORDERS) {
      for (const item of order.items) {
        expect(dishIds.has(item.dishId)).toBe(true);
        expect(item.qty).toBeGreaterThan(0);
      }
    }

    for (const ticket of SEED_KITCHEN_TICKETS) {
      expect(stationIds.has(ticket.stationId)).toBe(true);
      expect(ticket.items.length).toBeGreaterThan(0);
    }
  });

  it('keeps payment totals matching check totals on non-comp closed checks', () => {
    for (const check of SEED_CLOSED_CHECKS) {
      const paidSum = check.payments.reduce((sum, p) => sum + p.amount, 0);
      if (check.isHouseComp) {
        expect(check.total).toBe(0);
      } else {
        expect(paidSum).toBe(check.total);
      }
    }
  });
});

describe('seed data integrity: inventory, tech cards, suppliers, and supply reports', () => {
  it('links every tech card to a valid dish and existing ingredients', () => {
    const dishIds = new Set(SEED_DISHES.map((d) => d.id));
    const ingIds = new Set(SEED_INGREDIENTS.map((i) => i.id));

    for (const tc of SEED_TECHCARDS) {
      expect(dishIds.has(tc.dishId)).toBe(true);
      expect(tc.ingredients.length).toBeGreaterThan(0);
      for (const part of tc.ingredients) {
        expect(ingIds.has(part.ingredientId)).toBe(true);
        expect(part.grossQty).toBeGreaterThan(0);
        expect(part.netQty).toBeGreaterThan(0);
      }
    }
  });

  it('has populated stock docs, movements, suppliers, and loader supply reports', () => {
    const ingIds = new Set(SEED_INGREDIENTS.map((i) => i.id));
    expect(ingIds.size).toBe(SEED_INGREDIENTS.length);
    for (const ing of SEED_INGREDIENTS) {
      expect(ing.inStock).toBeGreaterThanOrEqual(0);
      expect(ing.minStock).toBeGreaterThanOrEqual(0);
      expect(ing.costPerUnit).toBeGreaterThan(0);
    }

    expect(SEED_STOCK_DOCS.length).toBeGreaterThan(0);
    expect(SEED_STOCK_MOVEMENTS.length).toBeGreaterThan(0);
    for (const move of SEED_STOCK_MOVEMENTS) {
      expect(ingIds.has(move.ingredientId)).toBe(true);
    }

    expect(SEED_SUPPLIERS.length).toBeGreaterThan(0);
    expect(SEED_SUPPLY_REPORTS.length).toBeGreaterThan(0);
    for (const report of SEED_SUPPLY_REPORTS) {
      expect(report.items.length).toBeGreaterThan(0);
    }
  });
});

describe('seed data integrity: delivery, guests, comms, and operations', () => {
  it('links delivery orders to real zones/couriers and keeps CRM/ops lists populated', () => {
    const zoneIds = new Set(SEED_DELIVERY_ZONES.map((z) => z.id));
    const courierIds = new Set(SEED_COURIERS.map((c) => c.id));
    for (const order of SEED_DELIVERY_ORDERS) {
      expect(zoneIds.has(order.zoneId)).toBe(true);
      if (order.courierId) {
        expect(courierIds.has(order.courierId)).toBe(true);
      }
    }

    expect(SEED_COURIERS.length).toBeGreaterThan(0);
    expect(SEED_GUESTS.length).toBeGreaterThan(0);
    expect(SEED_DISCOUNTS.length).toBeGreaterThan(0);
    expect(SEED_REVIEWS.length).toBeGreaterThan(0);
    expect(SEED_SEGMENTS.length).toBeGreaterThan(0);
    expect(SEED_CAMPAIGNS.length).toBeGreaterThan(0);
    expect(SEED_BANQUETS.length).toBeGreaterThan(0);
    expect(SEED_SHIFT_CHATS.length).toBeGreaterThan(0);
    expect(SEED_GUEST_INBOX.length).toBeGreaterThan(0);
    expect(SEED_ALERTS.length).toBeGreaterThan(0);
    expect(SEED_CHECKLISTS.length).toBeGreaterThan(0);
    expect(SEED_SHIFT_TASKS.length).toBeGreaterThan(0);
    expect(SEED_REST_EVENTS.length).toBeGreaterThan(0);
    expect(SEED_AUTO_RULES.length).toBeGreaterThan(0);
    expect(SEED_REST_INTEGRATIONS.length).toBeGreaterThan(0);
    expect(SEED_SOPS.length).toBeGreaterThan(0);
  });
});

describe('seed data integrity: staff accounts, shift, expenses, and audit', () => {
  it('has unique staff IDs/logins, valid roles, 4-6 digit PINs, owner and loader accounts', () => {
    const ids = new Set(SEED_STAFF.map((s) => s.id));
    const logins = new Set(SEED_STAFF.map((s) => s.login.toLowerCase()));
    expect(ids.size).toBe(SEED_STAFF.length);
    expect(logins.size).toBe(SEED_STAFF.length);

    for (const member of SEED_STAFF) {
      expect(ROLE_DEFAULT_PERMISSIONS[member.roleKey]).toBeDefined();
      expect(member.pinCode).toMatch(/^\d{4,6}$/);
    }

    expect(SEED_STAFF.some((s) => s.roleKey === 'owner')).toBe(true);
    expect(SEED_STAFF.some((s) => s.roleKey === 'loader')).toBe(true);
  });

  it('has valid shift, cash drawer ops, weekly schedule, absences, expenses, and audit records', () => {
    const staffIds = new Set(SEED_STAFF.map((s) => s.id));
    expect(SEED_SHIFT.shiftNumber).toBeGreaterThan(0);

    expect(SEED_CASH_OPS.length).toBeGreaterThan(0);
    for (const op of SEED_CASH_OPS) {
      expect(op.amount).toBeGreaterThan(0);
      expect(['in', 'out']).toContain(op.type);
    }

    expect(SEED_WEEKLY_SHIFTS.length).toBeGreaterThan(0);
    for (const row of SEED_WEEKLY_SHIFTS) {
      expect(staffIds.has(row.staffId)).toBe(true);
      expect(row.days).toHaveLength(7);
    }

    expect(SEED_STAFF_ABSENCES.length).toBeGreaterThan(0);
    expect(SEED_EXPENSES.length).toBeGreaterThan(0);
    expect(SEED_AUDIT_EVENTS.length).toBeGreaterThan(0);
  });
});
