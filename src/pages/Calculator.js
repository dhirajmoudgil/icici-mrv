import { useState } from 'react';
import { useFormulas } from '../hooks/useFormulas';

function ResBox({ val, unit, lbl }) {
  return (
    <div className="res">
      <div className="res-val">{val}<span className="res-unit">{unit}</span></div>
      <div className="res-lbl">{lbl}</div>
    </div>
  );
}

function NumField({ label, value, onChange, step }) {
  return (
    <div className="fg">
      <label>{label}</label>
      <input type="number" value={value} step={step || 1}
        onChange={e => onChange(parseFloat(e.target.value) || 0)} />
    </div>
  );
}

// ── Module A — Plantation ───────────────────────────────────────────
function CalcA({ formulas }) {
  const [area, setArea] = useState(50);
  const [plants, setPlants] = useState(10000);
  const [species, setSpecies] = useState('teak');
  const [survival, setSurvival] = useState(85);
  const [age, setAge] = useState(3);
  const [mai, setMai] = useState(formulas.plantation.mai);

  const sp = formulas.plantation.species[species] || formulas.plantation.species.mixed;
  const vol = mai * area * age;
  const agb = vol * sp.wd * sp.bef;
  const bgb = agb * sp.r;
  const stock = (agb + bgb) * 0.47;
  const co2e = stock * 3.67;
  const annRate = mai * area * sp.wd * sp.bef * (1 + sp.r) * 0.47 * 3.67 * (survival / 100);
  const livePlants = Math.round(plants * (survival / 100));

  const speciesEntries = Object.entries(formulas.plantation.species);

  return (
    <div className="calc-panel">
      <div className="calc-method">METHODOLOGY: IPCC TIER 1 · FSI INDIA BIOMASS FACTORS · AGROFORESTRY EQUATIONS</div>
      <div className="form-grid">
        <NumField label="Plantation Area (ha)" value={area} onChange={setArea} />
        <NumField label="Number of Plants" value={plants} onChange={setPlants} />
        <div className="fg">
          <label>Species Type</label>
          <select value={species} onChange={e => setSpecies(e.target.value)}>
            {speciesEntries.map(([v, s]) => (
              <option key={v} value={v}>{s.label} (BEF {s.bef}, WD {s.wd})</option>
            ))}
          </select>
        </div>
        <NumField label="Survival Rate (%)" value={survival} onChange={setSurvival} />
        <NumField label="Plantation Age (years)" value={age} onChange={setAge} />
        <NumField label="MAI (m³/ha/yr)" value={mai} onChange={setMai} step="0.1" />
      </div>
      <div className="calc-results">
        <div className="calc-results-title">✅ Live Results</div>
        <div className="result-row">
          <ResBox val={livePlants.toLocaleString('en-IN')} unit="plants" lbl="Live plants (survival adj.)" />
          <ResBox val={agb.toFixed(1)} unit="t" lbl="Above-ground biomass" />
          <ResBox val={bgb.toFixed(1)} unit="t" lbl="Below-ground biomass" />
          <ResBox val={stock.toFixed(1)} unit="tC" lbl="Carbon stock" />
          <ResBox val={co2e.toFixed(1)} unit="tCO₂e" lbl="CO₂ equivalent" />
          <ResBox val={annRate.toFixed(1)} unit="tCO₂e/yr" lbl="Annual sequestration" />
          <ResBox val={(annRate * 5).toFixed(1)} unit="tCO₂e" lbl="5-year projection" />
          <ResBox val={(annRate * 10).toFixed(1)} unit="tCO₂e" lbl="10-year projection" />
        </div>
      </div>
    </div>
  );
}

// ── Module B — Watershed ───────────────────────────────────────────
function CalcB({ formulas }) {
  const [area, setArea] = useState(200);
  const [ponds, setPonds] = useState(15);
  const [dams, setDams] = useState(8);
  const [bunds, setBunds] = useState(25);
  const [soil, setSoil] = useState('red');
  const [rain, setRain] = useState('medium');

  const sf = formulas.watershed.soilFactors[soil] || 1;
  const rf = formulas.watershed.rainfallFactors[rain] || 1;
  const totalW = (ponds * formulas.watershed.pondCapacity + dams * formulas.watershed.damCapacity + bunds * 1000 * formulas.watershed.bundCapacity) * rf;
  const soc = area * sf * 0.18;
  const cseq = (soc * 0.58 * 3.67) + (bunds * 2.4 * rf);

  return (
    <div className="calc-panel">
      <div className="calc-method">METHODOLOGY: IPCC SOIL CARBON · WATERSHED HYDROLOGY MODELS</div>
      <div className="form-grid">
        <NumField label="Watershed Area (ha)" value={area} onChange={setArea} />
        <NumField label="Farm Ponds (no.)" value={ponds} onChange={setPonds} />
        <NumField label="Check Dams (no.)" value={dams} onChange={setDams} />
        <NumField label="Bund Length (km)" value={bunds} onChange={setBunds} />
        <div className="fg">
          <label>Soil Type</label>
          <select value={soil} onChange={e => setSoil(e.target.value)}>
            <option value="red">Red / Laterite</option>
            <option value="alluvial">Alluvial</option>
            <option value="black">Black Cotton</option>
            <option value="sandy">Sandy / Loamy</option>
          </select>
        </div>
        <div className="fg">
          <label>Rainfall Category</label>
          <select value={rain} onChange={e => setRain(e.target.value)}>
            <option value="medium">Medium (600–1000 mm)</option>
            <option value="high">High (&gt;1000 mm)</option>
            <option value="low">Low (&lt;600 mm)</option>
          </select>
        </div>
      </div>
      <div className="calc-results">
        <div className="calc-results-title">✅ Live Results</div>
        <div className="result-row">
          <ResBox val={(totalW / 1e6).toFixed(2)} unit="M m³" lbl="Water conserved" />
          <ResBox val={(totalW * 0.35 / 1e6).toFixed(2)} unit="M m³" lbl="Groundwater recharge" />
          <ResBox val={soc.toFixed(1)} unit="t" lbl="SOC improvement" />
          <ResBox val={cseq.toFixed(1)} unit="tCO₂e" lbl="Carbon sequestration" />
          <ResBox val={(area * 1.8 * sf).toFixed(0)} unit="t/yr" lbl="Erosion avoided" />
          <ResBox val={(area * 0.12 * rf).toFixed(1)} unit="%" lbl="Moisture improvement" />
        </div>
      </div>
    </div>
  );
}

// ── Module C — Solar ───────────────────────────────────────────────
function CalcC({ formulas }) {
  const [type, setType] = useState('rooftop');
  const [cap, setCap] = useState(10);
  const [num, setNum] = useState(10);
  const [hours, setHours] = useState(6);
  const [diesel, setDiesel] = useState(2000);
  const [years, setYears] = useState(5);

  const kwh = cap * num * hours * 365;
  const gridCO2 = kwh * formulas.solar.gridEmissionFactor / 1000;
  const dieselCO2 = diesel * formulas.solar.dieselFactor / 1000;

  return (
    <div className="calc-panel">
      <div className="calc-method">
        GRID EF: {formulas.solar.gridEmissionFactor} kgCO₂/kWh (CEA INDIA EASTERN REGION) · DIESEL: {formulas.solar.dieselFactor} kgCO₂/L
      </div>
      <div className="form-grid">
        <div className="fg">
          <label>Installation Type</label>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="rooftop">Solar Rooftop</option>
            <option value="pump">Solar Irrigation Pump</option>
            <option value="street">Solar Street Light</option>
            <option value="minigrid">Solar Mini Grid</option>
          </select>
        </div>
        <NumField label="Capacity per System (kW)" value={cap} onChange={setCap} step="0.1" />
        <NumField label="Number of Systems" value={num} onChange={setNum} />
        <NumField label="Operating Hours/Day" value={hours} onChange={setHours} step="0.5" />
        <NumField label="Diesel Replaced (L/yr)" value={diesel} onChange={setDiesel} />
        <NumField label="Years of Operation" value={years} onChange={setYears} />
      </div>
      <div className="calc-results">
        <div className="calc-results-title">✅ Live Results</div>
        <div className="result-row">
          <ResBox val={Math.round(kwh).toLocaleString('en-IN')} unit="kWh/yr" lbl="Annual generation" />
          <ResBox val={gridCO2.toFixed(1)} unit="tCO₂e/yr" lbl="Grid electricity offset" />
          <ResBox val={dieselCO2.toFixed(1)} unit="tCO₂e/yr" lbl="Diesel emissions avoided" />
          <ResBox val={(gridCO2 + dieselCO2).toFixed(1)} unit="tCO₂e/yr" lbl="Total annual reduction" />
          <ResBox val={((gridCO2 + dieselCO2) * years).toFixed(1)} unit="tCO₂e" lbl={`${years}-year total`} />
          <ResBox val={Math.round((gridCO2 + dieselCO2) * 40).toLocaleString('en-IN')} unit="trees" lbl="Equivalent trees planted" />
        </div>
      </div>
    </div>
  );
}

// ── Module D — Circular Economy ────────────────────────────────────
function CalcD({ formulas }) {
  const [biogas, setBiogas] = useState(5000);
  const [vermi, setVermi] = useState(200);
  const [waste, setWaste] = useState(500);
  const [units, setUnits] = useState(50);
  const [fert, setFert] = useState(10000);
  const [biomass, setBiomass] = useState(100);

  const f = formulas.circular;
  const ch4 = biogas * f.ch4YieldFactor * f.ch4Factor / 1000;
  const urea = fert * f.fertFactor / 1000;
  const wood = biomass * f.biomassFactor;
  const slurry = vermi * f.vermiCFactor * 3.67;
  const total = ch4 + urea + wood + slurry;

  return (
    <div className="calc-panel">
      <div className="calc-method">IPCC CH₄ FACTORS · UNFCCC BIOGAS ERs · ORGANIC FERTILIZER LCA</div>
      <div className="form-grid">
        <NumField label="Biogas Generated (m³/yr)" value={biogas} onChange={setBiogas} />
        <NumField label="Vermicompost (tons/yr)" value={vermi} onChange={setVermi} />
        <NumField label="Livestock Waste (tons/yr)" value={waste} onChange={setWaste} />
        <NumField label="No. of Biogas Units" value={units} onChange={setUnits} />
        <NumField label="Fertilizer Offset (kg/yr)" value={fert} onChange={setFert} />
        <NumField label="Biomass Replaced (tons/yr)" value={biomass} onChange={setBiomass} />
      </div>
      <div className="calc-results">
        <div className="calc-results-title">✅ Live Results</div>
        <div className="result-row">
          <ResBox val={ch4.toFixed(1)} unit="tCO₂e/yr" lbl="Methane reduction" />
          <ResBox val={urea.toFixed(1)} unit="tCO₂e/yr" lbl="Fertilizer offset" />
          <ResBox val={wood.toFixed(1)} unit="tCO₂e/yr" lbl="Biomass/firewood offset" />
          <ResBox val={slurry.toFixed(1)} unit="tCO₂e/yr" lbl="Vermicompost carbon" />
          <ResBox val={total.toFixed(1)} unit="tCO₂e/yr" lbl="Total reduction" />
          <ResBox val={(biogas * 5.5).toFixed(0)} unit="kWh/yr" lbl="Renewable energy" />
        </div>
      </div>
    </div>
  );
}

// ── Main Calculator Page ───────────────────────────────────────────
export default function Calculator() {
  const [activeCalc, setActiveCalc] = useState('A');
  const formulas = useFormulas();

  const tabs = [
    { id: 'A', label: '🌳 Module A — Plantation' },
    { id: 'B', label: '💧 Module B — Watershed' },
    { id: 'C', label: '☀️ Module C — Solar' },
    { id: 'D', label: '♻️ Module D — Circular' },
  ];

  return (
    <div className="page" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div className="sh">
        <div className="sh-title">Carbon Calculation Engine</div>
      </div>
      <p style={{ color: 'var(--text2)', fontSize: 12, marginBottom: 16 }}>
        Enter field measurements below. Results calculated automatically using IPCC, FSI India, and CEA standards.
        {' '}<strong style={{ color: 'var(--brand)' }}>Formula constants are set by the Admin.</strong>
      </p>

      <div className="mod-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`mod-tab${activeCalc === t.id ? ' active' : ''}`}
            onClick={() => setActiveCalc(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {activeCalc === 'A' && <CalcA formulas={formulas} />}
      {activeCalc === 'B' && <CalcB formulas={formulas} />}
      {activeCalc === 'C' && <CalcC formulas={formulas} />}
      {activeCalc === 'D' && <CalcD formulas={formulas} />}
    </div>
  );
}
