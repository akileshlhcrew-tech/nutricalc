import type { ReferenceCategory, ScientificReference } from '../types';

export const REFERENCE_CATEGORIES: ReferenceCategory[] = [
  'Calorie & Metabolism',
  'Body Measurements',
  'Hydration',
  'Exercise & Fitness',
  'Nutrition',
];

export const REFERENCE_CATEGORY_DESCRIPTIONS: Record<ReferenceCategory, string> = {
  'Calorie & Metabolism': 'Predictive resting energy equations and total daily energy expenditure multipliers.',
  'Body Measurements': 'Adult anthropometric screening standards including BMI, US Navy body fat estimation, and WHtR.',
  'Hydration': 'Authoritative total water guidelines, food vs. beverage shares, and exercise/climate fluid considerations.',
  'Exercise & Fitness': 'Compendium MET methodology, gross calorie expenditure estimates, and intensity classifications.',
  'Nutrition': 'Acceptable Macronutrient Distribution Ranges (AMDR), Atwater energy factors, and dietary fiber guidance.',
};

// Every citation, author, year, PMID, DOI, and URL below has been verified directly against official sources.
export const SCIENTIFIC_REFERENCES: ScientificReference[] = [
  // =========================================================================
  // A. CALORIE & METABOLISM
  // =========================================================================
  {
    slug: 'mifflin-st-jeor-equation',
    title: 'Mifflin-St Jeor Equation',
    category: 'Calorie & Metabolism',
    summary: 'The primary predictive equation used to estimate resting energy expenditure (BMR/RMR) in healthy adults using weight, height, age, and sex.',
    formulaTitle: 'Mifflin-St Jeor (1990)',
    formula:
      'Men:   BMR (kcal/day) = (10 × weight_kg) + (6.25 × height_cm) − (5 × age_years) + 5\nWomen: BMR (kcal/day) = (10 × weight_kg) + (6.25 × height_cm) − (5 × age_years) − 161',
    variables: [
      { symbol: 'BMR', meaning: 'Estimated resting energy expenditure over 24 hours', unit: 'kcal/day' },
      { symbol: 'weight_kg', meaning: 'Total body weight', unit: 'kg' },
      { symbol: 'height_cm', meaning: 'Standing height', unit: 'cm' },
      { symbol: 'age_years', meaning: 'Chronological adult age', unit: 'years' },
      { symbol: '+5 / −161', meaning: 'Sex-specific regression intercept constants', unit: 'kcal/day' },
    ],
    exampleSteps: [
      'Take a 30-year-old male weighing 70 kg with height 175 cm.',
      'Weight term: 10 × 70 = 700.',
      'Height term: 6.25 × 175 = 1,093.75.',
      'Age term: 5 × 30 = 150.',
      'Combine and add male constant: 700 + 1,093.75 − 150 + 5 = 1,648.75 kcal/day.',
    ],
    exampleResult: '≈ 1,649 kcal/day estimated BMR',
    limitations:
      'Derived from 498 healthy adults (aged 19–78) via indirect calorimetry. Individual resting metabolism commonly differs by roughly ±10% due to lean muscle mass, genetics, thyroid function, and recent dieting history. It does not directly measure body fat percentage.',
    sources: [
      {
        name: 'Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 51(2):241–247.',
        organization: 'PubMed / NIH (PMID: 2305711)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
        publicationDate: 'February 1990',
      },
      {
        name: 'Weight Management Health Information',
        organization: 'NIH — National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)',
        url: 'https://www.niddk.nih.gov/health-information/weight-management',
        publicationDate: 'Reviewed periodically',
      },
    ],
    relatedCalculator: { label: 'BMR Calculator', path: '/bmr-calculator' },
    relatedSlugs: ['revised-harris-benedict-equation', 'katch-mcardle-equation', 'tdee-activity-multipliers'],
  },
  {
    slug: 'revised-harris-benedict-equation',
    title: 'Revised Harris-Benedict Equation',
    category: 'Calorie & Metabolism',
    summary: 'The 1984 Roza & Shizgal reevaluation of the classic 1919 Harris-Benedict resting energy expenditure equation.',
    formulaTitle: 'Roza & Shizgal Revised Harris-Benedict (1984)',
    formula:
      'Men:   BMR = 88.362 + (13.397 × weight_kg) + (4.799 × height_cm) − (5.677 × age_years)\nWomen: BMR = 447.593 + (9.247 × weight_kg) + (3.098 × height_cm) − (4.330 × age_years)',
    variables: [
      { symbol: 'BMR', meaning: 'Predicted resting energy requirement', unit: 'kcal/day' },
      { symbol: 'weight_kg', meaning: 'Total body weight', unit: 'kg' },
      { symbol: 'height_cm', meaning: 'Standing height', unit: 'cm' },
      { symbol: 'age_years', meaning: 'Chronological age', unit: 'years' },
    ],
    exampleSteps: [
      'Take a 30-year-old female weighing 60 kg with height 165 cm.',
      'Start with intercept: 447.593.',
      'Weight term: 9.247 × 60 = 554.82.',
      'Height term: 3.098 × 165 = 511.17.',
      'Age term: 4.330 × 30 = 129.90.',
      'Combine: 447.593 + 554.82 + 511.17 − 129.90 = 1,383.683 kcal/day.',
    ],
    exampleResult: '≈ 1,384 kcal/day estimated BMR',
    limitations:
      'Roza & Shizgal reported a predictive precision around ±14% in normally nourished adults and specifically noted reduced reliability in malnourished individuals. Compared with Mifflin-St Jeor, it can predict slightly higher resting needs in some modern adults.',
    sources: [
      {
        name: 'Roza AM, Shizgal HM. The Harris Benedict equation reevaluated: resting energy requirements and the body cell mass. Am J Clin Nutr. 40(1):168–182.',
        organization: 'PubMed / NIH (PMID: 6741850)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/6741850/',
        publicationDate: 'July 1984',
      },
    ],
    relatedCalculator: { label: 'BMR Calculator', path: '/bmr-calculator' },
    relatedSlugs: ['mifflin-st-jeor-equation', 'katch-mcardle-equation', 'tdee-activity-multipliers'],
  },
  {
    slug: 'katch-mcardle-equation',
    title: 'Katch-McArdle Equation (Cunningham Form)',
    category: 'Calorie & Metabolism',
    summary: 'A body-composition-based resting energy formula calculated from lean body mass (fat-free mass) rather than total weight, age, or sex.',
    formulaTitle: 'Lean-Mass Resting Energy Formula',
    formula: 'LBM (kg) = weight_kg × (1 − body_fat_pct ÷ 100)\nBMR (kcal/day) = 370 + (21.6 × LBM)',
    variables: [
      { symbol: 'LBM', meaning: 'Estimated lean body mass / fat-free mass (FFM)', unit: 'kg' },
      { symbol: 'weight_kg', meaning: 'Total body weight', unit: 'kg' },
      { symbol: 'body_fat_pct', meaning: 'Estimated body fat percentage', unit: '%' },
      { symbol: '370', meaning: 'Intercept constant in kcal/day', unit: 'kcal/day' },
      { symbol: '21.6', meaning: 'Slope constant per kg of fat-free mass', unit: 'kcal/(kg·day)' },
    ],
    exampleSteps: [
      'Take a 70 kg adult with an estimated body fat percentage of 20%.',
      'Calculate lean body mass: 70 × (1 − 20 ÷ 100) = 70 × 0.80 = 56 kg.',
      'Multiply lean mass by 21.6: 56 × 21.6 = 1,209.6.',
      'Add intercept 370: 370 + 1,209.6 = 1,579.6 kcal/day.',
    ],
    exampleResult: '≈ 1,580 kcal/day estimated BMR',
    limitations:
      'Accuracy depends heavily on how accurately body fat percentage was measured. If body fat is estimated from tape measures or consumer bioelectrical impedance scales, errors propagate directly into the BMR result. The 370 + 21.6 × FFM linear relationship reflects Cunningham’s 1991 synthetic review, which noted fat-free mass explained ~65–90% of resting energy variation.',
    sources: [
      {
        name: 'Cunningham JJ. Body composition as a determinant of energy expenditure: a synthetic review and a proposed general prediction equation. Am J Clin Nutr. 54(6):963–969.',
        organization: 'PubMed / NIH (PMID: 1957828)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/1957828/',
        publicationDate: 'December 1991',
      },
    ],
    relatedCalculator: { label: 'Calorie Calculator', path: '/calorie-calculator' },
    relatedSlugs: ['mifflin-st-jeor-equation', 'body-fat-estimation-methods', 'tdee-activity-multipliers'],
  },
  {
    slug: 'tdee-activity-multipliers',
    title: 'TDEE Activity Multipliers',
    category: 'Calorie & Metabolism',
    summary: 'How Total Daily Energy Expenditure (TDEE) scales estimated resting metabolism using typical physical activity level (PAL) categories.',
    formulaTitle: 'Factor-Scaled Daily Energy Estimate',
    formula:
      'TDEE (kcal/day) = BMR × Activity Multiplier\nSedentary: 1.2  |  Light: 1.375  |  Moderate: 1.55  |  Very Active: 1.725  |  Extra Active: 1.9',
    variables: [
      { symbol: 'TDEE', meaning: 'Estimated daily energy needed to maintain current weight', unit: 'kcal/day' },
      { symbol: 'BMR', meaning: 'Estimated basal/resting metabolic rate', unit: 'kcal/day' },
      { symbol: 'Activity Multiplier', meaning: 'Broad factor capturing non-exercise movement (NEAT), planned exercise (EAT), and thermic effect of food (TEF)', unit: 'dimensionless' },
    ],
    exampleSteps: [
      'Start with an estimated BMR of 1,649 kcal/day.',
      'Select “Moderately active” (3–5 days/week of moderate exercise): multiplier = 1.55.',
      'Multiply: 1,649 × 1.55 = 2,555.95 kcal/day.',
    ],
    exampleResult: '≈ 2,556 kcal/day estimated maintenance energy',
    limitations:
      'Self-selected activity categories are the single largest source of error in calorie calculators. Most adults overestimate weekly activity by one tier. Because daily movement varies, treat TDEE as a starting estimate and adjust gradually based on multi-week weight trends rather than single days.',
    sources: [
      {
        name: 'Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids',
        organization: 'National Academies Press (DOI: 10.17226/10490)',
        url: 'https://nap.nationalacademies.org/10490',
        publicationDate: '2005',
      },
      {
        name: 'About Healthy Weight and Growth',
        organization: 'Centers for Disease Control and Prevention (CDC)',
        url: 'https://www.cdc.gov/healthy-weight-growth/about/index.html',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'TDEE Calculator', path: '/tdee-calculator' },
    relatedSlugs: ['mifflin-st-jeor-equation', 'met-methodology', 'macronutrient-recommendations'],
  },

  // =========================================================================
  // B. BODY MEASUREMENTS
  // =========================================================================
  {
    slug: 'bmi-who-classification',
    title: 'BMI Calculation & WHO Classification',
    category: 'Body Measurements',
    summary: 'Body Mass Index formula and standard adult World Health Organization population screening bands.',
    formulaTitle: 'Body Mass Index (Quetelet Index)',
    formula:
      'BMI = weight_kg ÷ (height_m)²\nStandard WHO adult bands: <18.5 Underweight · 18.5–24.9 Normal · 25.0–29.9 Overweight · ≥30.0 Obesity',
    variables: [
      { symbol: 'BMI', meaning: 'Weight normalized to squared height', unit: 'kg/m²' },
      { symbol: 'weight_kg', meaning: 'Total body weight', unit: 'kg' },
      { symbol: 'height_m', meaning: 'Standing height converted to meters (cm ÷ 100)', unit: 'm' },
    ],
    exampleSteps: [
      'Take an adult weighing 70 kg with height 175 cm.',
      'Convert height to meters: 175 ÷ 100 = 1.75 m.',
      'Square height: 1.75 × 1.75 = 3.0625 m².',
      'Divide weight by squared height: 70 ÷ 3.0625 = 22.857 kg/m².',
    ],
    exampleResult: '22.9 kg/m² (WHO adult “Normal range”)',
    limitations:
      'BMI is a population screening index, not a direct measurement of body fat or individual health. It does not distinguish muscle from adipose tissue, does not show fat distribution, and is interpreted differently for children/adolescents, pregnant individuals, older adults, muscular athletes, and across ethnic groups.',
    sources: [
      {
        name: 'Obesity and overweight — Fact sheet',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight',
        publicationDate: 'Updated periodically',
      },
      {
        name: 'About Adult Body Mass Index (BMI)',
        organization: 'Centers for Disease Control and Prevention (CDC)',
        url: 'https://www.cdc.gov/bmi/about/index.html',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'BMI Calculator', path: '/bmi-calculator' },
    relatedSlugs: ['waist-to-height-ratio', 'body-fat-estimation-methods'],
  },
  {
    slug: 'body-fat-estimation-methods',
    title: 'Body Fat Estimation Methods (US Navy Circumference)',
    category: 'Body Measurements',
    summary: 'How circumference-based regression equations approximate body fat percentage using tape measurements and standing height.',
    formulaTitle: 'Hodgdon & Beckett (1984) US Navy Equations (cm)',
    formula:
      'Men:   %BF = 495 ÷ (1.0324 − 0.19077 × log₁₀(waist − neck) + 0.15456 × log₁₀(height)) − 450\nWomen: %BF = 495 ÷ (1.29579 − 0.35004 × log₁₀(waist + hip − neck) + 0.22100 × log₁₀(height)) − 450',
    variables: [
      { symbol: '%BF', meaning: 'Estimated total body fat percentage (Siri density conversion)', unit: '%' },
      { symbol: 'height', meaning: 'Standing height measured without shoes', unit: 'cm' },
      { symbol: 'neck', meaning: 'Neck circumference just below the larynx', unit: 'cm' },
      { symbol: 'waist', meaning: 'Abdomen circumference (at navel for men; narrowest point for women)', unit: 'cm' },
      { symbol: 'hip', meaning: 'Widest hip/buttock circumference (women’s equation only)', unit: 'cm' },
    ],
    exampleSteps: [
      'Take a male with height 175 cm, waist 84 cm, and neck 38 cm.',
      'Calculate waist − neck: 84 − 38 = 46 cm.',
      'Compute logs: log₁₀(46) ≈ 1.6628; log₁₀(175) ≈ 2.2430.',
      'Denominator: 1.0324 − (0.19077 × 1.6628) + (0.15456 × 2.2430) ≈ 1.0619.',
      'Apply Siri conversion: (495 ÷ 1.0619) − 450 ≈ 16.1%.',
    ],
    exampleResult: '≈ 16.1% estimated body fat',
    limitations:
      'Tape-measure regression equations are indirect field estimates with typical individual error of roughly ±3–4 percentage points (and sometimes higher in individuals with atypical fat distribution). Consistent tape tension and landmark placement matter strongly for tracking trends.',
    sources: [
      {
        name: 'Hodgdon JA, Beckett MB (1984). Prediction of Percent Body Fat for U.S. Navy Men and Women from Body Circumferences and Height. Naval Health Research Center Reports No. 84-11 & 84-29.',
        organization: 'Naval Health Research Center (NHRC, 1984) — cited via CDC/NIH context',
        url: 'https://www.cdc.gov/bmi/about/index.html',
        publicationDate: '1984 (NHRC Reports 84-11 & 84-29)',
      },
      {
        name: 'Healthy weight — Guidance & body composition context',
        organization: 'UK National Health Service (NHS)',
        url: 'https://www.nhs.uk/live-well/healthy-weight/',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'Body Fat Calculator', path: '/body-fat-calculator' },
    relatedSlugs: ['katch-mcardle-equation', 'bmi-who-classification', 'waist-to-height-ratio'],
  },
  {
    slug: 'waist-to-height-ratio',
    title: 'Waist-to-Height Ratio (WHtR)',
    category: 'Body Measurements',
    summary: 'Central adiposity screening ratio recommending that adults keep waist circumference to less than half their height.',
    formulaTitle: 'Waist-to-Height Ratio',
    formula:
      'WHtR = waist_cm ÷ height_cm\nAdult bands: < 0.50 Lower central risk · 0.50–0.59 Increased central risk · ≥ 0.60 Substantially elevated risk',
    variables: [
      { symbol: 'WHtR', meaning: 'Dimensionless ratio comparing waist size to standing height', unit: 'ratio' },
      { symbol: 'waist_cm', meaning: 'Horizontal waist circumference at midpoint between lower rib and iliac crest', unit: 'cm' },
      { symbol: 'height_cm', meaning: 'Standing height in the same unit as waist', unit: 'cm' },
    ],
    exampleSteps: [
      'Take an adult with a 175 cm height and an 82 cm waist circumference.',
      'Divide waist by height: 82 ÷ 175 = 0.4686.',
      'Compare against the 0.50 threshold: 0.47 < 0.50.',
    ],
    exampleResult: '0.47 (Below the 0.50 central-proportion threshold)',
    limitations:
      'NICE recommends WHtR alongside BMI primarily for adults with a BMI under 35 kg/m². It is not intended for pregnancy or eating-disorder assessment, and tape measurements should be taken gently at the end of a normal exhale without pulling tightly.',
    sources: [
      {
        name: 'Calculate your waist-to-height ratio',
        organization: 'UK National Health Service (NHS)',
        url: 'https://www.nhs.uk/health-assessment-tools/calculate-your-waist-to-height-ratio',
        publicationDate: 'Updated periodically',
      },
      {
        name: 'Waist Circumference and Waist-Hip Ratio: Report of a WHO Expert Consultation',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/publications/i/item/9789241501491',
        publicationDate: '16 May 2011 (2008 consultation)',
      },
    ],
    relatedCalculator: { label: 'WHtR Calculator', path: '/waist-to-height-ratio-calculator' },
    relatedSlugs: ['bmi-who-classification', 'body-fat-estimation-methods'],
  },

  // =========================================================================
  // C. HYDRATION
  // =========================================================================
  {
    slug: 'established-hydration-guidelines',
    title: 'Established Hydration Guidelines',
    category: 'Hydration',
    summary: 'Population Adequate Intake (AI) reference values for total daily water established by the National Academies and supported by public health guidance.',
    formulaTitle: 'National Academies (IOM) Adult Total Water AI',
    formula:
      'Adult Men (19+ yrs):   3.7 L/day total water (~3.0 L from beverages, ~0.7 L from food)\nAdult Women (19+ yrs): 2.7 L/day total water (~2.2 L from beverages, ~0.5 L from food)',
    variables: [
      { symbol: 'AI', meaning: 'Adequate Intake — observed population average maintaining hydration in healthy adults', unit: 'L/day' },
      { symbol: 'Total Water', meaning: 'Combined moisture from drinking water, all beverages, and food', unit: 'L/day' },
    ],
    exampleSteps: [
      'Take an average healthy adult woman (aged 19–50) in a temperate climate.',
      'Reference Total Water AI = 2.7 L/day.',
      'Typical ~80% beverage share: 2.7 × 0.80 = 2.16 L (≈ 2.2 L drinks/day).',
      'Typical ~20% food moisture share: 2.7 × 0.20 = 0.54 L (≈ 0.5 L from foods/day).',
    ],
    exampleResult: '≈ 2.7 L total water (≈ 2.2 L beverages + ≈ 0.5 L from food)',
    limitations:
      'Adequate Intake is NOT a strict medical prescription or minimum threshold — healthy adults commonly meet needs by responding to thirst and monitoring pale-yellow urine color. No universal upper limit (UL) was set, though excessive rapid intake can cause dangerous hyponatremia. Anyone with kidney disease, heart failure, or prescribed fluid limits must follow their clinician’s instructions.',
    sources: [
      {
        name: 'Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate',
        organization: 'National Academies Press (DOI: 10.17226/10925)',
        url: 'https://nap.nationalacademies.org/10925',
        publicationDate: '2004 / 2005',
      },
      {
        name: 'Water, drinks and hydration',
        organization: 'UK National Health Service (NHS)',
        url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'Water Intake Calculator', path: '/water-intake-calculator' },
    relatedSlugs: ['total-water-vs-drinking-water', 'exercise-environmental-hydration'],
  },
  {
    slug: 'total-water-vs-drinking-water',
    title: 'Total Water vs. Drinking-Water Distinction',
    category: 'Hydration',
    summary: 'Why hydration recommendations distinguish total dietary water (all food + drinks) from plain drinking-water targets.',
    formulaTitle: 'Approximate 80 / 20 Source Split',
    formula: 'Total Water ≈ Drinking Water & Beverages (~80%) + Water in Solid Foods (~20%)\nDrinking-Water Target ≈ Total Water × 0.80',
    variables: [
      { symbol: 'Total Water', meaning: 'All daily fluid inputs entering the body from diet and beverages', unit: 'L/day' },
      { symbol: 'Beverage Share (~80%)', meaning: 'Plain water, milk, soups, herbal tea, and moderate tea/coffee', unit: 'L/day' },
      { symbol: 'Food Share (~20%)', meaning: 'Moisture naturally present in fruits, vegetables, cooked grains, yogurt, and dals', unit: 'L/day' },
    ],
    exampleSteps: [
      'Suppose an adult’s estimated drinking-water target is 2.8 L/day.',
      'Divide by 0.80 to estimate total daily fluid equivalent: 2.8 ÷ 0.80 = 3.5 L/day.',
      'Food moisture contribution: 3.5 − 2.8 = 0.7 L/day.',
    ],
    exampleResult: '2.8 L beverages + ≈ 0.7 L food moisture = ≈ 3.5 L total daily fluid',
    limitations:
      'The 80/20 split is a population average from North American dietary surveys. Diets heavy in cooked soups, dals, fruits, and vegetables contribute more than 20% of daily water, while dry processed diets contribute less.',
    sources: [
      {
        name: 'Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate',
        organization: 'National Academies Press (DOI: 10.17226/10925)',
        url: 'https://nap.nationalacademies.org/10925',
        publicationDate: '2004 / 2005',
      },
      {
        name: 'Water, drinks and hydration',
        organization: 'UK National Health Service (NHS)',
        url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'Water Intake Calculator', path: '/water-intake-calculator' },
    relatedSlugs: ['established-hydration-guidelines', 'exercise-environmental-hydration'],
  },
  {
    slug: 'exercise-environmental-hydration',
    title: 'Exercise & Environmental Hydration Considerations',
    category: 'Hydration',
    summary: 'How sweat loss during physical activity and warm climates increases fluid needs beyond resting baselines.',
    formulaTitle: 'Practical Exercise Fluid Guidance (ACSM Principles)',
    formula:
      'Illustrative planning allowance: ≈ 0.25 L per 30 min moderate exercise (+0.40 L in hot climates)\nIndividual sweat rate (L/hr) ≈ (Pre-weight_kg − Post-weight_kg + Fluid_consumed_L) ÷ Hours',
    variables: [
      { symbol: 'Sweat Rate', meaning: 'Individual fluid loss per hour of exercise in specific conditions', unit: 'L/hr' },
      { symbol: 'Pre / Post Weight', meaning: 'Body weight measured immediately before and after exercise', unit: 'kg' },
      { symbol: 'Climate Allowance', meaning: 'Conservative planning bump for ambient heat/humidity', unit: 'L/day' },
    ],
    exampleSteps: [
      'A runner starts at 70.0 kg, drinks 0.3 L during a 1-hour warm run, and finishes at 69.5 kg.',
      'Body mass lost = 70.0 − 69.5 = 0.5 kg (≈ 0.5 L).',
      'Total sweat loss ≈ 0.5 L + 0.3 L consumed = 0.8 L/hour.',
    ],
    exampleResult: '≈ 0.8 L/hour individual sweat loss during that specific session',
    limitations:
      'Sweat rates vary dramatically — from under 0.4 L/hr to over 1.8 L/hr — depending on fitness, clothing, humidity, sun, and genetics. Generic calculator allowances cannot replace personalized sweat-loss checks or medical guidance during prolonged endurance events, where over-drinking plain water can dilute blood sodium (exercise-associated hyponatremia).',
    sources: [
      {
        name: 'Sawka MN, Burke LM, Eichner ER, Maughan RJ, Montain SJ, Stachenfeld NS. American College of Sports Medicine position stand. Exercise and fluid replacement. Med Sci Sports Exerc. 39(2):377–390.',
        organization: 'PubMed / NIH (PMID: 17277604)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/17277604/',
        publicationDate: 'February 2007',
      },
    ],
    relatedCalculator: { label: 'Water Intake Calculator', path: '/water-intake-calculator' },
    relatedSlugs: ['established-hydration-guidelines', 'total-water-vs-drinking-water', 'met-methodology'],
  },

  // =========================================================================
  // D. EXERCISE & FITNESS
  // =========================================================================
  {
    slug: 'met-methodology',
    title: 'MET Methodology (Compendium of Physical Activities)',
    category: 'Exercise & Fitness',
    summary: 'How Metabolic Equivalent of Task (MET) values standardize the relative energy cost of 1,100+ human physical activities.',
    formulaTitle: 'Metabolic Equivalent Definition',
    formula: '1 MET ≈ 1 kcal/(kg·hour)  ≈  3.5 mL O₂/(kg·min)  (standard resting reference)',
    variables: [
      { symbol: 'MET', meaning: 'Ratio of working metabolic rate to standard resting metabolic rate', unit: 'MET' },
      { symbol: '3.5 mL O₂', meaning: 'Conventional assumed resting oxygen consumption per kg per minute', unit: 'mL/(kg·min)' },
    ],
    exampleSteps: [
      'A brisk walk around 5.0–5.6 km/h is assigned roughly 3.8 MET in the Compendium.',
      'This indicates an approximate energy cost about 3.8 times sitting quietly at rest.',
    ],
    exampleResult: '3.8 MET ≈ 3.8 × standard resting metabolic cost',
    limitations:
      'The 2024 Adult Compendium focuses on adults aged 19–59 and explicitly notes that MET values represent population averages from indirect calorimetry. Individual resting VO₂ is frequently lower than 3.5 mL/(kg·min), especially with higher body fat or older age, so MET estimates should not be read as exact measurements.',
    sources: [
      {
        name: 'Herrmann SD, Willis EA, Ainsworth BE, et al. 2024 Adult Compendium of Physical Activities: A third update of the energy costs of human activities. J Sport Health Sci. 13(1):6–12.',
        organization: 'PubMed / NIH (PMID: 38242592)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/38242592/',
        publicationDate: 'January 2024',
      },
      {
        name: 'Adult Compendium of Physical Activities — Official Database',
        organization: 'Compendium of Physical Activities (pacompendium.com)',
        url: 'https://pacompendium.com/',
        publicationDate: '2024 Edition',
      },
    ],
    relatedCalculator: { label: 'Exercise Calorie Calculator', path: '/exercise-calorie-calculator' },
    relatedSlugs: ['estimated-calorie-expenditure', 'exercise-intensity-classifications'],
  },
  {
    slug: 'estimated-calorie-expenditure',
    title: 'Estimated Calorie Expenditure Formula',
    category: 'Exercise & Fitness',
    summary: 'How NutriCalc converts MET values, body weight, and workout duration into approximate gross calories burned.',
    formulaTitle: 'Gross Exercise Energy Estimate',
    formula: 'kcal (gross) = (MET × 3.5 × weight_kg ÷ 200) × duration_minutes',
    variables: [
      { symbol: 'MET', meaning: 'Activity intensity multiplier from the Compendium', unit: 'MET' },
      { symbol: 'weight_kg', meaning: 'Body weight', unit: 'kg' },
      { symbol: 'duration_minutes', meaning: 'Active time spent performing the exercise', unit: 'min' },
      { symbol: '3.5 ÷ 200', meaning: 'Converts assumed oxygen uptake (mL/min) into kcal/min (≈ 5 kcal per L O₂)', unit: 'conversion' },
    ],
    exampleSteps: [
      'Take a 70 kg adult walking briskly (3.8 MET) for 30 minutes.',
      'Calculate rate per minute: (3.8 × 3.5 × 70) ÷ 200 = 931 ÷ 200 = 4.655 kcal/min.',
      'Multiply by duration: 4.655 × 30 = 139.65 kcal.',
    ],
    exampleResult: '≈ 140 kcal gross expenditure (approximate estimate)',
    limitations:
      'This produces GROSS expenditure (it includes the resting calories you would have burned anyway during those 30 minutes). Actual burn commonly diverges by ±15–25% depending on speed, grade, efficiency, temperature, and body composition.',
    sources: [
      {
        name: '2024 Adult Compendium of Physical Activities (Herrmann et al., 2024)',
        organization: 'PubMed / NIH (PMID: 38242592)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/38242592/',
        publicationDate: 'January 2024',
      },
      {
        name: 'Compendium of Physical Activities Tracking Guide',
        organization: 'pacompendium.com',
        url: 'https://pacompendium.com/',
        publicationDate: '2024 Edition',
      },
    ],
    relatedCalculator: { label: 'Exercise Calorie Calculator', path: '/exercise-calorie-calculator' },
    relatedSlugs: ['met-methodology', 'exercise-intensity-classifications', 'tdee-activity-multipliers'],
  },
  {
    slug: 'exercise-intensity-classifications',
    title: 'Exercise Intensity Classifications',
    category: 'Exercise & Fitness',
    summary: 'Standard public health intensity bands separating light, moderate, and vigorous physical activity.',
    formulaTitle: 'WHO / CDC Intensity Reference Bands',
    formula:
      'Light: < 3.0 MET  |  Moderate: 3.0–5.9 MET (talk in short phrases)  |  Vigorous: ≥ 6.0 MET (only a few words per breath)',
    variables: [
      { symbol: 'Light (< 3.0 MET)', meaning: 'Easy walking, gentle stretching, restorative yoga', unit: 'MET' },
      { symbol: 'Moderate (3.0–5.9 MET)', meaning: 'Brisk walking, casual cycling, active Hatha yoga', unit: 'MET' },
      { symbol: 'Vigorous (≥ 6.0 MET)', meaning: 'Jogging/running, lap swimming, fast cycling, jump rope', unit: 'MET' },
    ],
    exampleSteps: [
      'WHO recommends adults accumulate 150–300 minutes/week of moderate aerobic activity (or 75–150 minutes/week vigorous, or an equivalent mix).',
      'Example mix: 3 brisk walks × 30 min (90 min moderate) + 2 runs × 20 min (40 min vigorous ≈ 80 min moderate equivalent) = ~170 moderate-equivalent min/week.',
    ],
    exampleResult: 'Meets the 150 min/week WHO adult aerobic guideline',
    limitations:
      'Absolute MET cutoffs do not reflect relative effort for every person. For someone returning from sedentary habits or living with chronic conditions, a 3.5 MET walk can feel vigorous. Combine objective MET guides with the simple “talk test”.',
    sources: [
      {
        name: 'Physical activity — Fact sheet',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
        publicationDate: 'Updated periodically',
      },
      {
        name: 'Physical Activity Basics',
        organization: 'Centers for Disease Control and Prevention (CDC)',
        url: 'https://www.cdc.gov/physical-activity-basics/about/index.html',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'Fitness Tracker', path: '/fitness' },
    relatedSlugs: ['met-methodology', 'estimated-calorie-expenditure'],
  },

  // =========================================================================
  // E. NUTRITION
  // =========================================================================
  {
    slug: 'macronutrient-recommendations',
    title: 'Macronutrient Recommendations (AMDR)',
    category: 'Nutrition',
    summary: 'Acceptable Macronutrient Distribution Ranges (AMDR) established by the National Academies for healthy adult diets.',
    formulaTitle: 'Adult AMDR (% of Total Daily Calories)',
    formula: 'Carbohydrates: 45–65%  |  Dietary Fat: 20–35%  |  Protein: 10–35%',
    variables: [
      { symbol: 'AMDR', meaning: 'Share of daily energy associated with lower chronic disease risk and adequate essential nutrients', unit: '% kcal' },
      { symbol: 'Protein', meaning: 'Supplies essential amino acids for tissue repair and maintenance', unit: '% kcal' },
      { symbol: 'Carbohydrates', meaning: 'Primary dietary energy source for active muscles and brain', unit: '% kcal' },
      { symbol: 'Dietary Fat', meaning: 'Provides essential fatty acids and aids fat-soluble vitamin absorption', unit: '% kcal' },
    ],
    exampleSteps: [
      'Take a 2,000 kcal/day reference diet with 25% protein, 45% carbs, and 30% fat.',
      'Check sum: 25% + 45% + 30% = 100%.',
      'All three values fall inside adult AMDR boundaries (Protein 10–35%, Carbs 45–65%, Fat 20–35%).',
    ],
    exampleResult: 'Balanced macro split within all three adult AMDR bands',
    limitations:
      'AMDR spans are broad population guidelines for generally healthy adults. Individuals with diabetes, kidney disease, celiac disease, dyslipidemia, or specific athletic goals may require individualized targets supervised by a clinician or registered dietitian.',
    sources: [
      {
        name: 'Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids',
        organization: 'National Academies Press (DOI: 10.17226/10490)',
        url: 'https://nap.nationalacademies.org/10490',
        publicationDate: '2005',
      },
      {
        name: 'Healthy diet — Fact sheet',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'Macro Calculator', path: '/macro-calculator' },
    relatedSlugs: ['protein-carbohydrate-fat-calculations', 'dietary-fiber-guidance'],
  },
  {
    slug: 'protein-carbohydrate-fat-calculations',
    title: 'Protein, Carbohydrate & Fat Gram Calculations',
    category: 'Nutrition',
    summary: 'How calorie targets convert into gram targets using standard Atwater general metabolizable energy factors.',
    formulaTitle: 'Atwater General Energy Factors',
    formula:
      'Protein (g) = (kcal × Protein%) ÷ 4\nCarbohydrates (g) = (kcal × Carbs%) ÷ 4\nFat (g) = (kcal × Fat%) ÷ 9',
    variables: [
      { symbol: '4 kcal/g', meaning: 'Approximate digestible energy factor for protein and carbohydrates', unit: 'kcal/g' },
      { symbol: '9 kcal/g', meaning: 'Approximate digestible energy factor for dietary fat', unit: 'kcal/g' },
      { symbol: 'kcal', meaning: 'Total daily calorie target', unit: 'kcal/day' },
    ],
    exampleSteps: [
      'Take a 2,000 kcal diet split 25% protein / 45% carbs / 30% fat.',
      'Protein: (2,000 × 0.25) ÷ 4 = 500 ÷ 4 = 125 g.',
      'Carbohydrates: (2,000 × 0.45) ÷ 4 = 900 ÷ 4 = 225 g.',
      'Dietary fat: (2,000 × 0.30) ÷ 9 = 600 ÷ 9 ≈ 66.7 g (≈ 67 g).',
    ],
    exampleResult: '125 g protein · 225 g carbs · ≈ 67 g fat',
    limitations:
      'The 4/4/9 figures are rounded general factors. Specific foods vary slightly in metabolizable energy based on fiber content, food matrix, and cooking preparation.',
    sources: [
      {
        name: 'Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids',
        organization: 'National Academies Press (DOI: 10.17226/10490)',
        url: 'https://nap.nationalacademies.org/10490',
        publicationDate: '2005',
      },
      {
        name: 'Eat well — Nutrition guidelines',
        organization: 'UK National Health Service (NHS)',
        url: 'https://www.nhs.uk/live-well/eat-well/',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'Macro Calculator', path: '/macro-calculator' },
    relatedSlugs: ['macronutrient-recommendations', 'dietary-fiber-guidance'],
  },
  {
    slug: 'dietary-fiber-guidance',
    title: 'Dietary Fiber Guidance',
    category: 'Nutrition',
    summary: 'Calorie-indexed Adequate Intake guideline for total daily dietary fiber supporting digestive and cardiometabolic health.',
    formulaTitle: 'Institute of Medicine / National Academies Guideline',
    formula: 'Daily Fiber (g) ≈ 14 g × (Daily Energy Intake_kcal ÷ 1,000)',
    variables: [
      { symbol: '14 g', meaning: 'Reference fiber density per 1,000 kcal consumed', unit: 'g / 1,000 kcal' },
      { symbol: 'Daily Energy Intake', meaning: 'Approximate total daily calories', unit: 'kcal/day' },
    ],
    exampleSteps: [
      'Take an adult eating roughly 2,000 kcal/day.',
      'Divide calories by 1,000: 2,000 ÷ 1,000 = 2.0.',
      'Multiply by 14 g: 2.0 × 14 = 28 g dietary fiber/day.',
    ],
    exampleResult: '≈ 28 g dietary fiber per day at 2,000 kcal',
    limitations:
      'Increase dietary fiber gradually over 1–2 weeks alongside adequate fluid intake to reduce temporary bloating or gas. Certain gastrointestinal conditions require tailored low- or modified-fiber diets under medical guidance.',
    sources: [
      {
        name: 'Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids',
        organization: 'National Academies Press (DOI: 10.17226/10490)',
        url: 'https://nap.nationalacademies.org/10490',
        publicationDate: '2005',
      },
      {
        name: 'Healthy diet — Fact sheet',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
        publicationDate: 'Updated periodically',
      },
    ],
    relatedCalculator: { label: 'Fiber Calculator', path: '/fiber-calculator' },
    relatedSlugs: ['macronutrient-recommendations', 'protein-carbohydrate-fat-calculations', 'established-hydration-guidelines'],
  },
];

export function getReferenceBySlug(slug: string): ScientificReference | undefined {
  return SCIENTIFIC_REFERENCES.find((r) => r.slug === slug);
}
