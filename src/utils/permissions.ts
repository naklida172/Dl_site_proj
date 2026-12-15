import { RestaurantModuleId, StaffRoleKey } from '../types';

export const ROLE_ALLOWED_MODULES: Record<StaffRoleKey, RestaurantModuleId[] | 'all'> = {
  owner: 'all',
  admin: 'all',
  cashier: ['floor', 'pos', 'delivery', 'comms', 'inventory', 'guests', 'reports'],
  head_chef: ['floor', 'pos', 'kitchen', 'menu', 'inventory', 'operations', 'reports'],
  waiter: ['floor', 'pos', 'kitchen', 'delivery', 'comms'],
  bakery_cook: ['kitchen', 'inventory', 'comms', 'operations'],
};

export function isModuleAllowed(roleKey: StaffRoleKey, moduleId: RestaurantModuleId): boolean {
  const allowed = ROLE_ALLOWED_MODULES[roleKey];
  return allowed === 'all' || allowed.includes(moduleId);
}

export function getFirstAllowedModule(roleKey: StaffRoleKey): RestaurantModuleId {
  const allowed = ROLE_ALLOWED_MODULES[roleKey];
  if (allowed === 'all' || allowed.length === 0) return 'floor';
  return allowed[0];
}
