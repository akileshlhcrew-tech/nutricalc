export type UnitSystem = 'metric' | 'imperial';
export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very' | 'extra';
export type BmrFormula = 'mifflin' | 'harris' | 'katch';
export type CalorieGoal = 'loss_mild' | 'loss_moderate' | 'loss_aggressive' | 'maintain' | 'gain_mild' | 'gain_moderate';
export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export type DietaryPreference = 'vegetarian' | 'non_vegetarian' | 'vegan' | 'other';
export type NutrientStandard = 'icmr_nin' | 'nasem_dri';

export interface UserProfile {
  name: string;
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  bodyFatPct?: number;
  activityLevel: ActivityLevel;
  unitSystem: UnitSystem;
  dailyCalorieTarget: number;
  macroTargets: {
    proteinPct: number;
    carbsPct: number;
    fatPct: number;
    fiberGrams: number;
  };
  fitnessWeeklyMinutesGoal: number;
  waterLitersGoal: number;
  preferredFormula: BmrFormula;
  dietaryPreference?: DietaryPreference;
  isPregnant?: boolean;
  isBreastfeeding?: boolean;
  nutrientStandard?: NutrientStandard;
}

export type VitaminKey =
  | 'vitamin_a'
  | 'vitamin_b1'
  | 'vitamin_b2'
  | 'vitamin_b3'
  | 'vitamin_b5'
  | 'vitamin_b6'
  | 'vitamin_b7'
  | 'vitamin_b9'
  | 'vitamin_b12'
  | 'vitamin_c'
  | 'vitamin_d'
  | 'vitamin_e'
  | 'vitamin_k';

export type MineralKey =
  | 'calcium'
  | 'iron'
  | 'magnesium'
  | 'zinc'
  | 'potassium'
  | 'sodium'
  | 'phosphorus'
  | 'iodine'
  | 'selenium'
  | 'copper'
  | 'manganese'
  | 'chromium'
  | 'molybdenum'
  | 'fluoride';

export type MicronutrientKey = VitaminKey | MineralKey;

export interface FoodItem {
  id: string;
  name: string;
  category:
    | 'South Indian'
    | 'North Indian'
    | 'Fruits'
    | 'Vegetables'
    | 'Dairy'
    | 'Eggs'
    | 'Meat'
    | 'Fish'
    | 'Nuts & Seeds'
    | 'Cereals & Grains'
    | 'Bakery'
    | 'Beverages'
    | 'Snacks';
  servingLabel: string;
  servingGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  saturatedFat?: number;
  isVegetarian: boolean;
  isVegan?: boolean;
  isCustom?: boolean;
  sourceNote: string;
  // Strictly optional verified values per serving. Undefined means "Data unavailable".
  micronutrients?: Partial<Record<MicronutrientKey, number>>;
}

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  meal: MealCategory;
  foodId: string;
  foodName: string;
  servings: number;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface SavedMeal {
  id: string;
  name: string;
  meal: MealCategory;
  isVegetarian: boolean;
  items: Array<{
    foodId: string;
    foodName: string;
    servings: number;
    servingLabel: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  }>;
}

export interface ExerciseActivity {
  id: string;
  name: string;
  category: 'Walking' | 'Running' | 'Cycling' | 'Swimming' | 'Yoga' | 'Strength' | 'Dancing' | 'Hiking' | 'Sports' | 'Other';
  metLight: number;
  metModerate: number;
  metVigorous: number;
  description: string;
}

export interface WorkoutEntry {
  id: string;
  date: string; // YYYY-MM-DD
  activityId: string;
  activityName: string;
  intensity: 'light' | 'moderate' | 'vigorous';
  durationMinutes: number;
  weightKgUsed: number;
  metUsed: number;
  caloriesBurned: number;
  notes: string;
}

export interface WeightLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  notes: string;
}

export interface MeasurementEntry {
  id: string;
  date: string; // YYYY-MM-DD
  waistCm: number;
  hipCm: number;
  neckCm: number;
  chestCm?: number;
  armCm?: number;
  thighCm?: number;
  notes: string;
}

export interface CalculatorMeta {
  id: string;
  name: string;
  shortName: string;
  path: string;
  category: 'Calorie & Energy' | 'Body Metrics' | 'Nutrition & Macros' | 'Converters & Planning';
  description: string;
  featured?: boolean;
  keywords: string[];
}

export type KnowledgeCategory =
  | 'Calorie & Metabolism'
  | 'Body & Health'
  | 'Nutrition'
  | 'Fitness & Exercise'
  | 'Weight Management';

export interface ArticleReference {
  label: string;
  organization: string;
  url: string;
}

export interface Article {
  slug: string;
  title: string;
  category: KnowledgeCategory;
  readTime: string;
  summary: string;
  intro: string;
  sections: Array<{ heading: string; body: string }>;
  example: string;
  practicalTips: string[];
  faqs: Array<{ q: string; a: string }>;
  relatedCalculators: Array<{ label: string; path: string }>;
  relatedArticleSlugs: string[];
  references: ArticleReference[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

export type ExerciseLibraryCategory =
  | 'Walking'
  | 'Running'
  | 'Cycling'
  | 'Swimming'
  | 'Strength Training'
  | 'Cardio'
  | 'Yoga'
  | 'Stretching'
  | 'Home Workouts';

export type ExerciseDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ExerciseLibraryItem {
  slug: string;
  name: string;
  category: ExerciseLibraryCategory;
  difficulty: ExerciseDifficulty;
  durationRange: string;
  defaultDurationMin: number;
  intensityLabel: 'Light' | 'Moderate' | 'Vigorous';
  metValue: number;
  metLight: number;
  metModerate: number;
  metVigorous: number;
  description: string;
  benefits: string[];
  targetMuscles: string[];
  instructions: string[];
  safetyPrecautions: string[];
  equipment: string;
}

export interface WaterLogEntry {
  id: string;
  time: string; // HH:mm
  amountMl: number;
  label: string;
}

export type ReferenceCategory =
  | 'Calorie & Metabolism'
  | 'Body Measurements'
  | 'Hydration'
  | 'Exercise & Fitness'
  | 'Nutrition';

export interface ReferenceSource {
  name: string;
  organization: string;
  url: string;
  publicationDate: string;
}

export interface ReferenceVariable {
  symbol: string;
  meaning: string;
  unit: string;
}

export interface ScientificReference {
  slug: string;
  title: string;
  category: ReferenceCategory;
  summary: string;
  formulaTitle: string;
  formula: string;
  variables: ReferenceVariable[];
  exampleSteps: string[];
  exampleResult: string;
  limitations: string;
  sources: ReferenceSource[];
  relatedCalculator?: { label: string; path: string };
  relatedSlugs: string[];
}

export type LifeStageGroup =
  | 'child_4_8'
  | 'child_9_13'
  | 'teen_14_18_m'
  | 'teen_14_18_f'
  | 'adult_19_30_m'
  | 'adult_19_30_f'
  | 'adult_31_50_m'
  | 'adult_31_50_f'
  | 'older_51_70_m'
  | 'older_51_70_f'
  | 'older_71_plus_m'
  | 'older_71_plus_f'
  | 'pregnancy'
  | 'breastfeeding';

export type IcmrWorkTier = 'sedentary' | 'moderate' | 'heavy';

export type NutrientRefType = 'RDA' | 'EAR' | 'AI' | 'Safe Intake' | 'CDRR';

export interface NutrientStageValue {
  target: number;
  refType: NutrientRefType;
  ear?: number;
  ul?: number;
  ulNote?: string;
  sourceStandard: 'ICMR-NIN 2020' | 'NASEM / NIH ODS DRI' | 'WHO Guideline';
  activityTierNote?: string;
  ageCategory?: string;
  sexCategory?: 'Male' | 'Female' | 'Both';
  activityCategory?: string;
  referenceBasis?: 'Age/sex reference' | 'Age/sex/activity reference' | 'Life-stage reference';
}

export interface NutrientMetadata {
  key: MicronutrientKey;
  name: string;
  shortName: string;
  group: 'vitamin' | 'mineral';
  unit: 'mcg' | 'mg' | 'IU';
  unitNote?: string;
  functions: string;
  deficiencyInfo: string;
  pregnancyLactationNote?: string;
  foodSourceExamples: string[];
  sourceUrl: string;
  sourceName: string;
  publicationYear: string;
  limitations: string;
  isLimitMetric?: boolean; // e.g. sodium — staying below threshold is preferable
  icmrNin2020?: Partial<Record<LifeStageGroup, NutrientStageValue>>;
  icmrNin2020ByWorkTier?: {
    male: Record<IcmrWorkTier, NutrientStageValue>;
    female: Record<IcmrWorkTier, NutrientStageValue>;
  };
  nasemDri: Record<LifeStageGroup, NutrientStageValue>;
}


