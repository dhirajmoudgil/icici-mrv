import { useState } from 'react';
import { DISTRICTS } from '../config/appConfig';
import { useFormulas } from '../hooks/useFormulas';
import { computePlantCO2, computeWaterM3, computeSolarKwh, computeSolarCO2, computeCircularCO2 } from '../utils/calculations';

const SPECIES_OPTS = [
  { value: 'teak', label: 'Teak' }, { value: 'sal', label: 'Sal' },
  { value: 'bamboo', label: 'Bamboo' }, { value: 'mango', label: 'Mango / Fruit' },
  { value: 'eucalyptus', label: 'Eucalyptus' }, { value: 'mixed', label: 'Mixed Agroforestry' },
];
const SOIL_OPTS = [
  { value: 'red', label: 'Red / Laterite' }, { value: 'alluvial', label: 'Alluvial' },
  { value: 'black', label: 'Black Cotton' }, { value: 'sandy', label: 'Sandy / Loamy' },
];
const RAIN_OPTS = [
  { value: 'medium', label: 'Medium (600–1000 mm)' }, { value: 'high', label: 'High (>1000 mm)' }, { value: 'low', label: 'Low (<600 mm)' },
];
const SOLAR_OPTS = [
  { value: 'rooftop', label: 'Solar Rooftop' }, { value: 'pump', label: 'Irrigation Pump' },
  { value: 'street', label: 'Street Light' }, { value: 'minigrid', label: 'Solar Mini Grid' },
];

function DistrictSelect({ value, onChange }) {
  return (
    <select className="dt-select" value={value} onChange={e => onChange(e.target.value)}>
      {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
    </select>
  );
}

function NumInput({ value, onChange }) {
  return (
    <input className="dt-input" type="number" value={value}
      onChange={e => onChange(parseFloat(e.target.value) || 0)} />
  );
}

export default function DataEntry({ data, onUpdate, onSave, showToast }) {
  const [activeModule, setActiveModule] = useState('plant');
  const formulas = useFormulas();

  function updateRow(mod, idx, field, val) {
    const arr = [...(data[mod] || [])];
    arr[idx] = { ...arr[idx], [field]: val };
    onUpdate({ ...data, [mod]: arr });
  }
  function delRow(mod, idx) {
    const arr = [...(data[mod] || [])];
    arr.splice(idx, 1);
    onUpdate({ ...data, [mod]: arr });
    showToast('Row removed', 'info');
  }
  function addRow(mod) {
    const defaults = {
      plant:    { district: 'Ranchi', area: 0, plants: 0, species: 'teak', survival: 85, age: 1, mai: formulas.plantation.mai },
      water:    { district: 'Ranchi', watershed: 0, ponds: 0, dams: 0, bunds: 0, soil: 'red', rain: 'medium' },
      solar:    { district: 'Ranchi', type: 'rooftop', cap: 5, num: 1, hours: 6 },
      circular: { district: 'Ranchi', units: 1, biogas: 0, vermi: 0, fert: 0 },
    };
    onUpdate({ ...data, [mod]: [...(data[mod] || []), { ...defaults[mod] }] });
    showToast('New row added — fill in the data', 'info');
  }

  function exportCSV() {
    let csv = 'Module,District,Detail,CO2e\n';
    (data.plant || []).forEach(r => {
      csv += `Plantation,${r.district},${r.area}ha,${computePlantCO2(r, formulas).toFixed(1)}t\n`;
    });
    (data.solar || []).forEach(r => {
      csv += `Solar,${r.district},${r.cap}kW×${r.num},${computeSolarCO2(r, formulas).toFixed(1)}t\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ICICI_MRV_Data.csv';
    a.click();
    showToast('CSV exported', 'success');
  }

  const modules = [
    { id: 'plant', label: '🌳 Plantation' },
    { id: 'water', label: '💧 Watershed' },
    { id: 'solar', label: '☀️ Solar' },
    { id: 'circular', label: '♻️ Circular Economy' },
  ];

  return (
    <div className="page" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div className="sh">
        <div className="sh-title">Live Data Entry — changes sync instantly</div>
        <div className="sh-actions">
          <button className="btn-sm secondary" onClick={onSave}>💾 Save All</button>
          <button className="btn-sm secondary" onClick={exportCSV}>⬇ Export CSV</button>
        </div>
      </div>

      <div className="mod-tabs">
        {modules.map(m => (
          <button key={m.id} className={`mod-tab${activeModule === m.id ? ' active' : ''}`}
            onClick={() => setActiveModule(m.id)}>
            {m.label}
          </button>
        ))}
      </div>

      {/* PLANTATION */}
      {activeModule === 'plant' && (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                <th>District</th><th>Area (ha)</th><th>Plants</th><th>Species</th>
                <th>Survival %</th><th>Age (yr)</th><th>MAI</th><th>CO₂e Est.</th><th></th>
              </tr></thead>
              <tbody>
                {(data.plant || []).map((r, i) => (
                  <tr key={i}>
                    <td><DistrictSelect value={r.district} onChange={v => updateRow('plant', i, 'district', v)} /></td>
                    <td><NumInput value={r.area} onChange={v => updateRow('plant', i, 'area', v)} /></td>
                    <td><NumInput value={r.plants} onChange={v => updateRow('plant', i, 'plants', v)} /></td>
                    <td>
                      <select className="dt-select" value={r.species} onChange={e => updateRow('plant', i, 'species', e.target.value)}>
                        {SPECIES_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </td>
                    <td><NumInput value={r.survival} onChange={v => updateRow('plant', i, 'survival', v)} /></td>
                    <td><NumInput value={r.age} onChange={v => updateRow('plant', i, 'age', v)} /></td>
                    <td><NumInput value={r.mai || formulas.plantation.mai} onChange={v => updateRow('plant', i, 'mai', v)} /></td>
                    <td style={styles.co2Cell}>{computePlantCO2(r, formulas).toFixed(1)} t</td>
                    <td><button className="row-del" onClick={() => delRow('plant', i)}>✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="table-footer">
              <button className="add-row-btn" onClick={() => addRow('plant')}>+ Add Row</button>
              <span className="table-count">{(data.plant || []).length} records</span>
            </div>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <span style={styles.formulaNote}>
              <strong style={{ color: 'var(--brand)' }}>Formula:</strong>{' '}
              CO₂e = Area × MAI × Age × WD × BEF × (1+R) × 0.47 × 3.67 × Survival% &nbsp;|&nbsp; Source: IPCC 2006 / FSI India
            </span>
          </div>
        </>
      )}

      {/* WATERSHED */}
      {activeModule === 'water' && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead><tr>
              <th>District</th><th>Watershed (ha)</th><th>Farm Ponds</th><th>Check Dams</th>
              <th>Bunds (km)</th><th>Soil Type</th><th>Rainfall</th><th>Water (M m³)</th><th></th>
            </tr></thead>
            <tbody>
              {(data.water || []).map((r, i) => (
                <tr key={i}>
                  <td><DistrictSelect value={r.district} onChange={v => updateRow('water', i, 'district', v)} /></td>
                  <td><NumInput value={r.watershed} onChange={v => updateRow('water', i, 'watershed', v)} /></td>
                  <td><NumInput value={r.ponds} onChange={v => updateRow('water', i, 'ponds', v)} /></td>
                  <td><NumInput value={r.dams} onChange={v => updateRow('water', i, 'dams', v)} /></td>
                  <td><NumInput value={r.bunds} onChange={v => updateRow('water', i, 'bunds', v)} /></td>
                  <td>
                    <select className="dt-select" value={r.soil} onChange={e => updateRow('water', i, 'soil', e.target.value)}>
                      {SOIL_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </td>
                  <td>
                    <select className="dt-select" value={r.rain} onChange={e => updateRow('water', i, 'rain', e.target.value)}>
                      {RAIN_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </td>
                  <td style={styles.co2Cell}>{(computeWaterM3(r, formulas) / 1e6).toFixed(3)} M</td>
                  <td><button className="row-del" onClick={() => delRow('water', i)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="table-footer">
            <button className="add-row-btn" onClick={() => addRow('water')}>+ Add Row</button>
            <span className="table-count">{(data.water || []).length} records</span>
          </div>
        </div>
      )}

      {/* SOLAR */}
      {activeModule === 'solar' && (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                <th>District</th><th>Type</th><th>Capacity (kW)</th><th>Units</th>
                <th>Hrs/Day</th><th>Annual kWh</th><th>CO₂e Avoided</th><th></th>
              </tr></thead>
              <tbody>
                {(data.solar || []).map((r, i) => (
                  <tr key={i}>
                    <td><DistrictSelect value={r.district} onChange={v => updateRow('solar', i, 'district', v)} /></td>
                    <td>
                      <select className="dt-select" value={r.type} onChange={e => updateRow('solar', i, 'type', e.target.value)}>
                        {SOLAR_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </td>
                    <td><NumInput value={r.cap} onChange={v => updateRow('solar', i, 'cap', v)} /></td>
                    <td><NumInput value={r.num} onChange={v => updateRow('solar', i, 'num', v)} /></td>
                    <td><NumInput value={r.hours} onChange={v => updateRow('solar', i, 'hours', v)} /></td>
                    <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text2)' }}>
                      {computeSolarKwh(r).toLocaleString('en-IN')}
                    </td>
                    <td style={styles.co2Cell}>{computeSolarCO2(r, formulas).toFixed(1)} t</td>
                    <td><button className="row-del" onClick={() => delRow('solar', i)}>✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="table-footer">
              <button className="add-row-btn" onClick={() => addRow('solar')}>+ Add Row</button>
              <span className="table-count">{(data.solar || []).length} records</span>
            </div>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <span style={styles.formulaNote}>
              <strong style={{ color: 'var(--brand)' }}>Grid Emission Factor:</strong>{' '}
              {formulas.solar.gridEmissionFactor} kgCO₂/kWh (CEA India, Eastern Region, 2023)
            </span>
          </div>
        </>
      )}

      {/* CIRCULAR */}
      {activeModule === 'circular' && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead><tr>
              <th>District</th><th>Biogas Units</th><th>Biogas (m³/yr)</th>
              <th>Vermicompost (t)</th><th>Fert. Offset (kg)</th><th>CO₂e Reduced</th><th></th>
            </tr></thead>
            <tbody>
              {(data.circular || []).map((r, i) => (
                <tr key={i}>
                  <td><DistrictSelect value={r.district} onChange={v => updateRow('circular', i, 'district', v)} /></td>
                  <td><NumInput value={r.units} onChange={v => updateRow('circular', i, 'units', v)} /></td>
                  <td><NumInput value={r.biogas} onChange={v => updateRow('circular', i, 'biogas', v)} /></td>
                  <td><NumInput value={r.vermi} onChange={v => updateRow('circular', i, 'vermi', v)} /></td>
                  <td><NumInput value={r.fert} onChange={v => updateRow('circular', i, 'fert', v)} /></td>
                  <td style={styles.co2Cell}>{computeCircularCO2(r, formulas).toFixed(1)} t</td>
                  <td><button className="row-del" onClick={() => delRow('circular', i)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="table-footer">
            <button className="add-row-btn" onClick={() => addRow('circular')}>+ Add Row</button>
            <span className="table-count">{(data.circular || []).length} records</span>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  co2Cell: { padding: '8px 10px', fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: 'var(--brand)' },
  formulaNote: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: 'var(--text3)' },
};
