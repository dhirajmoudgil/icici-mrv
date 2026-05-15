export default function Reports({ showToast }) {
  const reports = [
    { title: 'Annual CSR Report 2024–25', sub: 'PDF · 48 pages · GRI aligned', action: 'PDF' },
    { title: 'Carbon Accounting Report', sub: 'Excel · District-wise breakdown', action: 'XLSX' },
    { title: 'ESG Disclosure Report', sub: 'PDF · BRSR & SEBI aligned', action: 'PDF' },
    { title: 'SDG Impact Report', sub: 'PDF · SDG indicator framework', action: 'PDF' },
    { title: 'Executive Summary (PPT)', sub: 'PowerPoint · 12 slides', action: 'PPTX' },
    { title: 'Raw Data Export', sub: 'CSV · All project data', action: 'CSV' },
  ];

  const standards = [
    { label: '✓ GRI Standards', color: 'var(--brand)' },
    { label: '✓ BRSR (SEBI)', color: 'var(--brand)' },
    { label: '✓ IPCC Guidelines', color: 'var(--brand)' },
    { label: '✓ CDP Framework', color: 'var(--teal)' },
    { label: '✓ VCS / Verra Ready', color: 'var(--teal)' },
    { label: '✓ TCFD Aligned', color: 'var(--amber)' },
    { label: '✓ SASB Standards', color: 'var(--amber)' },
  ];

  const esgItems = [
    { lbl: 'Environmental', val: 84, color: 'var(--brand)' },
    { lbl: 'Social', val: 72, color: 'var(--teal)' },
    { lbl: 'Governance', val: 76, color: 'var(--amber)' },
    { lbl: 'Carbon Intensity', val: null, text: '0.42', sub: 'tCO₂e / ₹L invested', color: 'var(--brand)' },
    { lbl: 'GHG Reduction', val: 38, color: 'var(--green)' },
    { lbl: 'SDG Coverage', val: null, text: '7/17', sub: 'Goals addressed', color: 'var(--blue)' },
  ];

  return (
    <div className="page" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div className="sh">
        <div className="sh-title">ESG Score & Reporting</div>
        <div className="sh-actions">
          <button className="btn-sm" onClick={() => showToast('Generating all reports…', 'info')}>
            Generate All Reports
          </button>
        </div>
      </div>

      {/* ESG Score */}
      <div className="esg-wrap">
        <div className="esg-score">
          <div className="esg-circle">
            <div className="esg-num">78</div>
          </div>
          <div className="esg-lbl">ESG Score</div>
          <div style={{ fontSize: 10, color: 'var(--green)', marginTop: 5, fontFamily: "'IBM Plex Mono', monospace" }}>
            ▲ +4 vs 2024
          </div>
        </div>
        <div className="esg-grid">
          {esgItems.map(item => (
            <div key={item.lbl} className="esg-item">
              <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: "'IBM Plex Mono', monospace", marginBottom: 5, textTransform: 'uppercase' }}>
                {item.lbl}
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, color: item.color }}>
                {item.text || item.val}
              </div>
              {item.sub && <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: "'IBM Plex Mono', monospace" }}>{item.sub}</div>}
              {item.val != null && (
                <div className="esg-bar">
                  <div className="esg-bf" style={{ width: `${item.val}%`, background: item.color }} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Download Reports */}
      <div className="sh" style={{ marginTop: 4 }}><div className="sh-title">Download Reports</div></div>
      <div className="report-grid">
        {reports.map(r => (
          <div key={r.title} className="rep-card">
            <div>
              <div className="rep-title">{r.title}</div>
              <div className="rep-sub">{r.sub}</div>
            </div>
            <button className="btn-sm" onClick={() => showToast(`Preparing ${r.action}…`, 'info')}>
              ⬇ {r.action}
            </button>
          </div>
        ))}
      </div>

      {/* Standards */}
      <div className="sh" style={{ marginTop: 4 }}><div className="sh-title">Reporting Standards</div></div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {standards.map(s => (
          <span key={s.label} style={{
            background: 'var(--bg3)', border: '1px solid var(--border-light)',
            borderRadius: 'var(--r2)', padding: '6px 12px',
            fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", color: s.color,
          }}>
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
