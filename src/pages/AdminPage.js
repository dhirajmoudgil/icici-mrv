import { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { setUserProfile, getAllUsers, updateUserProfile, deleteUserProfile } from '../services/db';
import { saveFormulas } from '../services/db';
import { useFormulas } from '../hooks/useFormulas';
import { DEFAULT_FORMULAS, ROLES } from '../config/appConfig';

// ── User Management ────────────────────────────────────────────────
function UserManager({ showToast }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: ROLES.USER });
  const [creating, setCreating] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const list = await getAllUsers();
      setUsers(list);
    } catch (e) { showToast('Failed to load users', 'error'); }
    setLoading(false);
  }

  async function handleCreateUser() {
    if (!form.name || !form.email || !form.password) {
      showToast('Please fill all fields', 'error'); return;
    }
    if (form.password.length < 6) {
      showToast('Password must be at least 6 characters', 'error'); return;
    }
    setCreating(true);
    try {
      // Save admin's current session info
      const adminUser = auth.currentUser;

      // Create new user (this temporarily logs in as the new user)
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await setUserProfile(cred.user.uid, {
        name: form.name, email: form.email, role: form.role,
        createdAt: new Date().toISOString(),
      });

      // Re-sign in as admin — we need admin's password for this
      // Show a prompt to the admin to re-enter their password
      showToast(`User "${form.name}" created. Please sign in again as Admin.`, 'success');
      setShowForm(false);
      setForm({ name: '', email: '', password: '', role: ROLES.USER });
      setShowPasswordPrompt(true);
      loadUsers();
    } catch (e) {
      if (e.code === 'auth/email-already-in-use') showToast('Email already in use', 'error');
      else showToast('Failed to create user: ' + e.message, 'error');
    }
    setCreating(false);
  }

  async function handleRoleChange(uid, newRole) {
    try {
      await updateUserProfile(uid, { role: newRole });
      showToast('Role updated', 'success');
      loadUsers();
    } catch (e) { showToast('Failed to update role', 'error'); }
  }

  async function handleDeleteUser(uid, name) {
    if (!window.confirm(`Remove "${name}" from the platform? (This removes their profile only — Firebase auth account stays)`)) return;
    try {
      await deleteUserProfile(uid);
      showToast(`${name} removed`, 'info');
      loadUsers();
    } catch (e) { showToast('Failed to delete', 'error'); }
  }

  return (
    <div className="admin-card" style={{ gridColumn: '1 / -1' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div className="admin-card-title" style={{ marginBottom: 0 }}>User Management</div>
        <button className="btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Create User'}
        </button>
      </div>

      {showPasswordPrompt && (
        <div style={styles.warningBanner}>
          ⚠️ <strong>Re-authentication required.</strong> Creating a user temporarily signs you out of Firebase. Please refresh the page and sign back in as Admin.
          <button className="btn-sm" style={{ marginLeft: 10 }} onClick={() => window.location.reload()}>Refresh Now</button>
        </div>
      )}

      {showForm && (
        <div style={styles.createForm}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <div className="fg">
              <label>Full Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Raj Kumar" />
            </div>
            <div className="fg">
              <label>Email Address</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="user@example.com" />
            </div>
            <div className="fg">
              <label>Password (min 6 chars)</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            <div className="fg">
              <label>Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value={ROLES.USER}>Normal User</option>
                <option value={ROLES.ADMIN}>Admin</option>
              </select>
            </div>
          </div>
          <button className="btn-primary" onClick={handleCreateUser} disabled={creating}>
            {creating ? 'Creating…' : 'Create User'}
          </button>
          <p style={{ marginTop: 8, fontSize: 11, color: 'var(--text3)' }}>
            Note: After creating a user, you will need to sign back in as admin (Firebase limitation on frontend-only apps).
          </p>
        </div>
      )}

      {loading
        ? <p style={{ color: 'var(--text3)', fontSize: 12 }}>Loading users…</p>
        : (
          <table className="data-table" style={{ marginTop: showForm ? 16 : 0 }}>
            <thead><tr>
              <th>Name</th><th>Email</th><th>Role</th><th>Created</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ padding: '8px 10px', fontWeight: 500 }}>{u.name}</td>
                  <td style={{ padding: '8px 10px', fontFamily: "'IBM Plex Mono', monospace", fontSize: 11 }}>{u.email}</td>
                  <td style={{ padding: '8px 10px' }}>
                    <select className="dt-select" value={u.role}
                      onChange={e => handleRoleChange(u.id, e.target.value)}
                      style={{ background: 'var(--bg3)', borderRadius: 4, padding: '3px 6px', fontSize: 11 }}>
                      <option value={ROLES.USER}>User</option>
                      <option value={ROLES.ADMIN}>Admin</option>
                    </select>
                  </td>
                  <td style={{ padding: '8px 10px', fontSize: 11, color: 'var(--text3)', fontFamily: "'IBM Plex Mono', monospace" }}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td style={{ padding: '8px 10px' }}>
                    <button className="btn-sm danger" onClick={() => handleDeleteUser(u.id, u.name)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </div>
  );
}

// ── Formula Editor ─────────────────────────────────────────────────
function FormulaEditor({ showToast }) {
  const liveFormulas = useFormulas();
  const [formulas, setFormulas] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (liveFormulas && !formulas) setFormulas(JSON.parse(JSON.stringify(liveFormulas)));
  }, [liveFormulas]);

  function setVal(path, val) {
    const f = JSON.parse(JSON.stringify(formulas));
    const parts = path.split('.');
    let obj = f;
    for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
    obj[parts[parts.length - 1]] = parseFloat(val) || 0;
    setFormulas(f);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveFormulas(formulas);
      showToast('Formula constants saved & applied globally', 'success');
    } catch (e) { showToast('Failed to save formulas', 'error'); }
    setSaving(false);
  }

  function handleReset() {
    setFormulas(JSON.parse(JSON.stringify(DEFAULT_FORMULAS)));
    showToast('Reset to default values — click Save to apply', 'info');
  }

  if (!formulas) return <div style={{ padding: 20, color: 'var(--text3)' }}>Loading formula editor…</div>;

  const speciesKeys = Object.keys(formulas.plantation.species);

  return (
    <div className="admin-card" style={{ gridColumn: '1 / -1' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div className="admin-card-title" style={{ marginBottom: 0 }}>Formula Constants Editor</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-sm secondary" onClick={handleReset}>Reset to Defaults</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ padding: '6px 16px', fontSize: 12 }}>
            {saving ? 'Saving…' : '💾 Save & Apply'}
          </button>
        </div>
      </div>

      <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 20 }}>
        Changes here affect all calculations across the platform instantly — for all users.
      </p>

      {/* Plantation constants */}
      <div className="formula-section">
        <div className="formula-section-title">🌳 Plantation — IPCC Tier 1</div>
        <div className="formula-grid" style={{ marginBottom: 12 }}>
          <div className="formula-item">
            <label>Default MAI (m³/ha/yr)</label>
            <input type="number" step="0.1" value={formulas.plantation.mai}
              onChange={e => setVal('plantation.mai', e.target.value)} />
          </div>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: "'IBM Plex Mono', monospace", marginBottom: 8 }}>Species Factors (BEF = Biomass Expansion Factor, WD = Wood Density, R = Root:Shoot)</div>
        {speciesKeys.map(sp => (
          <div key={sp} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--brand)', marginBottom: 6 }}>
              {formulas.plantation.species[sp].label}
            </div>
            <div className="formula-grid">
              <div className="formula-item">
                <label>BEF</label>
                <input type="number" step="0.01" value={formulas.plantation.species[sp].bef}
                  onChange={e => setVal(`plantation.species.${sp}.bef`, e.target.value)} />
              </div>
              <div className="formula-item">
                <label>Wood Density (WD)</label>
                <input type="number" step="0.01" value={formulas.plantation.species[sp].wd}
                  onChange={e => setVal(`plantation.species.${sp}.wd`, e.target.value)} />
              </div>
              <div className="formula-item">
                <label>Root:Shoot (R)</label>
                <input type="number" step="0.01" value={formulas.plantation.species[sp].r}
                  onChange={e => setVal(`plantation.species.${sp}.r`, e.target.value)} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Solar constants */}
      <div className="formula-section">
        <div className="formula-section-title">☀️ Solar — CEA India Eastern Region</div>
        <div className="formula-grid">
          <div className="formula-item">
            <label>Grid Emission Factor (kgCO₂/kWh)</label>
            <input type="number" step="0.01" value={formulas.solar.gridEmissionFactor}
              onChange={e => setVal('solar.gridEmissionFactor', e.target.value)} />
          </div>
          <div className="formula-item">
            <label>Diesel Factor (kgCO₂/L)</label>
            <input type="number" step="0.01" value={formulas.solar.dieselFactor}
              onChange={e => setVal('solar.dieselFactor', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Watershed constants */}
      <div className="formula-section">
        <div className="formula-section-title">💧 Watershed — IPCC Soil Carbon</div>
        <div className="formula-grid">
          <div className="formula-item"><label>Pond Capacity (m³ per pond)</label>
            <input type="number" value={formulas.watershed.pondCapacity} onChange={e => setVal('watershed.pondCapacity', e.target.value)} /></div>
          <div className="formula-item"><label>Dam Capacity (m³ per dam)</label>
            <input type="number" value={formulas.watershed.damCapacity} onChange={e => setVal('watershed.damCapacity', e.target.value)} /></div>
          <div className="formula-item"><label>Bund Capacity (m³/metre)</label>
            <input type="number" value={formulas.watershed.bundCapacity} onChange={e => setVal('watershed.bundCapacity', e.target.value)} /></div>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: "'IBM Plex Mono', monospace", margin: '10px 0 6px' }}>Soil Multipliers</div>
        <div className="formula-grid">
          {Object.keys(formulas.watershed.soilFactors).map(k => (
            <div key={k} className="formula-item">
              <label>{k.charAt(0).toUpperCase() + k.slice(1)}</label>
              <input type="number" step="0.1" value={formulas.watershed.soilFactors[k]}
                onChange={e => setVal(`watershed.soilFactors.${k}`, e.target.value)} />
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: "'IBM Plex Mono', monospace", margin: '10px 0 6px' }}>Rainfall Multipliers</div>
        <div className="formula-grid">
          {Object.keys(formulas.watershed.rainfallFactors).map(k => (
            <div key={k} className="formula-item">
              <label>{k.charAt(0).toUpperCase() + k.slice(1)}</label>
              <input type="number" step="0.05" value={formulas.watershed.rainfallFactors[k]}
                onChange={e => setVal(`watershed.rainfallFactors.${k}`, e.target.value)} />
            </div>
          ))}
        </div>
      </div>

      {/* Circular constants */}
      <div className="formula-section">
        <div className="formula-section-title">♻️ Circular Economy — IPCC CH₄ / UNFCCC</div>
        <div className="formula-grid">
          <div className="formula-item"><label>CH₄ GWP Factor</label>
            <input type="number" value={formulas.circular.ch4Factor} onChange={e => setVal('circular.ch4Factor', e.target.value)} /></div>
          <div className="formula-item"><label>CH₄ Yield (m³/m³ biogas)</label>
            <input type="number" step="0.01" value={formulas.circular.ch4YieldFactor} onChange={e => setVal('circular.ch4YieldFactor', e.target.value)} /></div>
          <div className="formula-item"><label>Fertilizer Factor (kgCO₂e/kg)</label>
            <input type="number" step="0.1" value={formulas.circular.fertFactor} onChange={e => setVal('circular.fertFactor', e.target.value)} /></div>
          <div className="formula-item"><label>Vermicompost C Factor</label>
            <input type="number" step="0.01" value={formulas.circular.vermiCFactor} onChange={e => setVal('circular.vermiCFactor', e.target.value)} /></div>
          <div className="formula-item"><label>Biomass Factor (tCO₂e/t)</label>
            <input type="number" step="0.01" value={formulas.circular.biomassFactor} onChange={e => setVal('circular.biomassFactor', e.target.value)} /></div>
        </div>
      </div>
    </div>
  );
}

// ── Admin Page ─────────────────────────────────────────────────────
export default function AdminPage({ data, showToast }) {
  const [tab, setTab] = useState('users');
  const totalRecords = (data.plant?.length || 0) + (data.water?.length || 0) + (data.solar?.length || 0) + (data.circular?.length || 0);

  return (
    <div className="page" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div className="sh"><div className="sh-title">Platform Administration</div></div>

      <div className="mod-tabs" style={{ marginBottom: 20 }}>
        <button className={`mod-tab${tab === 'users' ? ' active' : ''}`} onClick={() => setTab('users')}>👥 User Management</button>
        <button className={`mod-tab${tab === 'formulas' ? ' active' : ''}`} onClick={() => setTab('formulas')}>🧪 Formula Editor</button>
        <button className={`mod-tab${tab === 'status' ? ' active' : ''}`} onClick={() => setTab('status')}>⚙️ Platform Status</button>
      </div>

      {tab === 'users' && (
        <div className="admin-grid">
          <UserManager showToast={showToast} />
        </div>
      )}

      {tab === 'formulas' && (
        <div className="admin-grid">
          <FormulaEditor showToast={showToast} />
        </div>
      )}

      {tab === 'status' && (
        <div className="admin-grid">
          <div className="admin-card">
            <div className="admin-card-title">Platform Status</div>
            <div className="status-row"><span>API Uptime</span><span style={{ color: 'var(--green)' }}>99.8%</span></div>
            <div className="status-row"><span>Data Records</span><span style={{ color: 'var(--brand)' }}>{totalRecords}</span></div>
            <div className="status-row"><span>Auth Provider</span><span style={{ color: 'var(--teal)' }}>Firebase Email/Password</span></div>
            <div className="status-row"><span>Database</span><span style={{ color: 'var(--teal)' }}>Firestore (real-time)</span></div>
          </div>
          <div className="admin-card">
            <div className="admin-card-title">User Roles</div>
            <div className="status-row"><span>Admin</span><span style={{ color: 'var(--brand)' }}>All tabs + Formula Editor + User Mgmt</span></div>
            <div className="status-row"><span>User</span><span style={{ color: 'var(--blue)' }}>Dashboard + Data Entry + Calculator + Reports</span></div>
          </div>
          <div className="admin-card">
            <div className="admin-card-title">Technology Stack</div>
            <div className="status-row"><span>Frontend</span><span style={{ color: 'var(--brand)' }}>React 18</span></div>
            <div className="status-row"><span>Auth</span><span style={{ color: 'var(--teal)' }}>Firebase Auth</span></div>
            <div className="status-row"><span>Database</span><span style={{ color: 'var(--amber)' }}>Firestore</span></div>
            <div className="status-row"><span>Hosting</span><span style={{ color: 'var(--green)' }}>Firebase Hosting</span></div>
            <div className="status-row"><span>Charts</span><span style={{ color: 'var(--blue)' }}>Chart.js + react-chartjs-2</span></div>
          </div>
          <div className="admin-card">
            <div className="admin-card-title">Scalability Roadmap</div>
            {[
              { phase: 'PHASE 1 · LIVE', title: 'MRV Core Platform', color: 'var(--brand)' },
              { phase: 'PHASE 2 · Q3 2025', title: 'GIS & Satellite Integration', color: 'var(--teal)' },
              { phase: 'PHASE 3 · Q1 2026', title: 'AI Predictive Analytics', color: 'var(--amber)' },
              { phase: 'PHASE 4 · Q3 2026', title: 'Carbon Credit Marketplace', color: 'var(--blue)' },
            ].map(r => (
              <div key={r.phase} className="status-row">
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10 }}>{r.phase}</span>
                <span style={{ color: r.color }}>{r.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  createForm: {
    background: 'var(--bg3)', border: '1px solid var(--border-light)',
    borderRadius: 'var(--r)', padding: 16, marginBottom: 16,
  },
  warningBanner: {
    background: 'rgba(217,119,6,0.10)',
    border: '1px solid rgba(217,119,6,0.30)',
    borderRadius: 8, padding: '10px 14px',
    fontSize: 12, color: 'var(--amber)',
    marginBottom: 14, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6,
  },
};
