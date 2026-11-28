import type { Expense, Member } from '../types';
import { formatINR } from '../utils/money';

function splitLabel(expense: Expense): string {
  if (expense.split.type === 'equal') return `Equally, ${expense.split.memberIds.length} ${expense.split.memberIds.length === 1 ? 'person' : 'people'}`;
  if (expense.split.type === 'exact') return 'Exact amounts';
  return 'Percentages';
}

export default function ExpenseTable({ expenses, members, onDelete }: { expenses: Expense[]; members: Member[]; onDelete: (id: string) => void }) {
  const memberName = (id: string) => members.find(member => member.id === id)?.name ?? 'Unknown';
  if (expenses.length === 0) return <div className="empty-state"><h2>No expenses found</h2><p>There are no expenses in this category yet.</p></div>;
  return <div className="table-wrap"><table><caption className="sr-only">Trip expenses</caption><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Paid by</th><th>Amount</th><th>Split</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{expenses.map(expense => <tr key={expense.id}><td>{expense.date}</td><td className="description-cell">{expense.description}</td><td><span className="category-pill">{expense.category}</span></td><td>{memberName(expense.paidBy)}</td><td className="money">{formatINR(expense.amount)}</td><td>{splitLabel(expense)}</td><td><button className="icon-button danger-text" onClick={() => onDelete(expense.id)} aria-label={`Delete ${expense.description}`}>Delete</button></td></tr>)}</tbody></table></div>;
}
