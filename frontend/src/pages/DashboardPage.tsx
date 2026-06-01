import { useQuery } from '@tanstack/react-query';
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { getDashboard } from '../api/analyticsApi';
import { getExpenses } from '../api/expenseApi';
import { MONTH_NAMES } from '../utils';
import { TrendingUp, TrendingDown, DollarSign, Receipt, BarChart3 } from 'lucide-react';
import { useMoney } from '../hooks/useMoney';
import { useAuthStore } from '../store/authStore';
import { useFinanceStore } from '../store/financeStore';
import { convertCurrency } from '../utils/currency';

const COLORS = ['var(--brand)','#3b82f6','#8b5cf6','var(--success)','#ec4899','#6366f1'];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { format, displayCurrency } = useMoney();
  const { incomes } = useFinanceStore();
  const { data: dash } = useQuery({ queryKey: ['dashboard'], queryFn: () => getDashboard().then(r => r.data.data) });
  const { data: expPage } = useQuery({ queryKey: ['expenses-recent'], queryFn: () => getExpenses({ size: 5 }).then(r => r.data.data) });

  const trend = (dash?.monthlyTrend || []).map((t: any) => ({
    name: MONTH_NAMES[(t.month || 1) - 1],
    amount: Number(t.total || 0)
  }));
  const breakdown = (dash?.categoryBreakdown || []).map((b: any, i: number) => ({
    name: b.category, value: Number(b.total || 0), color: COLORS[i % COLORS.length]
  }));
  const thisMonth = Number(dash?.totalThisMonth || 0);
  const lastMonth = Number(dash?.totalLastMonth || 0);
  const diff = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth * 100).toFixed(1) : '0';
  const recent = expPage?.content || [];
  const baseCurrency = user?.currency || 'USD';
  const topCategory = breakdown[0];
  const dailyAverage = thisMonth / new Date().getDate();
  const monthProjection = dailyAverage * new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const monthKey = new Date().toISOString().slice(0, 7);
  const monthlyIncome = incomes
    .filter(income => income.incomeDate.startsWith(monthKey))
    .reduce((sum, income) => sum + convertCurrency(Number(income.amount), income.currency, baseCurrency), 0);
  const netCashFlow = monthlyIncome - thisMonth;
  const savingsRate = monthlyIncome > 0 ? Math.round((netCashFlow / monthlyIncome) * 100) : 0;

  const stat = (label: string, value: string, icon: React.ReactNode, sub?: string, up?: boolean) => (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 6 }}>{label}</p>
          <p style={{ fontSize: 24, fontWeight: 700, fontFamily: 'Space Mono, monospace', color: 'var(--text)' }}>{value}</p>
          {sub && <p style={{ fontSize: 12, marginTop: 4, color: up === false ? 'var(--danger)' : 'var(--success)' }}>{sub}</p>}
        </div>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(232,160,32,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand)' }}>{icon}</div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '2rem', fontSize: 14 }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: '2rem' }}>
        {stat('This Month', format(thisMonth, baseCurrency), <DollarSign size={20} />, `${diff}% vs last month`, Number(diff) <= 0)}
        {stat('Last Month', format(lastMonth, baseCurrency), <TrendingDown size={20} />)}
        {stat('Transactions', String(expPage?.totalElements || 0), <Receipt size={20} />)}
        {stat('Avg / Day', format(dailyAverage, baseCurrency), <TrendingUp size={20} />)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: '2rem' }}>
        {stat('Income', format(monthlyIncome, baseCurrency), <DollarSign size={20} />, 'Tracked this month')}
        {stat('Net Cash Flow', format(netCashFlow, baseCurrency), <TrendingUp size={20} />, `${savingsRate}% savings rate`, netCashFlow >= 0)}
        {stat('Projected Month', format(monthProjection, baseCurrency), <TrendingUp size={20} />, `Shown in ${displayCurrency}`)}
        {stat('Top Category', topCategory?.name || 'No data', <BarChart3 size={20} />, topCategory ? format(topCategory.value, baseCurrency) : 'Add expenses to see this')}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: '2rem' }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem' }}>
          <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: '1rem' }}>Monthly Trend</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--brand)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--border)', border: '1px solid var(--border-strong)', borderRadius: 8, color: 'var(--text)' }} formatter={(value: any) => [format(Number(value), baseCurrency), 'Spent']} />
              <Area type="monotone" dataKey="amount" stroke="var(--brand)" fill="url(#grad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem' }}>
          <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: '1rem' }}>By Category</p>
          {breakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={breakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                  {breakdown.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--border)', border: '1px solid var(--border-strong)', borderRadius: 8, color: 'var(--text)' }} formatter={(value: any) => [format(Number(value), baseCurrency), 'Spent']} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--subtle)' }}>No data yet</div>}
        </div>
      </div>

      {/* Recent expenses */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem' }}>
        <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: '1rem' }}>Recent Expenses</p>
        {recent.length === 0 ? (
          <p style={{ color: 'var(--subtle)', fontSize: 14, textAlign: 'center', padding: '2rem' }}>No expenses yet. Add your first one!</p>
        ) : recent.map((e: any) => (
          <div key={e.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: e.category?.colorHex + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>💰</div>
              <div>
                <p style={{ color: 'var(--text)', fontSize: 14, fontWeight: 500 }}>{e.title}</p>
                <p style={{ color: 'var(--muted)', fontSize: 12 }}>{e.category?.name} · {e.expenseDate}</p>
              </div>
            </div>
            <p style={{ fontFamily: 'Space Mono, monospace', color: 'var(--brand)', fontWeight: 700 }}>
              {format(e.amount, e.currency)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

