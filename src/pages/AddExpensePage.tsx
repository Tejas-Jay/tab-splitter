import { FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addExpense } from '../store/store';
import type { Category, SplitType } from '../types';
import { parseRupeesToPaise } from '../utils/money';
import { validateForm, type FormValues } from '../utils/validation';

const categories: Category[] = ['Food', 'Travel', 'Stay', 'Activities', 'Other'];
const today = new Date().toISOString().slice(0, 10);

const initialValues = (memberIds: string[]): FormValues => ({ description: '', amount: '', paidBy: '', date: today, category: '', splitType: 'equal', memberIds: [], exactShares: Object.fromEntries(memberIds.map(id => [id, ''])), percentShares: Object.fromEntries(memberIds.map(id => [id, ''])) });

export default function AddExpensePage() {
  const members = useAppSelector(state => state.trip.members);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [values, setValues] = useState<FormValues>(() => initialValues(members.map(member => member.id)));
  const [errors, setErrors] = useState<ReturnType<typeof validateForm>>({});

  const selectedAmount = useMemo(() => {
    if (values.splitType === 'exact') return members.reduce((sum, member) => sum + (parseRupeesToPaise(values.exactShares[member.id] ?? '') ?? 0), 0);
    return null;
  }, [members, values.exactShares, values.splitType]);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) { setValues(previous => ({ ...previous, [key]: value })); }
  function toggleMember(id: string) { update('memberIds', values.memberIds.includes(id) ? values.memberIds.filter(item => item !== id) : [...values.memberIds, id]); }
  function submit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validateForm(values, members, today);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const amount = parseRupeesToPaise(values.amount);
    if (amount === null) return;
    const split = values.splitType === 'equal'
      ? { type: 'equal' as const, memberIds: values.memberIds }
      : values.splitType === 'exact'
        ? { type: 'exact' as const, shares: Object.fromEntries(members.filter(member => values.exactShares[member.id] !== '').map(member => [member.id, parseRupeesToPaise(values.exactShares[member.id]) ?? 0])) }
        : { type: 'percent' as const, shares: Object.fromEntries(members.filter(member => values.percentShares[member.id] !== '').map(member => [member.id, Number(values.percentShares[member.id])])) };
    dispatch(addExpense({ id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, description: values.description.trim(), amount, paidBy: values.paidBy, date: values.date, category: values.category as Category, split }));
    navigate('/?added=1');
  }

  const fieldError = (name: keyof typeof errors) => errors[name] ? <span className="error" role="alert">{errors[name]}</span> : null;

  return <main className="container narrow"><header className="page-header"><div><p className="eyebrow">NEW EXPENSE</p><h1>Add expense</h1><p className="muted">Record a shared cost and decide exactly how it is split.</p></div></header>
    <form className="card form" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="field full"><label htmlFor="description">Description</label><input id="description" maxLength={60} value={values.description} onChange={e => update('description', e.target.value)} placeholder="e.g. Dinner at the beach" aria-invalid={Boolean(errors.description)} />{fieldError('description')}<small>{values.description.length}/60</small></div>
        <div className="field"><label htmlFor="amount">Amount (₹)</label><input id="amount" inputMode="decimal" value={values.amount} onChange={e => update('amount', e.target.value)} placeholder="0.00" aria-invalid={Boolean(errors.amount)} />{fieldError('amount')}</div>
        <div className="field"><label htmlFor="paidBy">Paid by</label><select id="paidBy" value={values.paidBy} onChange={e => update('paidBy', e.target.value)} aria-invalid={Boolean(errors.paidBy)}><option value="">Select member</option>{members.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}</select>{fieldError('paidBy')}</div>
        <div className="field"><label htmlFor="date">Date</label><input id="date" type="date" max={today} value={values.date} onChange={e => update('date', e.target.value)} aria-invalid={Boolean(errors.date)} />{fieldError('date')}</div>
        <div className="field"><label htmlFor="category">Category</label><select id="category" value={values.category} onChange={e => update('category', e.target.value as Category | '')} aria-invalid={Boolean(errors.category)}><option value="">Select category</option>{categories.map(category => <option key={category}>{category}</option>)}</select>{fieldError('category')}</div>
      </div>

      <fieldset className="split-fieldset"><legend>Split</legend><div className="segmented" role="radiogroup" aria-label="Split type">{(['equal', 'exact', 'percent'] as SplitType[]).map(type => <label key={type} className={values.splitType === type ? 'selected' : ''}><input type="radio" name="splitType" value={type} checked={values.splitType === type} onChange={() => update('splitType', type)} />{type === 'equal' ? 'Equally' : type === 'exact' ? 'Exact amounts' : 'Percentages'}</label>)}</div>
        {values.splitType === 'equal' && <div className="member-list"><p className="help">Choose who is part of this split.</p>{members.map(member => <label className="check-row" key={member.id}><input type="checkbox" checked={values.memberIds.includes(member.id)} onChange={() => toggleMember(member.id)} />{member.name}</label>)}</div>}
        {values.splitType === 'exact' && <div className="share-list"><p className="help">Enter each member's share in rupees. Leave a member blank if they are not part of the split.</p>{members.map(member => <div className="share-row" key={member.id}><label htmlFor={`exact-${member.id}`}>{member.name}</label><div><input id={`exact-${member.id}`} inputMode="decimal" placeholder="0.00" value={values.exactShares[member.id] ?? ''} onChange={e => setValues(previous => ({ ...previous, exactShares: { ...previous.exactShares, [member.id]: e.target.value } }))} /><span>₹</span></div></div>)}{errors.split && <span className="error" role="alert">{errors.split}</span>}{selectedAmount !== null && parseRupeesToPaise(values.amount) !== null && <small className="summary">Assigned: ₹{(selectedAmount / 100).toFixed(2)}</small>}</div>}
        {values.splitType === 'percent' && <div className="share-list"><p className="help">Enter a percentage for each participating member. Leave a member blank if they are not part of the split.</p>{members.map(member => <div className="share-row" key={member.id}><label htmlFor={`percent-${member.id}`}>{member.name}</label><div><input id={`percent-${member.id}`} inputMode="decimal" placeholder="0.00" value={values.percentShares[member.id] ?? ''} onChange={e => setValues(previous => ({ ...previous, percentShares: { ...previous.percentShares, [member.id]: e.target.value } }))} /><span>%</span></div></div>)}{errors.split && <span className="error" role="alert">{errors.split}</span>}</div>}
      </fieldset>

      {values.splitType === 'equal' && errors.split && <span className="error split-error" role="alert">{errors.split}</span>}
      <div className="form-actions"><Link className="button secondary" to="/">Cancel</Link><button className="button primary" type="submit">Save expense</button></div>
      <p className="form-note">All money is stored in paise to avoid rounding errors.</p>
    </form>
  </main>;
}
