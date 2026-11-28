import type { Expense, Split } from '../types';

/** Extra paise are assigned in the split's declared member/key order. */
export function calculateShares(amount: number, split: Split): Record<string, number> {
  if (split.type === 'equal') {
    const count = split.memberIds.length;
    if (count === 0) return {};
    const base = Math.floor(amount / count);
    const remainder = amount - base * count;
    return Object.fromEntries(split.memberIds.map((id, index) => [id, base + (index < remainder ? 1 : 0)]));
  }

  if (split.type === 'exact') return { ...split.shares };

  const entries = Object.entries(split.shares);
  const raw = entries.map(([id, percent]) => ({ id, raw: amount * percent / 100 }));
  const floors = raw.map(({ id, raw: value }) => [id, Math.floor(value)] as const);
  const assigned = floors.reduce((sum, [, value]) => sum + value, 0);
  const remainder = amount - assigned;
  return Object.fromEntries(floors.map(([id, value], index) => [id, value + (index < remainder ? 1 : 0)]));
}

export function sharesForExpense(expense: Expense): Record<string, number> {
  return calculateShares(expense.amount, expense.split);
}
