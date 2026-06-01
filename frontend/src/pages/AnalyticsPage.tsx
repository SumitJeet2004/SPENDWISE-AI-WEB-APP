import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { getDashboard } from '../api/analyticsApi';
import { MONTH_NAMES } from '../utils';
import { useMoney } from '../hooks/useMoney';
import { useAuthStore } from '../store/authStore';

const COLORS = ['var(--brand)','#3b82f6','#8b5cf6','var(--success)','#ec4899','#6366f1','#f59e0b','#14b8a6'];
const card = { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.25rem' };

export default function AnalyticsPage() {
  const { user } = useAuthStore();
  const { format, displayCurrency } = useMoney();
  const baseCurrency = user?.currency || 'USD';
  const { data: dash, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => getDashboard().then(r => r.data.data),
  });

  const trend = (dash?.monthlyTrend || []).map((t: any) => ({
    name: MONTH_NAMES[(t.month || 1) - 1],
    amount: Number(t.total || 0),
  }));

  const breakdown = (dash?.categoryBreakdown || []).map((b: any, i: number) => ({
    name: b.category,
    value: Number(b.total || 0),
    color: COLORS[i % COLORS.length],
  }));

  const tooltipStyle = { contentStyle: { background: 'var(--border)', border: '1px solid var(--border-strong)', borderRadius: 8, color: 'var(--text)' } };

  if (isLoading) return <div style={{ padding: '2rem', color: 'var(--muted)' }}>Loading analytics...</div>;

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>Analytics</h1>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: '2rem' }}>Spending insights for the current year, shown in {displayCurrency}</p>

      {/* Monthly spend bar chart */}
      <div style={{ ...card, marginBottom: 16 }}>
        <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: '1rem' }}>Monthly Spending</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={trend}>
            <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => format(Number(v), baseCurrency)} />
            <Tooltip {...tooltipStyle} formatter={(v: any) => [format(Number(v), baseCurrency), 'Spent']} />
            <Bar dataKey="amount" fill="var(--brand)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Category breakdown pie */}
        <div style={card}>
          <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: '1rem' }}>Category Breakdown</p>
          {breakdown.length === 0 ? (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--subtle)' }}>No data this month</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={breakdown} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {breakdown.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip {...tooltipStyle} formatter={(v: any) => [format(Number(v), baseCurrency)]} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Area chart */}
        <div style={card}>
          <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: '1rem' }}>Cumulative Trend</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} formatter={(v: any) => [format(Number(v), baseCurrency), 'Spent']} />
              <Area type="monotone" dataKey="amount" stroke="#3b82f6" fill="url(#areaGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category table */}
      {breakdown.length > 0 && (
        <div style={card}>
          <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: '1rem' }}>Category Summary — This Month</p>
          {breakdown.map((b: any, i: number) => {
            const total = breakdown.reduce((s: number, x: any) => s + x.value, 0);
            const pct = total > 0 ? (b.value / total * 100).toFixed(1) : '0';
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < breakdown.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: b.color, flexShrink: 0 }} />
                <span style={{ flex: 1, color: 'var(--text)', fontSize: 14 }}>{b.name}</span>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>{pct}%</span>
                <span style={{ fontFamily: 'Space Mono, monospace', color: 'var(--brand)', fontWeight: 700, fontSize: 14 }}>{format(b.value, baseCurrency)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

