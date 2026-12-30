import type {
  ActivityLevel,
  DiaryEntry,
  DietaryPreference,
  FoodItem,
  IcmrWorkTier,
  LifeStageGroup,
  MicronutrientKey,
  NutrientMetadata,
  NutrientStageValue,
  NutrientStandard,
  Sex,
  UserProfile,
} from '../types';
import { NUTRIENT_REFERENCES } from '../data/nutrientReferences';
import {
  calcBmrMifflin,
  calcHydrationNeeds,
  calcTdee,
  round,
} from './formulas';

export function resolveLifeStage(
  age: number,
  sex: Sex,
  isPregnant = false,
  isBreastfeeding = false
): LifeStageGroup {
  const safeAge = Math.max(4, Math.min(110, Math.round(Number(age) || 25)));
  if (sex === 'female' && safeAge >= 14 && safeAge <= 50) {
    if (isPregnant) return 'pregnancy';
    if (isBreastfeeding) return 'breastfeeding';
  }
  if (safeAge <= 8) return 'child_4_8';
  if (safeAge <= 13) return 'child_9_13';
  if (safeAge <= 18) return sex === 'male' ? 'teen_14_18_m' : 'teen_14_18_f';
  if (safeAge <= 30) return sex === 'male' ? 'adult_19_30_m' : 'adult_19_30_f';
  if (safeAge <= 50) return sex === 'male' ? 'adult_31_50_m' : 'adult_31_50_f';
  if (safeAge <= 70) return sex === 'male' ? 'older_51_70_m' : 'older_51_70_f';
  return sex === 'male' ? 'older_71_plus_m' : 'older_71_plus_f';
}

export function mapActivityToIcmrWorkTier(activityLevel: ActivityLevel): IcmrWorkTier {
  if (activityLevel === 'very' || activityLevel === 'extra') return 'heavy';
  if (activityLevel === 'moderate') return 'moderate';
  return 'sedentary';
}

function applyNasemSubgroupOverrides(
  key: MicronutrientKey,
  base: NutrientStageValue,
  age: number,
  sex: Sex,
  lifeStage: LifeStageGroup
): NutrientStageValue {
  // Children 9-13 sex-specific Potassium AI (NASEM 2019: boys 2,500 mg, girls 2,300 mg)
  if (lifeStage === 'child_9_13' && key === 'potassium' && sex === 'female') {
    return { ...base, target: 2300 };
  }

  // Pregnancy age-specific NASEM / NIH ODS DRI differences (14-18 vs 19-30 vs 31-50)
  if (lifeStage === 'pregnancy') {
    if (age <= 18) {
      if (key === 'vitamin_a') return { ...base, target: 750, ul: 2800 };
      if (key === 'vitamin_c') return { ...base, target: 80, ul: 1800 };
      if (key === 'vitamin_e') return { ...base, ul: 800 };
      if (key === 'vitamin_k') return { ...base, target: 75 };
      if (key === 'calcium') return { ...base, target: 1300, ul: 3000 };
      if (key === 'magnesium') return { ...base, target: 400 };
      if (key === 'zinc') return { ...base, target: 12, ul: 34 };
      if (key === 'potassium') return { ...base, target: 2600 };
      if (key === 'phosphorus') return { ...base, target: 1250, ul: 3500 };
      if (key === 'chromium') return { ...base, target: 29 };
    } else if (age >= 31) {
      if (key === 'magnesium') return { ...base, target: 360 };
    }
  }

  // Lactation age-specific NASEM / NIH ODS DRI differences (14-18 vs 19-30 vs 31-50)
  if (lifeStage === 'breastfeeding') {
    if (age <= 18) {
      if (key === 'vitamin_a') return { ...base, target: 1200, ul: 2800 };
      if (key === 'vitamin_c') return { ...base, target: 115, ul: 1800 };
      if (key === 'vitamin_e') return { ...base, ul: 800 };
      if (key === 'vitamin_k') return { ...base, target: 75 };
      if (key === 'calcium') return { ...base, target: 1300, ul: 3000 };
      if (key === 'iron') return { ...base, target: 10 };
      if (key === 'magnesium') return { ...base, target: 360 };
      if (key === 'zinc') return { ...base, target: 13, ul: 34 };
      if (key === 'potassium') return { ...base, target: 2500 };
      if (key === 'phosphorus') return { ...base, target: 1250, ul: 4000 };
      if (key === 'chromium') return { ...base, target: 44 };
    } else if (age >= 31) {
      if (key === 'magnesium') return { ...base, target: 320 };
    }
  }

  return base;
}

export interface MacroRequirementSummary {
  calories: number;
  caloriesNote: string;
  proteinGrams: number;
  proteinRange: [number, number];
  carbsGrams: number;
  carbsRange: [number, number];
  totalFatGrams: number;
  totalFatRange: [number, number];
  saturatedFatMaxGrams: number;
  fiberGrams: number;
  waterDrinkingMl: number;
  waterTotalMl: number;
}

export interface ResolvedMicronutrient {
  meta: NutrientMetadata;
  stageValue: NutrientStageValue | null;
  isUnavailable: boolean;
}

export interface DailyNutrientPlan {
  lifeStage: LifeStageGroup;
  standardRequested: NutrientStandard;
  macros: MacroRequirementSummary;
  vitamins: ResolvedMicronutrient[];
  minerals: ResolvedMicronutrient[];
  allMicronutrients: ResolvedMicronutrient[];
  specialNotes: string[];
}

export function calculateDailyNutrientRequirements(profile: UserProfile): DailyNutrientPlan {
  const age = Math.max(4, Math.min(110, Number(profile.age) || 29));
  const sex = profile.sex;
  const heightCm = Math.max(90, Math.min(240, Number(profile.heightCm) || 170));
  const weightKg = Math.max(15, Math.min(250, Number(profile.weightKg) || 70));
  const isPregnant = Boolean(profile.isPregnant && sex === 'female' && age >= 14 && age <= 50);
  const isBreastfeeding = Boolean(!isPregnant && profile.isBreastfeeding && sex === 'female' && age >= 14 && age <= 50);
  const standardRequested: NutrientStandard = profile.nutrientStandard ?? 'icmr_nin';

  const lifeStage = resolveLifeStage(age, sex, isPregnant, isBreastfeeding);

  // Energy estimate: Mifflin-St Jeor + activity multiplier (maintenance reference).
  // For pregnancy/lactation, add illustrative population allowances (+350 / +500 kcal)
  // while reminding users to follow OB/GYN individualized energy guidance.
  const bmr = calcBmrMifflin(weightKg, heightCm, age, sex);
  const maintenance = Math.round(calcTdee(bmr, profile.activityLevel));
  let calories = maintenance;
  let caloriesNote = 'Maintenance estimate via Mifflin-St Jeor × activity factor.';

  const specialNotes: string[] = [];
  if (age < 18) {
    caloriesNote = 'Children & teens require age-appropriate growth energy — estimate shown for reference only.';
    specialNotes.push('For children and teenagers, nutrient references use age-specific pediatric/adolescent tables rather than adult values. Avoid unsupervised calorie restriction.');
  }
  if (isPregnant) {
    calories = maintenance + 350;
    caloriesNote = 'Illustrative pregnancy maintenance (+350 kcal/day average allowance over pre-pregnancy estimate). Needs vary by trimester.';
    specialNotes.push('Pregnancy elevates needs for folate, iron, iodine, choline, and vitamin B12. Discuss prenatal supplementation and lab screening with your OB/GYN.');
  } else if (isBreastfeeding) {
    calories = maintenance + 500;
    caloriesNote = 'Illustrative lactation maintenance (+500 kcal/day average allowance). Needs vary across exclusive vs partial breastfeeding.';
    specialNotes.push('Breastfeeding raises requirements for vitamin A, vitamin C, vitamin B12, iodine, calcium (ICMR-NIN: 1,200 mg), and fluids.');
  }
  if (profile.dietaryPreference === 'vegan') {
    specialNotes.push('Vegan diets lack natural active vitamin B12 unless fortified; also monitor iron (pair with vitamin C), zinc, calcium, iodine, and vitamin D.');
  } else if (profile.dietaryPreference === 'vegetarian') {
    specialNotes.push('Vegetarian diets should combine legumes/grains for complete protein, pair plant iron with vitamin C, and monitor vitamin B12 and vitamin D.');
  }

  // Protein (g/day) — age/life-stage weight-based reference + AMDR bounds
  const proteinPerKgLow = isPregnant || isBreastfeeding ? 1.1 : age >= 65 ? 1.0 : 0.8;
  const proteinPerKgHigh = isPregnant || isBreastfeeding ? 1.4 : age < 18 ? 1.2 : 1.5;
  const proteinLow = Math.round(weightKg * proteinPerKgLow);
  const proteinHigh = Math.round(Math.max(proteinLow + 10, weightKg * proteinPerKgHigh));
  const proteinGrams = Math.round((calories * (profile.macroTargets.proteinPct / 100)) / 4);

  // Carbs (AMDR 45–65% of energy)
  const carbsLow = Math.round((calories * 0.45) / 4);
  const carbsHigh = Math.round((calories * 0.65) / 4);
  const carbsGrams = Math.round((calories * (profile.macroTargets.carbsPct / 100)) / 4);

  // Total fat (WHO ≤30% guideline / NASEM AMDR 20–35%)
  const fatLow = Math.round((calories * 0.20) / 9);
  const fatHigh = Math.round((calories * 0.35) / 9);
  const totalFatGrams = Math.round((calories * (profile.macroTargets.fatPct / 100)) / 9);

  // Saturated fat (WHO <10% total energy upper limit)
  const saturatedFatMaxGrams = Math.round((calories * 0.10) / 9);

  // Dietary fibre (14 g per 1,000 kcal, IOM guideline)
  const fiberGrams = Math.max(14, Math.round((calories / 1000) * 14));

  // Water / Total fluid — reuse existing calcHydrationNeeds so there is ZERO duplicate logic
  const hydration = calcHydrationNeeds({
    age: Math.max(14, age),
    sex,
    heightCm,
    weightKg,
    activityLevel: profile.activityLevel,
    exerciseMinutes: profile.activityLevel === 'sedentary' ? 0 : 30,
    climate: 'moderate',
    glassSizeMl: 250,
  });

  const icmrWorkTier = mapActivityToIcmrWorkTier(profile.activityLevel);
  const isAdultNonPregLact =
    age >= 19 && lifeStage !== 'pregnancy' && lifeStage !== 'breastfeeding';

  const ageCategoryLabel: Record<LifeStageGroup, string> = {
    child_4_8: '4–8 yrs (Children)',
    child_9_13: '9–13 yrs (Children)',
    teen_14_18_m: '14–18 yrs (Adolescents)',
    teen_14_18_f: '14–18 yrs (Adolescents)',
    adult_19_30_m: '19–30 yrs (Adults)',
    adult_19_30_f: '19–30 yrs (Adults)',
    adult_31_50_m: '31–50 yrs (Adults)',
    adult_31_50_f: '31–50 yrs (Adults)',
    older_51_70_m: '51–70 yrs (Older Adults)',
    older_51_70_f: '51–70 yrs (Older Adults)',
    older_71_plus_m: '71+ yrs (Older Adults)',
    older_71_plus_f: '71+ yrs (Older Adults)',
    pregnancy: age <= 18 ? '14–18 yrs (Pregnancy)' : age >= 31 ? '31–50 yrs (Pregnancy)' : '19–30 yrs (Pregnancy)',
    breastfeeding: age <= 18 ? '14–18 yrs (Lactation)' : age >= 31 ? '31–50 yrs (Lactation)' : '19–30 yrs (Lactation)',
  };

  const sexCategory: 'Male' | 'Female' | 'Both' =
    lifeStage === 'child_4_8'
      ? 'Both'
      : lifeStage === 'child_9_13'
        ? standardRequested === 'nasem_dri'
          ? sex === 'male'
            ? 'Male'
            : 'Female'
          : 'Both'
        : lifeStage === 'pregnancy' || lifeStage === 'breastfeeding'
          ? 'Female'
          : sex === 'male'
            ? 'Male'
            : 'Female';

  const withMetadata = (
    value: NutrientStageValue,
    hasActivityScaling: boolean
  ): NutrientStageValue => ({
    ...value,
    ageCategory: ageCategoryLabel[lifeStage],
    sexCategory,
    activityCategory: hasActivityScaling ? value.activityTierNote : undefined,
    referenceBasis:
      lifeStage === 'pregnancy' || lifeStage === 'breastfeeding'
        ? 'Life-stage reference'
        : hasActivityScaling
          ? 'Age/sex/activity reference'
          : 'Age/sex reference',
  });

  const resolved: ResolvedMicronutrient[] = NUTRIENT_REFERENCES.map((meta) => {
    if (standardRequested === 'icmr_nin') {
      const activityValue =
        isAdultNonPregLact && meta.icmrNin2020ByWorkTier
          ? meta.icmrNin2020ByWorkTier[sex][icmrWorkTier]
          : undefined;
      const icmrValue = activityValue ?? meta.icmrNin2020?.[lifeStage];
      if (!icmrValue) {
        return { meta, stageValue: null, isUnavailable: true };
      }
      return {
        meta,
        stageValue: withMetadata(icmrValue, Boolean(activityValue)),
        isUnavailable: false,
      };
    }

    const nasemValue = applyNasemSubgroupOverrides(
      meta.key,
      meta.nasemDri[lifeStage],
      age,
      sex,
      lifeStage
    );
    return {
      meta,
      stageValue: withMetadata(nasemValue, false),
      isUnavailable: false,
    };
  });

  return {
    lifeStage,
    standardRequested,
    macros: {
      calories,
      caloriesNote,
      proteinGrams: Math.max(proteinLow, proteinGrams),
      proteinRange: [proteinLow, proteinHigh],
      carbsGrams,
      carbsRange: [carbsLow, carbsHigh],
      totalFatGrams,
      totalFatRange: [fatLow, fatHigh],
      saturatedFatMaxGrams,
      fiberGrams,
      waterDrinkingMl: Math.round(hydration.drinkingWaterLiters * 1000),
      waterTotalMl: Math.round(hydration.totalFluidLiters * 1000),
    },
    vitamins: resolved.filter((r) => r.meta.group === 'vitamin'),
    minerals: resolved.filter((r) => r.meta.group === 'mineral'),
    allMicronutrients: resolved,
    specialNotes,
  };
}

export interface AggregatedMicronutrient {
  consumed: number | null; // null explicitly means NO logged food had verified data ("Data unavailable")
  trackedFoodCount: number;
  missingFoodCount: number;
}

export function aggregateDailyMicronutrients(
  dayEntries: DiaryEntry[],
  allFoods: FoodItem[]
): Record<MicronutrientKey, AggregatedMicronutrient> {
  const foodMap = new Map<string, FoodItem>(allFoods.map((f) => [f.id, f]));
  const result = {} as Record<MicronutrientKey, AggregatedMicronutrient>;

  for (const meta of NUTRIENT_REFERENCES) {
    let sum = 0;
    let tracked = 0;
    let missing = 0;
    for (const entry of dayEntries) {
      const food = foodMap.get(entry.foodId);
      const perServing = food?.micronutrients?.[meta.key];
      if (typeof perServing === 'number' && Number.isFinite(perServing)) {
        sum += perServing * entry.servings;
        tracked += 1;
      } else {
        missing += 1;
      }
    }
    result[meta.key] = {
      consumed: tracked > 0 ? round(sum, sum >= 10 ? 1 : 2) : null,
      trackedFoodCount: tracked,
      missingFoodCount: missing,
    };
  }

  return result;
}

export function aggregateDailySaturatedFat(
  dayEntries: DiaryEntry[],
  allFoods: FoodItem[]
): AggregatedMicronutrient {
  const foodMap = new Map<string, FoodItem>(allFoods.map((f) => [f.id, f]));
  let sum = 0;
  let tracked = 0;
  let missing = 0;
  for (const entry of dayEntries) {
    const food = foodMap.get(entry.foodId);
    if (typeof food?.saturatedFat === 'number' && Number.isFinite(food.saturatedFat)) {
      sum += food.saturatedFat * entry.servings;
      tracked += 1;
    } else {
      missing += 1;
    }
  }
  return {
    consumed: tracked > 0 ? round(sum, 1) : null,
    trackedFoodCount: tracked,
    missingFoodCount: missing,
  };
}

const INDIAN_CATEGORIES = new Set(['South Indian', 'North Indian']);

export function getFoodRecommendations(
  nutrientKey: MicronutrientKey,
  allFoods: FoodItem[],
  dietaryPreference: DietaryPreference = 'other',
  limit = 4
): Array<{ food: FoodItem; amount: number }> {
  const candidates = allFoods.filter((f) => {
    const val = f.micronutrients?.[nutrientKey];
    if (typeof val !== 'number' || val <= 0) return false;
    if (dietaryPreference === 'vegetarian' && !f.isVegetarian) return false;
    if (dietaryPreference === 'vegan') {
      if (!f.isVegetarian) return false;
      if (f.category === 'Dairy' || f.category === 'Eggs') return false;
      if (f.isVegan === false) return false;
    }
    return true;
  });

  // Sort by nutrient amount descending, giving a subtle priority tie-breaker to Indian foods when close
  candidates.sort((a, b) => {
    const av = a.micronutrients?.[nutrientKey] ?? 0;
    const bv = b.micronutrients?.[nutrientKey] ?? 0;
    if (Math.abs(bv - av) > 0.01 * Math.max(av, bv)) return bv - av;
    const ai = INDIAN_CATEGORIES.has(a.category) ? 1 : 0;
    const bi = INDIAN_CATEGORIES.has(b.category) ? 1 : 0;
    return bi - ai;
  });

  return candidates.slice(0, limit).map((food) => ({
    food,
    amount: food.micronutrients?.[nutrientKey] ?? 0,
  }));
}
