import { describe, expect, it } from 'vitest';
import { validateForm, type FormValues } from '../utils/validation';
import type { Member } from '../types';

const members: Member[] = [{ id: 'm1', name: 'A' }, { id: 'm2', name: 'B' }];
const base: FormValues = { description: 'Dinner', amount: '100.00', paidBy: 'm1', date: '2026-11-27', category: 'Food', splitType: 'equal', memberIds: ['m1', 'm2'], exactShares: { m1: '', m2: '' }, percentShares: { m1: '', m2: '' } };

describe('form validation', () => {
  it('shows errors for invalid input', () => {
    const errors = validateForm({ ...base, description: '', amount: '-2', memberIds: [] }, members, '2026-11-27');
    expect(errors.description).toBeTruthy();
    expect(errors.amount).toBe('Amount must be more than ₹0');
    expect(errors.split).toBeTruthy();
  });
  it('accepts valid exact shares', () => {
    const errors = validateForm({ ...base, splitType: 'exact', exactShares: { m1: '60.00', m2: '40.00' } }, members, '2026-11-27');
    expect(errors).toEqual({});
  });
});
