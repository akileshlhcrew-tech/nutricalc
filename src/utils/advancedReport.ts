import type {
  FoodItem,
  LifeStageGroup,
  MicronutrientKey,
  NutrientMetadata,
  NutrientStageValue,
  NutrientStandard,
  Sex,
  UserProfile,
} from '../types';
import { FOOD_DATABASE } from '../data/foods';
import { LIFE_STAGE_LABELS, NUTRIENT_REFERENCES } from '../data/nutrientReferences';
import {
  calcBmi,
  calcBmrMifflin,
  calcHealthyWeightRangeKg,
  calcIdealWeightKg,
  calcTdee,
  round,
  type HydrationScheduleSlot,
} from './formulas';
import { calculateDailyNutrientRequirements, resolveLifeStage } from './nutrientRequirements';

export interface AdvancedUserInput {
  fullName: string;
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  country: string;
}

export const SUPPORTED_COUNTRIES: Array<{
  name: string;
  standard: NutrientStandard;
  standardLabel: string;
  regionNote: string;
}> = [
  { name: 'India', standard: 'icmr_nin', standardLabel: 'ICMR-NIN 2020 (India)', regionNote: 'Uses official ICMR-NIN 2020 RDA/EAR/AI tables (sedentary work tier baseline where specified). Tolerable Upper Intake Levels (ULs) are cross-referenced from NASEM/NIH ODS where ICMR-NIN 2020 does not publish a separate UL. Asian-Indian BMI screening cut-offs (Misra et al., 2009) are shown alongside WHO.' },
  { name: 'United States', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI', regionNote: 'Uses official NASEM Dietary Reference Intakes published via NIH Office of Dietary Supplements.' },
  { name: 'Canada', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI', regionNote: 'Uses official NASEM Dietary Reference Intakes (joint U.S.–Canada reference framework).' },
  { name: 'United Kingdom', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Country-specific UK SACN tables are not bundled; NASEM / NIH ODS DRI is displayed as an international scientific reference.' },
  { name: 'Australia', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Country-specific NHMRC NRV tables are not bundled; NASEM / NIH ODS DRI is displayed as an international scientific reference.' },
  { name: 'Singapore', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference; Asian BMI screening context is also shown alongside WHO.' },
  { name: 'Malaysia', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference; Asian BMI screening context is also shown alongside WHO.' },
  { name: 'Sri Lanka', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference; South Asian / Asian-Indian BMI screening context is also shown alongside WHO.' },
  { name: 'United Arab Emirates', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference.' },
  { name: 'Germany', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference.' },
  { name: 'France', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference.' },
  { name: 'Japan', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference; Asian BMI screening context is also shown alongside WHO.' },
  { name: 'Other', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international scientific reference.' },
];

const ASIAN_BMI_COUNTRIES = new Set(['India', 'Singapore', 'Malaysia', 'Sri Lanka', 'Japan']);

export interface AsianBmiScreening {
  category: string;
  rangeLabel: string;
  severity: 'good' | 'warning' | 'alert';
  standardName: string;
  explanation: string;
}

export type MacroBasisType =
  | 'Calculated Estimate'
  | 'Official RDA'
  | 'Official AI'
  | 'Official CDRR'
  | 'Safe Intake'
  | 'WHO Guideline';

export interface MacroTargetRow {
  key: string;
  label: string;
  basisType: MacroBasisType;
  target: string;
  unit: string;
  range: string;
  methodology: string;
  reference: string;
  referenceUrl: string;
}

export interface AdvancedMicronutrientRow {
  meta: NutrientMetadata;
  stageValue: NutrientStageValue | null;
  isUnavailable: boolean;
  ulClassification: 'None established' | 'Total intake UL' | 'Supplemental / synthetic form UL' | 'CDRR / Sodium limit' | 'Data unavailable';
  ulSourceNote: string | null;
  displayConversionNote: string | null;
  tableRef: string;
}

export interface ActivityGuideline {
  ageBracket: string;
  stepsRangeText: string;
  stepsLabel: string;
  stepsNote: string;
  walkingDurationText: string;
  weeklyAerobicTarget: string;
  moderateMinutesMin: number;
  moderateMinutesMax: number;
  vigorousMinutesText: string;
  strengthGuidance: string;
  flexibilityGuidance: string;
  recoveryGuidance: string;
  evidenceNote: string;
  sourceUrl: string;
}

export interface WeeklyPlanDay {
  day: string;
  focus: string;
  activity: string;
  duration: string;
  intensity: string;
  safetyTip: string;
}

export interface RecommendedFoodRow {
  food: FoodItem;
  regionTag: 'Tamil Nadu / South Indian' | 'North Indian' | 'International';
  verifiedMicros: Array<{ key: MicronutrientKey; shortName: string; value: number; unit: string }>;
}

export interface ScientificSourceItem {
  id: string;
  organization: string;
  title: string;
  year: string;
  scope: string;
  url: string;
}

export interface AdvancedHealthReport {
  generatedAt: string;
  generatedDateIso: string;
  input: AdvancedUserInput;
  countryMeta: (typeof SUPPORTED_COUNTRIES)[number];
  isMinor: boolean;
  isOlderAdult: boolean;
  lifeStage: LifeStageGroup;
  lifeStageLabel: string;
  standardUsed: NutrientStandard;
  standardLabel: string;

  body: {
    bmi: number;
    bmiClassification: string;
    bmiSeverity: 'info' | 'good' | 'warning' | 'alert';
    bmiDescription: string;
    asianBmi: AsianBmiScreening | null;
    asianBmiNote: string | null;
    healthyRangeKg: { minKg: number; maxKg: number } | null;
    weightStatusNote: string;
    weightDiffKg: number | null;
    idealWeightEquations: {
      devine: number;
      robinson: number;
      miller: number;
      hamwi: number;
      belowFiveFeet: boolean;
    } | null;
    bmr: number;
    bmrNote: string;
    maintenanceTdee: number;
    caloriesToMaintain: number;
    safeFloorKcal: number | null;
    managementGuidance: string[];
  };

  nutrition: {
    calories: number;
    proteinGrams: number;
    proteinRange: [number, number];
    proteinRdaPerKg: number;
    proteinEarPerKg: number | null;
    carbsGrams: number;
    carbsRange: [number, number];
    carbsMinBrainRda: number;
    totalFatGrams: number;
    totalFatRange: [number, number];
    saturatedFatMaxGrams: number;
    transFatMaxGrams: number;
    fiberGrams: number;
    addedSugarMax10Grams: number;
    addedSugarConditional5Grams: number;
    sodiumLimitMg: number;
    rows: MacroTargetRow[];
    macroSplit: Array<{ name: string; grams: number; calories: number; pct: number; color: string }>;
    consistencyNote: string;
  };

  vitamins: AdvancedMicronutrientRow[];
  minerals: AdvancedMicronutrientRow[];
  micronutrientSummary: {
    vitaminsAvailable: number;
    vitaminsTotal: number;
    mineralsAvailable: number;
    mineralsTotal: number;
  };
  ulDisclosureNote: string;

  hydration: {
    lifeStageLabel: string;
    totalWaterLiters: number;
    totalWaterMl: number;
    drinkingWaterLiters: number;
    drinkingWaterMl: number;
    foodWaterLiters: number;
    foodWaterMl: number;
    glassesApprox250: number;
    observedFoodPctApprox: number;
    ageNote: string | null;
    methodologyNote: string;
    sourceUrl: string;
    schedule: HydrationScheduleSlot[];
  };

  activity: ActivityGuideline;
  weeklyPlan: WeeklyPlanDay[];
  exerciseSafetyWarnings: string[];

  foods: {
    vegetarian: RecommendedFoodRow[];
    nonVegetarian: RecommendedFoodRow[];
    disclaimer: string;
  };

  references: ScientificSourceItem[];
  disclaimer: string;
}

const NUTRIENT_META_MAP = new Map<MicronutrientKey, NutrientMetadata>(
  NUTRIENT_REFERENCES.map((n) => [n.key, n])
);

function classifyWhoAdultBmi(bmi: number): {
  label: string;
  severity: 'info' | 'good' | 'warning' | 'alert';
  description: string;
} {
  if (bmi < 16) {
    return {
      label: 'Severe thinness',
      severity: 'alert',
      description: 'WHO International Standard: severely below 18.5 kg/m². Medical evaluation is recommended.',
    };
  }
  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      severity: 'warning',
      description: 'WHO International Standard: below 18.5 kg/m².',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Normal weight',
      severity: 'good',
      description: 'WHO International Standard: within 18.5–24.9 kg/m².',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Overweight',
      severity: 'warning',
      description: 'WHO International Standard: 25.0–29.9 kg/m². BMI does not separate muscle from body fat.',
    };
  }
  if (bmi < 35) {
    return {
      label: 'Obesity Class I',
      severity: 'alert',
      description: 'WHO International Standard: 30.0–34.9 kg/m².',
    };
  }
  if (bmi < 40) {
    return {
      label: 'Obesity Class II',
      severity: 'alert',
      description: 'WHO International Standard: 35.0–39.9 kg/m².',
    };
  }
  return {
    label: 'Obesity Class III',
    severity: 'alert',
    description: 'WHO International Standard: ≥ 40.0 kg/m².',
  };
}

function classifyAsianIndianBmi(bmi: number): AsianBmiScreening {
  const standardName = 'Asian-Indian Consensus (Misra et al., JAPI 2009)';
  const explanation =
    'This is a separate population screening standard — not a contradictory measurement. South/East Asian populations typically carry higher body fat and visceral adiposity at lower BMIs, raising cardiometabolic risk earlier than WHO global cut-offs.';

  if (bmi < 18.5) {
    return {
      category: 'Underweight',
      rangeLabel: '< 18.5 kg/m²',
      severity: 'warning',
      standardName,
      explanation,
    };
  }
  if (bmi < 23.0) {
    return {
      category: 'Normal weight',
      rangeLabel: '18.5–22.9 kg/m²',
      severity: 'good',
      standardName,
      explanation,
    };
  }
  if (bmi < 25.0) {
    return {
      category: 'Increased risk / Overweight screening category',
      rangeLabel: '23.0–24.9 kg/m²',
      severity: 'warning',
      standardName,
      explanation,
    };
  }
  return {
    category: 'Obese',
    rangeLabel: '≥ 25.0 kg/m²',
    severity: 'alert',
    standardName,
    explanation,
  };
}

/**
 * Exact official NASEM / IOM (2005) Adequate Intakes (AIs) for Total Water and Total Beverages.
 * Source: Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate
 * (National Academies Press, 2005, Catalog #10925).
 * No arbitrary weight slopes or sedentary deductions are applied.
 */
function lookupOfficialNasemWaterAi(age: number, sex: Sex): {
  lifeStageLabel: string;
  totalLiters: number;
  beveragesLiters: number;
  ageNote: string | null;
} {
  if (age <= 8) {
    return {
      lifeStageLabel: 'Children (4–8 yrs)',
      totalLiters: 1.7,
      beveragesLiters: 1.2,
      ageNote: 'Official NASEM/IOM AI for children ages 4–8 (both sexes). Actual fluid needs vary with growth, play, and heat.',
    };
  }
  if (age <= 13) {
    return sex === 'male'
      ? {
          lifeStageLabel: 'Boys (9–13 yrs)',
          totalLiters: 2.4,
          beveragesLiters: 1.8,
          ageNote: 'Official NASEM/IOM AI for boys ages 9–13. Actual fluid needs vary with growth, sports, and heat.',
        }
      : {
          lifeStageLabel: 'Girls (9–13 yrs)',
          totalLiters: 2.1,
          beveragesLiters: 1.6,
          ageNote: 'Official NASEM/IOM AI for girls ages 9–13. Actual fluid needs vary with growth, sports, and heat.',
        };
  }
  if (age <= 18) {
    return sex === 'male'
      ? {
          lifeStageLabel: 'Boys (14–18 yrs)',
          totalLiters: 3.3,
          beveragesLiters: 2.6,
          ageNote: 'Official NASEM/IOM AI for adolescent boys ages 14–18. Needs increase during physical activity or hot weather.',
        }
      : {
          lifeStageLabel: 'Girls (14–18 yrs)',
          totalLiters: 2.3,
          beveragesLiters: 1.8,
          ageNote: 'Official NASEM/IOM AI for adolescent girls ages 14–18. Needs increase during physical activity or hot weather.',
        };
  }
  return sex === 'male'
    ? {
        lifeStageLabel: 'Adult Men (19+ yrs)',
        totalLiters: 3.7,
        beveragesLiters: 3.0,
        ageNote:
          age >= 51
            ? 'Official NASEM/IOM AI for adult men (19+). Thirst sensation often becomes less noticeable after age 50; sip steadily unless a clinician has set fluid limits.'
            : null,
      }
    : {
        lifeStageLabel: 'Adult Women (19+ yrs)',
        totalLiters: 2.7,
        beveragesLiters: 2.2,
        ageNote:
          age >= 51
            ? 'Official NASEM/IOM AI for adult women (19+). Thirst sensation often becomes less noticeable after age 50; sip steadily unless a clinician has set fluid limits.'
            : null,
      };
}

function buildIllustrativeBeverageSchedule(beveragesMl: number): HydrationScheduleSlot[] {
  const weights: Array<{ time: string; label: string; pct: number }> = [
    { time: '07:30', label: 'Morning after waking', pct: 0.16 },
    { time: '10:30', label: 'Mid-morning sip', pct: 0.16 },
    { time: '13:00', label: 'With lunch (water / buttermilk)', pct: 0.18 },
    { time: '16:00', label: 'Afternoon refresh', pct: 0.18 },
    { time: '19:30', label: 'With dinner', pct: 0.18 },
    { time: '21:00', label: 'Light evening sip', pct: 0.14 },
  ];
  const slots: HydrationScheduleSlot[] = [];
  let runningTotal = 0;
  weights.forEach((w, idx) => {
    if (idx === weights.length - 1) {
      slots.push({ time: w.time, label: w.label, amountMl: Math.max(100, beveragesMl - runningTotal) });
    } else {
      const amountMl = Math.max(100, Math.round((beveragesMl * w.pct) / 50) * 50);
      runningTotal += amountMl;
      slots.push({ time: w.time, label: w.label, amountMl });
    }
  });
  return slots;
}

function getProteinRdaPerKg(age: number, sex: Sex, standard: NutrientStandard): number {
  if (standard === 'icmr_nin') {
    if (age <= 6) return 0.87;
    if (age <= 9) return 0.92;
    if (age <= 12) return sex === 'male' ? 0.91 : 0.9;
    if (age <= 15) return sex === 'male' ? 0.89 : 0.87;
    if (age <= 18) return sex === 'male' ? 0.86 : 0.83;
    return 0.83;
  }
  if (age <= 13) return 0.95;
  if (age <= 18) return 0.85;
  return 0.8;
}

function classifyUl(
  stageValue: NutrientStageValue | null,
  isUnavailable: boolean,
  isLimitMetric?: boolean
): AdvancedMicronutrientRow['ulClassification'] {
  if (isUnavailable || !stageValue) return 'Data unavailable';
  if (stageValue.ul === undefined) return 'None established';
  if (isLimitMetric || stageValue.refType === 'CDRR') return 'CDRR / Sodium limit';
  const note = (stageValue.ulNote ?? '').toLowerCase();
  if (
    note.includes('supplement') ||
    note.includes('synthetic') ||
    note.includes('fortified')
  ) {
    return 'Supplemental / synthetic form UL';
  }
  return 'Total intake UL';
}

function getNutrientConversionNote(meta: NutrientMetadata, sv: NutrientStageValue | null): string | null {
  if (!sv) return null;
  if (meta.key === 'vitamin_d') {
    const targetMcg = round(sv.target / 40, 1);
    const earMcg = sv.ear !== undefined ? `, EAR ${round(sv.ear / 40, 1)} mcg` : '';
    const ulMcg = sv.ul !== undefined ? `, UL ${round(sv.ul / 40, 1)} mcg` : '';
    return `1 mcg = 40 IU -> Target ${targetMcg} mcg${earMcg}${ulMcg}`;
  }
  if (meta.key === 'magnesium' && sv.ul !== undefined) {
    return 'UL applies ONLY to non-food supplemental/pharmacologic magnesium — does NOT restrict naturally occurring food magnesium.';
  }
  return null;
}

function getNutrientTableRef(meta: NutrientMetadata, standard: NutrientStandard): string {
  if (standard === 'icmr_nin') {
    if (meta.icmrNin2020ByWorkTier) {
      return 'ICMR-NIN 2020, Summary Tables — RDA/EAR (Sedentary work tier baseline)';
    }
    return 'ICMR-NIN 2020, Nutrient Requirements for Indians (Summary Tables)';
  }
  if (meta.key === 'sodium' || meta.key === 'potassium') {
    return 'NASEM DRI for Sodium & Potassium (2019) & NIH ODS Fact Sheet';
  }
  if (meta.group === 'vitamin') {
    return 'NASEM DRI Tables & NIH ODS Health Professional Fact Sheet';
  }
  return 'NASEM DRI Tables & NIH ODS Health Professional Fact Sheet';
}

function buildActivityGuideline(age: number): ActivityGuideline {
  if (age < 18) {
    return {
      ageBracket: 'Children & Adolescents (5–17 years)',
      stepsRangeText: 'No mandatory universal step target',
      stepsLabel: 'Research Context (Not Compulsory)',
      stepsNote:
        'WHO does not prescribe a compulsory daily step count for youth. Health benefits accumulate through active play, walking, and sports; 10,000 steps is not a fixed medical requirement.',
      walkingDurationText: '45–60 min/day cumulative active play or brisk walking (may be broken into shorter bouts)',
      weeklyAerobicTarget: 'Average 60 min/day of moderate-to-vigorous aerobic activity across the week',
      moderateMinutesMin: 420,
      moderateMinutesMax: 420,
      vigorousMinutesText: 'Include vigorous-intensity activities at least 3 days/week',
      strengthGuidance: 'Muscle- and bone-strengthening activities (bodyweight exercises, jumping, climbing, sports) at least 3 days/week.',
      flexibilityGuidance: 'Gentle age-appropriate mobility and stretching after active play or sports.',
      recoveryGuidance: 'Include adequate sleep and lighter active-play days to support healthy growth and recovery.',
      evidenceNote: 'WHO 2020 Guidelines on Physical Activity and Sedentary Behaviour (Children & Adolescents).',
      sourceUrl: 'https://www.who.int/publications/i/item/9789240015128',
    };
  }
  if (age >= 65) {
    return {
      ageBracket: 'Older Adults (65+ years)',
      stepsRangeText: '~6,000–8,000 steps/day (research-based range, not compulsory)',
      stepsLabel: 'Research-Based Reference Range (Not Compulsory)',
      stepsNote:
        'WHO does not prescribe a mandatory step count. A pooled meta-analysis in The Lancet Public Health (Paluch et al., 2022) observed mortality-risk benefits leveling off around 6,000–8,000 steps/day for adults aged 60+. Even 3,000–4,500 steps/day shows measurable benefit over sedentary habits.',
      walkingDurationText: '20–45 min/day brisk or comfortable walking (~100 steps/min is moderate for many adults; pace varies)',
      weeklyAerobicTarget: '150–300 min/week moderate aerobic activity (or 75–150 min vigorous, or equivalent combination)',
      moderateMinutesMin: 150,
      moderateMinutesMax: 300,
      vigorousMinutesText: '75–150 min/week vigorous (only if medically appropriate and gradually progressed)',
      strengthGuidance: 'Muscle-strengthening involving all major muscle groups ≥ 2 days/week, plus multicomponent functional balance & strength training ≥ 3 days/week to help prevent falls.',
      flexibilityGuidance: 'Daily gentle joint mobility, calf/hamstring/shoulder stretches, or chair yoga to preserve range of motion.',
      recoveryGuidance: 'Prioritize 2+ lighter recovery days weekly, steady hydration, and seated rests whenever needed.',
      evidenceNote: 'WHO 2020 Official Guidelines (Older Adults) & Paluch et al., Lancet Public Health 2022 (step research).',
      sourceUrl: 'https://www.who.int/publications/i/item/9789240015128',
    };
  }
  return {
    ageBracket: 'Adults (18–64 years)',
    stepsRangeText: '~7,000–10,000 steps/day (research-based range, not compulsory)',
    stepsLabel: 'Research-Based Reference Range (Not Compulsory)',
    stepsNote:
      'WHO does NOT mandate 10,000 steps/day. Pooled cohort research (Paluch et al., Lancet Public Health 2022) found meaningful benefits starting around 4,000–5,000 steps/day, with mortality-risk reductions plateauing roughly at 8,000–10,000 steps/day for adults under 60.',
    walkingDurationText: '25–45 min/day of brisk walking (~90–110 steps/min is a common moderate cadence; start shorter if new to exercise)',
    weeklyAerobicTarget: '150–300 min/week moderate-intensity aerobic activity (or 75–150 min vigorous, or equivalent mix)',
    moderateMinutesMin: 150,
    moderateMinutesMax: 300,
    vigorousMinutesText: '75–150 min/week vigorous-intensity activity (optional equivalent)',
    strengthGuidance: 'Muscle-strengthening exercises working all major muscle groups at moderate or greater intensity on ≥ 2 days/week.',
    flexibilityGuidance: 'Light stretching or mobility 2–3+ days/week, holding comfortable stretches 15–30 seconds without bouncing.',
    recoveryGuidance: 'Schedule 1–2 active recovery or rest days each week and break up prolonged sitting with short standing/walk breaks.',
    evidenceNote: 'WHO 2020 Official Guidelines (Adults 18–64) & Paluch et al., Lancet Public Health 2022 (step research).',
    sourceUrl: 'https://www.who.int/publications/i/item/9789240015128',
  };
}

function buildWeeklyPlan(age: number): WeeklyPlanDay[] {
  if (age < 18) {
    return [
      { day: 'Monday', focus: 'Aerobic Play / Brisk Walk', activity: 'Cycling, brisk walking, or outdoor running games', duration: '60 min (can split 2×30 min)', intensity: 'Moderate', safetyTip: 'Drink water before and after play; wear supportive footwear.' },
      { day: 'Tuesday', focus: 'Strength & Bone Loading', activity: 'Bodyweight squats, wall/floor push-ups, jumping rope or hopscotch', duration: '45–60 min total', intensity: 'Moderate–Vigorous', safetyTip: 'Focus on smooth technique; no heavy maximal weights without supervision.' },
      { day: 'Wednesday', focus: 'Flexibility & Active Walk', activity: 'Walking + gentle yoga or dynamic stretching', duration: '45–60 min', intensity: 'Light–Moderate', safetyTip: 'Never force a stretch into joint pain.' },
      { day: 'Thursday', focus: 'Sports / Cardio', activity: 'Football, badminton, swimming, or brisk dancing', duration: '60 min', intensity: 'Vigorous', safetyTip: 'Warm up for 5–10 minutes first.' },
      { day: 'Friday', focus: 'Strength & Agility', activity: 'Step-ups, planks, ball games, and active walking', duration: '45–60 min', intensity: 'Moderate', safetyTip: 'Prioritize balanced effort on both sides of the body.' },
      { day: 'Saturday', focus: 'Outdoor Recreation', activity: 'Family walk, cycling, park sports, or swimming', duration: '60 min', intensity: 'Moderate–Vigorous', safetyTip: 'Use sun protection and take shade breaks in hot weather.' },
      { day: 'Sunday', focus: 'Light Recovery Play', activity: 'Easy leisure walk, casual stretching, and full rest', duration: '30–45 min light', intensity: 'Light', safetyTip: 'Adequate sleep supports growth and muscle repair.' },
    ];
  }
  if (age >= 65) {
    return [
      { day: 'Monday', focus: 'Walking & Balance', activity: 'Comfortable-to-brisk walk + single-leg holds near sturdy chair', duration: '30 min walk + 10 min balance', intensity: 'Light–Moderate', safetyTip: 'Keep one hand near a wall or counter during balance drills.' },
      { day: 'Tuesday', focus: 'Strength (Full Body)', activity: 'Chair sit-to-stands, wall push-ups, light resistance band rows', duration: '25–30 min', intensity: 'Light–Moderate', safetyTip: 'Breathe steadily — do not hold your breath during effort.' },
      { day: 'Wednesday', focus: 'Flexibility & Mobility', activity: 'Gentle joint circles, seated hamstring/calf stretch, light walk', duration: '25–30 min', intensity: 'Light', safetyTip: 'Move slowly when standing up to avoid dizziness.' },
      { day: 'Thursday', focus: 'Cardio (Low Impact)', activity: 'Brisk walking, stationary cycling, or water walking', duration: '30 min', intensity: 'Moderate', safetyTip: 'You should be able to talk in short sentences ("talk test").' },
      { day: 'Friday', focus: 'Strength & Balance', activity: 'Heel-to-toe walking, step-ups with rail, light band exercises', duration: '25–30 min', intensity: 'Light–Moderate', safetyTip: 'Use non-slip shoes on a flat surface.' },
      { day: 'Saturday', focus: 'Leisure Aerobic Walk', activity: 'Relaxed park walk or light gardening + gentle stretching', duration: '30–40 min', intensity: 'Light–Moderate', safetyTip: 'Sip water steadily even if you do not feel strong thirst.' },
      { day: 'Sunday', focus: 'Recovery Day', activity: 'Easy indoor movement, breathing exercises, restful day', duration: 'Rest / 10–15 min easy', intensity: 'Light', safetyTip: 'Rest helps joints and muscles recover between sessions.' },
    ];
  }
  return [
    { day: 'Monday', focus: 'Walking & Cardio', activity: 'Brisk walk (broken into 1–2 sessions if easier)', duration: '35 min', intensity: 'Moderate', safetyTip: 'Start at an easy pace for 5 min to warm up.' },
    { day: 'Tuesday', focus: 'Strength Training (Upper/Core)', activity: 'Wall or floor push-ups, bodyweight rows/bands, dead-bug or plank', duration: '30 min', intensity: 'Moderate', safetyTip: 'Controlled tempo; stop before sharp joint discomfort.' },
    { day: 'Wednesday', focus: 'Active Recovery & Flexibility', activity: 'Light walk + hip, hamstring, chest & back stretching or gentle yoga', duration: '25–30 min', intensity: 'Light', safetyTip: 'Hold each stretch gently for 15–30 seconds.' },
    { day: 'Thursday', focus: 'Cardio Intervals (Beginner)', activity: 'Brisk walking, cycling, swimming, or light jogging', duration: '35 min', intensity: 'Moderate', safetyTip: 'Keep intensity at the conversational "talk test" pace.' },
    { day: 'Friday', focus: 'Strength Training (Lower/Full Body)', activity: 'Squats (or chair squats), glute bridges, lunges/step-ups, calf raises', duration: '30 min', intensity: 'Moderate', safetyTip: 'Keep knees aligned over toes and rest 60–90 s between sets.' },
    { day: 'Saturday', focus: 'Endurance Walk / Recreation', activity: 'Outdoor brisk walk, cycling, badminton, or swimming', duration: '45–50 min', intensity: 'Moderate', safetyTip: 'Adjust pace and hydrate well during warm/humid weather.' },
    { day: 'Sunday', focus: 'Full Recovery & Mobility', activity: 'Rest day with optional 15–20 min easy stroll & stretching', duration: 'Rest / 15–20 min light', intensity: 'Light', safetyTip: 'Consistent recovery prevents fatigue and overuse injuries.' },
  ];
}

function selectRecommendedFoods(): {
  vegetarian: RecommendedFoodRow[];
  nonVegetarian: RecommendedFoodRow[];
} {
  const toRow = (food: FoodItem): RecommendedFoodRow => {
    const regionTag: RecommendedFoodRow['regionTag'] =
      food.category === 'South Indian'
        ? 'Tamil Nadu / South Indian'
        : food.category === 'North Indian'
          ? 'North Indian'
          : 'International';

    const verifiedMicros: RecommendedFoodRow['verifiedMicros'] = [];
    if (food.micronutrients) {
      for (const [k, v] of Object.entries(food.micronutrients)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          const meta = NUTRIENT_META_MAP.get(k as MicronutrientKey);
          if (meta) {
            verifiedMicros.push({
              key: meta.key,
              shortName: meta.shortName,
              value: v,
              unit: meta.unit,
            });
          }
        }
      }
    }

    return { food, regionTag, verifiedMicros };
  };

  const vegIds = [
    // South Indian / Tamil Nadu
    'si-idli',
    'si-sambar',
    'si-rasam',
    'si-dosa',
    'si-pongal',
    'bv-coconut-water',
    // North Indian
    'ni-dal',
    'ni-palak-paneer',
    'ni-chole',
    'ni-rajma',
    'ni-roti',
    // International / Whole foods
    'cg-oats',
    'cg-quinoa',
    'vg-spinach',
    'vg-broccoli',
    'fr-orange',
    'fr-banana',
    'da-curd',
    'da-greek-yogurt',
    'ns-almonds',
    'ns-chia',
    'sn-sprouts',
  ];

  const nonVegIds = [
    'fi-mackerel',
    'eg-boiled',
    'mt-chicken-breast',
    'fi-salmon',
    'fi-tuna',
    'ni-chicken-biryani',
    'eg-omelette',
    'mt-chicken-curry',
    'eg-white',
    'mt-turkey',
  ];

  const foodById = new Map<string, FoodItem>(FOOD_DATABASE.map((f) => [f.id, f]));

  const pick = (ids: string[], wantVeg: boolean): RecommendedFoodRow[] => {
    const out: RecommendedFoodRow[] = [];
    for (const id of ids) {
      const item = foodById.get(id);
      if (item && item.isVegetarian === wantVeg) {
        out.push(toRow(item));
      }
    }
    return out;
  };

  return {
    vegetarian: pick(vegIds, true),
    nonVegetarian: pick(nonVegIds, false),
  };
}

export function generateAdvancedHealthReport(rawInput: AdvancedUserInput): AdvancedHealthReport {
  const fullName = rawInput.fullName.trim();
  const age = Math.max(4, Math.min(110, Math.round(Number(rawInput.age) || 25)));
  const sex: Sex = rawInput.sex === 'female' ? 'female' : 'male';
  const heightCm = Math.max(90, Math.min(240, Number(rawInput.heightCm) || 170));
  const weightKg = Math.max(15, Math.min(250, Number(rawInput.weightKg) || 70));
  const countryMeta =
    SUPPORTED_COUNTRIES.find((c) => c.name === rawInput.country) ??
    SUPPORTED_COUNTRIES[SUPPORTED_COUNTRIES.length - 1];

  const isMinor = age < 18;
  const isOlderAdult = age >= 65;
  const standardUsed: NutrientStandard = countryMeta.standard;
  const lifeStage = resolveLifeStage(age, sex, false, false);
  const lifeStageLabel = LIFE_STAGE_LABELS[lifeStage];

  const baselineProfile: UserProfile = {
    name: fullName,
    age,
    sex,
    heightCm,
    weightKg,
    targetWeightKg: weightKg,
    activityLevel: 'sedentary',
    unitSystem: 'metric',
    dailyCalorieTarget: 2000,
    macroTargets: {
      proteinPct: 15,
      carbsPct: 55,
      fatPct: 30,
      fiberGrams: 28,
    },
    fitnessWeeklyMinutesGoal: isMinor ? 420 : 150,
    waterLitersGoal: 2.5,
    preferredFormula: 'mifflin',
    dietaryPreference: 'other',
    isPregnant: false,
    isBreastfeeding: false,
    nutrientStandard: standardUsed,
  };

  // 1. Body & Weight Analysis (distinct WHO vs Asian-Indian screening standards)
  const bmi = round(calcBmi(weightKg, heightCm), 1);
  const whoBmi = classifyWhoAdultBmi(bmi);
  const asianBmi =
    !isMinor && ASIAN_BMI_COUNTRIES.has(countryMeta.name)
      ? classifyAsianIndianBmi(bmi)
      : null;
  const asianBmiNote = asianBmi
    ? `WHO International Standard: ${whoBmi.label} (18.5–24.9 normal). ${asianBmi.standardName}: ${asianBmi.category} (${asianBmi.rangeLabel}). ${asianBmi.explanation}`
    : null;

  let bmiClassification: string;
  let bmiSeverity: 'info' | 'good' | 'warning' | 'alert';
  let bmiDescription: string;
  let healthyRangeKg: { minKg: number; maxKg: number } | null;
  let weightStatusNote: string;
  let weightDiffKg: number | null;
  let idealWeightEquations: AdvancedHealthReport['body']['idealWeightEquations'];

  if (isMinor) {
    bmiClassification = 'Pediatric/Adolescent — Chart Required';
    bmiSeverity = 'info';
    bmiDescription =
      'Adult WHO BMI categories (18.5–24.9 kg/m²) do NOT apply to children or adolescents under 18. A pediatrician must plot BMI against age- and sex-specific WHO or CDC BMI-for-age percentile growth charts.';
    healthyRangeKg = null;
    weightStatusNote = 'Data unavailable — requires age- and sex-specific WHO/CDC growth percentile chart.';
    weightDiffKg = null;
    idealWeightEquations = null;
  } else {
    bmiClassification = whoBmi.label;
    bmiSeverity = whoBmi.severity;
    bmiDescription = whoBmi.description;
    const rawRange = calcHealthyWeightRangeKg(heightCm);
    healthyRangeKg = { minKg: round(rawRange.minKg, 1), maxKg: round(rawRange.maxKg, 1) };
    if (weightKg < healthyRangeKg.minKg) {
      weightDiffKg = round(healthyRangeKg.minKg - weightKg, 1);
      weightStatusNote = `${weightDiffKg.toFixed(1)} kg below the lower end of the WHO adult normal BMI range (18.5 kg/m²).`;
    } else if (weightKg > healthyRangeKg.maxKg) {
      weightDiffKg = round(weightKg - healthyRangeKg.maxKg, 1);
      weightStatusNote = `${weightDiffKg.toFixed(1)} kg above the upper end of the WHO adult normal BMI range (24.9 kg/m²).`;
    } else {
      weightDiffKg = 0;
      weightStatusNote = asianBmi && asianBmi.severity !== 'good'
        ? `Within the WHO adult normal BMI range (18.5–24.9 kg/m²), but falls in the Asian-Indian ${asianBmi.category} (${asianBmi.rangeLabel}).`
        : 'Within the WHO adult normal BMI weight range (18.5–24.9 kg/m²).';
    }
    const eq = calcIdealWeightKg(heightCm, sex);
    idealWeightEquations = {
      devine: round(eq.devine, 1),
      robinson: round(eq.robinson, 1),
      miller: round(eq.miller, 1),
      hamwi: round(eq.hamwi, 1),
      belowFiveFeet: eq.belowFiveFeet,
    };
  }

  const rawBmr = calcBmrMifflin(weightKg, heightCm, age, sex);
  const bmr = Math.round(rawBmr);
  const maintenanceTdee = Math.round(calcTdee(rawBmr, 'sedentary'));
  const safeFloorKcal = isMinor ? null : sex === 'male' ? 1500 : 1200;

  const managementGuidance: string[] = [];
  if (isMinor) {
    managementGuidance.push(
      'Adult calorie-deficit or weight-loss targets are NOT applied for users under 18. Growing children and teenagers require adequate energy and micronutrients.'
    );
    managementGuidance.push(
      'Focus on regular meals, fruits, vegetables, adequate protein, daily active play, and routine pediatric growth tracking.'
    );
  } else {
    managementGuidance.push(
      `Sedentary baseline maintenance is estimated at ${maintenanceTdee.toLocaleString()} kcal/day (Mifflin-St Jeor × 1.2). Because activity level is not collected, actual daily energy needs are higher for active individuals.`
    );
    if (bmi < 18.5) {
      managementGuidance.push(
        'If gaining weight safely is recommended by your clinician, consider nutrient-dense whole foods and a gradual surplus of ~250–300 kcal/day paired with light resistance training.'
      );
    } else if (bmi >= 25) {
      managementGuidance.push(
        `For gradual weight reduction, clinical guidelines commonly reference a modest ~250–500 kcal/day deficit (~0.25–0.5 kg/week), generally staying at or above ${safeFloorKcal?.toLocaleString()} kcal/day unless medically supervised.`
      );
    } else if (asianBmi && asianBmi.severity === 'warning') {
      managementGuidance.push(
        'Under the WHO international standard your BMI is Normal weight, while Asian-Indian screening (Misra et al., 2009) places 23.0–24.9 kg/m² in an increased-risk / overweight screening range. Checking waist circumference (<90 cm men / <80 cm women per Indian consensus), blood glucose, and lipid profile is clinically useful.'
      );
    } else {
      managementGuidance.push(
        'Your BMI falls inside the normal reference range. Maintaining weight via balanced whole foods, regular physical activity, and adequate sleep is generally appropriate.'
      );
    }
    managementGuidance.push(
      'BMI does not distinguish muscle mass from body fat or indicate fat distribution; waist circumference and clinical lab markers provide fuller context.'
    );
  }

  // 2. Daily Nutrition Requirements — 100% mathematically consistent between table & chart
  const nutrientPlan = calculateDailyNutrientRequirements(baselineProfile);
  const calories = maintenanceTdee;

  const proteinRdaPerKg = getProteinRdaPerKg(age, sex, standardUsed);
  const proteinEarPerKg = !isMinor ? 0.66 : null;
  const proteinRdaGrams = round(weightKg * proteinRdaPerKg, 1);
  const proteinKcalExact = Math.round(proteinRdaGrams * 4);
  const proteinAmdrLow = Math.round((calories * 0.1) / 4);
  const proteinAmdrHigh = Math.round((calories * 0.35) / 4);

  // Total Fat target: WHO ≤ 30% of energy guideline (within NASEM AMDR 20–35%)
  const totalFatGrams = Math.round((calories * 0.3) / 9);
  const fatKcalExact = totalFatGrams * 9;
  const fatLow = Math.round((calories * 0.2) / 9);
  const fatHigh = Math.round((calories * 0.35) / 9);

  // Carbohydrates: exact remaining calories so Protein + Carbs + Fat === 100% of TDEE
  const carbsKcalExact = Math.max(0, calories - proteinKcalExact - fatKcalExact);
  const carbsGrams = Math.round(carbsKcalExact / 4);
  const carbsPctExact = round((carbsKcalExact / calories) * 100, 1);
  const carbsLow = Math.round((calories * 0.45) / 4);
  const carbsHigh = Math.round((calories * 0.65) / 4);
  const carbsMinBrainRda = 130;

  const saturatedFatMaxGrams = Math.round((calories * 0.1) / 9);
  const transFatMaxGrams = round((calories * 0.01) / 9, 1);
  const fiberGrams = Math.max(14, Math.round((calories / 1000) * 14));
  const addedSugarMax10Grams = Math.round((calories * 0.1) / 4);
  const addedSugarConditional5Grams = Math.round((calories * 0.05) / 4);
  const sodiumLimitMg = standardUsed === 'icmr_nin' ? 2000 : 2300;

  const proteinPctExact = round((proteinKcalExact / calories) * 100, 1);
  const fatPctExact = round((fatKcalExact / calories) * 100, 1);

  const macroSplit = [
    {
      name: 'Protein',
      grams: proteinRdaGrams,
      calories: proteinKcalExact,
      pct: proteinPctExact,
      color: '#059669',
    },
    {
      name: 'Carbohydrates',
      grams: carbsGrams,
      calories: carbsKcalExact,
      pct: carbsPctExact,
      color: '#0284C7',
    },
    {
      name: 'Total Fat',
      grams: totalFatGrams,
      calories: fatKcalExact,
      pct: fatPctExact,
      color: '#D97706',
    },
  ];

  const nutritionRows: MacroTargetRow[] = [
    {
      key: 'calories',
      label: 'Maintenance Calories (TDEE)',
      basisType: 'Calculated Estimate',
      target: `${calories.toLocaleString()}`,
      unit: 'kcal/day',
      range: isMinor ? 'Growth-dependent reference' : `Sedentary baseline (1.2 × BMR ${bmr})`,
      methodology: isMinor
        ? 'Mifflin-St Jeor × 1.2 (adult equation shown for illustrative orientation only; pediatric energy needs depend on growth & activity)'
        : 'Mifflin-St Jeor (1990) BMR × 1.2 sedentary multiplier (activity level not collected)',
      reference: 'Mifflin et al., Am J Clin Nutr 1990',
      referenceUrl: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
    },
    {
      key: 'protein',
      label: 'Protein',
      basisType: 'Official RDA',
      target: `${proteinRdaGrams}`,
      unit: 'g/day',
      range: `AMDR 10–35%: ${proteinAmdrLow}–${proteinAmdrHigh} g/day (${proteinPctExact}% shown)`,
      methodology:
        standardUsed === 'icmr_nin'
          ? `ICMR-NIN 2020 weight-based RDA: ${proteinRdaPerKg} g/kg/day${proteinEarPerKg ? ` (EAR: 0.66 g/kg = ${round(weightKg * 0.66, 1)} g)` : ' (age/sex pediatric factor)'}.`
          : `NASEM DRI weight-based RDA: ${proteinRdaPerKg} g/kg/day${proteinEarPerKg ? ` (EAR: 0.66 g/kg = ${round(weightKg * 0.66, 1)} g)` : ' (age-specific pediatric factor)'}.`,
      reference: standardUsed === 'icmr_nin' ? 'ICMR-NIN 2020 Summary Tables' : 'NASEM DRI — Macronutrients',
      referenceUrl: standardUsed === 'icmr_nin' ? 'https://www.nin.res.in' : 'https://nap.nationalacademies.org/catalog/10490/',
    },
    {
      key: 'carbs',
      label: 'Carbohydrates',
      basisType: 'Calculated Estimate',
      target: `${carbsGrams}`,
      unit: 'g/day',
      range: `AMDR 45–65%: ${carbsLow}–${carbsHigh} g/day (${carbsPctExact}% shown)`,
      methodology: `Remaining calories after Protein RDA (${proteinKcalExact} kcal) and 30% Fat guideline (${fatKcalExact} kcal) = ${carbsKcalExact} kcal ÷ 4. Official minimum brain-glucose RDA is ${carbsMinBrainRda} g/day (age ≥ 1 yr).`,
      reference: 'NASEM DRI — Macronutrients (2005)',
      referenceUrl: 'https://nap.nationalacademies.org/catalog/10490/',
    },
    {
      key: 'fat',
      label: 'Total Fat',
      basisType: 'WHO Guideline',
      target: `${totalFatGrams}`,
      unit: 'g/day',
      range: `AMDR 20–35%: ${fatLow}–${fatHigh} g/day (${fatPctExact}% shown)`,
      methodology: 'WHO ≤ 30% total energy guideline (9 kcal/g); NASEM adult AMDR spans 20–35%.',
      reference: 'WHO Healthy Diet / NASEM DRI',
      referenceUrl: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
    },
    {
      key: 'sat_fat',
      label: 'Saturated Fat (Upper Limit)',
      basisType: 'WHO Guideline',
      target: `< ${saturatedFatMaxGrams}`,
      unit: 'g/day',
      range: '< 10% of total energy',
      methodology: 'WHO recommendation: limit saturated fat below 10% of daily energy intake.',
      reference: 'WHO Saturated & Trans Fat Guideline (2023)',
      referenceUrl: 'https://www.who.int/publications/i/item/9789240073630',
    },
    {
      key: 'trans_fat',
      label: 'Trans Fat (Upper Limit)',
      basisType: 'WHO Guideline',
      target: `< ${transFatMaxGrams}`,
      unit: 'g/day',
      range: '< 1% of total energy',
      methodology: 'WHO recommendation: keep trans fats below 1% of daily energy intake.',
      reference: 'WHO Saturated & Trans Fat Guideline (2023)',
      referenceUrl: 'https://www.who.int/publications/i/item/9789240073630',
    },
    {
      key: 'fiber',
      label: 'Dietary Fibre',
      basisType: 'Official AI',
      target: `${fiberGrams}`,
      unit: 'g/day',
      range: '14 g per 1,000 kcal',
      methodology: 'NASEM / IOM Adequate Intake formula: 14 g × (calories ÷ 1,000).',
      reference: 'NASEM DRI — Dietary Fiber (2005)',
      referenceUrl: 'https://nap.nationalacademies.org/catalog/10490/',
    },
    {
      key: 'added_sugar',
      label: 'Free / Added Sugars (Max)',
      basisType: 'WHO Guideline',
      target: `< ${addedSugarMax10Grams}`,
      unit: 'g/day',
      range: `Conditional < 5%: < ${addedSugarConditional5Grams} g/day`,
      methodology: 'WHO strongly recommends < 10% total energy (additional health benefits below 5%).',
      reference: 'WHO Sugars Intake Guideline (2015)',
      referenceUrl: 'https://www.who.int/publications/i/item/9789241549028',
    },
    {
      key: 'sodium',
      label: 'Sodium (Upper Limit)',
      basisType: standardUsed === 'icmr_nin' ? 'Safe Intake' : 'Official CDRR',
      target: `< ${sodiumLimitMg.toLocaleString()}`,
      unit: 'mg/day',
      range: standardUsed === 'icmr_nin' ? 'WHO / ICMR-NIN Safe Intake (< 5 g salt)' : 'NASEM CDRR (< 5.8 g salt)',
      methodology:
        standardUsed === 'icmr_nin'
          ? 'ICMR-NIN 2020 / WHO guideline: < 2,000 mg sodium/day (< 5 g salt).'
          : 'NASEM 2019 Chronic Disease Risk Reduction (CDRR) upper threshold: 2,300 mg/day.',
      reference: standardUsed === 'icmr_nin' ? 'WHO Sodium Guideline / ICMR-NIN 2020' : 'NASEM DRI Sodium & Potassium (2019)',
      referenceUrl: standardUsed === 'icmr_nin' ? 'https://www.who.int/news-room/fact-sheets/detail/salt-reduction' : 'https://nap.nationalacademies.org/catalog/25353/',
    },
  ];

  const consistencyNote = `Energy sum check: Protein (${proteinKcalExact} kcal) + Carbohydrates (${carbsKcalExact} kcal) + Total Fat (${fatKcalExact} kcal) = ${(proteinKcalExact + carbsKcalExact + fatKcalExact).toLocaleString()} kcal (${round(((proteinKcalExact + carbsKcalExact + fatKcalExact) / calories) * 100, 1)}% of ${calories.toLocaleString()} kcal target). Table and chart values match identically.`;

  // 3 & 4. All 13 Vitamins & All 14 Minerals
  const mapMicroRow = (item: (typeof nutrientPlan.allMicronutrients)[number]): AdvancedMicronutrientRow => {
    const hasUl = Boolean(!item.isUnavailable && item.stageValue && item.stageValue.ul !== undefined);
    const ulSourceNote = hasUl
      ? standardUsed === 'icmr_nin' && !item.meta.isLimitMetric
        ? 'UL cross-referenced from NASEM/NIH ODS (ICMR-NIN 2020 does not publish a separate UL table for most nutrients).'
        : item.meta.isLimitMetric
          ? standardUsed === 'icmr_nin'
            ? 'ICMR-NIN 2020 / WHO safe upper limit.'
            : 'NASEM 2019 CDRR upper limit.'
          : 'NASEM / NIH ODS Tolerable Upper Intake Level (UL).'
      : null;

    return {
      meta: item.meta,
      stageValue: item.stageValue,
      isUnavailable: item.isUnavailable,
      ulClassification: classifyUl(item.stageValue, item.isUnavailable, item.meta.isLimitMetric),
      ulSourceNote,
      displayConversionNote: getNutrientConversionNote(item.meta, item.stageValue),
      tableRef: getNutrientTableRef(item.meta, standardUsed),
    };
  };

  const vitamins = nutrientPlan.vitamins.map(mapMicroRow);
  const minerals = nutrientPlan.minerals.map(mapMicroRow);

  const ulDisclosureNote =
    standardUsed === 'icmr_nin'
      ? 'Important UL Disclosure: Primary RDA/EAR/AI targets come strictly from ICMR-NIN 2020 (with "Data unavailable" where unestablished — zero NASEM substitution). Tolerable Upper Intake Levels (ULs) are transparently cross-referenced from NASEM/NIH ODS where ICMR-NIN 2020 does not publish a separate UL. Magnesium UL (350 mg) applies ONLY to non-food supplements.'
      : 'Important UL Disclosure: Total-intake ULs apply to food + supplements combined. Supplemental/synthetic-only ULs (e.g., Magnesium 350 mg, Vitamin B3 35 mg, Vitamin B9 1,000 mcg, Vitamin E 1,000 mg, Preformed Vitamin A) apply only to the specified supplemental or fortified form — not naturally occurring food intake.';

  // 5. Daily Water Requirements — exact official NASEM / IOM (2005) Adequate Intakes (no custom slopes!)
  const waterAi = lookupOfficialNasemWaterAi(age, sex);
  const totalWaterLiters = waterAi.totalLiters;
  const drinkingWaterLiters = waterAi.beveragesLiters;
  const foodWaterLiters = round(totalWaterLiters - drinkingWaterLiters, 2);
  const drinkingWaterMl = Math.round(drinkingWaterLiters * 1000);
  const totalWaterMl = Math.round(totalWaterLiters * 1000);
  const foodWaterMl = totalWaterMl - drinkingWaterMl;
  const observedFoodPctApprox = Math.round((foodWaterLiters / totalWaterLiters) * 100);

  const hydrationMethodologyNote = `Values shown are exact official NASEM/IOM (2005) Adequate Intakes (AIs) for ${waterAi.lifeStageLabel} — NOT personalized prescriptions. "Total Beverages" (${drinkingWaterLiters.toFixed(1)} L) includes plain water plus milk, tea, coffee, soups, and other drinks. The remaining ~${foodWaterLiters.toFixed(1)} L (~${observedFoodPctApprox}% food moisture) reflects observed U.S. survey averages, NOT a fixed personal 80/20 rule. Actual needs vary substantially with heat, humidity, exercise, sweat loss, diet moisture, and medical conditions.`;

  // 6 & 7. Daily Steps, WHO Activity & Weekly Exercise Plan
  const activity = buildActivityGuideline(age);
  const weeklyPlan = buildWeeklyPlan(age);
  const exerciseSafetyWarnings = [
    'Stop immediately and seek medical attention if you experience chest pain, unusual shortness of breath, dizziness, or fainting.',
    'This 7-day schedule is general beginner-friendly educational guidance — NOT an individualized medical or clinical exercise prescription.',
    'Consult a physician before starting a new exercise program if you have heart disease, uncontrolled blood pressure, diabetes, joint conditions, or are recovering from injury.',
    'Warm up for 5 minutes before moderate/vigorous sessions and cool down with gentle stretching afterwards.',
  ];

  // 8. Food Recommendations (EXISTING FOOD_DATABASE only)
  const foodRecs = selectRecommendedFoods();

  // 9. Official Scientific References (every URL verified)
  const references: ScientificSourceItem[] = [
    {
      id: 'icmr_nin',
      organization: 'ICMR – National Institute of Nutrition (India)',
      title: 'Nutrient Requirements for Indians — Recommended Dietary Allowances (RDA) and Estimated Average Requirements (EAR)',
      year: '2020',
      scope: 'Indian life-stage RDAs, EARs, AI, Safe Intake, pediatric protein & work-tier B-vitamin tables',
      url: 'https://www.nin.res.in',
    },
    {
      id: 'misra_2009',
      organization: 'Misra A et al. — Journal of the Association of Physicians of India (JAPI)',
      title: 'Consensus Statement for Diagnosis of Obesity, Abdominal Obesity and the Metabolic Syndrome for Asian Indians',
      year: '2009',
      scope: 'Asian-Indian BMI screening cut-offs (23.0–24.9 overweight / increased risk; ≥25.0 obesity) & waist thresholds',
      url: 'https://pubmed.ncbi.nlm.nih.gov/19588648/',
    },
    {
      id: 'nasem_dri',
      organization: 'National Academies of Sciences, Engineering, and Medicine (NASEM)',
      title: 'Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids',
      year: '2005',
      scope: 'AMDRs, 130 g carb RDA, 14 g/1,000 kcal fiber AI & protein RDA',
      url: 'https://nap.nationalacademies.org/catalog/10490/',
    },
    {
      id: 'nasem_water_2005',
      organization: 'Institute of Medicine / National Academies (NASEM)',
      title: 'Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate',
      year: '2005',
      scope: 'Official Total Water & Total Beverages Adequate Intakes (AIs) by age and sex',
      url: 'https://nap.nationalacademies.org/catalog/10925/',
    },
    {
      id: 'nasem_electrolytes_2019',
      organization: 'National Academies of Sciences, Engineering, and Medicine (NASEM)',
      title: 'Dietary Reference Intakes for Sodium and Potassium',
      year: '2019',
      scope: 'Updated Sodium CDRR (2,300 mg/day) and Potassium AI (3,400 mg men / 2,600 mg women)',
      url: 'https://nap.nationalacademies.org/catalog/25353/',
    },
    {
      id: 'nih_ods',
      organization: 'NIH Office of Dietary Supplements (ODS)',
      title: 'Vitamin and Mineral Health Professional Fact Sheets',
      year: 'Updated regularly',
      scope: 'Official RDA, AI, UL & supplemental-only UL notes for all 13 vitamins and 14 minerals',
      url: 'https://ods.od.nih.gov/factsheets/list-all/',
    },
    {
      id: 'mifflin',
      organization: 'Mifflin MD et al. — American Journal of Clinical Nutrition',
      title: 'A new predictive equation for resting energy expenditure in healthy individuals',
      year: '1990',
      scope: 'Adult Basal Metabolic Rate (BMR) estimation equation (PMID: 2305711)',
      url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
    },
    {
      id: 'who_pa',
      organization: 'World Health Organization (WHO)',
      title: 'Guidelines on Physical Activity and Sedentary Behaviour',
      year: '2020',
      scope: 'Official age-specific weekly aerobic, muscle-strengthening, balance & sedentary recommendations',
      url: 'https://www.who.int/publications/i/item/9789240015128',
    },
    {
      id: 'lancet_steps',
      organization: 'Paluch AE et al. — The Lancet Public Health',
      title: 'Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts',
      year: '2022',
      scope: 'Research-based step-count associations (non-compulsory reference ranges by age)',
      url: 'https://www.thelancet.com/journals/lanpub/article/PIIS2468-2667(21)00302-9/fulltext',
    },
    {
      id: 'who_diet',
      organization: 'World Health Organization (WHO)',
      title: 'Healthy Diet, Free Sugars (2015), Saturated/Trans Fats (2023) & Salt Reduction Guidelines',
      year: '2015–2023',
      scope: 'Upper thresholds for saturated fat (<10%), trans fat (<1%), free sugars (<10% / <5%), sodium (<2,000 mg)',
      url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
    },
  ];

  const now = new Date();

  return {
    generatedAt: now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }),
    generatedDateIso: now.toISOString().slice(0, 10),
    input: { fullName, age, sex, heightCm, weightKg, country: countryMeta.name },
    countryMeta,
    isMinor,
    isOlderAdult,
    lifeStage,
    lifeStageLabel,
    standardUsed,
    standardLabel: countryMeta.standardLabel,
    body: {
      bmi,
      bmiClassification,
      bmiSeverity,
      bmiDescription,
      asianBmi,
      asianBmiNote,
      healthyRangeKg,
      weightStatusNote,
      weightDiffKg,
      idealWeightEquations,
      bmr,
      bmrNote: isMinor
        ? 'Mifflin-St Jeor is validated for adults; value shown strictly for educational orientation only.'
        : 'Estimated using Mifflin-St Jeor (1990), validated for healthy adults.',
      maintenanceTdee,
      caloriesToMaintain: maintenanceTdee,
      safeFloorKcal,
      managementGuidance,
    },
    nutrition: {
      calories,
      proteinGrams: proteinRdaGrams,
      proteinRange: [proteinAmdrLow, proteinAmdrHigh],
      proteinRdaPerKg,
      proteinEarPerKg,
      carbsGrams,
      carbsRange: [carbsLow, carbsHigh],
      carbsMinBrainRda,
      totalFatGrams,
      totalFatRange: [fatLow, fatHigh],
      saturatedFatMaxGrams,
      transFatMaxGrams,
      fiberGrams,
      addedSugarMax10Grams,
      addedSugarConditional5Grams,
      sodiumLimitMg,
      rows: nutritionRows,
      macroSplit,
      consistencyNote,
    },
    vitamins,
    minerals,
    micronutrientSummary: {
      vitaminsAvailable: vitamins.filter((v) => !v.isUnavailable).length,
      vitaminsTotal: vitamins.length,
      mineralsAvailable: minerals.filter((m) => !m.isUnavailable).length,
      mineralsTotal: minerals.length,
    },
    ulDisclosureNote,
    hydration: {
      lifeStageLabel: waterAi.lifeStageLabel,
      totalWaterLiters,
      totalWaterMl,
      drinkingWaterLiters,
      drinkingWaterMl,
      foodWaterLiters,
      foodWaterMl,
      glassesApprox250: round(drinkingWaterMl / 250, 1),
      observedFoodPctApprox,
      ageNote: waterAi.ageNote,
      methodologyNote: hydrationMethodologyNote,
      sourceUrl: 'https://nap.nationalacademies.org/catalog/10925/',
      schedule: buildIllustrativeBeverageSchedule(drinkingWaterMl),
    },
    activity,
    weeklyPlan,
    exerciseSafetyWarnings,
    foods: {
      vegetarian: foodRecs.vegetarian,
      nonVegetarian: foodRecs.nonVegetarian,
      disclaimer:
        'Nutritional values are sourced strictly from the existing NutriCalc Food Database. Where a vitamin or mineral value has not been verified for a food, "Data unavailable" is shown rather than estimated.',
    },
    references,
    disclaimer:
      'Health Disclaimer: This report is generated locally for educational and informational purposes using published population reference standards and equations. It is NOT medical advice, diagnosis, or individualized clinical treatment. Because activity level, pregnancy/lactation status, medical history, and medications are not collected in this 6-input report, consult a qualified physician or registered dietitian before making significant dietary, supplement, or exercise changes.',
  };
}
