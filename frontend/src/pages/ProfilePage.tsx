import { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { User, Mail, Globe, DollarSign, Moon, Sun, Coins } from 'lucide-react';
import { getInitials } from '../utils';
import { useSettingsStore } from '../store/settingsStore';
import { CURRENCIES } from '../utils/currency';

const inputStyle: React.CSSProperties = {
  width: '100%', background: 'var(--bg)', border: '1px solid var(--border-strong)', borderRadius: 10,
  padding: '10px 14px', color: 'var(--text)', fontSize: 14, outline: 'none', fontFamily: 'Outfit, sans-serif',
};

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { theme, toggleTheme, displayCurrency, setDisplayCurrency } = useSettingsStore();
  const [editing, setEditing] = useState(false);

  if (!user) return null;
  return (
    <div style={{ padding: '2rem', maxWidth: 600 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: '2rem' }}>Profile</h1>
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '2rem', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: '2rem' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: 'var(--bg)' }}>
            {getInitials(user.fullName)}
          </div>
          <div>
            <p style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>{user.fullName}</p>
            <p style={{ fontSize: 14, color: 'var(--muted)' }}>{user.role}</p>
          </div>
          <button onClick={() => setEditing(!editing)} style={{ marginLeft: 'auto', padding: '8px 16px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'none', color: 'var(--text)', cursor: 'pointer', fontSize: 14, fontFamily: 'Outfit, sans-serif' }}>
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>
        {[
          { icon: <Mail size={16}/>, label: 'Email', value: user.email },
          { icon: <DollarSign size={16}/>, label: 'Currency', value: user.currency },
          { icon: <Globe size={16}/>, label: 'Timezone', value: user.timezone || 'UTC' },
          { icon: <User size={16}/>, label: 'Role', value: user.role },
        ].map(({ icon, label, value }) => (
          <div key={label} style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
            <div style={{ color: 'var(--muted)', width: 20 }}>{icon}</div>
            <span style={{ color: 'var(--muted)', fontSize: 13, width: 100 }}>{label}</span>
            {editing && label !== 'Role' && label !== 'Email' ? (
              <input defaultValue={value} style={{ ...inputStyle, flex: 1 }} />
            ) : (
              <span style={{ color: 'var(--text)', fontSize: 14, flex: 1 }}>{value}</span>
            )}
          </div>
        ))}
        {editing && (
          <button style={{ marginTop: '1.5rem', width: '100%', padding: '12px', borderRadius: 10, border: 'none', background: 'var(--brand)', color: 'var(--bg)', fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
            Save Changes
          </button>
        )}
      </div>
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.5rem' }}>
        <p style={{ color: 'var(--text)', fontWeight: 700, fontSize: 16, marginBottom: '1rem' }}>Preferences</p>
        <div style={{ display: 'grid', gap: 12 }}>
          <button onClick={toggleTheme}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--bg)', color: 'var(--text)', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              Theme
            </span>
            <span style={{ color: 'var(--muted)', fontSize: 13 }}>{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gap: 10, alignItems: 'center' }}>
            <Coins size={17} color="var(--muted)" />
            <div>
              <label style={{ color: 'var(--muted)', fontSize: 13, display: 'block', marginBottom: 6 }}>Display currency</label>
              <select value={displayCurrency} onChange={event => setDisplayCurrency(event.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                {CURRENCIES.map(currency => <option key={currency.code} value={currency.code}>{currency.code} - {currency.name}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

