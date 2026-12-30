import type { FoodItem } from '../types';

const IFCT_NOTE = 'Estimated typical prepared serving based on public nutrition datasets (IFCT / USDA averages). Actual values vary by recipe and oil used.';
const USDA_NOTE = 'Estimated reference value based on USDA FoodData Central standard averages. Actual values vary by brand and variety.';

export const FOOD_DATABASE: FoodItem[] = [
  // South Indian
  { id: 'si-idli', name: 'Idli (steamed rice-lentil cake)', category: 'South Indian', servingLabel: '2 medium (100 g)', servingGrams: 100, calories: 132, protein: 4.1, carbs: 26.8, fat: 0.7, fiber: 1.6, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-dosa', name: 'Plain Dosa (thin crisp crepe)', category: 'South Indian', servingLabel: '1 medium (90 g)', servingGrams: 90, calories: 168, protein: 3.9, carbs: 28.0, fat: 4.2, fiber: 1.4, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-masala-dosa', name: 'Masala Dosa (with potato filling)', category: 'South Indian', servingLabel: '1 large (180 g)', servingGrams: 180, calories: 315, protein: 6.2, carbs: 46.5, fat: 11.4, fiber: 3.2, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-pongal', name: 'Ven Pongal (ghee rice-lentil)', category: 'South Indian', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 296, protein: 7.4, carbs: 39.2, fat: 12.1, fiber: 2.3, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-upma', name: 'Rava Upma (semolina)', category: 'South Indian', servingLabel: '1 bowl (180 g)', servingGrams: 180, calories: 224, protein: 5.5, carbs: 34.0, fat: 7.2, fiber: 2.6, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-uttapam', name: 'Onion Vegetable Uttapam', category: 'South Indian', servingLabel: '1 medium (150 g)', servingGrams: 150, calories: 235, protein: 6.1, carbs: 37.8, fat: 6.5, fiber: 2.8, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-appam', name: 'Appam (fermented rice hopper)', category: 'South Indian', servingLabel: '2 appams (110 g)', servingGrams: 110, calories: 208, protein: 3.6, carbs: 42.0, fat: 2.4, fiber: 1.2, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-idiyappam', name: 'Idiyappam (string hoppers)', category: 'South Indian', servingLabel: '2 pieces (100 g)', servingGrams: 100, calories: 175, protein: 3.2, carbs: 37.8, fat: 0.9, fiber: 1.1, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-parotta', name: 'Malabar Parotta', category: 'South Indian', servingLabel: '1 parotta (90 g)', servingGrams: 90, calories: 298, protein: 6.0, carbs: 38.4, fat: 13.2, fiber: 1.6, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-rice', name: 'Steamed White Rice', category: 'South Indian', servingLabel: '1 cup cooked (158 g)', servingGrams: 158, calories: 205, protein: 4.2, carbs: 44.5, fat: 0.4, fiber: 0.6, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'si-sambar', name: 'Vegetable Sambar', category: 'South Indian', servingLabel: '1 bowl (200 ml)', servingGrams: 200, calories: 118, protein: 5.2, carbs: 17.5, fat: 2.9, fiber: 4.1, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-rasam', name: 'Tomato Pepper Rasam', category: 'South Indian', servingLabel: '1 bowl (200 ml)', servingGrams: 200, calories: 48, protein: 1.4, carbs: 7.8, fat: 1.2, fiber: 1.5, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-curd-rice', name: 'Curd Rice (Thayir Sadam)', category: 'South Indian', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 215, protein: 6.0, carbs: 31.8, fat: 6.8, fiber: 0.9, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-lemon-rice', name: 'Lemon Rice (Chitranna)', category: 'South Indian', servingLabel: '1 bowl (180 g)', servingGrams: 180, calories: 268, protein: 4.8, carbs: 41.2, fat: 9.0, fiber: 1.8, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-tamarind-rice', name: 'Tamarind Rice (Puliyodarai)', category: 'South Indian', servingLabel: '1 bowl (180 g)', servingGrams: 180, calories: 282, protein: 5.1, carbs: 42.6, fat: 10.1, fiber: 2.4, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'si-coconut-chutney', name: 'Coconut Chutney', category: 'South Indian', servingLabel: '2 tbsp (30 g)', servingGrams: 30, calories: 76, protein: 1.2, carbs: 3.1, fat: 6.7, fiber: 1.9, isVegetarian: true, sourceNote: IFCT_NOTE },

  // North Indian
  { id: 'ni-roti', name: 'Whole Wheat Roti / Chapati / Phulka', category: 'North Indian', servingLabel: '1 medium (35 g)', servingGrams: 35, calories: 92, protein: 3.1, carbs: 18.0, fat: 0.8, fiber: 2.5, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-naan', name: 'Plain Tandoori Naan', category: 'North Indian', servingLabel: '1 naan (90 g)', servingGrams: 90, calories: 262, protein: 8.6, carbs: 45.2, fat: 5.1, fiber: 2.0, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-dal', name: 'Yellow Dal Tadka (Toor/Moong)', category: 'North Indian', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 186, protein: 10.2, carbs: 24.5, fat: 5.4, fiber: 5.6, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-dal-makhani', name: 'Dal Makhani (moderate cream)', category: 'North Indian', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 278, protein: 11.4, carbs: 27.6, fat: 13.5, fiber: 6.2, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-paneer-bhurji', name: 'Paneer Bhurji (spiced cottage cheese)', category: 'North Indian', servingLabel: '1 bowl (150 g)', servingGrams: 150, calories: 295, protein: 17.8, carbs: 6.5, fat: 22.1, fiber: 1.6, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-palak-paneer', name: 'Palak Paneer (spinach & paneer)', category: 'North Indian', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 264, protein: 14.5, carbs: 10.2, fat: 18.6, fiber: 3.4, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-rajma', name: 'Rajma Masala (kidney bean curry)', category: 'North Indian', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 218, protein: 11.8, carbs: 32.4, fat: 4.8, fiber: 8.2, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-chole', name: 'Chole / Chana Masala (chickpea curry)', category: 'North Indian', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 242, protein: 10.6, carbs: 33.8, fat: 7.4, fiber: 7.9, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-veg-biryani', name: 'Vegetable Biryani', category: 'North Indian', servingLabel: '1 plate (250 g)', servingGrams: 250, calories: 342, protein: 7.6, carbs: 54.0, fat: 10.4, fiber: 3.8, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'ni-chicken-biryani', name: 'Chicken Biryani', category: 'North Indian', servingLabel: '1 plate (250 g)', servingGrams: 250, calories: 398, protein: 19.5, carbs: 49.0, fat: 13.6, fiber: 2.2, isVegetarian: false, sourceNote: IFCT_NOTE },
  { id: 'ni-pulao', name: 'Vegetable Pulao', category: 'North Indian', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 256, protein: 4.9, carbs: 43.2, fat: 6.8, fiber: 2.4, isVegetarian: true, sourceNote: IFCT_NOTE },

  // Fruits
  { id: 'fr-banana', name: 'Banana (medium)', category: 'Fruits', servingLabel: '1 medium (118 g)', servingGrams: 118, calories: 105, protein: 1.3, carbs: 27.0, fat: 0.4, fiber: 3.1, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'fr-apple', name: 'Apple (with skin)', category: 'Fruits', servingLabel: '1 medium (182 g)', servingGrams: 182, calories: 95, protein: 0.5, carbs: 25.1, fat: 0.3, fiber: 4.4, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'fr-orange', name: 'Orange', category: 'Fruits', servingLabel: '1 medium (131 g)', servingGrams: 131, calories: 62, protein: 1.2, carbs: 15.4, fat: 0.2, fiber: 3.1, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'fr-mango', name: 'Mango (sliced)', category: 'Fruits', servingLabel: '1 cup (165 g)', servingGrams: 165, calories: 99, protein: 1.4, carbs: 24.7, fat: 0.6, fiber: 2.6, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'fr-berries', name: 'Mixed Berries (strawberries/blueberries)', category: 'Fruits', servingLabel: '1 cup (145 g)', servingGrams: 145, calories: 70, protein: 1.1, carbs: 17.0, fat: 0.5, fiber: 3.5, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'fr-papaya', name: 'Papaya (cubed)', category: 'Fruits', servingLabel: '1 cup (145 g)', servingGrams: 145, calories: 62, protein: 0.7, carbs: 15.7, fat: 0.4, fiber: 2.5, isVegetarian: true, sourceNote: USDA_NOTE },

  // Vegetables
  { id: 'vg-spinach', name: 'Spinach (raw)', category: 'Vegetables', servingLabel: '2 cups (60 g)', servingGrams: 60, calories: 14, protein: 1.7, carbs: 2.2, fat: 0.2, fiber: 1.3, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'vg-broccoli', name: 'Broccoli (steamed)', category: 'Vegetables', servingLabel: '1 cup (156 g)', servingGrams: 156, calories: 55, protein: 3.7, carbs: 11.2, fat: 0.6, fiber: 5.1, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'vg-sweet-potato', name: 'Sweet Potato (baked)', category: 'Vegetables', servingLabel: '1 medium (114 g)', servingGrams: 114, calories: 103, protein: 2.3, carbs: 23.6, fat: 0.2, fiber: 3.8, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'vg-cucumber', name: 'Cucumber (sliced)', category: 'Vegetables', servingLabel: '1 cup (104 g)', servingGrams: 104, calories: 16, protein: 0.7, carbs: 3.8, fat: 0.1, fiber: 0.5, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'vg-tomato', name: 'Tomato', category: 'Vegetables', servingLabel: '1 medium (123 g)', servingGrams: 123, calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2, fiber: 1.5, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'vg-avocado', name: 'Avocado', category: 'Vegetables', servingLabel: '½ medium (75 g)', servingGrams: 75, calories: 120, protein: 1.5, carbs: 6.4, fat: 11.0, fiber: 5.0, isVegetarian: true, sourceNote: USDA_NOTE },

  // Dairy
  { id: 'da-milk', name: 'Whole Milk', category: 'Dairy', servingLabel: '1 cup (244 ml)', servingGrams: 244, calories: 149, protein: 7.7, carbs: 11.7, fat: 7.9, fiber: 0, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'da-toned-milk', name: 'Low-Fat / Toned Milk', category: 'Dairy', servingLabel: '1 cup (244 ml)', servingGrams: 244, calories: 102, protein: 8.2, carbs: 12.2, fat: 2.4, fiber: 0, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'da-greek-yogurt', name: 'Plain Greek Yogurt (low-fat)', category: 'Dairy', servingLabel: '1 cup (170 g)', servingGrams: 170, calories: 124, protein: 17.0, carbs: 6.1, fat: 3.3, fiber: 0, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'da-curd', name: 'Plain Curd / Dahi', category: 'Dairy', servingLabel: '1 bowl (150 g)', servingGrams: 150, calories: 92, protein: 5.3, carbs: 6.9, fat: 4.8, fiber: 0, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'da-paneer', name: 'Fresh Paneer (cottage cheese)', category: 'Dairy', servingLabel: '100 g', servingGrams: 100, calories: 265, protein: 18.3, carbs: 3.4, fat: 20.8, fiber: 0, isVegetarian: true, sourceNote: IFCT_NOTE },

  // Eggs
  { id: 'eg-boiled', name: 'Whole Egg (boiled)', category: 'Eggs', servingLabel: '1 large (50 g)', servingGrams: 50, calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0, isVegetarian: false, sourceNote: USDA_NOTE },
  { id: 'eg-white', name: 'Egg Whites (cooked)', category: 'Eggs', servingLabel: '3 large whites (99 g)', servingGrams: 99, calories: 51, protein: 10.8, carbs: 0.7, fat: 0.2, fiber: 0, isVegetarian: false, sourceNote: USDA_NOTE },
  { id: 'eg-omelette', name: 'Two-Egg Vegetable Omelette', category: 'Eggs', servingLabel: '1 omelette (135 g)', servingGrams: 135, calories: 196, protein: 13.1, carbs: 4.2, fat: 14.1, fiber: 1.1, isVegetarian: false, sourceNote: USDA_NOTE },

  // Meat
  { id: 'mt-chicken-breast', name: 'Chicken Breast (grilled, skinless)', category: 'Meat', servingLabel: '100 g cooked', servingGrams: 100, calories: 165, protein: 31.0, carbs: 0, fat: 3.6, fiber: 0, isVegetarian: false, sourceNote: USDA_NOTE },
  { id: 'mt-chicken-curry', name: 'Homestyle Chicken Curry', category: 'Meat', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 285, protein: 24.5, carbs: 8.6, fat: 16.8, fiber: 2.0, isVegetarian: false, sourceNote: IFCT_NOTE },
  { id: 'mt-turkey', name: 'Roasted Turkey Breast', category: 'Meat', servingLabel: '100 g cooked', servingGrams: 100, calories: 135, protein: 30.1, carbs: 0, fat: 1.0, fiber: 0, isVegetarian: false, sourceNote: USDA_NOTE },

  // Fish
  { id: 'fi-salmon', name: 'Salmon (baked/grilled)', category: 'Fish', servingLabel: '100 g cooked', servingGrams: 100, calories: 206, protein: 22.1, carbs: 0, fat: 12.3, fiber: 0, isVegetarian: false, sourceNote: USDA_NOTE },
  { id: 'fi-tuna', name: 'Tuna (canned in water, drained)', category: 'Fish', servingLabel: '100 g', servingGrams: 100, calories: 116, protein: 25.5, carbs: 0, fat: 0.8, fiber: 0, isVegetarian: false, sourceNote: USDA_NOTE },
  { id: 'fi-mackerel', name: 'Indian Mackerel (grilled)', category: 'Fish', servingLabel: '100 g', servingGrams: 100, calories: 189, protein: 20.4, carbs: 0, fat: 11.8, fiber: 0, isVegetarian: false, sourceNote: IFCT_NOTE },

  // Nuts & Seeds
  { id: 'ns-almonds', name: 'Almonds (raw)', category: 'Nuts & Seeds', servingLabel: '1 oz / ~23 almonds (28 g)', servingGrams: 28, calories: 164, protein: 6.0, carbs: 6.1, fat: 14.2, fiber: 3.5, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'ns-walnuts', name: 'Walnuts', category: 'Nuts & Seeds', servingLabel: '1 oz (28 g)', servingGrams: 28, calories: 185, protein: 4.3, carbs: 3.9, fat: 18.5, fiber: 1.9, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'ns-peanut-butter', name: 'Peanut Butter (unsweetened)', category: 'Nuts & Seeds', servingLabel: '2 tbsp (32 g)', servingGrams: 32, calories: 190, protein: 8.0, carbs: 6.0, fat: 16.0, fiber: 2.0, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'ns-chia', name: 'Chia Seeds', category: 'Nuts & Seeds', servingLabel: '2 tbsp (28 g)', servingGrams: 28, calories: 138, protein: 4.7, carbs: 11.9, fat: 8.7, fiber: 9.8, isVegetarian: true, sourceNote: USDA_NOTE },

  // Cereals & Grains
  { id: 'cg-oats', name: 'Rolled Oats (dry)', category: 'Cereals & Grains', servingLabel: '½ cup (40 g)', servingGrams: 40, calories: 152, protein: 5.3, carbs: 27.0, fat: 2.7, fiber: 4.0, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'cg-brown-rice', name: 'Brown Rice (cooked)', category: 'Cereals & Grains', servingLabel: '1 cup (195 g)', servingGrams: 195, calories: 218, protein: 4.5, carbs: 45.8, fat: 1.6, fiber: 3.5, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'cg-quinoa', name: 'Quinoa (cooked)', category: 'Cereals & Grains', servingLabel: '1 cup (185 g)', servingGrams: 185, calories: 222, protein: 8.1, carbs: 39.4, fat: 3.6, fiber: 5.2, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'cg-poha', name: 'Poha (flattened rice cooked with peas)', category: 'Cereals & Grains', servingLabel: '1 bowl (180 g)', servingGrams: 180, calories: 245, protein: 4.8, carbs: 41.2, fat: 6.8, fiber: 2.5, isVegetarian: true, sourceNote: IFCT_NOTE },

  // Bakery
  { id: 'bk-ww-bread', name: 'Whole Wheat Bread', category: 'Bakery', servingLabel: '2 slices (64 g)', servingGrams: 64, calories: 162, protein: 7.4, carbs: 28.0, fat: 2.4, fiber: 4.0, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'bk-sourdough', name: 'Sourdough Bread', category: 'Bakery', servingLabel: '1 slice (50 g)', servingGrams: 50, calories: 136, protein: 5.1, carbs: 26.8, fat: 0.7, fiber: 1.4, isVegetarian: true, sourceNote: USDA_NOTE },

  // Beverages
  { id: 'bv-filter-coffee', name: 'Filter Coffee (milk, 1 tsp sugar)', category: 'Beverages', servingLabel: '1 cup (150 ml)', servingGrams: 150, calories: 68, protein: 2.3, carbs: 9.2, fat: 2.4, fiber: 0, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'bv-masala-chai', name: 'Masala Chai (milk, 1 tsp sugar)', category: 'Beverages', servingLabel: '1 cup (150 ml)', servingGrams: 150, calories: 74, protein: 2.5, carbs: 10.4, fat: 2.5, fiber: 0, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'bv-green-tea', name: 'Green Tea (unsweetened)', category: 'Beverages', servingLabel: '1 cup (240 ml)', servingGrams: 240, calories: 2, protein: 0, carbs: 0, fat: 0, fiber: 0, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'bv-buttermilk', name: 'Spiced Buttermilk (Chaas / Neer Mor)', category: 'Beverages', servingLabel: '1 glass (240 ml)', servingGrams: 240, calories: 42, protein: 2.6, carbs: 4.2, fat: 1.6, fiber: 0.2, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'bv-coconut-water', name: 'Tender Coconut Water', category: 'Beverages', servingLabel: '1 cup (240 ml)', servingGrams: 240, calories: 46, protein: 1.7, carbs: 8.9, fat: 0.5, fiber: 2.6, isVegetarian: true, sourceNote: USDA_NOTE },

  // Snacks
  { id: 'sn-chana', name: 'Roasted Chana (chickpeas)', category: 'Snacks', servingLabel: '½ cup (40 g)', servingGrams: 40, calories: 146, protein: 8.1, carbs: 24.4, fat: 2.1, fiber: 6.4, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'sn-makhana', name: 'Roasted Makhana (fox nuts, light oil)', category: 'Snacks', servingLabel: '1 bowl (30 g)', servingGrams: 30, calories: 112, protein: 2.9, carbs: 21.8, fat: 1.6, fiber: 2.1, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'sn-sprouts', name: 'Moong Sprouts Salad', category: 'Snacks', servingLabel: '1 bowl (120 g)', servingGrams: 120, calories: 86, protein: 6.4, carbs: 13.8, fat: 0.6, fiber: 3.4, isVegetarian: true, sourceNote: IFCT_NOTE },
  { id: 'sn-dark-choc', name: 'Dark Chocolate (70–85% cocoa)', category: 'Snacks', servingLabel: '1 oz (28 g)', servingGrams: 28, calories: 170, protein: 2.2, carbs: 13.0, fat: 12.1, fiber: 3.1, isVegetarian: true, sourceNote: USDA_NOTE },
  { id: 'sn-hummus', name: 'Hummus', category: 'Snacks', servingLabel: '2 tbsp (30 g)', servingGrams: 30, calories: 50, protein: 2.4, carbs: 4.3, fat: 2.9, fiber: 1.8, isVegetarian: true, sourceNote: USDA_NOTE },
];

export const FOOD_CATEGORIES = [
  'All',
  'South Indian',
  'North Indian',
  'Fruits',
  'Vegetables',
  'Dairy',
  'Eggs',
  'Meat',
  'Fish',
  'Nuts & Seeds',
  'Cereals & Grains',
  'Bakery',
  'Beverages',
  'Snacks',
] as const;
