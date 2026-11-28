import type { Category, Member, SplitType } from '../types';
import { parseRupeesToPaise } from './money';

export interface FormValues {
  description: string;
  amount: string;
  paidBy: string;
  date: string;
  category: Category | '';
  splitType: SplitType;
  memberIds: string[];
  exactShares: Record<string, string>;
  percentShares: Record<string, string>;
}
export type FormErrors = Partial<Record<'description' | 'amount' | 'paidBy' | 'date' | 'category' | 'split', string>>;

function hasMoreThanTwoDecimals(value: string): boolean { return /^\d+\.\d{3,}$/.test(value.trim()); }
function decimalPlaces(value: string): number { const part = value.split('.')[1]; return part ? part.length : 0; }

export function validateForm(values: FormValues, members: Member[], today: string): FormErrors {
  const errors: FormErrors = {};
  if (!values.description.trim()) errors.description = 'Description is required.';
  else if (values.description.length > 60) errors.description = 'Description must be at most 60 characters.';

  const amount = parseRupeesToPaise(values.amount);
  if (values.amount.trim().startsWith('-')) errors.amount = 'Amount must be more than ₹0';
  else if (amount === null) errors.amount = 'Enter a valid amount with no more than 2 decimals.';
  else if (amount <= 0) errors.amount = 'Amount must be more than ₹0';
  else if (amount > 100000000) errors.amount = 'Amount must be at most ₹10,00,000.';
  else if (hasMoreThanTwoDecimals(values.amount)) errors.amount = 'Amount can have no more than 2 decimals.';

  if (!values.paidBy || !members.some(member => member.id === values.paidBy)) errors.paidBy = 'Paid by is required.';
  if (!values.date) errors.date = 'Date is required.';
  else if (values.date > today) errors.date = 'Date cannot be in the future.';
  if (!values.category) errors.category = 'Category is required.';

  if (amount !== null && amount > 0 && values.category) {
    if (values.splitType === 'equal') {
      if (values.memberIds.length === 0) errors.split = 'Select at least one member.';
    } else if (values.splitType === 'exact') {
      let total = 0;
      let invalid = false;
      for (const member of members) {
        const raw = values.exactShares[member.id] ?? '';
        if (raw === '') continue;
        if (!/^\d+(?:\.\d{1,2})?$/.test(raw) || decimalPlaces(raw) > 2) { invalid = true; break; }
        const paise = parseRupeesToPaise(raw);
        if (paise === null || paise < 0) { invalid = true; break; }
        total += paise;
      }
      if (invalid) errors.split = 'Each exact amount must be ₹0 or more with no more than 2 decimals.';
      else if (total !== amount) errors.split = total < amount ? `${formatDifference(amount - total)} left to assign` : `${formatDifference(total - amount)} over`;
    } else {
      let total = 0;
      let invalid = false;
      for (const member of members) {
        const raw = values.percentShares[member.id] ?? '';
        if (raw === '') continue;
        if (!/^\d+(?:\.\d{1,2})?$/.test(raw) || decimalPlaces(raw) > 2) { invalid = true; break; }
        const number = Number(raw);
        if (!Number.isFinite(number) || number < 0 || number > 100) { invalid = true; break; }
        total += number;
      }
      if (invalid) errors.split = 'Each percentage must be between 0 and 100 with up to 2 decimals.';
      else if (Math.round(total * 100) !== 10000) errors.split = total < 100 ? `${(100 - total).toFixed(2)}% left to assign` : `${(total - 100).toFixed(2)}% over`;
    }
  }
  return errors;
}

function formatDifference(paise: number): string {
  return `₹${Math.floor(paise / 100).toLocaleString('en-IN')}.${String(paise % 100).padStart(2, '0')}`;
}
