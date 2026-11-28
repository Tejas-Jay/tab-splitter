import { describe, expect, it } from 'vitest';
import { calculateBalances } from '../utils/balances';
import { calculateShares } from '../utils/splits';
import type { Expense, Member } from '../types';

const members: Member[] = [{ id: 'm1', name: 'A' }, { id: 'm2', name: 'B' }, { id: 'm3', name: 'C' }];

describe('split logic', () => {
  it('splits ₹100 equally between 3 without losing a paise', () => {
    expect(calculateShares(10000, { type: 'equal', memberIds: ['m1', 'm2', 'm3'] })).toEqual({ m1: 3334, m2: 3333, m3: 3333 });
  });
  it('converts percentage shares to exact paise', () => {
    const shares = calculateShares(149999, { type: 'percent', shares: { m1: 33.33, m2: 33.33, m3: 33.34 } });
    expect(Object.values(shares).reduce((a, b) => a + b, 0)).toBe(149999);
  });
});

describe('balance logic', () => {
  it('balances paid amount against the member share', () => {
    const expenses: Expense[] = [{ id: 'e1', description: 'Dinner', amount: 10000, paidBy: 'm1', date: '2026-01-01', category: 'Food', split: { type: 'equal', memberIds: ['m1', 'm2'] } }];
    expect(calculateBalances(members, expenses)).toEqual({ m1: 5000, m2: -5000, m3: 0 });
  });
});
