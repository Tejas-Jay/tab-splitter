import type { Expense, Member } from '../types';
import { sharesForExpense } from './splits';

export function calculateBalances(members: Member[], expenses: Expense[]): Record<string, number> {
  const balances = Object.fromEntries(members.map(member => [member.id, 0]));
  for (const expense of expenses) {
    balances[expense.paidBy] = (balances[expense.paidBy] ?? 0) + expense.amount;
    const shares = sharesForExpense(expense);
    for (const [memberId, share] of Object.entries(shares)) {
      balances[memberId] = (balances[memberId] ?? 0) - share;
    }
  }
  return balances;
}
