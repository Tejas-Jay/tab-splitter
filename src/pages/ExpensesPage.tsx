import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BalanceCard from '../components/BalanceCard';
import ExpenseTable from '../components/ExpenseTable';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { deleteExpense } from '../store/store';
import { calculateBalances } from '../utils/balances';
import { formatINR } from '../utils/money';
import type { Category } from '../types';

const categories: Array<Category | 'All'> = ['All', 'Food', 'Travel', 'Stay', 'Activities', 'Other'];

export default function ExpensesPage() {
  const { members, expenses } = useAppSelector(state => state.trip);
  const dispatch = useAppDispatch();
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [searchParams, setSearchParams] = useSearchParams();
  const balances = useMemo(() => calculateBalances(members, expenses), [members, expenses]);
  const visibleExpenses = useMemo(() => [...expenses].filter(expense => category === 'All' || expense.category === category).sort((a, b) => b.date.localeCompare(a.date)), [expenses, category]);
  const total = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const added = searchParams.get('added') === '1';

  function removeExpense(id: string) {
    const expense = expenses.find(item => item.id === id);
    if (expense && window.confirm(`Delete "${expense.description}"?`)) dispatch(deleteExpense(id));
  }

  function dismissMessage() { searchParams.delete('added'); setSearchParams(searchParams); }

  return <main className="container">
    <header className="page-header"><div><p className="eyebrow">GOA · 5 FRIENDS</p><h1>Expenses</h1><p className="muted">Track who paid, who owes, and where the trip money went.</p></div><Link className="button primary" to="/expenses/new">+ Add expense</Link></header>
    {added && <div className="success" role="status"><span>Expense added successfully.</span><button onClick={dismissMessage} aria-label="Dismiss message">×</button></div>}
    <section aria-labelledby="balances-heading"><div className="section-heading"><div><h2 id="balances-heading">Balances</h2><p className="muted">Positive balances get money back; negative balances owe money.</p></div></div><div className="balance-grid">{members.map(member => <BalanceCard key={member.id} member={member} balance={balances[member.id] ?? 0} />)}</div></section>
    <section className="expenses-section" aria-labelledby="expenses-heading"><div className="section-heading"><div><h2 id="expenses-heading">All expenses</h2><p className="muted">Newest expenses are shown first.</p></div><label className="filter">Category<select value={category} onChange={event => setCategory(event.target.value as Category | 'All')}>{categories.map(item => <option key={item}>{item}</option>)}</select></label></div><div className="total-bar"><span>{visibleExpenses.length} {visibleExpenses.length === 1 ? 'expense' : 'expenses'} shown</span><strong>Total {formatINR(total)}</strong></div><ExpenseTable expenses={visibleExpenses} members={members} onDelete={removeExpense} /></section>
  </main>;
}
