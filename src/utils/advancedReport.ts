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
  calcHydrationNeeds,
  calcIdealWeightKg,
  calcTdee,
  classifyBmi,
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
  { name: 'India', standard: 'icmr_nin', standardLabel: 'ICMR-NIN 2020 (India)', regionNote: 'Uses official ICMR-NIN 2020 RDA/EAR/AI tables (sedentary work tier where applicable) and notes Asian-Indian BMI screening cut-offs alongside WHO.' },
  { name: 'United States', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI', regionNote: 'Uses official NASEM Dietary Reference Intakes published via NIH Office of Dietary Supplements.' },
  { name: 'Canada', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI', regionNote: 'Uses official NASEM Dietary Reference Intakes (joint U.S.–Canada reference framework).' },
  { name: 'United Kingdom', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Country-specific UK SACN tables are not bundled; NASEM / NIH ODS DRI is displayed as an international scientific reference.' },
  { name: 'Australia', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Country-specific NHMRC NRV tables are not bundled; NASEM / NIH ODS DRI is displayed as an international scientific reference.' },
  { name: 'Singapore', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference; Asian-adult BMI screening context is also noted.' },
  { name: 'Malaysia', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference; Asian-adult BMI screening context is also noted.' },
  { name: 'Sri Lanka', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference; South Asian BMI screening context is also noted.' },
  { name: 'United Arab Emirates', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference.' },
  { name: 'Germany', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference.' },
  { name: 'France', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference.' },
  { name: 'Japan', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international reference; Asian-adult BMI screening context is also noted.' },
  { name: 'Other', standard: 'nasem_dri', standardLabel: 'NASEM / NIH ODS DRI (International Ref.)', regionNote: 'Uses NASEM / NIH ODS DRI as an international scientific reference.' },
];

const ASIAN_BMI_COUNTRIES = new Set(['India', 'Singapore', 'Malaysia', 'Sri Lanka', 'Japan']);

export interface MacroTargetRow {
  key: string;
  label: string;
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
  tableRef: string;
}

export interface ActivityGuideline {
  ageBracket: string;
  stepsRangeText: string;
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
  };

  vitamins: AdvancedMicronutrientRow[];
  minerals: AdvancedMicronutrientRow[];
  micronutrientSummary: {
    vitaminsAvailable: number;
    vitaminsTotal: number;
    mineralsAvailable: number;
    mineralsTotal: number;
  };

  hydration: {
    totalWaterLiters: number;
    totalWaterMl: number;
    drinkingWaterLiters: number;
    drinkingWaterMl: number;
    foodWaterLiters: number;
    foodWaterMl: number;
    rangeLowLiters: number;
    rangeHighLiters: number;
    glassesApprox250: number;
    ageNote: string | null;
    methodologyNote: string;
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

function getNutrientTableRef(meta: NutrientMetadata, standard: NutrientStandard): string {
  if (standard === 'icmr_nin') {
    if (meta.icmrNin2020ByWorkTier) {
      return 'ICMR-NIN 2020, Summary Tables — RDA/EAR (Sedentary work tier baseline)';
    }
    return 'ICMR-NIN 2020, Nutrient Requirements for Indians (Summary Tables)';
  }
  if (meta.group === 'vitamin') {
    return 'NASEM DRI Tables & NIH ODS Health Professional Fact Sheet';
  }
  return 'NASEM DRI Tables (incl. 2019 Sodium/Potassium) & NIH ODS Fact Sheet';
}

function getAsianBmiCategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight (< 18.5 kg/m²)';
  if (bmi < 23.0) return 'Normal (18.5–22.9 kg/m²)';
  if (bmi < 25.0) return 'Overweight (23.0–24.9 kg/m²)';
  return 'Obese (≥ 25.0 kg/m²)';
}

function buildActivityGuideline(age: number): ActivityGuideline {
  if (age < 18) {
    return {
      ageBracket: 'Children & Adolescents (5–17 years)',
      stepsRangeText: 'No mandatory universal step target',
      stepsNote:
        'WHO does not prescribe a compulsory daily step count for youth. Studies observe broad health benefits across active play, walking, and school sports; 10,000 steps is not a fixed medical rule.',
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
      stepsRangeText: '~6,000–8,000 steps/day (evidence-based range, not compulsory)',
      stepsNote:
        'A pooled analysis in The Lancet Public Health (Paluch et al., 2022) observed mortality-risk benefits leveling off around 6,000–8,000 steps/day for adults aged 60+. Even 3,000–4,500 steps/day improves health compared with sedentary habits.',
      walkingDurationText: '20–45 min/day brisk or comfortable walking (~100 steps/min is moderate for many adults; pace varies)',
      weeklyAerobicTarget: '150–300 min/week moderate aerobic activity (or 75–150 min vigorous, or equivalent combination)',
      moderateMinutesMin: 150,
      moderateMinutesMax: 300,
      vigorousMinutesText: '75–150 min/week vigorous (only if medically appropriate and gradually progressed)',
      strengthGuidance: 'Muscle-strengthening involving all major muscle groups ≥ 2 days/week, plus multicomponent functional balance & strength training ≥ 3 days/week to help prevent falls.',
      flexibilityGuidance: 'Daily gentle joint mobility, calf/hamstring/shoulder stretches, or chair yoga to preserve range of motion.',
      recoveryGuidance: 'Prioritize 2+ lighter recovery days weekly, steady hydration, and seated rests whenever needed.',
      evidenceNote: 'WHO 2020 Guidelines (Older Adults) & Paluch et al., Lancet Public Health 2022.',
      sourceUrl: 'https://www.who.int/publications/i/item/9789240015128',
    };
  }
  return {
    ageBracket: 'Adults (18–64 years)',
    stepsRangeText: '~7,000–10,000 steps/day (evidence-based range, not compulsory)',
    stepsNote:
      'WHO does not make 10,000 steps/day compulsory. Pooled cohort evidence (Paluch et al., Lancet Public Health 2022) found meaningful health gains starting around 4,000–5,000 steps/day, with mortality-risk reductions plateauing roughly at 8,000–10,000 steps/day for adults under 60.',
    walkingDurationText: '25–45 min/day of brisk walking (~90–110 steps/min is a common moderate cadence; start shorter if new to exercise)',
    weeklyAerobicTarget: '150–300 min/week moderate-intensity aerobic activity (or 75–150 min vigorous, or equivalent mix)',
    moderateMinutesMin: 150,
    moderateMinutesMax: 300,
    vigorousMinutesText: '75–150 min/week vigorous-intensity activity (optional equivalent)',
    strengthGuidance: 'Muscle-strengthening exercises working all major muscle groups at moderate or greater intensity on ≥ 2 days/week.',
    flexibilityGuidance: 'Light stretching or mobility 2–3+ days/week, holding comfortable stretches 15–30 seconds without bouncing.',
    recoveryGuidance: 'Schedule 1–2 active recovery or rest days each week and limit prolonged sitting with short standing/walk breaks.',
    evidenceNote: 'WHO 2020 Guidelines (Adults 18–64) & Paluch et al., Lancet Public Health 2022.',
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

  // Curated IDs strictly pulled from EXISTING FOOD_DATABASE — prioritising verified South Indian /
  // Tamil Nadu, North Indian, and international staples across veg and non-veg.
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

  let vegetarian = pick(vegIds, true);
  let nonVegetarian = pick(nonVegIds, false);

  // Fallback safeguard if any specific ID ever changes in FOOD_DATABASE
  if (vegetarian.length < 10) {
    const seen = new Set(vegetarian.map((r) => r.food.id));
    for (const f of FOOD_DATABASE) {
      if (f.isVegetarian && !seen.has(f.id)) {
        vegetarian.push(toRow(f));
        if (vegetarian.length >= 16) break;
      }
    }
  }
  if (nonVegetarian.length < 6) {
    const seen = new Set(nonVegetarian.map((r) => r.food.id));
    for (const f of FOOD_DATABASE) {
      if (!f.isVegetarian && !seen.has(f.id)) {
        nonVegetarian.push(toRow(f));
        if (nonVegetarian.length >= 10) break;
      }
    }
  }

  return { vegetarian, nonVegetarian };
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

  // Build synthetic profile solely for reusing existing verified calculation engines
  // with strictly disclosed sedentary baseline (activity not collected).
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
      proteinPct: 15, // within AMDR 10–35%
      carbsPct: 55, // within AMDR 45–65%
      fatPct: 30, // within AMDR 20–35% & WHO ≤30%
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

  // 1. Body & Weight Analysis
  const bmi = round(calcBmi(weightKg, heightCm), 1);
  const adultBmiClass = classifyBmi(bmi);
  const asianBmiNote =
    !isMinor && ASIAN_BMI_COUNTRIES.has(countryMeta.name)
      ? `Asian / Indian screening note (Misra et al. / WHO Western Pacific): ${getAsianBmiCategory(bmi)}. South & East Asian populations may face elevated cardiometabolic risk at lower BMI thresholds (23.0 overweight / 25.0 obesity).`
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
    bmiClassification = adultBmiClass.label;
    bmiSeverity = adultBmiClass.severity;
    bmiDescription = adultBmiClass.description;
    const rawRange = calcHealthyWeightRangeKg(heightCm);
    healthyRangeKg = { minKg: round(rawRange.minKg, 1), maxKg: round(rawRange.maxKg, 1) };
    if (weightKg < healthyRangeKg.minKg) {
      weightDiffKg = round(healthyRangeKg.minKg - weightKg, 1);
      weightStatusNote = `${weightDiffKg.toFixed(1)} kg below the lower end of the standard WHO adult healthy BMI range (18.5 kg/m²).`;
    } else if (weightKg > healthyRangeKg.maxKg) {
      weightDiffKg = round(weightKg - healthyRangeKg.maxKg, 1);
      weightStatusNote = `${weightDiffKg.toFixed(1)} kg above the upper end of the standard WHO adult healthy BMI range (24.9 kg/m²).`;
    } else {
      weightDiffKg = 0;
      weightStatusNote = 'Within the standard WHO adult healthy BMI weight range (18.5–24.9 kg/m²).';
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
      `Sedentary baseline maintenance is estimated at ${maintenanceTdee.toLocaleString()} kcal/day (Mifflin-St Jeor × 1.2). If your daily life includes regular walking, standing work, or exercise, actual energy needs will be higher.`
    );
    if (bmi < 18.5) {
      managementGuidance.push(
        'If gaining weight safely is recommended by your clinician, consider nutrient-dense whole foods and a gradual surplus of ~250–300 kcal/day paired with light resistance training.'
      );
    } else if (bmi >= 25) {
      managementGuidance.push(
        `For gradual weight reduction, clinical guidelines commonly reference a modest ~250–500 kcal/day deficit (~0.25–0.5 kg/week), generally staying at or above ${safeFloorKcal?.toLocaleString()} kcal/day unless medically supervised.`
      );
    } else {
      managementGuidance.push(
        'Your BMI falls inside the standard WHO adult reference range. Maintaining weight via balanced whole foods, regular physical activity, and sleep is generally appropriate.'
      );
    }
    managementGuidance.push(
      'BMI does not distinguish muscle mass from body fat or indicate fat distribution; waist circumference and clinical lab markers provide fuller context.'
    );
  }

  // 2. Daily Nutrition & Micronutrients — reuse existing official calculation engine
  const nutrientPlan = calculateDailyNutrientRequirements(baselineProfile);

  const calories = maintenanceTdee;
  const proteinRdaPerKg =
    standardUsed === 'icmr_nin'
      ? isMinor
        ? 0.85
        : 0.83
      : isMinor
        ? age <= 13
          ? 0.95
          : 0.85
        : 0.8;
  const proteinEarPerKg = standardUsed === 'icmr_nin' && !isMinor ? 0.66 : standardUsed === 'nasem_dri' && !isMinor ? 0.66 : null;
  const proteinRdaGrams = round(weightKg * proteinRdaPerKg, 1);
  const proteinAmdrLow = Math.round((calories * 0.1) / 4);
  const proteinAmdrHigh = Math.round((calories * 0.35) / 4);

  const carbsLow = Math.round((calories * 0.45) / 4);
  const carbsHigh = Math.round((calories * 0.65) / 4);
  const carbsGrams = Math.round((calories * 0.55) / 4);
  const carbsMinBrainRda = 130;

  const fatLow = Math.round((calories * 0.2) / 9);
  const fatHigh = Math.round((calories * 0.35) / 9);
  const totalFatGrams = Math.round((calories * 0.3) / 9);
  const saturatedFatMaxGrams = Math.round((calories * 0.1) / 9);
  const transFatMaxGrams = round((calories * 0.01) / 9, 1);
  const fiberGrams = Math.max(14, Math.round((calories / 1000) * 14));
  const addedSugarMax10Grams = Math.round((calories * 0.1) / 4);
  const addedSugarConditional5Grams = Math.round((calories * 0.05) / 4);
  const sodiumLimitMg = standardUsed === 'icmr_nin' ? 2000 : 2300;

  const nutritionRows: MacroTargetRow[] = [
    {
      key: 'calories',
      label: 'Maintenance Calories (TDEE)',
      target: `${calories.toLocaleString()}`,
      unit: 'kcal/day',
      range: isMinor ? 'Growth-dependent reference' : `Sedentary baseline (1.2 × BMR ${bmr})`,
      methodology: isMinor
        ? 'Mifflin-St Jeor × 1.2 (illustrative reference only; pediatric energy needs depend on growth & activity)'
        : 'Mifflin-St Jeor (1990) BMR × 1.2 sedentary multiplier (activity not collected)',
      reference: 'Mifflin et al., Am J Clin Nutr 1990',
      referenceUrl: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
    },
    {
      key: 'protein',
      label: 'Protein (RDA baseline)',
      target: `${proteinRdaGrams}`,
      unit: 'g/day',
      range: `AMDR 10–35%: ${proteinAmdrLow}–${proteinAmdrHigh} g/day`,
      methodology:
        standardUsed === 'icmr_nin' && !isMinor
          ? `ICMR-NIN 2020 adult RDA: 0.83 g/kg/day (EAR: 0.66 g/kg/day = ${round(weightKg * 0.66, 1)} g)`
          : `${proteinRdaPerKg} g/kg/day reference weight-based intake (${proteinEarPerKg ? `EAR 0.66 g/kg = ${round(weightKg * 0.66, 1)} g` : 'pediatric reference'})`,
      reference: standardUsed === 'icmr_nin' ? 'ICMR-NIN 2020 Summary Tables' : 'NASEM DRI — Macronutrients',
      referenceUrl: standardUsed === 'icmr_nin' ? 'https://www.nin.res.in' : 'https://nap.nationalacademies.org/catalog/10490/',
    },
    {
      key: 'carbs',
      label: 'Carbohydrates',
      target: `${carbsGrams}`,
      unit: 'g/day',
      range: `AMDR 45–65%: ${carbsLow}–${carbsHigh} g/day`,
      methodology: `55% midpoint shown; minimum brain-glucose RDA is ${carbsMinBrainRda} g/day (age ≥ 1 yr)`,
      reference: 'NASEM DRI — Macronutrients / WHO',
      referenceUrl: 'https://nap.nationalacademies.org/catalog/10490/',
    },
    {
      key: 'fat',
      label: 'Total Fat',
      target: `${totalFatGrams}`,
      unit: 'g/day',
      range: `AMDR 20–35%: ${fatLow}–${fatHigh} g/day`,
      methodology: 'WHO ≤ 30% total energy guideline shown; NASEM AMDR spans 20–35% (9 kcal/g)',
      reference: 'WHO Healthy Diet / NASEM DRI',
      referenceUrl: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
    },
    {
      key: 'sat_fat',
      label: 'Saturated Fat (Upper Limit)',
      target: `< ${saturatedFatMaxGrams}`,
      unit: 'g/day',
      range: '< 10% of total energy',
      methodology: 'WHO recommendation: limit saturated fat below 10% of daily calories',
      reference: 'WHO Saturated & Trans Fat Guideline (2023)',
      referenceUrl: 'https://www.who.int/publications/i/item/9789240073630',
    },
    {
      key: 'trans_fat',
      label: 'Trans Fat (Upper Limit)',
      target: `< ${transFatMaxGrams}`,
      unit: 'g/day',
      range: '< 1% of total energy',
      methodology: 'WHO recommendation: keep industrially produced trans fats below 1% of total energy',
      reference: 'WHO Saturated & Trans Fat Guideline (2023)',
      referenceUrl: 'https://www.who.int/publications/i/item/9789240073630',
    },
    {
      key: 'fiber',
      label: 'Dietary Fibre (AI)',
      target: `${fiberGrams}`,
      unit: 'g/day',
      range: '14 g per 1,000 kcal',
      methodology: 'NASEM / IOM Adequate Intake formula: 14 g × (calories ÷ 1,000)',
      reference: 'NASEM DRI — Dietary Fiber (2005)',
      referenceUrl: 'https://nap.nationalacademies.org/catalog/10490/',
    },
    {
      key: 'added_sugar',
      label: 'Free / Added Sugars (Max)',
      target: `< ${addedSugarMax10Grams}`,
      unit: 'g/day',
      range: `Conditional < 5%: < ${addedSugarConditional5Grams} g/day`,
      methodology: 'WHO strongly recommends < 10% total energy (additional health benefits below 5%)',
      reference: 'WHO Sugars Intake Guideline (2015)',
      referenceUrl: 'https://www.who.int/publications/i/item/9789241549028',
    },
    {
      key: 'sodium',
      label: 'Sodium (Upper Limit)',
      target: `< ${sodiumLimitMg.toLocaleString()}`,
      unit: 'mg/day',
      range: standardUsed === 'icmr_nin' ? 'WHO / ICMR-NIN Safe Intake (< 5 g salt)' : 'NASEM CDRR (< 5.8 g salt)',
      methodology:
        standardUsed === 'icmr_nin'
          ? 'ICMR-NIN 2020 / WHO guideline: < 2,000 mg sodium/day (< 5 g salt)'
          : 'NASEM 2019 Chronic Disease Risk Reduction (CDRR) upper threshold: 2,300 mg/day',
      reference: standardUsed === 'icmr_nin' ? 'WHO Sodium Guideline / ICMR-NIN 2020' : 'NASEM DRI Sodium & Potassium (2019)',
      referenceUrl: standardUsed === 'icmr_nin' ? 'https://www.who.int/news-room/fact-sheets/detail/salt-reduction' : 'https://nap.nationalacademies.org/catalog/25353/',
    },
  ];

  const proteinKcalForChart = Math.round(proteinRdaGrams * 4);
  const fatKcalForChart = Math.round(totalFatGrams * 9);
  const remainingCarbsKcal = Math.max(0, calories - proteinKcalForChart - fatKcalForChart);
  const macroSplit = [
    {
      name: 'Protein',
      grams: Math.round(proteinRdaGrams),
      calories: proteinKcalForChart,
      pct: round((proteinKcalForChart / calories) * 100, 1),
      color: '#059669',
    },
    {
      name: 'Carbohydrates',
      grams: Math.round(remainingCarbsKcal / 4),
      calories: remainingCarbsKcal,
      pct: round((remainingCarbsKcal / calories) * 100, 1),
      color: '#0284C7',
    },
    {
      name: 'Total Fat',
      grams: totalFatGrams,
      calories: fatKcalForChart,
      pct: round((fatKcalForChart / calories) * 100, 1),
      color: '#D97706',
    },
  ];

  // 3 & 4. All 13 Vitamins & All 14 Minerals
  const mapMicroRow = (item: (typeof nutrientPlan.allMicronutrients)[number]): AdvancedMicronutrientRow => ({
    meta: item.meta,
    stageValue: item.stageValue,
    isUnavailable: item.isUnavailable,
    ulClassification: classifyUl(item.stageValue, item.isUnavailable, item.meta.isLimitMetric),
    tableRef: getNutrientTableRef(item.meta, standardUsed),
  });

  const vitamins = nutrientPlan.vitamins.map(mapMicroRow);
  const minerals = nutrientPlan.minerals.map(mapMicroRow);

  // 5. Daily Water Requirements (reuse calcHydrationNeeds with disclosed sedentary/moderate baseline)
  const hydrationRaw = calcHydrationNeeds({
    age: Math.max(14, age),
    sex,
    heightCm,
    weightKg,
    activityLevel: 'sedentary',
    exerciseMinutes: 0,
    climate: 'moderate',
    glassSizeMl: 250,
  });

  const hydrationNote =
    age < 14
      ? 'Note: calcHydrationNeeds uses NASEM adolescent/adult baselines (14+ yrs). For children aged 4–13, NASEM Total Water AI is 1.7 L/day (4–8 yrs), 2.4 L/day (boys 9–13), and 2.1 L/day (girls 9–13) from beverages and food combined.'
      : 'Calculated with a disclosed sedentary baseline, 0 min logged exercise, and moderate climate using NASEM/IOM Total Water AI (~80% beverages / ~20% food moisture). Increase fluids gradually in hot weather or during exercise; follow physician limits if medically restricted.';

  const childTotalOverrideLiters =
    age <= 8 ? 1.7 : age <= 13 ? (sex === 'male' ? 2.4 : 2.1) : null;

  const totalWaterLiters = childTotalOverrideLiters ?? hydrationRaw.totalFluidLiters;
  const drinkingWaterLiters =
    childTotalOverrideLiters !== null
      ? round(childTotalOverrideLiters * 0.8, 2)
      : hydrationRaw.drinkingWaterLiters;
  const foodWaterLiters = round(totalWaterLiters - drinkingWaterLiters, 2);

  const childSchedule: HydrationScheduleSlot[] | null =
    childTotalOverrideLiters !== null
      ? [
          { time: '07:30', label: 'Morning with breakfast', amountMl: Math.round((drinkingWaterLiters * 1000 * 0.18) / 50) * 50 },
          { time: '10:30', label: 'Mid-morning break', amountMl: Math.round((drinkingWaterLiters * 1000 * 0.16) / 50) * 50 },
          { time: '13:00', label: 'With lunch', amountMl: Math.round((drinkingWaterLiters * 1000 * 0.18) / 50) * 50 },
          { time: '16:00', label: 'Afternoon / after school', amountMl: Math.round((drinkingWaterLiters * 1000 * 0.18) / 50) * 50 },
          { time: '19:00', label: 'With dinner', amountMl: Math.round((drinkingWaterLiters * 1000 * 0.18) / 50) * 50 },
          { time: '20:30', label: 'Light evening sip', amountMl: Math.round((drinkingWaterLiters * 1000 * 0.12) / 50) * 50 },
        ]
      : null;

  // 6 & 7. Daily Steps, WHO Physical Activity & Weekly Plan
  const activity = buildActivityGuideline(age);
  const weeklyPlan = buildWeeklyPlan(age);
  const exerciseSafetyWarnings = [
    'Stop immediately and seek medical attention if you experience chest pain, unusual shortness of breath, dizziness, or fainting.',
    'Begin gradually — especially if previously inactive — and build duration before increasing speed or resistance.',
    'Consult a physician before starting a new exercise program if you have heart disease, uncontrolled blood pressure, diabetes, joint conditions, or are recovering from injury.',
    'Warm up for 5 minutes before moderate/vigorous sessions and cool down with gentle stretching afterwards.',
  ];

  // 8. Food Recommendations (EXISTING FOOD_DATABASE only)
  const foodRecs = selectRecommendedFoods();

  // 10. Official Scientific References
  const references: ScientificSourceItem[] = [
    {
      id: 'icmr_nin',
      organization: 'ICMR – National Institute of Nutrition (India)',
      title: 'Nutrient Requirements for Indians — Recommended Dietary Allowances (RDA) and Estimated Average Requirements (EAR)',
      year: '2020',
      scope: 'Indian life-stage RDAs, EARs, AI, Safe Intake & work-tier B-vitamin tables',
      url: 'https://www.nin.res.in',
    },
    {
      id: 'nasem_dri',
      organization: 'National Academies of Sciences, Engineering, and Medicine (NASEM)',
      title: 'Dietary Reference Intakes (DRIs): Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids',
      year: '2002 / 2005',
      scope: 'AMDRs, 130 g carb RDA, 14 g/1,000 kcal fiber AI, adult/pediatric protein & micronutrients',
      url: 'https://nap.nationalacademies.org/catalog/10490/',
    },
    {
      id: 'nasem_water',
      organization: 'National Academies / Institute of Medicine (IOM)',
      title: 'Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate (Water & Electrolytes)',
      year: '2004 / 2019 update',
      scope: 'Total water AI (~80% beverages / ~20% food moisture), Potassium AI & Sodium CDRR',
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
      scope: 'Adult Basal Metabolic Rate (BMR) estimation equation',
      url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
    },
    {
      id: 'who_pa',
      organization: 'World Health Organization (WHO)',
      title: 'Guidelines on Physical Activity and Sedentary Behaviour',
      year: '2020',
      scope: 'Age-specific weekly aerobic, muscle-strengthening, balance & sedentary recommendations',
      url: 'https://www.who.int/publications/i/item/9789240015128',
    },
    {
      id: 'lancet_steps',
      organization: 'Paluch AE et al. — The Lancet Public Health',
      title: 'Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts',
      year: '2022',
      scope: 'Evidence-based step-count associations (non-compulsory reference ranges by age)',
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
      proteinGrams: Math.round(proteinRdaGrams),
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
    },
    vitamins,
    minerals,
    micronutrientSummary: {
      vitaminsAvailable: vitamins.filter((v) => !v.isUnavailable).length,
      vitaminsTotal: vitamins.length,
      mineralsAvailable: minerals.filter((m) => !m.isUnavailable).length,
      mineralsTotal: minerals.length,
    },
    hydration: {
      totalWaterLiters,
      totalWaterMl: Math.round(totalWaterLiters * 1000),
      drinkingWaterLiters,
      drinkingWaterMl: Math.round(drinkingWaterLiters * 1000),
      foodWaterLiters,
      foodWaterMl: Math.round(foodWaterLiters * 1000),
      rangeLowLiters: childTotalOverrideLiters !== null ? round(drinkingWaterLiters * 0.9, 2) : hydrationRaw.rangeLowLiters,
      rangeHighLiters: childTotalOverrideLiters !== null ? round(drinkingWaterLiters * 1.1, 2) : hydrationRaw.rangeHighLiters,
      glassesApprox250: round((drinkingWaterLiters * 1000) / 250, 1),
      ageNote: age < 14 ? null : hydrationRaw.ageNote,
      methodologyNote: hydrationNote,
      schedule: childSchedule ?? hydrationRaw.schedule,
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
