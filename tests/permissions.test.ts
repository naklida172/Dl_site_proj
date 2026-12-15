import { describe, it, expect } from 'vitest';
import { isModuleAllowed, getFirstAllowedModule } from '../src/utils/permissions';

describe('role permissions', () => {
  it('grants full module access to owner and admin', () => {
    expect(isModuleAllowed('owner', 'reports')).toBe(true);
    expect(isModuleAllowed('admin', 'inventory')).toBe(true);
  });

  it('limits waiter access to service modules', () => {
    expect(isModuleAllowed('waiter', 'pos')).toBe(true);
    expect(isModuleAllowed('waiter', 'floor')).toBe(true);
    expect(isModuleAllowed('waiter', 'reports')).toBe(false);
    expect(isModuleAllowed('waiter', 'inventory')).toBe(false);
  });

  it('sets kitchen as the default module for bakery_cook', () => {
    expect(isModuleAllowed('bakery_cook', 'kitchen')).toBe(true);
    expect(isModuleAllowed('bakery_cook', 'inventory')).toBe(true);
    expect(getFirstAllowedModule('bakery_cook')).toBe('kitchen');
  });
});
