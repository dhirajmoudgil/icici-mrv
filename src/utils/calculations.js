/**
 * calculations.js — Pure formula functions
 * All carbon calculation logic lives here.
 * Uses formula constants passed in (from Firestore or defaults).
 */

export function computePlantCO2(row, formulas) {
  const sp = formulas.plantation.species[row.species] || formulas.plantation.species.mixed;
  const mai = row.mai || formulas.plantation.mai;
  return (
    row.area * mai * (row.age || 1) * sp.wd * sp.bef * (1 + sp.r) * 0.47 * 3.67 * ((row.survival || 85) / 100)
  );
}

export function computeWaterM3(row, formulas) {
  const rf = formulas.watershed.rainfallFactors[row.rain] || 1;
  return (
    (row.ponds * formulas.watershed.pondCapacity +
      row.dams * formulas.watershed.damCapacity +
      row.bunds * 1000 * formulas.watershed.bundCapacity) * rf
  );
}

export function computeSolarKwh(row) {
  return row.cap * row.num * (row.hours || 6) * 365;
}

export function computeSolarCO2(row, formulas) {
  return (computeSolarKwh(row) * formulas.solar.gridEmissionFactor) / 1000;
}

export function computeCircularCO2(row, formulas) {
  const f = formulas.circular;
  return (
    (row.biogas * f.ch4YieldFactor * f.ch4Factor) / 1000 +
    (row.fert * f.fertFactor) / 1000 +
    row.vermi * f.vermiCFactor * 3.67
  );
}

export function computeTotals(data, formulas) {
  let totalTrees = 0, plantCO2 = 0;
  (data.plant || []).forEach(r => {
    totalTrees += r.plants || 0;
    plantCO2 += computePlantCO2(r, formulas);
  });

  let solarKWh = 0, solarCO2 = 0;
  (data.solar || []).forEach(r => {
    solarKWh += computeSolarKwh(r);
    solarCO2 += computeSolarCO2(r, formulas);
  });

  let waterM3 = 0;
  (data.water || []).forEach(r => { waterM3 += computeWaterM3(r, formulas); });

  let circCO2 = 0;
  (data.circular || []).forEach(r => { circCO2 += computeCircularCO2(r, formulas); });

  const totalCO2 = plantCO2 + solarCO2 + circCO2;
  const survArr = (data.plant || []).map(r => r.survival || 85);
  const avgSurv = survArr.length ? survArr.reduce((a, b) => a + b, 0) / survArr.length : 85;
  const totalStructs = (data.water || []).reduce((a, r) => a + (r.ponds || 0) + (r.dams || 0), 0);

  return { totalCO2, totalTrees, solarKWh, waterM3, circCO2, plantCO2, solarCO2, avgSurv, totalStructs };
}
