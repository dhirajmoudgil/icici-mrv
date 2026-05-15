// ── ICICI Foundation MRV — App Configuration ──────────────────────
// Replace firebaseConfig values with your own Firebase project settings

export const APP_NAME = 'ICICI Foundation MRV';
export const APP_SUBTITLE = 'JHARKHAND CARBON PLATFORM';
export const APP_LOGO = '🌿';

export const BRAND = {
  primary: '#F06321',
  primaryDark: '#c44d10',
  primaryLight: 'rgba(240,99,33,0.10)',
  green: '#22c55e',
  teal: '#06b6d4',
  amber: '#f59e0b',
  blue: '#3b82f6',
  red: '#ef4444',
};

// ── Firebase config ────────────────────────────────────────────────
// IMPORTANT: Replace all values below with your Firebase project config.
// You get these from Firebase Console → Project Settings → Your Apps → Web App
export const firebaseConfig = {
  apiKey: "AIzaSyBPaOEwgn5-S8ItIOaJ0vupCIKeSH6zmpQ",
  authDomain: "icici-mrv.firebaseapp.com",
  projectId: "icici-mrv",
  storageBucket: "icici-mrv.firebasestorage.app",
  messagingSenderId: "29753893351",
  appId: "1:29753893351:web:be4bbea4544452c4375d42"
};

// ── Roles ──────────────────────────────────────────────────────────
export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

// ── Firestore collection names ─────────────────────────────────────
export const COLLECTIONS = {
  USERS: 'users',
  DATA: 'mrvData',
  FORMULAS: 'formulas',
};

// ── Districts ──────────────────────────────────────────────────────
export const DISTRICTS = [
  'Ranchi','Hazaribagh','Gumla','Lohardaga','Chatra','Palamu',
  'Dhanbad','Dumka','Giridih','Bokaro','Deoghar','Godda','Pakur',
  'Sahebganj','Jamtara','Koderma','Ramgarh','Simdega',
  'West Singhbhum','East Singhbhum','Khunti','Seraikela','Latehar','Garwah'
];

// ── Default formula constants (overridden by Firestore if admin edits) ──
export const DEFAULT_FORMULAS = {
  plantation: {
    mai: 5,                  // Mean Annual Increment m³/ha/yr
    species: {
      teak:       { bef: 1.3, wd: 0.60, r: 0.26, label: 'Teak' },
      sal:        { bef: 1.4, wd: 0.72, r: 0.24, label: 'Sal' },
      bamboo:     { bef: 1.2, wd: 0.50, r: 0.20, label: 'Bamboo' },
      mango:      { bef: 1.5, wd: 0.55, r: 0.28, label: 'Mango / Fruit' },
      eucalyptus: { bef: 1.3, wd: 0.65, r: 0.24, label: 'Eucalyptus' },
      mixed:      { bef: 1.35, wd: 0.58, r: 0.25, label: 'Mixed Agroforestry' },
    },
  },
  solar: {
    gridEmissionFactor: 0.82,  // kgCO₂/kWh — CEA India Eastern Region 2023
    dieselFactor: 2.68,        // kgCO₂/L
  },
  watershed: {
    soilFactors:    { red: 0.8, alluvial: 1.2, black: 1.5, sandy: 0.6 },
    rainfallFactors: { low: 0.8, medium: 1.0, high: 1.25 },
    pondCapacity:   1800,   // m³ per pond
    damCapacity:    3500,   // m³ per dam
    bundCapacity:   120,    // m³ per metre of bund
  },
  circular: {
    ch4Factor:       28,    // GWP of CH₄
    ch4YieldFactor:  0.6,   // m³ CH₄ per m³ biogas
    fertFactor:      2.9,   // kgCO₂e per kg urea avoided
    vermiCFactor:    0.15,  // tC per tonne vermicompost
    biomassFactor:   1.9,   // tCO₂e per tonne biomass replaced
  },
};
