import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import AddExpensePage from '../pages/AddExpensePage';
import { configureStore } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

function renderPage() {
  const slice = createSlice({ name: 'trip', initialState: { members: [{ id: 'm1', name: 'A' }, { id: 'm2', name: 'B' }], expenses: [] }, reducers: {} });
  const testStore = configureStore({ reducer: { trip: slice.reducer } });
  return render(<Provider store={testStore}><BrowserRouter><AddExpensePage /></BrowserRouter></Provider>);
}

describe('Add expense form', () => {
  beforeEach(() => localStorage.clear());
  it('shows errors for missing required fields', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('button', { name: /save expense/i }));
    expect(screen.getByText('Description is required.')).toBeInTheDocument();
    expect(screen.getByText('Amount must be more than ₹0')).toBeInTheDocument();
    expect(screen.getByText('Paid by is required.')).toBeInTheDocument();
    expect(screen.getByText('Category is required.')).toBeInTheDocument();
  });
  it('can save valid input', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Description'), 'Lunch');
    await user.type(screen.getByLabelText('Amount (₹)'), '100');
    await user.selectOptions(screen.getByLabelText('Paid by'), 'm1');
    await user.selectOptions(screen.getByLabelText('Category'), 'Food');
    await user.click(screen.getByRole('checkbox', { name: 'A' }));
    await user.click(screen.getByRole('button', { name: /save expense/i }));
    expect(window.location.pathname).toBe('/');
  });
});
