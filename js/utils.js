// Utility functions for Baby Growth Tracker

/**
 * Calculate age in months (fractional) from DOB to a given date
 */
function ageInMonths(dob, date) {
  const d1 = new Date(dob);
  const d2 = date ? new Date(date) : new Date();
  const months = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
  const dayFrac = (d2.getDate() - d1.getDate()) / 30;
  return Math.max(0, months + dayFrac);
}

/**
 * Format age as human-readable string
 */
function formatAge(ageMonths) {
  if (ageMonths < 1) {
    const weeks = Math.floor(ageMonths * 4.33);
    return weeks <= 1 ? `${weeks} week` : `${weeks} weeks`;
  }
  const m = Math.floor(ageMonths);
  if (m < 12) return m === 1 ? '1 month' : `${m} months`;
  const y = Math.floor(m / 12);
  const rem = m % 12;
  if (rem === 0) return y === 1 ? '1 year' : `${y} years`;
  return `${y}y ${rem}m`;
}

// Unit conversion functions
const Convert = {
  lbsToKg: (lbs) => lbs * 0.453592,
  kgToLbs: (kg) => kg / 0.453592,
  inToCm: (inches) => inches * 2.54,
  cmToIn: (cm) => cm / 2.54,
  lbsOzToLbs: (lbs, oz) => lbs + oz / 16,
  lbsToLbsOz: (totalLbs) => {
    const lbs = Math.floor(totalLbs);
    const oz = Math.round((totalLbs - lbs) * 16);
    return { lbs, oz };
  },
  ftInToIn: (ft, inches) => ft * 12 + inches,
  inToFtIn: (totalIn) => {
    const ft = Math.floor(totalIn / 12);
    const inches = Math.round(totalIn % 12);
    return { ft, inches };
  }
};

/**
 * Format weight for display
 * @param {number} kg - Weight in kg (internal storage unit)
 * @param {string} unit - 'metric' or 'imperial'
 */
function formatWeight(kg, unit) {
  if (unit === 'metric') return `${kg.toFixed(2)} kg`;
  const lbs = Convert.kgToLbs(kg);
  const { lbs: lb, oz } = Convert.lbsToLbsOz(lbs);
  return `${lb} lbs ${oz} oz`;
}

/**
 * Format length for display
 * @param {number} cm - Length in cm (internal storage unit)
 * @param {string} unit - 'metric' or 'imperial'
 */
function formatLength(cm, unit) {
  if (unit === 'metric') return `${cm.toFixed(1)} cm`;
  const inches = Convert.cmToIn(cm);
  return `${inches.toFixed(1)} in`;
}

/**
 * Format height (for parents) for display
 */
function formatHeight(inches, unit) {
  if (unit === 'metric') return `${Convert.inToCm(inches).toFixed(0)} cm`;
  const { ft, inches: inVal } = Convert.inToFtIn(inches);
  return `${ft}'${inVal}"`;
}

/**
 * Get status color and label based on percentile
 */
function getPercentileStatus(percentile) {
  if (percentile < 5) return { color: '#ef4444', label: 'Well Below Average', emoji: '🔴' };
  if (percentile < 15) return { color: '#f97316', label: 'Below Average', emoji: '🟠' };
  if (percentile < 25) return { color: '#eab308', label: 'Slightly Below Average', emoji: '🟡' };
  if (percentile < 75) return { color: '#22c55e', label: 'On Track', emoji: '🟢' };
  if (percentile < 85) return { color: '#eab308', label: 'Slightly Above Average', emoji: '🟡' };
  if (percentile < 95) return { color: '#f97316', label: 'Above Average', emoji: '🟠' };
  return { color: '#ef4444', label: 'Well Above Average', emoji: '🔴' };
}

/**
 * Generate a unique ID
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}
