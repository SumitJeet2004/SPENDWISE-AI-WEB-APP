import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays } from 'lucide-react';
import { getExpenses } from '../api/expenseApi';
import { Expense } from '../types';
import { useMoney } from '../hooks/useMoney';
import { formatDate } from '../utils';

const card: React.CSSProperties = { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem' };

export default function CalendarPage() {
  const { format } = useMoney();
  const now = new Date();
  const [month, setMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
  const [selected, setSelected] = useState(now.toISOString().split('T')[0]);

  const { data: expPage, isLoading } = useQuery({
    queryKey: ['expenses-calendar'],
    queryFn: () => getExpenses({ size: 300 }).then(r => r.data.data),
  });

  const expenses: Expense[] = expPage?.content || [];
  const [year, monthNum] = month.split('-').map(Number);
  const first = new Date(year, monthNum - 1, 1);
  const daysInMonth = new Date(year, monthNum, 0).getDate();
  const offset = first.getDay();

  const monthExpenses = expenses.filter(expense => expense.expenseDate.startsWith(month));
  const byDay = useMemo(() => {
    const map = new Map<string, Expense[]>();
    monthExpenses.forEach(expense => {
      map.set(expense.expenseDate, [...(map.get(expense.expenseDate) || []), expense]);
    });
    return map;
  }, [monthExpenses]);

  const selectedExpenses = byDay.get(selected) || [];
  const biggestDay = Array.from(byDay.entries()).sort((a, b) =>
    b[1].reduce((s, e) => s + Number(e.amount), 0) - a[1].reduce((s, e) => s + Number(e.amount), 0)
  )[0];

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Calendar</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Daily totals for spotting spending spikes.</p>
        </div>
        <input type="month" value={month} onChange={e => { setMonth(e.target.value); setSelected(`${e.target.value}-01`); }}
          style={{ background: 'var(--card)', border: '1px solid var(--border-strong)', color: 'var(--text)', borderRadius: 10, padding: '10px 12px', fontFamily: 'Outfit, sans-serif' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(420px, 1fr) 320px', gap: 16 }}>
        <section style={card}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 8 }}>
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => <div key={day} style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 700, textAlign: 'center' }}>{day}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
            {Array.from({ length: offset }).map((_, i) => <div key={`blank-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const date = `${month}-${String(day).padStart(2, '0')}`;
              const items = byDay.get(date) || [];
              const total = items.reduce((sum, expense) => sum + Number(expense.amount), 0);
              const active = selected === date;
              return (
                <button key={date} onClick={() => setSelected(date)}
                  style={{ minHeight: 86, textAlign: 'left', border: `1px solid ${active ? 'var(--brand)' : 'var(--border)'}`, borderRadius: 10, background: active ? 'rgba(232,160,32,0.12)' : 'var(--bg)', padding: 10, cursor: 'pointer', color: 'var(--text)', fontFamily: 'Outfit, sans-serif' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700 }}>{day}</span>
                    {items.length > 0 && <span style={{ color: 'var(--muted)', fontSize: 11 }}>{items.length}</span>}
                  </div>
                  {total > 0 && <p style={{ color: 'var(--brand)', fontFamily: 'Space Mono, monospace', fontWeight: 700, fontSize: 12, marginTop: 18 }}>{format(total, items[0]?.currency || 'USD')}</p>}
                </button>
              );
            })}
          </div>
        </section>

        <aside style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <CalendarDays size={19} color="var(--brand)" />
            <p style={{ color: 'var(--text)', fontWeight: 700 }}>{formatDate(selected)}</p>
          </div>
          {isLoading ? <p style={{ color: 'var(--subtle)' }}>Loading...</p> : selectedExpenses.length === 0 ? (
            <p style={{ color: 'var(--subtle)', textAlign: 'center', padding: '2rem 0' }}>No expenses on this day.</p>
          ) : selectedExpenses.map(expense => (
            <div key={expense.id} style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: 14 }}>{expense.title}</p>
              <p style={{ color: 'var(--muted)', fontSize: 12 }}>{expense.category?.name} · {expense.paymentMode}</p>
              <p style={{ color: 'var(--brand)', fontFamily: 'Space Mono, monospace', fontWeight: 700, marginTop: 4 }}>{format(expense.amount, expense.currency)}</p>
            </div>
          ))}
          {biggestDay && <p style={{ color: 'var(--muted)', fontSize: 12, borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 12 }}>Largest spike: {formatDate(biggestDay[0])}</p>}
        </aside>
      </div>
    </div>
  );
}
