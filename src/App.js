import { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { subscribeMrvData, saveMrvData } from './services/db';
import { ROLES } from './config/appConfig';
import Navbar from './components/Navbar';
import { Toast, useToast } from './components/Toast';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import DataEntry from './pages/DataEntry';
import Calculator from './pages/Calculator';
import Reports from './pages/Reports';
import AdminPage from './pages/AdminPage';
import './index.css';

const EMPTY_DATA = { plant: [], water: [], solar: [], circular: [] };

function AppInner() {
  const { user, profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState(EMPTY_DATA);
  const [syncStatus, setSyncStatus] = useState('synced');
  const { toasts, showToast, removeToast } = useToast();

  // Real-time Firestore subscription
  useEffect(() => {
    if (!user) return;
    const unsub = subscribeMrvData((d) => {
      setData({
        plant:    d.plant    || [],
        water:    d.water    || [],
        solar:    d.solar    || [],
        circular: d.circular || [],
      });
    });
    return unsub;
  }, [user]);

  const handleDataUpdate = useCallback((newData) => {
    setData(newData);
  }, []);

  const handleSave = useCallback(async () => {
    setSyncStatus('syncing');
    try {
      await saveMrvData(data);
      showToast('Data saved successfully', 'success');
    } catch (e) {
      showToast('Save failed — check your connection', 'error');
    } finally {
      setSyncStatus('synced');
    }
  }, [data, showToast]);

  if (loading) return (
    <div style={styles.loader}>
      <div style={styles.loaderBox}>
        <div style={styles.loaderLogo}>🌿</div>
        <div style={styles.loaderText}>ICICI Foundation MRV</div>
        <div style={styles.loaderDots}>
          <span /><span /><span />
        </div>
      </div>
    </div>
  );

  if (!user || !profile) return <LoginPage />;

  return (
    <div>
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} syncStatus={syncStatus} />
      <Toast toasts={toasts} onRemove={removeToast} />

      {activeTab === 'dashboard'  && <Dashboard data={data} />}
      {activeTab === 'entry'      && <DataEntry data={data} onUpdate={handleDataUpdate} onSave={handleSave} showToast={showToast} />}
      {activeTab === 'calculator' && <Calculator />}
      {activeTab === 'reports'    && <Reports showToast={showToast} />}
      {activeTab === 'admin'      && profile.role === ROLES.ADMIN && <AdminPage data={data} showToast={showToast} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

const styles = {
  loader: {
    minHeight: '100vh', background: '#f8f6f4',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  loaderBox: { textAlign: 'center' },
  loaderLogo: {
    width: 56, height: 56, background: '#F06321', borderRadius: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 28, margin: '0 auto 14px',
    boxShadow: '0 8px 24px rgba(240,99,33,0.35)',
  },
  loaderText: {
    fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: '#1a1412', marginBottom: 20,
  },
  loaderDots: { display: 'flex', gap: 6, justifyContent: 'center' },
};
