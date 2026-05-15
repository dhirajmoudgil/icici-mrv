import { useState } from 'react';
import { logoutUser } from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { APP_NAME, APP_SUBTITLE, APP_LOGO, ROLES } from '../config/appConfig';

const TABS = [
  { id: 'dashboard',  label: 'Dashboard',    roles: [ROLES.ADMIN, ROLES.USER] },
  { id: 'entry',      label: 'Data Entry',   roles: [ROLES.ADMIN, ROLES.USER] },
  { id: 'calculator', label: 'Calculator',   roles: [ROLES.ADMIN, ROLES.USER] },
  { id: 'reports',    label: 'Reports & ESG',roles: [ROLES.ADMIN, ROLES.USER] },
  { id: 'admin',      label: 'Admin',        roles: [ROLES.ADMIN] },
];

export default function Navbar({ activeTab, onTabChange, syncStatus }) {
  const { profile } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const role = profile?.role || ROLES.USER;
  const visibleTabs = TABS.filter(t => t.roles.includes(role));

  async function handleLogout() {
    setLoggingOut(true);
    await logoutUser();
  }

  const initials = profile?.name
    ? profile.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <nav style={styles.nav}>
      {/* Brand */}
      <div style={styles.brand}>
        <div style={styles.logoBox}>{APP_LOGO}</div>
        <div>
          <div style={styles.brandText}>{APP_NAME}</div>
          <div style={styles.brandSub}>{APP_SUBTITLE}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {visibleTabs.map(tab => (
          <button
            key={tab.id}
            style={{
              ...styles.tab,
              ...(activeTab === tab.id ? styles.tabActive : {}),
            }}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Right side */}
      <div style={styles.right}>
        {/* Sync indicator */}
        <span style={{ ...styles.syncDot, color: syncStatus === 'syncing' ? '#d97706' : '#16a34a' }}>
          {syncStatus === 'syncing' ? '⟳ Syncing…' : '● Synced'}
        </span>

        {/* Live badge */}
        <div className="live-badge">
          <div className="live-dot" />
          Live
        </div>

        {/* User pill */}
        <div style={styles.userPill}>
          <div style={{
            ...styles.avatar,
            background: role === ROLES.ADMIN ? '#F06321' : '#2563eb',
          }}>
            {initials}
          </div>
          <div>
            <div style={styles.userName}>{profile?.name || 'User'}</div>
            <div style={styles.userRole}>{role === ROLES.ADMIN ? 'Admin' : 'User'}</div>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          style={styles.logoutBtn}
          title="Sign out"
        >
          {loggingOut ? '…' : '→⎸'}
        </button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 200,
    background: 'rgba(255,255,255,0.97)',
    backdropFilter: 'blur(16px)',
    borderBottom: '1px solid #e8e2dc',
    display: 'flex', alignItems: 'center',
    height: 54, padding: 0,
    boxShadow: '0 1px 6px rgba(0,0,0,0.06)',
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '0 20px',
    borderRight: '1px solid #e8e2dc',
    height: '100%',
  },
  logoBox: {
    width: 34, height: 34,
    background: '#F06321',
    borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 18, flexShrink: 0,
  },
  brandText: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 13, fontWeight: 700, color: '#1a1412',
  },
  brandSub: {
    fontSize: 9, color: '#F06321',
    fontFamily: "'IBM Plex Mono', monospace",
    letterSpacing: '.06em',
  },
  tabs: {
    display: 'flex', height: '100%',
    padding: '0 8px', gap: 2, alignItems: 'center',
  },
  tab: {
    padding: '5px 13px', borderRadius: 5,
    fontSize: 12, fontWeight: 500, cursor: 'pointer',
    color: '#6b5f58', border: 'none', background: 'none',
    transition: 'all 0.18s',
    fontFamily: "'DM Sans', sans-serif",
  },
  tabActive: {
    background: 'rgba(240,99,33,0.10)',
    color: '#F06321',
  },
  right: {
    marginLeft: 'auto',
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '0 14px',
  },
  syncDot: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 10,
  },
  userPill: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: '#f8f6f4',
    border: '1px solid #e8e2dc',
    borderRadius: 20, padding: '4px 10px',
  },
  avatar: {
    width: 24, height: 24, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 9, fontWeight: 700, color: '#fff',
    flexShrink: 0,
  },
  userName: { fontSize: 11, fontWeight: 600, lineHeight: 1.2 },
  userRole: { fontSize: 9, color: '#a89a92', lineHeight: 1.2 },
  logoutBtn: {
    background: 'none', border: '1px solid #e8e2dc',
    borderRadius: 6, padding: '4px 10px',
    cursor: 'pointer', color: '#a89a92',
    fontSize: 14, transition: 'all 0.15s',
  },
};
