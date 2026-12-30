import type { ExerciseLibraryCategory, KnowledgeCategory } from '../types';

export interface ImageAsset {
  src: string;
  alt: string;
}

export const SITE_IMAGES = {
  heroNutrition: {
    src: '/src/assets/images/hero_nutrition_flatlay_1798615689361.jpg',
    alt: 'Balanced healthy bowl with leafy greens, quinoa, chickpeas, and avocado',
  },
  mealPrepIndianGlobal: {
    src: '/src/assets/images/meal_prep_indian_global_1798615688630.jpg',
    alt: 'Balanced Indian meal prep bowls with dal, rice, roti, paneer, and spinach',
  },
  fitnessMorningRun: {
    src: '/src/assets/images/fitness_morning_run_1798615689395.jpg',
    alt: 'Runner jogging along a tree-lined waterfront path during a morning workout',
  },
  caloriesMetabolism: {
    src: '/src/assets/images/calories_metabolism_editorial_1798627514915.jpg',
    alt: 'Wholesome breakfast bowl of rolled oats with berries, sliced apple, almonds, green tea, and a minimalist kitchen scale',
  },
  bodyHealthMeasurement: {
    src: '/src/assets/images/body_health_measurement_1798627513829.jpg',
    alt: 'Sage green measuring tape, fresh pear, herbal tea, and glass of water on a sunlit minimalist desk',
  },
  vitaminsMineralsProduce: {
    src: '/src/assets/images/vitamins_minerals_produce_1798627514564.jpg',
    alt: 'Overhead arrangement of fresh spinach, broccoli, orange slices, kiwi, blueberries, pomegranate seeds, carrots, bell pepper, almonds, pumpkin seeds, chia seeds, and cooked lentils',
  },
  hydrationFreshWater: {
    src: '/src/assets/images/hydration_fresh_water_1798627515263.jpg',
    alt: 'Clear glass water carafe and tumbler filled with fresh water, cucumber slices, lemon, and mint leaves on a sunlit marble counter',
  },
  exerciseHomeFitness: {
    src: '/src/assets/images/exercise_home_fitness_1798627515237.jpg',
    alt: 'Sunlit home workout area with an emerald yoga mat, slate-gray dumbbells, folded towel, and stainless steel water bottle',
  },
  healthyWeightLifestyle: {
    src: '/src/assets/images/healthy_weight_lifestyle_1798627515439.jpg',
    alt: 'Balanced glass meal bowls filled with leafy greens, sliced avocado, roasted sweet potato, chickpeas, cherry tomatoes, cucumber, and olive oil',
  },
} as const satisfies Record<string, ImageAsset>;

const ARTICLE_IMAGE_BY_SLUG: Record<string, ImageAsset> = {
  'understanding-calories': SITE_IMAGES.caloriesMetabolism,
  'what-is-bmr': SITE_IMAGES.bodyHealthMeasurement,
  'what-is-tdee': SITE_IMAGES.fitnessMorningRun,
  'understanding-metabolism': SITE_IMAGES.heroNutrition,
  'calorie-deficit-explained': SITE_IMAGES.healthyWeightLifestyle,
  'calorie-surplus-explained': SITE_IMAGES.mealPrepIndianGlobal,
  'understanding-bmi': SITE_IMAGES.bodyHealthMeasurement,
  'body-fat-percentage': SITE_IMAGES.exerciseHomeFitness,
  'healthy-weight-range': SITE_IMAGES.healthyWeightLifestyle,
  'understanding-body-measurements': SITE_IMAGES.bodyHealthMeasurement,
  'protein-explained': SITE_IMAGES.mealPrepIndianGlobal,
  'carbohydrates-explained': SITE_IMAGES.caloriesMetabolism,
  'healthy-fats': SITE_IMAGES.heroNutrition,
  'dietary-fiber': SITE_IMAGES.healthyWeightLifestyle,
  'vitamins-and-minerals': SITE_IMAGES.vitaminsMineralsProduce,
  'daily-hydration': SITE_IMAGES.hydrationFreshWater,
  'exercise-and-calorie-burning': SITE_IMAGES.fitnessMorningRun,
  'understanding-met-values': SITE_IMAGES.exerciseHomeFitness,
  'strength-training-basics': SITE_IMAGES.exerciseHomeFitness,
  'walking-and-running': SITE_IMAGES.fitnessMorningRun,
  'healthy-weight-management': SITE_IMAGES.healthyWeightLifestyle,
  'understanding-weight-fluctuations': SITE_IMAGES.hydrationFreshWater,
  'sustainable-weight-goals': SITE_IMAGES.bodyHealthMeasurement,
  'common-nutrition-myths': SITE_IMAGES.vitaminsMineralsProduce,
};

const ARTICLE_IMAGE_BY_CATEGORY: Record<KnowledgeCategory, ImageAsset> = {
  'Calorie & Metabolism': SITE_IMAGES.caloriesMetabolism,
  'Body & Health': SITE_IMAGES.bodyHealthMeasurement,
  Nutrition: SITE_IMAGES.vitaminsMineralsProduce,
  'Fitness & Exercise': SITE_IMAGES.exerciseHomeFitness,
  'Weight Management': SITE_IMAGES.healthyWeightLifestyle,
};

export function getArticleImage(slug: string, category: KnowledgeCategory): ImageAsset {
  return ARTICLE_IMAGE_BY_SLUG[slug] ?? ARTICLE_IMAGE_BY_CATEGORY[category];
}

const OUTDOOR_EXERCISE_CATEGORIES = new Set<ExerciseLibraryCategory>([
  'Walking',
  'Running',
  'Cycling',
  'Swimming',
  'Cardio',
]);

export function getExerciseImage(category: ExerciseLibraryCategory): ImageAsset {
  return OUTDOOR_EXERCISE_CATEGORIES.has(category)
    ? SITE_IMAGES.fitnessMorningRun
    : SITE_IMAGES.exerciseHomeFitness;
}
