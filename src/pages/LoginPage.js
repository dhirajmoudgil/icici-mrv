import { useState } from 'react';
import { loginUser } from '../services/authService';
import { APP_NAME, APP_SUBTITLE, APP_LOGO } from '../config/appConfig';

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginUser(email.trim(), password);
      // AuthContext listener will handle redirect automatically
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError('Invalid email or password. Please try again.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many attempts. Please wait a moment and try again.');
      } else {
        setError('Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.outer}>
      {/* Left panel – branding */}
      <div style={styles.left}>
        <div style={styles.brandingInner}>
          <div style={styles.logoBox}>{APP_LOGO}</div>
          <h1 style={styles.brandName}>{APP_NAME}</h1>
          <p style={styles.brandSub}>{APP_SUBTITLE}</p>

          <div style={styles.featureList}>
            {[
              { icon: '🌿', text: 'Live Carbon MRV Dashboard' },
              { icon: '📊', text: 'IPCC & FSI Compliant Calculations' },
              { icon: '🌍', text: 'Jharkhand District Monitoring' },
              { icon: '📋', text: 'ESG & GRI Reporting' },
            ].map(f => (
              <div key={f.icon} style={styles.featureItem}>
                <span style={styles.featureIcon}>{f.icon}</span>
                <span style={styles.featureText}>{f.text}</span>
              </div>
            ))}
          </div>

          <div style={styles.methodBadges}>
            {['GRI Standards','BRSR / SEBI','IPCC Tier 1','VCS / Verra','CEA India EF'].map(b => (
              <span key={b} style={styles.methodBadge}>{b}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel – login form */}
      <div style={styles.right}>
        <div style={styles.formCard}>
          <div style={styles.formHeader}>
            <h2 style={styles.formTitle}>Sign in</h2>
            <p style={styles.formSub}>Enter your credentials to access the platform</p>
          </div>

          <form onSubmit={handleLogin} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
                placeholder="you@example.com"
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                style={styles.input}
              />
            </div>

            {error && (
              <div style={styles.errorBox}>
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ ...styles.loginBtn, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'Signing in…' : 'Sign in →'}
            </button>
          </form>

          <p style={styles.contactNote}>
            Don't have an account? Contact your platform administrator.
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  outer: {
    minHeight: '100vh',
    display: 'flex',
    fontFamily: "'DM Sans', sans-serif",
    background: '#f8f6f4',
  },
  left: {
    flex: '0 0 480px',
    background: 'linear-gradient(145deg, #1a0e07 0%, #2d1a0a 50%, #1a1412 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 40px',
    position: 'relative',
    overflow: 'hidden',
  },
  brandingInner: {
    position: 'relative', zIndex: 1,
  },
  logoBox: {
    width: 56, height: 56,
    background: '#F06321',
    borderRadius: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 28,
    marginBottom: 20,
    boxShadow: '0 8px 24px rgba(240,99,33,0.40)',
  },
  brandName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 28, fontWeight: 800,
    color: '#f8f6f4',
    lineHeight: 1.15,
    marginBottom: 6,
  },
  brandSub: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 10, color: '#F06321',
    letterSpacing: '.1em',
    marginBottom: 36,
  },
  featureList: { display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 36 },
  featureItem: { display: 'flex', alignItems: 'center', gap: 12 },
  featureIcon: { fontSize: 18, width: 28 },
  featureText: { color: 'rgba(248,246,244,0.75)', fontSize: 13 },
  methodBadges: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  methodBadge: {
    background: 'rgba(240,99,33,0.15)',
    border: '1px solid rgba(240,99,33,0.30)',
    borderRadius: 20, padding: '3px 10px',
    fontSize: 10, color: '#F06321',
    fontFamily: "'IBM Plex Mono', monospace",
  },
  right: {
    flex: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px 24px',
  },
  formCard: {
    width: '100%', maxWidth: 400,
    background: '#fff',
    border: '1px solid #e8e2dc',
    borderRadius: 16,
    padding: '36px 32px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
  },
  formHeader: { marginBottom: 28 },
  formTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 26, fontWeight: 800,
    color: '#1a1412', marginBottom: 6,
  },
  formSub: { color: '#6b5f58', fontSize: 13 },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: 5 },
  label: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 10, color: '#a89a92',
    textTransform: 'uppercase', letterSpacing: '.05em',
  },
  input: {
    background: '#f8f6f4',
    border: '1px solid #e8e2dc',
    borderRadius: 8, padding: '10px 12px',
    color: '#1a1412', fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  },
  errorBox: {
    background: 'rgba(220,38,38,0.07)',
    border: '1px solid rgba(220,38,38,0.25)',
    borderRadius: 8, padding: '10px 12px',
    color: '#dc2626', fontSize: 12,
    display: 'flex', alignItems: 'center', gap: 8,
  },
  loginBtn: {
    background: '#F06321',
    color: '#fff', border: 'none',
    borderRadius: 8, padding: '12px',
    fontSize: 14, fontWeight: 600,
    cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'all 0.18s',
    boxShadow: '0 4px 14px rgba(240,99,33,0.30)',
    marginTop: 4,
  },
  contactNote: {
    marginTop: 20, textAlign: 'center',
    color: '#a89a92', fontSize: 12,
  },
};
