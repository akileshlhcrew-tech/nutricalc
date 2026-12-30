import type { ActivityLevel, BmrFormula, Sex } from '../types';

export const ACTIVITY_LEVELS: Array<{
  id: ActivityLevel;
  label: string;
  shortLabel: string;
  multiplier: number;
  description: string;
}> = [
  {
    id: 'sedentary',
    label: 'Sedentary',
    shortLabel: 'Sedentary',
    multiplier: 1.2,
    description: 'Desk job or very little planned exercise',
  },
  {
    id: 'light',
    label: 'Lightly active',
    shortLabel: 'Light (1–3 days/wk)',
    multiplier: 1.375,
    description: 'Light exercise or sports 1–3 days per week',
  },
  {
    id: 'moderate',
    label: 'Moderately active',
    shortLabel: 'Moderate (3–5 days/wk)',
    multiplier: 1.55,
    description: 'Moderate exercise or sports 3–5 days per week',
  },
  {
    id: 'very',
    label: 'Very active',
    shortLabel: 'Very active (6–7 days/wk)',
    multiplier: 1.725,
    description: 'Hard exercise or physical work 6–7 days per week',
  },
  {
    id: 'extra',
    label: 'Extra active',
    shortLabel: 'Extra active (2× daily)',
    multiplier: 1.9,
    description: 'Very intense daily training or demanding physical labor',
  },
];

// Exact unit conversion helpers
export const KG_PER_LB = 0.45359237;
export const LB_PER_KG = 1 / KG_PER_LB;
export const CM_PER_INCH = 2.54;
export const CM_PER_FOOT = 30.48;
export const KJ_PER_KCAL = 4.184;
export const KCAL_PER_KG_FAT_APPROX = 7700;
export const KCAL_PER_LB_FAT_APPROX = 3500;

export function lbsToKg(lbs: number): number {
  return lbs * KG_PER_LB;
}

export function kgToLbs(kg: number): number {
  return kg * LB_PER_KG;
}

export function ftInToCm(feet: number, inches: number): number {
  return feet * CM_PER_FOOT + inches * CM_PER_INCH;
}

export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalInches = cm / CM_PER_INCH;
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round((totalInches - feet * 12) * 10) / 10;
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function round(val: number, decimals = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

export function formatWeight(kg: number, unit: 'metric' | 'imperial', decimals = 1): string {
  if (unit === 'imperial') return `${round(kgToLbs(kg), decimals).toFixed(decimals)} lb`;
  return `${round(kg, decimals).toFixed(decimals)} kg`;
}

export function formatHeight(cm: number, unit: 'metric' | 'imperial'): string {
  if (unit === 'imperial') {
    const { feet, inches } = cmToFtIn(cm);
    return `${feet} ft ${Math.round(inches)} in`;
  }
  return `${Math.round(cm)} cm`;
}

export function getActivityMultiplier(level: ActivityLevel): number {
  return ACTIVITY_LEVELS.find((a) => a.id === level)?.multiplier ?? 1.55;
}

// BMR Equations
export function calcBmrMifflin(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function calcBmrHarrisBenedict(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  if (sex === 'male') {
    return 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age;
  }
  return 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.33 * age;
}

export function calcBmrKatchMcArdle(weightKg: number, bodyFatPct: number): number {
  const clampedBf = Math.max(3, Math.min(65, bodyFatPct));
  const leanMassKg = weightKg * (1 - clampedBf / 100);
  return 370 + 21.6 * leanMassKg;
}

export function calcBmrByFormula(
  formula: BmrFormula,
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex,
  bodyFatPct?: number
): number {
  if (formula === 'harris') return calcBmrHarrisBenedict(weightKg, heightCm, age, sex);
  if (formula === 'katch' && typeof bodyFatPct === 'number' && bodyFatPct > 0) {
    return calcBmrKatchMcArdle(weightKg, bodyFatPct);
  }
  return calcBmrMifflin(weightKg, heightCm, age, sex);
}

export function calcTdee(bmr: number, activityLevel: ActivityLevel): number {
  return bmr * getActivityMultiplier(activityLevel);
}

export interface SafetyEvaluation {
  isMinor: boolean;
  belowMinimum: boolean;
  safeFloorKcal: number;
  adjustedKcal: number;
  warnings: string[];
}

export function evaluateCalorieSafety(rawTargetKcal: number, age: number, sex: Sex): SafetyEvaluation {
  const warnings: string[] = [];
  const isMinor = age < 18;
  const safeFloorKcal = sex === 'male' ? 1500 : 1200;

  if (isMinor) {
    warnings.push(
      'Adult weight-loss calorie deficits are not applied for users under 18. Children and teens need adequate energy for growth; please consult a pediatrician or registered dietitian.'
    );
  }

  let adjustedKcal = Math.round(rawTargetKcal);
  let belowMinimum = false;

  if (!isMinor && rawTargetKcal < safeFloorKcal) {
    belowMinimum = true;
    adjustedKcal = safeFloorKcal;
    warnings.push(
      `Your selected target fell below the general minimum guideline (${safeFloorKcal} kcal/day for adult ${sex === 'male' ? 'males' : 'females'}). NutriCalc adjusted the recommendation up to ${safeFloorKcal} kcal/day for safety. Very low calorie diets should only be supervised by a physician.`
    );
  }

  return { isMinor, belowMinimum, safeFloorKcal, adjustedKcal, warnings };
}

// BMI & Healthy Range
export function calcBmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  if (heightM <= 0) return 0;
  return weightKg / (heightM * heightM);
}

export function classifyBmi(bmi: number): {
  label: string;
  severity: 'info' | 'good' | 'warning' | 'alert';
  description: string;
} {
  if (bmi < 16) {
    return {
      label: 'Severe thinness',
      severity: 'alert',
      description: 'Significantly below the general adult BMI reference range. Medical guidance is recommended.',
    };
  }
  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      severity: 'warning',
      description: 'Below the typical 18.5–24.9 adult reference range. Consider reviewing nutrition with a clinician.',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Normal range',
      severity: 'good',
      description: 'Within the standard WHO adult reference range of 18.5–24.9 kg/m².',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Overweight',
      severity: 'warning',
      description: 'Above the standard reference range. BMI does not separate muscle from fat mass.',
    };
  }
  if (bmi < 35) {
    return {
      label: 'Obesity Class I',
      severity: 'alert',
      description: 'Elevated screening category. Discuss individualized risk markers with a healthcare provider.',
    };
  }
  if (bmi < 40) {
    return {
      label: 'Obesity Class II',
      severity: 'alert',
      description: 'High screening category. Individualized medical evaluation is recommended.',
    };
  }
  return {
    label: 'Obesity Class III',
    severity: 'alert',
    description: 'Very high screening category. Please work with a qualified healthcare professional.',
  };
}

export function calcHealthyWeightRangeKg(heightCm: number): { minKg: number; maxKg: number } {
  const hM = heightCm / 100;
  return { minKg: 18.5 * hM * hM, maxKg: 24.9 * hM * hM };
}

// Ideal Weight Equations (Devine, Robinson, Miller, Hamwi)
export function calcIdealWeightKg(heightCm: number, sex: Sex): {
  devine: number;
  robinson: number;
  miller: number;
  hamwi: number;
  belowFiveFeet: boolean;
} {
  const totalInches = heightCm / CM_PER_INCH;
  const belowFiveFeet = totalInches < 60;
  const over60 = Math.max(0, totalInches - 60);

  if (sex === 'male') {
    return {
      devine: 50.0 + 2.3 * over60,
      robinson: 52.0 + 1.9 * over60,
      miller: 56.2 + 1.41 * over60,
      hamwi: 48.0 + 2.7 * over60,
      belowFiveFeet,
    };
  }
  return {
    devine: 45.5 + 2.3 * over60,
    robinson: 49.0 + 1.7 * over60,
    miller: 53.1 + 1.36 * over60,
    hamwi: 45.5 + 2.2 * over60,
    belowFiveFeet,
  };
}

// US Navy Body Fat % (inputs in cm)
export function calcNavyBodyFatPct(
  sex: Sex,
  heightCm: number,
  waistCm: number,
  neckCm: number,
  hipCm?: number
): number | null {
  if (heightCm <= 0 || neckCm <= 0) return null;
  if (sex === 'male') {
    const diff = waistCm - neckCm;
    if (diff <= 0) return null;
    const bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(heightCm)) - 450;
    return Number.isFinite(bf) ? Math.max(2, Math.min(65, bf)) : null;
  }
  if (!hipCm || hipCm <= 0) return null;
  const sum = waistCm + hipCm - neckCm;
  if (sum <= 0) return null;
  const bf = 495 / (1.29579 - 0.35004 * Math.log10(sum) + 0.221 * Math.log10(heightCm)) - 450;
  return Number.isFinite(bf) ? Math.max(5, Math.min(70, bf)) : null;
}

export function classifyBodyFat(bfPct: number, sex: Sex): string {
  if (sex === 'male') {
    if (bfPct < 6) return 'Essential fat range';
    if (bfPct < 14) return 'Athletic range';
    if (bfPct < 18) return 'Fitness range';
    if (bfPct < 25) return 'Average range';
    return 'Above average range';
  }
  if (bfPct < 14) return 'Essential fat range';
  if (bfPct < 21) return 'Athletic range';
  if (bfPct < 25) return 'Fitness range';
  if (bfPct < 32) return 'Average range';
  return 'Above average range';
}

// Lean Body Mass (Boer formula)
export function calcLeanBodyMassBoer(weightKg: number, heightCm: number, sex: Sex): number {
  if (sex === 'male') return Math.max(0, 0.407 * weightKg + 0.267 * heightCm - 19.2);
  return Math.max(0, 0.252 * weightKg + 0.473 * heightCm - 48.3);
}

// FFMI (Fat-Free Mass Index)
export function calcFfmi(weightKg: number, heightCm: number, bodyFatPct: number): {
  leanMassKg: number;
  ffmi: number;
  normalizedFfmi: number;
} {
  const heightM = heightCm / 100;
  const leanMassKg = weightKg * (1 - bodyFatPct / 100);
  const ffmi = heightM > 0 ? leanMassKg / (heightM * heightM) : 0;
  const normalizedFfmi = ffmi + 6.1 * (1.8 - heightM);
  return { leanMassKg, ffmi, normalizedFfmi };
}

// Waist-to-Height Ratio
export function calcWHtR(waistCm: number, heightCm: number): { ratio: number; label: string } {
  const ratio = heightCm > 0 ? waistCm / heightCm : 0;
  let label = 'Healthy central proportion (< 0.50)';
  if (ratio < 0.4) label = 'Slim proportion (< 0.40)';
  else if (ratio >= 0.6) label = 'Substantially elevated risk range (≥ 0.60)';
  else if (ratio >= 0.5) label = 'Increased central adiposity range (0.50–0.59)';
  return { ratio, label };
}

// Waist-to-Hip Ratio
export function calcWHR(waistCm: number, hipCm: number, sex: Sex): { ratio: number; label: string } {
  const ratio = hipCm > 0 ? waistCm / hipCm : 0;
  if (sex === 'male') {
    if (ratio < 0.9) return { ratio, label: 'Lower WHO risk threshold (< 0.90)' };
    if (ratio <= 0.99) return { ratio, label: 'Moderate risk range (0.90–0.99)' };
    return { ratio, label: 'Substantially increased risk range (≥ 1.00)' };
  }
  if (ratio < 0.8) return { ratio, label: 'Lower WHO risk threshold (< 0.80)' };
  if (ratio <= 0.85) return { ratio, label: 'Moderate risk range (0.80–0.85)' };
  return { ratio, label: 'Substantially increased risk range (> 0.85)' };
}

// Body Surface Area (Du Bois & Mosteller)
export function calcBsa(weightKg: number, heightCm: number): { dubois: number; mosteller: number } {
  const dubois = 0.007184 * Math.pow(weightKg, 0.425) * Math.pow(heightCm, 0.725);
  const mosteller = Math.sqrt((heightCm * weightKg) / 3600);
  return { dubois, mosteller };
}

// Macro breakdown
export function calcMacrosFromCalories(
  calories: number,
  proteinPct: number,
  carbsPct: number,
  fatPct: number
) {
  const proteinCalories = (calories * proteinPct) / 100;
  const carbsCalories = (calories * carbsPct) / 100;
  const fatCalories = (calories * fatPct) / 100;
  return {
    proteinGrams: proteinCalories / 4,
    carbsGrams: carbsCalories / 4,
    fatGrams: fatCalories / 9,
    proteinCalories,
    carbsCalories,
    fatCalories,
  };
}

// Exercise calorie expenditure (Compendium of Physical Activities)
export function calcExerciseCalories(met: number, weightKg: number, durationMinutes: number): number {
  if (met <= 0 || weightKg <= 0 || durationMinutes <= 0) return 0;
  return (met * 3.5 * weightKg) / 200 * durationMinutes;
}

// Exact calendar age calculation
export function calcExactAge(birthDateStr: string, refDateStr?: string): {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  nextBirthdayDays: number;
} | null {
  const birth = new Date(birthDateStr + 'T00:00:00');
  const ref = refDateStr ? new Date(refDateStr + 'T00:00:00') : new Date();
  if (Number.isNaN(birth.getTime()) || Number.isNaN(ref.getTime()) || birth > ref) return null;

  let years = ref.getFullYear() - birth.getFullYear();
  let months = ref.getMonth() - birth.getMonth();
  let days = ref.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthEnd = new Date(ref.getFullYear(), ref.getMonth(), 0);
    days += prevMonthEnd.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.floor((ref.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
  const nextBday = new Date(ref.getFullYear(), birth.getMonth(), birth.getDate());
  if (nextBday < ref) nextBday.setFullYear(ref.getFullYear() + 1);
  const nextBirthdayDays = Math.ceil((nextBday.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));

  return { years, months, days, totalDays, nextBirthdayDays };
}
