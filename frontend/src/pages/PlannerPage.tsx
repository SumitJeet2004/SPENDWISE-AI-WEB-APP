import { useState } from 'react';
import { CalendarClock, CircleDollarSign, PiggyBank, Plus, Trash2 } from 'lucide-react';
import { useFinanceStore } from '../store/financeStore';
import { CURRENCIES, formatMoney } from '../utils/currency';
import { formatDate } from '../utils';
import { useMoney } from '../hooks/useMoney';

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg)', border: '1px solid var(--border-strong)',
  borderRadius: 10, padding: '10px 12px', color: 'var(--text)', fontSize: 14,
  outline: 'none', fontFamily: 'Outfit, sans-serif',
};
const card: React.CSSProperties = { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem' };
const button: React.CSSProperties = { border: 'none', background: 'var(--brand)', color: 'var(--bg)', borderRadius: 10, padding: '10px 14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' };

export default function PlannerPage() {
  const { format } = useMoney();
  const { incomes, goals, recurringItems, addIncome, deleteIncome, addGoal, updateGoalSaved, deleteGoal, addRecurringItem, deleteRecurringItem } = useFinanceStore();
  const today = new Date().toISOString().split('T')[0];
  const [income, setIncome] = useState({ title: '', amount: '', currency: 'USD', incomeDate: today, source: 'Salary' });
  const [goal, setGoal] = useState({ title: '', targetAmount: '', savedAmount: '', currency: 'USD', deadline: today });
  const [recurring, setRecurring] = useState({ title: '', amount: '', currency: 'USD', frequency: 'MONTHLY' as const, nextDueDate: today, type: 'Subscription' as const });

  const submitIncome = (event: React.FormEvent) => {
    event.preventDefault();
    addIncome({ ...income, amount: Number(income.amount) });
    setIncome({ title: '', amount: '', currency: income.currency, incomeDate: today, source: 'Salary' });
  };
  const submitGoal = (event: React.FormEvent) => {
    event.preventDefault();
    addGoal({ ...goal, targetAmount: Number(goal.targetAmount), savedAmount: Number(goal.savedAmount || 0) });
    setGoal({ title: '', targetAmount: '', savedAmount: '', currency: goal.currency, deadline: today });
  };
  const submitRecurring = (event: React.FormEvent) => {
    event.preventDefault();
    addRecurringItem({ ...recurring, amount: Number(recurring.amount) });
    setRecurring({ title: '', amount: '', currency: recurring.currency, frequency: recurring.frequency, nextDueDate: today, type: recurring.type });
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Planner</h1>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: '1.5rem' }}>Recurring costs, income, and savings goals in one place.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        <section style={card}>
          <Header icon={<CalendarClock size={20} />} title="Recurring expenses" />
          <form onSubmit={submitRecurring} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <input required placeholder="Netflix, rent, EMI..." value={recurring.title} onChange={e => setRecurring(f => ({ ...f, title: e.target.value }))} style={{ ...inputStyle, gridColumn: '1/-1' }} />
            <input required type="number" step="0.01" placeholder="Amount" value={recurring.amount} onChange={e => setRecurring(f => ({ ...f, amount: e.target.value }))} style={inputStyle} />
            <CurrencySelect value={recurring.currency} onChange={currency => setRecurring(f => ({ ...f, currency }))} />
            <select value={recurring.type} onChange={e => setRecurring(f => ({ ...f, type: e.target.value as any }))} style={inputStyle}>
              {['Subscription','Rent','EMI','Insurance','Bill'].map(type => <option key={type}>{type}</option>)}
            </select>
            <select value={recurring.frequency} onChange={e => setRecurring(f => ({ ...f, frequency: e.target.value as any }))} style={inputStyle}>
              <option value="MONTHLY">Monthly</option>
              <option value="WEEKLY">Weekly</option>
            </select>
            <input type="date" value={recurring.nextDueDate} onChange={e => setRecurring(f => ({ ...f, nextDueDate: e.target.value }))} style={inputStyle} />
            <button style={{ ...button, gridColumn: '1/-1' }}><Plus size={15} /> Add recurring</button>
          </form>
          <ListEmpty show={!recurringItems.length} text="No recurring expenses yet." />
          {recurringItems.map(item => (
            <Row key={item.id} title={item.title} meta={`${item.type} · ${item.frequency.toLowerCase()} · due ${formatDate(item.nextDueDate)}`} value={format(item.amount, item.currency)} onDelete={() => deleteRecurringItem(item.id)} />
          ))}
        </section>

        <section style={card}>
          <Header icon={<CircleDollarSign size={20} />} title="Income tracking" />
          <form onSubmit={submitIncome} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <input required placeholder="Salary, freelance..." value={income.title} onChange={e => setIncome(f => ({ ...f, title: e.target.value }))} style={{ ...inputStyle, gridColumn: '1/-1' }} />
            <input required type="number" step="0.01" placeholder="Amount" value={income.amount} onChange={e => setIncome(f => ({ ...f, amount: e.target.value }))} style={inputStyle} />
            <CurrencySelect value={income.currency} onChange={currency => setIncome(f => ({ ...f, currency }))} />
            <input value={income.source} onChange={e => setIncome(f => ({ ...f, source: e.target.value }))} style={inputStyle} />
            <input type="date" value={income.incomeDate} onChange={e => setIncome(f => ({ ...f, incomeDate: e.target.value }))} style={inputStyle} />
            <button style={{ ...button, gridColumn: '1/-1' }}><Plus size={15} /> Add income</button>
          </form>
          <ListEmpty show={!incomes.length} text="No income entries yet." />
          {incomes.map(item => (
            <Row key={item.id} title={item.title} meta={`${item.source} · ${formatDate(item.incomeDate)}`} value={format(item.amount, item.currency)} onDelete={() => deleteIncome(item.id)} />
          ))}
        </section>

        <section style={card}>
          <Header icon={<PiggyBank size={20} />} title="Savings goals" />
          <form onSubmit={submitGoal} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <input required placeholder="Vacation, laptop..." value={goal.title} onChange={e => setGoal(f => ({ ...f, title: e.target.value }))} style={{ ...inputStyle, gridColumn: '1/-1' }} />
            <input required type="number" step="0.01" placeholder="Target" value={goal.targetAmount} onChange={e => setGoal(f => ({ ...f, targetAmount: e.target.value }))} style={inputStyle} />
            <input type="number" step="0.01" placeholder="Saved" value={goal.savedAmount} onChange={e => setGoal(f => ({ ...f, savedAmount: e.target.value }))} style={inputStyle} />
            <CurrencySelect value={goal.currency} onChange={currency => setGoal(f => ({ ...f, currency }))} />
            <input type="date" value={goal.deadline} onChange={e => setGoal(f => ({ ...f, deadline: e.target.value }))} style={inputStyle} />
            <button style={{ ...button, gridColumn: '1/-1' }}><Plus size={15} /> Add goal</button>
          </form>
          <ListEmpty show={!goals.length} text="No goals yet." />
          {goals.map(item => {
            const pct = item.targetAmount > 0 ? Math.min(100, Math.round(item.savedAmount / item.targetAmount * 100)) : 0;
            return (
              <div key={item.id} style={{ padding: '12px 0', borderTop: '1px solid var(--border)' }}>
                <Row title={item.title} meta={`Deadline ${formatDate(item.deadline)} · ${pct}% funded`} value={`${formatMoney(item.savedAmount, item.currency)} / ${formatMoney(item.targetAmount, item.currency)}`} onDelete={() => deleteGoal(item.id)} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 94px', gap: 8, marginTop: 8 }}>
                  <div style={{ height: 8, background: 'var(--bg)', borderRadius: 999, overflow: 'hidden' }}><div style={{ width: `${pct}%`, height: '100%', background: 'var(--success)' }} /></div>
                  <input type="number" value={item.savedAmount} onChange={e => updateGoalSaved(item.id, Number(e.target.value))} style={{ ...inputStyle, padding: '6px 8px' }} />
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}

function Header({ icon, title }: { icon: React.ReactNode; title: string }) {
  return <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text)', fontWeight: 700, marginBottom: 14 }}><span style={{ color: 'var(--brand)' }}>{icon}</span>{title}</div>;
}
function CurrencySelect({ value, onChange }: { value: string; onChange: (currency: string) => void }) {
  return <select value={value} onChange={e => onChange(e.target.value)} style={inputStyle}>{CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}</select>;
}
function Row({ title, meta, value, onDelete }: { title: string; meta: string; value: string; onDelete: () => void }) {
  return <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: '1px solid var(--border)' }}><div style={{ flex: 1 }}><p style={{ color: 'var(--text)', fontWeight: 600, fontSize: 14 }}>{title}</p><p style={{ color: 'var(--muted)', fontSize: 12 }}>{meta}</p></div><span style={{ color: 'var(--brand)', fontFamily: 'Space Mono, monospace', fontWeight: 700, fontSize: 13 }}>{value}</span><button onClick={onDelete} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={15} /></button></div>;
}
function ListEmpty({ show, text }: { show: boolean; text: string }) {
  return show ? <p style={{ color: 'var(--subtle)', textAlign: 'center', padding: '1rem' }}>{text}</p> : null;
}
