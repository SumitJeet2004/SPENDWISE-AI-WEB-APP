import { AlertTriangle, Info, Lightbulb, CheckCircle, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getExpenses } from '../api/expenseApi';
import { getDashboard } from '../api/analyticsApi';
import { useFinanceStore } from '../store/financeStore';
import { Expense } from '../types';
import { useMoney } from '../hooks/useMoney';

const MOCK = [
  { id:1, type:'WARNING', title:'Food budget at 85%', body:'You have spent $510 on food this month, 85% of your $600 budget. Consider cooking at home for the rest of the month.' },
  { id:2, type:'INFO',    title:'Transport up 18%',   body:'Your transport expenses are 18% higher than last month. Review recurring rides or consider a transit pass.' },
  { id:3, type:'TIP',     title:'Subscription audit', body:'You have 3 active subscriptions totalling $26.98/mo. Review whether you actively use all of them.' },
  { id:4, type:'SUCCESS', title:'Entertainment on track', body:'Great job! You have used only 29% of your entertainment budget this month.' },
  { id:5, type:'INFO',    title:'Weekend spending spike', body:'Your weekend expenses are 40% higher than weekdays on average. Try planning weekend activities in advance.' },
];
const ICONS: any = { WARNING: AlertTriangle, INFO: Info, TIP: Lightbulb, SUCCESS: CheckCircle };
const COLORS: any = { WARNING:'#e25858', INFO:'#3b82f6', TIP:'#e8a020', SUCCESS:'#10b981' };

export default function InsightsPage() {
  const { format } = useMoney();
  const { recurringItems, goals, incomes } = useFinanceStore();
  const [loading, setLoading] = useState(false);
  const { data: expPage } = useQuery({ queryKey: ['expenses-insights'], queryFn: () => getExpenses({ size: 200 }).then(r => r.data.data) });
  const { data: dash } = useQuery({ queryKey: ['dashboard'], queryFn: () => getDashboard().then(r => r.data.data) });
  const [shuffle, setShuffle] = useState(0);

  const expenses: Expense[] = expPage?.content || [];
  const insights = buildInsights(expenses, dash, recurringItems, goals, incomes, format, shuffle);

  const refresh = () => {
    setLoading(true);
    setTimeout(() => { setShuffle(value => value + 1); setLoading(false); }, 700);
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>AI Insights</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Personalised spending suggestions</p>
        </div>
        <button onClick={refresh} disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--border)', color: 'var(--text)', border: '1px solid var(--border-strong)', borderRadius: 10, padding: '10px 18px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
          <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {insights.map(ins => {
          const Icon = ICONS[ins.type];
          const color = COLORS[ins.type];
          return (
            <div key={ins.id} style={{ background: 'var(--card)', border: `1px solid ${color}33`, borderLeft: `4px solid ${color}`, borderRadius: 14, padding: '1.25rem', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: 15, marginBottom: 6 }}>{ins.title}</p>
                <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>{ins.body}</p>
                <span style={{ display: 'inline-block', marginTop: 10, background: color + '22', color, borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 600 }}>{ins.type}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function buildInsights(expenses: Expense[], dash: any, recurringItems: any[], goals: any[], incomes: any[], format: (amount: number, currency?: string) => string, shuffle: number) {
  if (!expenses.length && !dash) return MOCK;
  const now = new Date();
  const monthKey = now.toISOString().slice(0, 7);
  const thisMonth = expenses.filter(expense => expense.expenseDate.startsWith(monthKey));
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, '0')}`;
  const lastMonth = expenses.filter(expense => expense.expenseDate.startsWith(lastMonthKey));
  const byCategory = new Map<string, number>();
  thisMonth.forEach(expense => byCategory.set(expense.category?.name || 'Other', (byCategory.get(expense.category?.name || 'Other') || 0) + Number(expense.amount)));
  const topCategory = Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1])[0];
  const weekend = thisMonth.filter(expense => [0, 6].includes(new Date(expense.expenseDate).getDay())).reduce((sum, expense) => sum + Number(expense.amount), 0);
  const weekday = thisMonth.filter(expense => ![0, 6].includes(new Date(expense.expenseDate).getDay())).reduce((sum, expense) => sum + Number(expense.amount), 0);
  const thisTotal = thisMonth.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const lastTotal = lastMonth.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const upcoming = recurringItems.filter(item => {
    const due = new Date(item.nextDueDate).getTime();
    return due >= now.getTime() && due <= now.getTime() + 7 * 24 * 60 * 60 * 1000;
  });
  const incomeTotal = incomes.filter(income => income.incomeDate.startsWith(monthKey)).reduce((sum, income) => sum + Number(income.amount), 0);
  const list = [
    topCategory && { id: 10, type: 'INFO', title: `${topCategory[0]} is your top category`, body: `You have spent ${format(topCategory[1], thisMonth[0]?.currency || 'USD')} on ${topCategory[0]} this month.` },
    lastTotal > 0 && { id: 11, type: thisTotal > lastTotal ? 'WARNING' : 'SUCCESS', title: thisTotal > lastTotal ? 'Spending is higher than last month' : 'Spending is lower than last month', body: `This month is ${Math.abs(((thisTotal - lastTotal) / lastTotal) * 100).toFixed(0)}% ${thisTotal > lastTotal ? 'higher' : 'lower'} than last month.` },
    weekend > weekday && { id: 12, type: 'TIP', title: 'Weekend spending spike', body: 'Your weekend spending is higher than weekday spending this month. Planning weekend activities earlier may help.' },
    recurringItems.length >= 3 && { id: 13, type: 'INFO', title: `${recurringItems.length} recurring commitments`, body: `You are tracking ${recurringItems.length} subscriptions, bills, EMIs, rent, or insurance payments.` },
    upcoming.length > 0 && { id: 14, type: 'WARNING', title: `${upcoming.length} bills due soon`, body: 'You have recurring payments due in the next 7 days.' },
    goals.some(goal => goal.savedAmount < goal.targetAmount) && { id: 15, type: 'TIP', title: 'Savings goals need attention', body: 'At least one savings goal is still open. Add monthly contributions to keep progress visible.' },
    incomeTotal > thisTotal && { id: 16, type: 'SUCCESS', title: 'Positive cash flow', body: 'Your tracked income is higher than your tracked expenses this month.' },
  ].filter(Boolean) as any[];
  return (list.length ? list : MOCK).sort((a, b) => ((a.id + shuffle) % 3) - ((b.id + shuffle) % 3));
}

