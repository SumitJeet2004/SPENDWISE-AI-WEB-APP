import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, TrendingUp } from 'lucide-react';
import { login, register } from '../api/authApi';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login: storeLogin } = useAuthStore();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      let res;
      if (tab === 'login') {
        res = await login(form.email, form.password);
      } else {
        res = await register(form.fullName, form.email, form.password);
      }
      const { token, user } = res.data.data;
      storeLogin(token, user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const inp = (field: string, val: string) => setForm(f => ({ ...f, [field]: val }));

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={22} color="var(--bg)" />
            </div>
            <span style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)' }}>SpendWise AI</span>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Smart expense tracking for everyone</p>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border-strong)', borderRadius: 16, padding: '2rem' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: 10, padding: 4, marginBottom: '1.5rem' }}>
            {(['login', 'register'] as const).map(t => (
              <button key={t} onClick={() => { setTab(t); setError(''); }}
                style={{ flex: 1, padding: '8px', borderRadius: 8, border: 'none', cursor: 'pointer',
                  background: tab === t ? 'var(--brand)' : 'transparent',
                  color: tab === t ? 'var(--bg)' : 'var(--muted)',
                  fontWeight: tab === t ? 600 : 400, fontSize: 14, fontFamily: 'Outfit, sans-serif' }}>
                {t === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {tab === 'register' && (
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Full Name</label>
                <input value={form.fullName} onChange={e => inp('fullName', e.target.value)} required
                  placeholder="Alex Johnson"
                  style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border-strong)', borderRadius: 10, padding: '10px 14px', color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'Outfit, sans-serif' }} />
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Email</label>
              <input value={form.email} onChange={e => inp('email', e.target.value)} required type="email"
                placeholder="you@example.com"
                style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border-strong)', borderRadius: 10, padding: '10px 14px', color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'Outfit, sans-serif' }} />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input value={form.password} onChange={e => inp('password', e.target.value)} required
                  type={showPass ? 'text' : 'password'} placeholder="••••••••"
                  style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border-strong)', borderRadius: 10, padding: '10px 42px 10px 14px', color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'Outfit, sans-serif' }} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: '1rem', padding: '8px 12px', background: 'rgba(226,88,88,0.1)', borderRadius: 8 }}>{error}</p>}

            <button type="submit" disabled={loading}
              style={{ width: '100%', background: loading ? 'var(--muted)' : 'var(--brand)', color: 'var(--bg)', border: 'none', borderRadius: 10, padding: '12px', fontWeight: 700, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'Outfit, sans-serif' }}>
              {loading ? 'Please wait...' : tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {tab === 'login' && (
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: 12, color: 'var(--subtle)' }}>
              Demo: <span style={{ color: 'var(--brand)' }}>alex@spendwise.dev</span> / <span style={{ color: 'var(--brand)' }}>Demo@1234</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

