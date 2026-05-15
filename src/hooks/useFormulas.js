import { useEffect, useState } from 'react';
import { subscribeFormulas } from '../services/db';
import { DEFAULT_FORMULAS } from '../config/appConfig';

/**
 * Returns merged formula constants.
 * If admin has saved custom values to Firestore, those override the defaults.
 */
export function useFormulas() {
  const [formulas, setFormulas] = useState(DEFAULT_FORMULAS);

  useEffect(() => {
    const unsub = subscribeFormulas((data) => {
      if (data) {
        // Deep merge Firestore data over defaults
        setFormulas({
          plantation: { ...DEFAULT_FORMULAS.plantation, ...data.plantation,
            species: { ...DEFAULT_FORMULAS.plantation.species, ...(data.plantation?.species || {}) } },
          solar:      { ...DEFAULT_FORMULAS.solar,      ...data.solar },
          watershed:  { ...DEFAULT_FORMULAS.watershed,  ...data.watershed,
            soilFactors:     { ...DEFAULT_FORMULAS.watershed.soilFactors,     ...(data.watershed?.soilFactors || {}) },
            rainfallFactors: { ...DEFAULT_FORMULAS.watershed.rainfallFactors, ...(data.watershed?.rainfallFactors || {}) },
          },
          circular:   { ...DEFAULT_FORMULAS.circular,   ...data.circular },
        });
      } else {
        setFormulas(DEFAULT_FORMULAS);
      }
    });
    return unsub;
  }, []);

  return formulas;
}
