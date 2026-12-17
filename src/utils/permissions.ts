import { RestaurantModuleId, StaffRoleKey } from '../types';

export const ROLE_ALLOWED_MODULES: Record<StaffRoleKey, RestaurantModuleId[] | 'all'> = {
  owner: 'all',
  admin: 'all',
  cashier: ['floor', 'pos', 'delivery', 'comms', 'inventory', 'guests', 'reports'],
  head_chef: ['floor', 'pos', 'kitchen', 'menu', 'inventory', 'operations', 'reports'],
  waiter: ['floor', 'pos', 'kitchen', 'delivery', 'comms'],
  bakery_cook: ['kitchen', 'inventory', 'comms', 'operations'],
  loader: ['inventory'],
};

export const ROLE_ALLOWED_TABS: Partial<
  Record<StaffRoleKey, Partial<Record<RestaurantModuleId, string[]>>>
> = {
  loader: {
    inventory: ['supply_reports'],
  },
};

export function isModuleAllowed(roleKey: StaffRoleKey, moduleId: RestaurantModuleId): boolean {
  const allowed = ROLE_ALLOWED_MODULES[roleKey];
  return allowed === 'all' || allowed.includes(moduleId);
}

export function isTabAllowed(
  roleKey: StaffRoleKey,
  moduleId: RestaurantModuleId,
  tabId: string
): boolean {
  if (!isModuleAllowed(roleKey, moduleId)) return false;
  const restricted = ROLE_ALLOWED_TABS[roleKey]?.[moduleId];
  if (!restricted) return true;
  return restricted.includes(tabId);
}

export function getFirstAllowedModule(roleKey: StaffRoleKey): RestaurantModuleId {
  const allowed = ROLE_ALLOWED_MODULES[roleKey];
  if (allowed === 'all' || allowed.length === 0) return 'floor';
  return allowed[0];
}

export function getFirstAllowedTab(
  roleKey: StaffRoleKey,
  moduleId: RestaurantModuleId,
  tabs: { id: string }[]
): string {
  const allowed = tabs.find((t) => isTabAllowed(roleKey, moduleId, t.id));
  return allowed?.id ?? tabs[0]?.id ?? '';
}
