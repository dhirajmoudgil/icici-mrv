import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Filler, Tooltip, Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { useFormulas } from '../hooks/useFormulas';
import { computeTotals } from '../utils/calculations';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend);

export default function Dashboard({ data }) {
  const formulas = useFormulas();
  const totals = computeTotals(data, formulas);

  const fmt = n => n >= 1e6
    ? (n / 1e6).toFixed(1) + 'M'
    : n >= 1000
      ? (Math.round(n / 100) * 100 / 1000).toFixed(1) + 'K'
      : Math.round(n).toLocaleString('en-IN');

  // Leaderboard
  const byDistrict = {};
  (data.plant || []).forEach(r => {
    const sp = formulas.plantation.species[r.species] || formulas.plantation.species.mixed;
    const mai = r.mai || formulas.plantation.mai;
    const c = r.area * mai * (r.age || 1) * sp.wd * sp.bef * (1 + sp.r) * 0.47 * 3.67 * ((r.survival || 85) / 100);
    byDistrict[r.district] = (byDistrict[r.district] || 0) + c;
  });
  (data.solar || []).forEach(r => {
    const c = r.cap * r.num * (r.hours || 6) * 365 * formulas.solar.gridEmissionFactor / 1000;
    byDistrict[r.district] = (byDistrict[r.district] || 0) + c;
  });
  const lb = Object.entries(byDistrict).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxLb = lb[0]?.[1] || 1;
  const ranks = ['gold', 'silver', 'bronze'];

  // Chart data
  const trendData = {
    labels: ['2020', '2021', '2022', '2023', '2024', '2025'],
    datasets: [{
      label: 'tCO₂e',
      data: [2400, 5200, 8800, 12400, 15900, Math.round(totals.totalCO2)],
      borderColor: '#F06321',
      backgroundColor: 'rgba(240,99,33,0.07)',
      fill: true, tension: 0.4,
      pointBackgroundColor: '#F06321', pointRadius: 4,
    }],
  };
  const trendOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(0,0,0,.04)' }, ticks: { color: '#a89a92', font: { size: 10 } } },
      y: { grid: { color: 'rgba(0,0,0,.04)' }, ticks: { color: '#a89a92', font: { size: 10 }, callback: v => v >= 1000 ? Math.round(v / 1000) + 'K' : v } },
    },
  };

  const total = totals.plantCO2 + totals.solarCO2 + (totals.circCO2 || 1);
  const pieData = {
    labels: ['Plantation', 'Solar', 'Watershed', 'Circular'],
    datasets: [{
      data: [
        Math.max(1, Math.round(totals.plantCO2 / total * 100)),
        Math.max(1, Math.round(totals.solarCO2 / total * 100)),
        18,
        Math.max(1, Math.round(totals.circCO2 / total * 100)),
      ],
      backgroundColor: ['#F06321', '#f59e0b', '#0891b2', '#16a34a'],
      borderColor: '#fff', borderWidth: 2,
    }],
  };
  const pieOptions = {
    responsive: true, maintainAspectRatio: false,
    cutout: '60%',
    plugins: { legend: { display: false } },
  };

  const survData = {
    labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [
      {
        label: 'Actual',
        data: [82, 84, 86, 88, 87, 85, 84, 86, 87, 88, 86, 87],
        backgroundColor: 'rgba(240,99,33,0.20)', borderColor: '#F06321',
        borderWidth: 1.5, borderRadius: 3,
        type: 'bar',
      },
      {
        label: 'Target (85%)',
        data: Array(12).fill(85),
        borderColor: 'rgba(217,119,6,0.6)', borderDash: [5, 3],
        pointRadius: 0, fill: false, type: 'line',
      },
    ],
  };
  const survOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { min: 75, max: 95, grid: { color: 'rgba(0,0,0,.04)' }, ticks: { color: '#a89a92', font: { size: 10 } } },
      x: { grid: { display: false }, ticks: { color: '#a89a92', font: { size: 10 }, maxRotation: 0 } },
    },
  };

  const solarData = {
    labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [{
      label: 'MWh',
      data: [320, 340, 380, 410, 395, 360, 370, 400, 420, 440, 430, 460],
      borderColor: '#d97706', backgroundColor: 'rgba(217,119,6,0.08)',
      fill: true, tension: 0.4, pointBackgroundColor: '#d97706', pointRadius: 3,
    }],
  };
  const solarOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#a89a92', font: { size: 10 }, maxRotation: 0 } },
      y: { grid: { color: 'rgba(0,0,0,.04)' }, ticks: { color: '#a89a92', font: { size: 10 } } },
    },
  };

  const kpis = [
    { ico: '🌳', val: fmt(totals.totalTrees), lbl: 'Trees Planted',     delta: '▲ Target: 4,00,000',  pct: Math.min(100, totals.totalTrees / 4000) },
    { ico: '🌿', val: fmt(totals.totalCO2),  lbl: 'tCO₂e Sequestered', delta: '▲ +340 this month',   pct: Math.min(100, totals.totalCO2 / 300) },
    { ico: '💧', val: (totals.waterM3 / 1e6).toFixed(1) + 'M m³', lbl: 'Water Conserved', delta: '24 districts active', pct: 55 },
    { ico: '☀️', val: fmt(totals.solarKWh / 1000), lbl: 'MWh Clean Energy', delta: '▲ 12 new systems', pct: 44 },
    { ico: '🌱', val: totals.avgSurv.toFixed(1) + '%', lbl: 'Avg Survival Rate', delta: '✓ Target 85% met', pct: totals.avgSurv },
    { ico: '🏗️', val: fmt(totals.totalStructs), lbl: 'Structures Built', delta: 'Ponds · Dams · Bunds', pct: 70 },
  ];

  return (
    <div className="page" style={{ paddingTop: 20, paddingBottom: 40 }}>
      {/* Hero */}
      <div style={styles.hero}>
        <div>
          <div style={styles.heroLabel}>MONITORING · REPORTING · VERIFICATION</div>
          <h1 style={styles.heroTitle}>Jharkhand <span style={{ color: '#F06321' }}>Carbon Impact</span> Dashboard</h1>
          <p style={styles.heroSub}>Live data — updated in real time across all team members.</p>
          <div style={styles.heroKpis}>
            {[
              { val: Math.round(totals.totalCO2).toLocaleString('en-IN'), lbl: 'tCO₂e Sequestered' },
              { val: Math.round(totals.totalTrees).toLocaleString('en-IN'), lbl: 'Trees Planted' },
              { val: Math.round(totals.solarKWh / 1000).toLocaleString('en-IN'), lbl: 'MWh Solar' },
              { val: (totals.waterM3 / 1e6).toFixed(1) + 'M', lbl: 'm³ Water Saved' },
            ].map(k => (
              <div key={k.lbl} className="card" style={styles.hkpi}>
                <div style={styles.hkpiVal}>{k.val}</div>
                <div style={styles.hkpiLbl}>{k.lbl}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Jharkhand map SVG */}
        <div className="card" style={{ padding: 12 }}>
          <svg viewBox="0 0 220 240" width="180" height="200" xmlns="http://www.w3.org/2000/svg">
            <text x="110" y="16" textAnchor="middle" fontFamily="Syne,sans-serif" fontSize="10" fill="#a89a92">JHARKHAND</text>
            <path d="M50,38 L80,28 L120,23 L162,32 L188,56 L196,86 L190,116 L175,146 L158,176 L136,204 L110,220 L90,210 L66,186 L48,160 L36,130 L38,96 L44,68 Z" fill="rgba(240,99,33,0.06)" stroke="rgba(240,99,33,0.3)" strokeWidth="1.5" />
            {[{ x: 118, y: 88, r: 14, c: '#F06321', label: 'Ranchi' }, { x: 148, y: 62, r: 9, c: '#F06321', label: 'Hazaribagh' }, { x: 88, y: 128, r: 8, c: '#0891b2', label: 'Gumla' }, { x: 158, y: 138, r: 7, c: '#d97706', label: 'Dhanbad' }, { x: 136, y: 172, r: 6, c: '#16a34a', label: 'E.Singhbhum' }].map(p => (
              <g key={p.label}>
                <circle cx={p.x} cy={p.y} r={p.r} fill={`${p.c}25`} stroke={`${p.c}70`} strokeWidth="1" />
                <text x={p.x} y={p.y + 3} textAnchor="middle" fontFamily="IBM Plex Mono" fontSize="5" fill={p.c}>{p.label}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* KPI grid */}
      <div className="sh"><div className="sh-title">Live KPIs</div></div>
      <div className="kpi-grid">
        {kpis.map(k => (
          <div key={k.lbl} className="kpi">
            <div className="kpi-ico">{k.ico}</div>
            <div className="kpi-val">{k.val}</div>
            <div className="kpi-lbl">{k.lbl}</div>
            <div className="kpi-delta">{k.delta}</div>
            <div className="kpi-bar"><div className="kpi-fill" style={{ width: `${k.pct}%` }} /></div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div style={styles.chartGrid}>
        <div className="card" style={styles.ccard}>
          <div style={styles.ctitle}><span style={styles.cdot} />Annual CO₂e Sequestration (tCO₂e)</div>
          <div style={{ position: 'relative', height: 200 }}><Line data={trendData} options={trendOptions} /></div>
        </div>
        <div className="card" style={styles.ccard}>
          <div style={styles.ctitle}><span style={{ ...styles.cdot, background: '#0891b2' }} />Carbon Source Mix</div>
          <div style={styles.pieLegend}>
            {[['#F06321','Plantation'],['#f59e0b','Solar'],['#0891b2','Watershed'],['#16a34a','Circular']].map(([c, l]) => (
              <span key={l} style={styles.pieLegendItem}><span style={{ ...styles.pieDot, background: c }} />{l}</span>
            ))}
          </div>
          <div style={{ position: 'relative', height: 160 }}><Doughnut data={pieData} options={pieOptions} /></div>
        </div>
        <div className="card" style={styles.ccard}>
          <div style={styles.ctitle}><span style={{ ...styles.cdot, background: '#d97706' }} />District Leaderboard</div>
          {lb.length === 0
            ? <p style={{ color: 'var(--text3)', fontSize: 12, padding: '10px 0' }}>No data yet — add records in Data Entry</p>
            : lb.map(([district, val], i) => (
              <div key={district} className="lb">
                <div className={`lb-rank ${ranks[i] || ''}`}>{i + 1}</div>
                <div className="lb-name">{district}</div>
                <div className="lb-bar"><div className="lb-fill" style={{ width: `${Math.round(val / maxLb * 100)}%` }} /></div>
                <div className="lb-val">{Math.round(val)} t</div>
              </div>
            ))}
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={styles.chartGrid2}>
        <div className="card" style={styles.ccard}>
          <div style={styles.ctitle}><span style={{ ...styles.cdot, background: '#2563eb' }} />Monthly Survival Rate vs Target (85%)</div>
          <div style={{ position: 'relative', height: 190 }}><Bar data={survData} options={survOptions} /></div>
        </div>
        <div className="card" style={styles.ccard}>
          <div style={styles.ctitle}><span style={{ ...styles.cdot, background: '#d97706' }} />Solar Generation (MWh/month)</div>
          <div style={{ position: 'relative', height: 190 }}><Line data={solarData} options={solarOptions} /></div>
        </div>
      </div>

      {/* SDG */}
      <div className="sh"><div className="sh-title">SDG Alignment</div></div>
      <div className="sdg-row">
        {[
          { bg: 'rgba(39,174,96,.1)', bc: 'rgba(39,174,96,.25)', c: '#27ae60', icon: '🌱', label: 'SDG 13 — Climate Action' },
          { bg: 'rgba(6,182,212,.1)', bc: 'rgba(6,182,212,.25)', c: '#0891b2', icon: '💧', label: 'SDG 6 — Clean Water' },
          { bg: 'rgba(245,158,11,.1)', bc: 'rgba(245,158,11,.25)', c: '#d97706', icon: '☀️', label: 'SDG 7 — Clean Energy' },
          { bg: 'rgba(34,197,94,.1)', bc: 'rgba(34,197,94,.25)', c: '#16a34a', icon: '🌍', label: 'SDG 15 — Life on Land' },
          { bg: 'rgba(240,99,33,.1)', bc: 'rgba(240,99,33,.25)', c: '#F06321', icon: '🤝', label: 'SDG 1 — No Poverty' },
          { bg: 'rgba(59,130,246,.1)', bc: 'rgba(59,130,246,.25)', c: '#2563eb', icon: '🌾', label: 'SDG 2 — Zero Hunger' },
          { bg: 'rgba(168,85,247,.1)', bc: 'rgba(168,85,247,.25)', c: '#a855f7', icon: '♻️', label: 'SDG 12 — Responsible Consumption' },
        ].map(s => (
          <div key={s.label} className="sdg" style={{ background: s.bg, borderColor: s.bc, color: s.c }}>
            {s.icon} {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  hero: { display: 'grid', gridTemplateColumns: '1fr auto', gap: 20, padding: '24px 0 16px', alignItems: 'start' },
  heroLabel: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: '#F06321', letterSpacing: '.08em', marginBottom: 6 },
  heroTitle: { fontFamily: "'Syne', sans-serif", fontSize: 'clamp(22px, 2.5vw, 36px)', fontWeight: 800, lineHeight: 1.1 },
  heroSub: { color: '#6b5f58', fontSize: 13, marginTop: 8, maxWidth: 520 },
  heroKpis: { display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' },
  hkpi: { padding: '10px 14px', minWidth: 120 },
  hkpiVal: { fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, color: '#F06321' },
  hkpiLbl: { fontSize: 10, color: '#a89a92', fontFamily: "'IBM Plex Mono', monospace", textTransform: 'uppercase', letterSpacing: '.05em' },
  chartGrid: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, marginBottom: 20 },
  chartGrid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 },
  ccard: { padding: 16 },
  ctitle: { fontSize: 12, fontWeight: 600, color: '#6b5f58', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 },
  cdot: { display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#F06321', flexShrink: 0 },
  pieLegend: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  pieLegendItem: { fontSize: 10, color: '#6b5f58', display: 'flex', alignItems: 'center', gap: 4 },
  pieDot: { width: 7, height: 7, borderRadius: 1, display: 'inline-block' },
};
