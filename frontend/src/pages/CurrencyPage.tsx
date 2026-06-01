import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRightLeft, Calculator, CheckCircle, Coins, WalletCards } from 'lucide-react';
import { getExpenses } from '../api/expenseApi';
import { useSettingsStore } from '../store/settingsStore';
import { convertCurrency, CURRENCIES, exchangeRateLabel, formatMoney } from '../utils/currency';
import { Expense } from '../types';

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg)', border: '1px solid var(--border-strong)',
  borderRadius: 10, padding: '10px 14px', color: 'var(--text)',
  fontSize: 14, outline: 'none', fontFamily: 'Outfit, sans-serif',
};

const card: React.CSSProperties = {
  background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem',
};

export default function CurrencyPage() {
  const { displayCurrency, setDisplayCurrency } = useSettingsStore();
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState(displayCurrency);
  const [to, setTo] = useState('INR');

  const { data: expPage } = useQuery({
    queryKey: ['expenses-currency-snapshot'],
    queryFn: () => getExpenses({ size: 100 }).then(r => r.data.data),
  });

  const converted = convertCurrency(Number(amount || 0), from, to);
  const expenses: Expense[] = expPage?.content || [];

  const currencyTotals = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.forEach(expense => {
      const normalized = convertCurrency(Number(expense.amount), expense.currency, displayCurrency);
      totals.set(expense.currency, (totals.get(expense.currency) || 0) + normalized);
    });
    return Array.from(totals.entries()).sort((a, b) => b[1] - a[1]);
  }, [expenses, displayCurrency]);

  const totalInDisplay = currencyTotals.reduce((sum, [, total]) => sum + total, 0);

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Currency</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Exchange, compare, and choose how SpendWise displays your money.</p>
        </div>
        <div style={{ ...card, padding: '0.8rem 1rem', minWidth: 210 }}>
          <label style={{ color: 'var(--muted)', fontSize: 12, display: 'block', marginBottom: 6 }}>Display currency</label>
          <select value={displayCurrency} onChange={event => setDisplayCurrency(event.target.value)} style={{ ...inputStyle, padding: '8px 10px', cursor: 'pointer' }}>
            {CURRENCIES.map(currency => <option key={currency.code} value={currency.code}>{currency.code} - {currency.name}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(280px, 0.8fr)', gap: 16, marginBottom: 16 }}>
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(232,160,32,0.12)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calculator size={19} />
            </div>
            <div>
              <p style={{ color: 'var(--text)', fontWeight: 700 }}>Exchange calculator</p>
              <p style={{ color: 'var(--muted)', fontSize: 12 }}>{exchangeRateLabel(from, to)}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'end' }}>
            <div>
              <label style={{ color: 'var(--muted)', fontSize: 13, display: 'block', marginBottom: 6 }}>From</label>
              <input type="number" value={amount} onChange={event => setAmount(event.target.value)} style={{ ...inputStyle, marginBottom: 8 }} />
              <select value={from} onChange={event => setFrom(event.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                {CURRENCIES.map(currency => <option key={currency.code} value={currency.code}>{currency.code}</option>)}
              </select>
            </div>
            <button onClick={() => { setFrom(to); setTo(from); }} title="Swap currencies"
              style={{ width: 40, height: 40, borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 1 }}>
              <ArrowRightLeft size={17} />
            </button>
            <div>
              <label style={{ color: 'var(--muted)', fontSize: 13, display: 'block', marginBottom: 6 }}>To</label>
              <div style={{ ...inputStyle, marginBottom: 8, fontFamily: 'Space Mono, monospace', fontWeight: 700, minHeight: 42 }}>
                {formatMoney(converted, to)}
              </div>
              <select value={to} onChange={event => setTo(event.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                {CURRENCIES.map(currency => <option key={currency.code} value={currency.code}>{currency.code}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
            <Coins size={20} color="var(--brand)" />
            <p style={{ color: 'var(--text)', fontWeight: 700 }}>Popular rates</p>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            {['USD', 'INR', 'EUR', 'GBP', 'JPY'].filter(code => code !== displayCurrency).map(code => (
              <div key={code} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 9 }}>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>1 {displayCurrency}</span>
                <span style={{ color: 'var(--text)', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>{formatMoney(convertCurrency(1, displayCurrency, code), code)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <WalletCards size={20} color="var(--brand)" />
            <p style={{ color: 'var(--text)', fontWeight: 700 }}>Expense currency mix</p>
          </div>
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>Total {formatMoney(totalInDisplay, displayCurrency)}</span>
        </div>
        {currencyTotals.length === 0 ? (
          <p style={{ color: 'var(--subtle)', textAlign: 'center', padding: '2rem' }}>No expenses to compare yet.</p>
        ) : currencyTotals.map(([code, total]) => {
          const pct = totalInDisplay > 0 ? Math.round((total / totalInDisplay) * 100) : 0;
          return (
            <div key={code} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 150px', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text)', fontWeight: 700 }}>{code}</span>
              <div style={{ height: 8, background: 'var(--bg)', borderRadius: 999, overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: 'var(--brand)', borderRadius: 999 }} />
              </div>
              <span style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'right' }}>{formatMoney(total, displayCurrency)} ({pct}%)</span>
            </div>
          );
        })}
        <p style={{ color: 'var(--subtle)', fontSize: 12, marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <CheckCircle size={14} /> Rates are built-in reference values for planning and display, not live bank quotes.
        </p>
      </div>
    </div>
  );
}
