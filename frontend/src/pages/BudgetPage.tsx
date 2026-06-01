import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Plus, Trash2, AlertTriangle, Edit } from 'lucide-react';
import { getBudgets, createBudget, updateBudget, deleteBudget } from '../api/budgetApi';
import { getCategories } from '../api/categoryApi';
import { Budget, Category } from '../types';
import { useMoney } from '../hooks/useMoney';
import { useAuthStore } from '../store/authStore';

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg)', border: '1px solid var(--border-strong)',
  borderRadius: 10, padding: '10px 14px', color: 'var(--text)',
  fontSize: 14, outline: 'none', fontFamily: 'Outfit, sans-serif',
};

export default function BudgetPage() {
  const qc = useQueryClient();
  const { user } = useAuthStore();
  const { format } = useMoney();
  const now = new Date();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [form, setForm] = useState({ amount: '', categoryId: '', periodYear: now.getFullYear(), periodMonth: now.getMonth() + 1, alertPct: 80 });

  const { data: budgets = [], isLoading } = useQuery({
    queryKey: ['budgets'],
    queryFn: () => getBudgets(now.getFullYear(), now.getMonth() + 1).then(r => r.data.data),
  });
  const { data: cats = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories().then(r => r.data.data),
  });

  const saveMut = useMutation({
    mutationFn: (data: any) => editing ? updateBudget(editing.id, data) : createBudget(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['budgets'] });
      closeModal();
    },
  });
  const delMut = useMutation({
    mutationFn: (id: number) => deleteBudget(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }),
  });

  const totalBudget = budgets.filter((b: Budget) => !b.category).reduce((s: number, b: Budget) => s + Number(b.amount), 0);
  const totalSpent = budgets.filter((b: Budget) => !b.category).reduce((s: number, b: Budget) => s + Number(b.spent), 0);
  const baseCurrency = user?.currency || 'USD';
  const daysLeft = Math.max(1, new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1);
  const safeToSpend = totalBudget > totalSpent ? (totalBudget - totalSpent) / daysLeft : 0;
  const alertFor = (pct: number) => pct >= 100 ? 'Budget reached' : pct >= 90 ? '90% warning' : pct >= 70 ? '70% caution' : 'On track';
  const openAdd = () => {
    setEditing(null);
    setForm({ amount: '', categoryId: '', periodYear: now.getFullYear(), periodMonth: now.getMonth() + 1, alertPct: 80 });
    setShowModal(true);
  };
  const openEdit = (budget: Budget) => {
    setEditing(budget);
    setForm({
      amount: String(budget.amount),
      categoryId: budget.category ? String(budget.category.id) : '',
      periodYear: budget.periodYear,
      periodMonth: budget.periodMonth,
      alertPct: budget.alertPct,
    });
    setShowModal(true);
  };
  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
  };
  const saveBudget = () => {
    if (!form.amount) return;
    saveMut.mutate({ ...form, amount: parseFloat(form.amount), categoryId: form.categoryId || null });
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Budgets</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>{now.toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
        </div>
        <button onClick={openAdd}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--brand)', color: 'var(--bg)', border: 'none', borderRadius: 10, padding: '10px 18px', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
          <Plus size={18} /> Set Budget
        </button>
      </div>

      {/* Overall */}
      {totalBudget > 0 && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <p style={{ color: 'var(--muted)', fontSize: 13 }}>Overall Budget</p>
              <p style={{ color: 'var(--text)', fontFamily: 'Space Mono, monospace', fontSize: 22, fontWeight: 700 }}>{format(totalSpent, baseCurrency)} <span style={{ fontSize: 14, color: 'var(--muted)' }}>/ {format(totalBudget, baseCurrency)}</span></p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: totalSpent / totalBudget > 0.8 ? 'var(--danger)' : 'var(--success)', fontSize: 20, fontWeight: 700 }}>{Math.min(100, Math.round(totalSpent / totalBudget * 100))}%</p>
              <p style={{ color: 'var(--muted)', fontSize: 12 }}>used</p>
            </div>
          </div>
          <div style={{ height: 8, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${Math.min(100, totalSpent / totalBudget * 100)}%`, background: totalSpent / totalBudget > 0.9 ? 'var(--danger)' : totalSpent / totalBudget > 0.7 ? 'var(--brand)' : 'var(--success)', borderRadius: 4, transition: 'width 0.5s' }} />
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 12 }}>Safe to spend: <span style={{ color: 'var(--text)', fontWeight: 700 }}>{format(safeToSpend, baseCurrency)}</span> per day for the rest of this month.</p>
        </div>
      )}

      {/* Category budgets */}
      {isLoading ? (
        <p style={{ color: 'var(--subtle)', textAlign: 'center', padding: '3rem' }}>Loading...</p>
      ) : budgets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14 }}>
          <p style={{ color: 'var(--subtle)', marginBottom: 8 }}>No budgets set yet</p>
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>Click "Set Budget" to get started</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {(budgets as Budget[]).map((b) => {
            const pct = b.amount > 0 ? Math.min(100, (Number(b.spent) / Number(b.amount)) * 100) : 0;
            const over = pct >= 100;
            const warn = pct >= 70;
            return (
              <div key={b.id} style={{ background: 'var(--card)', border: `1px solid ${over ? 'var(--danger)' : warn ? 'var(--brand)' : 'var(--border)'}`, borderRadius: 14, padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: 15 }}>
                      {b.category ? b.category.name : 'Overall'}
                    </p>
                    <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 2 }}>
                      {format(Number(b.spent), baseCurrency)} of {format(Number(b.amount), baseCurrency)}
                    </p>
                    <p style={{ color: over ? 'var(--danger)' : pct >= 90 ? 'var(--danger)' : pct >= 70 ? 'var(--brand)' : 'var(--success)', fontSize: 12, marginTop: 6 }}>
                      {alertFor(Math.round(pct))}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {warn && <AlertTriangle size={16} color={over ? 'var(--danger)' : 'var(--brand)'} />}
                    <span style={{ fontFamily: 'Space Mono, monospace', fontWeight: 700, color: over ? 'var(--danger)' : warn ? 'var(--brand)' : 'var(--success)' }}>{Math.round(pct)}%</span>
                    <button onClick={() => openEdit(b)} title="Edit budget" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 2 }}><Edit size={14} /></button>
                    <button onClick={() => delMut.mutate(b.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--subtle)', padding: 2 }}><Trash2 size={14} /></button>
                  </div>
                </div>
                <div style={{ height: 6, background: 'var(--bg)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: over ? 'var(--danger)' : warn ? 'var(--brand)' : 'var(--success)', borderRadius: 3, transition: 'width 0.5s' }} />
                </div>
                {over && <p style={{ fontSize: 12, color: 'var(--danger)', marginTop: 8 }}>Over budget by {format(Number(b.spent) - Number(b.amount), baseCurrency)}</p>}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border-strong)', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 440 }}>
            <h2 style={{ color: 'var(--text)', fontSize: 20, fontWeight: 700, marginBottom: '1.5rem' }}>{editing ? 'Edit Budget' : 'Set Budget'}</h2>
            <div style={{ display: 'grid', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Category (leave blank for overall)</label>
                <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="">Overall Budget</option>
                  {(cats as Category[]).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Amount</label>
                <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} style={inputStyle} placeholder="500.00" />
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Alert at (%)</label>
                <input type="number" value={form.alertPct} onChange={e => setForm(f => ({ ...f, alertPct: parseInt(e.target.value) }))} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: '1.5rem' }}>
              <button onClick={closeModal} style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'none', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Cancel</button>
              <button disabled={saveMut.isPending || !form.amount} onClick={saveBudget}
                style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: 'var(--brand)', color: 'var(--bg)', fontWeight: 700, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
                {saveMut.isPending ? 'Saving...' : editing ? 'Update Budget' : 'Save Budget'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

