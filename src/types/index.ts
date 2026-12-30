export type UnitSystem = 'metric' | 'imperial';
export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very' | 'extra';
export type BmrFormula = 'mifflin' | 'harris' | 'katch';
export type CalorieGoal = 'loss_mild' | 'loss_moderate' | 'loss_aggressive' | 'maintain' | 'gain_mild' | 'gain_moderate';
export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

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
}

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
  isVegetarian: boolean;
  isCustom?: boolean;
  sourceNote: string;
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
