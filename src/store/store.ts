import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import sampleData from '../data/sample-data.json';
import type { AppData, Category, Expense, Member, Split } from '../types';

const STORAGE_KEY = 'trip-splitter-data';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCategory(value: unknown): value is Category {
  return value === 'Food' || value === 'Travel' || value === 'Stay' || value === 'Activities' || value === 'Other';
}

function isMember(value: unknown): value is Member {
  return isRecord(value) && typeof value.id === 'string' && typeof value.name === 'string';
}

function isNumberRecord(value: unknown): value is Record<string, number> {
  return isRecord(value) && Object.values(value).every(item => typeof item === 'number' && Number.isFinite(item));
}

function isSplit(value: unknown): value is Split {
  if (!isRecord(value) || typeof value.type !== 'string') return false;

  if (value.type === 'equal') {
    return Array.isArray(value.memberIds) && value.memberIds.every(item => typeof item === 'string');
  }

  return (value.type === 'exact' || value.type === 'percent') && isNumberRecord(value.shares);
}

function isExpense(value: unknown): value is Expense {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.description === 'string' &&
    typeof value.amount === 'number' &&
    Number.isInteger(value.amount) &&
    value.amount >= 0 &&
    typeof value.paidBy === 'string' &&
    typeof value.date === 'string' &&
    isCategory(value.category) &&
    isSplit(value.split)
  );
}

function isValidData(value: unknown): value is AppData {
  if (!isRecord(value)) return false;
  return (
    Array.isArray(value.members) &&
    value.members.every(isMember) &&
    Array.isArray(value.expenses) &&
    value.expenses.every(isExpense)
  );
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return isValidData(sampleData) ? sampleData : { members: [], expenses: [] };

    const parsed: unknown = JSON.parse(raw);
    return isValidData(parsed)
      ? parsed
      : isValidData(sampleData)
        ? sampleData
        : { members: [], expenses: [] };
  } catch {
    return isValidData(sampleData) ? sampleData : { members: [], expenses: [] };
  }
}

export function persistData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

interface TripState {
  members: Member[];
  expenses: Expense[];
}

const initialData = loadData();
const initialState: TripState = {
  members: initialData.members,
  expenses: initialData.expenses
};

const tripSlice = createSlice({
  name: 'trip',
  initialState,
  reducers: {
    addExpense: (state, action: PayloadAction<Expense>) => {
      state.expenses.push(action.payload);
    },
    deleteExpense: (state, action: PayloadAction<string>) => {
      state.expenses = state.expenses.filter(expense => expense.id !== action.payload);
    }
  }
});

export const { addExpense, deleteExpense } = tripSlice.actions;
export const store = configureStore({ reducer: { trip: tripSlice.reducer } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
