import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { useAppSelector } from './store/hooks';
import { persistData } from './store/store';
import ExpensesPage from './pages/ExpensesPage';
import AddExpensePage from './pages/AddExpensePage';

function Navbar() {
  const location = useLocation();
  return <nav className="navbar" aria-label="Main navigation">
    <div className="nav-inner">
      <Link className="brand" to="/">Trip Splitter</Link>
      <div className="nav-links">
        <Link className={location.pathname === '/' ? 'active' : ''} to="/">Expenses</Link>
        <Link className={location.pathname === '/expenses/new' ? 'active' : ''} to="/expenses/new">Add expense</Link>
      </div>
    </div>
  </nav>;
}

function NotFound() {
  return <main className="container narrow"><section className="empty-state"><h1>Page not found</h1><p>The page you requested does not exist.</p><Link className="button primary" to="/">Back to Expenses</Link></section></main>;
}

export default function App() {
  const data = useAppSelector(state => state.trip);
  useEffect(() => { persistData(data); }, [data]);
  return <><Navbar /><Routes><Route path="/" element={<ExpensesPage />} /><Route path="/expenses/new" element={<AddExpensePage />} /><Route path="*" element={<NotFound />} /></Routes></>;
}
