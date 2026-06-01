import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit, Search, Eye, X } from 'lucide-react';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../api/expenseApi';
import { getCategories } from '../api/categoryApi';
import { formatDate } from '../utils';
import { Expense, Category } from '../types';
import { useMoney } from '../hooks/useMoney';
import { CURRENCIES, convertCurrency, formatMoney } from '../utils/currency';

const PAYMENT_MODES = ['CASH','CARD','UPI','NET_BANKING','WALLET','OTHER'];

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg)', border: '1px solid var(--border-strong)',
  borderRadius: 10, padding: '10px 14px', color: 'var(--text)',
  fontSize: 14, outline: 'none', fontFamily: 'Outfit, sans-serif',
};

export default function ExpensesPage() {
  const qc = useQueryClient();
  const { format } = useMoney();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState<Expense | null>(null);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({ from: '', to: '', categoryId: '', paymentMode: '', min: '', max: '', currency: '' });
  const [form, setForm] = useState({
    title: '', amount: '', categoryId: '', expenseDate: new Date().toISOString().split('T')[0],
    paymentMode: 'CARD', notes: '', receiptUrl: '', recurring: false, recurrenceRule: 'MONTHLY',
  });

  const { data: expPage, isLoading } = useQuery({
    queryKey: ['expenses', page, filters.from, filters.to, filters.categoryId],
    queryFn: () => getExpenses({ page, size: 100, from: filters.from || undefined, to: filters.to || undefined, categoryId: filters.categoryId || undefined }).then(r => r.data.data),
  });
  const { data: cats, isLoading: catsLoading, isError: catsError } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories().then(r => r.data.data),
  });

  const saveMut = useMutation({
    mutationFn: (data: any) => editing
      ? updateExpense(editing.id, data)
      : createExpense(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['expenses'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); closeModal(); },
  });

  const delMut = useMutation({
    mutationFn: (id: number) => deleteExpense(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['expenses'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); },
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', amount: '', categoryId: '', expenseDate: new Date().toISOString().split('T')[0], paymentMode: 'CARD', notes: '', receiptUrl: '', recurring: false, recurrenceRule: 'MONTHLY' });
    setShowModal(true);
  };
  const openEdit = (e: Expense) => {
    setEditing(e);
    setForm({ title: e.title, amount: String(e.amount), categoryId: String(e.category.id), expenseDate: e.expenseDate, paymentMode: e.paymentMode, notes: e.notes || '', receiptUrl: e.receiptUrl || '', recurring: e.recurring || false, recurrenceRule: e.recurrenceRule || 'MONTHLY' });
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditing(null); };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    saveMut.mutate({ ...form, amount: parseFloat(form.amount), categoryId: parseInt(form.categoryId), recurrenceRule: form.recurring ? form.recurrenceRule : '' });
  };

  const categories: Category[] = cats || [];
  const expenses: Expense[] = expPage?.content || [];
  const filtered = expenses.filter(e => {
    const amount = Number(e.amount);
    return e.title.toLowerCase().includes(search.toLowerCase())
      && (!filters.paymentMode || e.paymentMode === filters.paymentMode)
      && (!filters.currency || e.currency === filters.currency)
      && (!filters.min || amount >= Number(filters.min))
      && (!filters.max || amount <= Number(filters.max));
  });

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Expenses</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>{expPage?.totalElements || 0} total expenses</p>
        </div>
        <button onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--brand)', color: 'var(--bg)', border: 'none', borderRadius: 10, padding: '10px 18px', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
          <Plus size={18} /> Add Expense
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
        <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search expenses..."
          style={{ ...inputStyle, paddingLeft: 40 }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: '1.5rem' }}>
        <input type="date" value={filters.from} onChange={e => setFilters(f => ({ ...f, from: e.target.value }))} style={inputStyle} />
        <input type="date" value={filters.to} onChange={e => setFilters(f => ({ ...f, to: e.target.value }))} style={inputStyle} />
        <select value={filters.categoryId} onChange={e => setFilters(f => ({ ...f, categoryId: e.target.value }))} style={inputStyle}>
          <option value="">All categories</option>
          {categories.map((c: Category) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filters.paymentMode} onChange={e => setFilters(f => ({ ...f, paymentMode: e.target.value }))} style={inputStyle}>
          <option value="">All modes</option>
          {PAYMENT_MODES.map(mode => <option key={mode} value={mode}>{mode.replace('_', ' ')}</option>)}
        </select>
        <select value={filters.currency} onChange={e => setFilters(f => ({ ...f, currency: e.target.value }))} style={inputStyle}>
          <option value="">All currencies</option>
          {CURRENCIES.map(currency => <option key={currency.code} value={currency.code}>{currency.code}</option>)}
        </select>
        <input type="number" placeholder="Min amount" value={filters.min} onChange={e => setFilters(f => ({ ...f, min: e.target.value }))} style={inputStyle} />
        <input type="number" placeholder="Max amount" value={filters.max} onChange={e => setFilters(f => ({ ...f, max: e.target.value }))} style={inputStyle} />
        <button onClick={() => setFilters({ from: '', to: '', categoryId: '', paymentMode: '', min: '', max: '', currency: '' })}
          style={{ ...inputStyle, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><X size={15} /> Clear</button>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Title','Category','Date','Mode','Amount',''].map(h => (
                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 12, color: 'var(--muted)', fontWeight: 600, letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--subtle)' }}>Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--subtle)' }}>No expenses found</td></tr>
            ) : filtered.map((e) => (
              <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '14px 16px', color: 'var(--text)', fontSize: 14 }}>{e.title}</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ background: (e.category?.colorHex || '#888') + '22', color: e.category?.colorHex || '#888', borderRadius: 20, padding: '3px 10px', fontSize: 12, fontWeight: 600 }}>
                    {e.category?.name}
                  </span>
                </td>
                <td style={{ padding: '14px 16px', color: 'var(--muted)', fontSize: 13 }}>{formatDate(e.expenseDate)}</td>
                <td style={{ padding: '14px 16px', color: 'var(--muted)', fontSize: 13 }}>{e.paymentMode}</td>
                <td style={{ padding: '14px 16px', fontFamily: 'Space Mono, monospace', color: 'var(--brand)', fontWeight: 700 }}>
                  {format(e.amount, e.currency)}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => openEdit(e)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 4 }}><Edit size={15} /></button>
                    <button onClick={() => setSelected(e)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand)', padding: 4 }}><Eye size={15} /></button>
                    <button onClick={() => { if (confirm('Delete this expense?')) delMut.mutate(e.id); }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 4 }}><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {expPage && expPage.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: '1.5rem' }}>
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'none', color: 'var(--text)', cursor: page === 0 ? 'not-allowed' : 'pointer' }}>Prev</button>
          <span style={{ padding: '8px 16px', color: 'var(--muted)', fontSize: 14 }}>{page + 1} / {expPage.totalPages}</span>
          <button onClick={() => setPage(p => Math.min(expPage.totalPages - 1, p + 1))} disabled={page === expPage.totalPages - 1}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'none', color: 'var(--text)', cursor: page >= expPage.totalPages - 1 ? 'not-allowed' : 'pointer' }}>Next</button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border-strong)', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 480 }}>
            <h2 style={{ color: 'var(--text)', fontSize: 20, fontWeight: 700, marginBottom: '1.5rem' }}>
              {editing ? 'Edit Expense' : 'Add Expense'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Title</label>
                  <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required style={inputStyle} placeholder="e.g. Grocery shopping" />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Amount</label>
                  <input value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required type="number" step="0.01" style={inputStyle} placeholder="0.00" />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Date</label>
                  <input value={form.expenseDate} onChange={e => setForm(f => ({ ...f, expenseDate: e.target.value }))} required type="date" style={inputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Category</label>
                  <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} required disabled={catsLoading || categories.length === 0} style={{ ...inputStyle, cursor: catsLoading ? 'wait' : 'pointer' }}>
                    <option value="">{catsLoading ? 'Loading categories...' : catsError ? 'Session expired' : categories.length === 0 ? 'No categories available' : 'Select...'}</option>
                    {categories.map((c: Category) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {catsError && <p style={{ color: 'var(--danger)', fontSize: 12, marginTop: 6 }}>Your session expired. Sign in again to load categories.</p>}
                  {!catsLoading && !catsError && categories.length === 0 && <p style={{ color: 'var(--danger)', fontSize: 12, marginTop: 6 }}>No categories were found. Refresh once to let the backend create defaults.</p>}
                </div>
                <div>
                  <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Payment Mode</label>
                  <select value={form.paymentMode} onChange={e => setForm(f => ({ ...f, paymentMode: e.target.value }))} style={{ ...inputStyle, cursor: 'pointer' }}>
                    {PAYMENT_MODES.map(m => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Notes (optional)</label>
                  <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                    style={{ ...inputStyle, resize: 'none' }} placeholder="Any notes..." />
                </div>
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Receipt URL (optional)</label>
                  <input value={form.receiptUrl} onChange={e => setForm(f => ({ ...f, receiptUrl: e.target.value }))} style={inputStyle} placeholder="https://..." />
                </div>
                <label style={{ gridColumn: '1/-1', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text)', fontSize: 14 }}>
                  <input type="checkbox" checked={form.recurring} onChange={e => setForm(f => ({ ...f, recurring: e.target.checked }))} />
                  Recurring expense
                </label>
                {form.recurring && (
                  <div style={{ gridColumn: '1/-1' }}>
                    <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Repeat</label>
                    <select value={form.recurrenceRule} onChange={e => setForm(f => ({ ...f, recurrenceRule: e.target.value }))} style={inputStyle}>
                      <option value="WEEKLY">Weekly</option>
                      <option value="MONTHLY">Monthly</option>
                    </select>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" onClick={closeModal}
                  style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'none', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Cancel</button>
                <button type="submit" disabled={saveMut.isPending || categories.length === 0}
                  style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: categories.length === 0 ? 'var(--muted)' : 'var(--brand)', color: 'var(--bg)', fontWeight: 700, cursor: categories.length === 0 ? 'not-allowed' : 'pointer', fontFamily: 'Outfit, sans-serif' }}>
                  {saveMut.isPending ? 'Saving...' : editing ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'flex-end', zIndex: 60 }}>
          <div style={{ width: '100%', maxWidth: 460, minHeight: '100vh', background: 'var(--card)', borderLeft: '1px solid var(--border-strong)', padding: '2rem' }}>
            <button onClick={() => setSelected(null)} style={{ float: 'right', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}><X size={20} /></button>
            <h2 style={{ color: 'var(--text)', fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{selected.title}</h2>
            <p style={{ color: 'var(--brand)', fontFamily: 'Space Mono, monospace', fontWeight: 700, marginBottom: '1.5rem' }}>{format(selected.amount, selected.currency)}</p>
            {[
              ['Original amount', formatMoney(Number(selected.amount), selected.currency)],
              ['Converted USD', formatMoney(convertCurrency(Number(selected.amount), selected.currency, 'USD'), 'USD')],
              ['Category', selected.category?.name],
              ['Date', formatDate(selected.expenseDate)],
              ['Payment mode', selected.paymentMode.replace('_', ' ')],
              ['Created', selected.createdAt ? new Date(selected.createdAt).toLocaleString() : 'Unknown'],
              ['Recurring', selected.recurring ? selected.recurrenceRule || 'Yes' : 'No'],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderTop: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>{label}</span>
                <span style={{ color: 'var(--text)', fontSize: 14, textAlign: 'right' }}>{value}</span>
              </div>
            ))}
            {selected.notes && <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 4 }}><p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 6 }}>Notes</p><p style={{ color: 'var(--text)', lineHeight: 1.6 }}>{selected.notes}</p></div>}
            {selected.receiptUrl && <a href={selected.receiptUrl} target="_blank" rel="noreferrer" style={{ display: 'block', marginTop: 16, color: 'var(--brand)', fontWeight: 700 }}>Open receipt</a>}
          </div>
        </div>
      )}
    </div>
  );
}

