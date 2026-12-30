import type { Article, KnowledgeCategory } from '../types';

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  'Calorie & Metabolism',
  'Body & Health',
  'Nutrition',
  'Fitness & Exercise',
  'Weight Management',
];

export const KNOWLEDGE_CATEGORY_DESCRIPTIONS: Record<KnowledgeCategory, string> = {
  'Calorie & Metabolism': 'Energy units, BMR, TDEE, metabolic adaptation, deficits, and surpluses explained plainly.',
  'Body & Health': 'How to interpret BMI, body fat percentage, healthy weight ranges, and circumference measurements.',
  'Nutrition': 'Evidence-based overviews of protein, carbohydrates, dietary fats, fiber, micronutrients, and hydration.',
  'Fitness & Exercise': 'How physical activity burns energy, MET intensity values, strength basics, and walking vs running.',
  'Weight Management': 'Practical guidance on sustainable goals, natural weight fluctuations, and common nutrition myths.',
};

const REFS = {
  whoHealthyDiet: {
    label: 'Healthy diet — Fact sheet',
    organization: 'World Health Organization (WHO)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
  },
  whoObesity: {
    label: 'Obesity and overweight — Fact sheet',
    organization: 'World Health Organization (WHO)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight',
  },
  whoActivity: {
    label: 'Physical activity — Fact sheet',
    organization: 'World Health Organization (WHO)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
  },
  nhsEatWell: {
    label: 'Eat well — Nutrition guidelines',
    organization: 'UK National Health Service (NHS)',
    url: 'https://www.nhs.uk/live-well/eat-well/',
  },
  nhsHealthyWeight: {
    label: 'Healthy weight — Guidance & BMI context',
    organization: 'UK National Health Service (NHS)',
    url: 'https://www.nhs.uk/live-well/healthy-weight/',
  },
  nhsExercise: {
    label: 'Exercise guidelines for adults',
    organization: 'UK National Health Service (NHS)',
    url: 'https://www.nhs.uk/live-well/exercise/',
  },
  nhsWater: {
    label: 'Water, drinks and hydration',
    organization: 'UK National Health Service (NHS)',
    url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/',
  },
  cdcHealthyWeight: {
    label: 'About Healthy Weight and Growth',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/healthy-weight-growth/about/index.html',
  },
  cdcBmi: {
    label: 'About Adult Body Mass Index (BMI)',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/bmi/about/index.html',
  },
  cdcActivity: {
    label: 'Physical Activity Basics',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/physical-activity-basics/about/index.html',
  },
  cdcNutrition: {
    label: 'Nutrition Overview',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/nutrition/index.html',
  },
  niddkWeight: {
    label: 'Weight Management Health Information',
    organization: 'NIH — National Institute of Diabetes and Digestive and Kidney Diseases',
    url: 'https://www.niddk.nih.gov/health-information/weight-management',
  },
  nihOds: {
    label: 'Dietary Supplement Fact Sheets (Vitamins & Minerals)',
    organization: 'NIH — Office of Dietary Supplements (ODS)',
    url: 'https://ods.od.nih.gov/factsheets/list-all/',
  },
  nhlbiWeight: {
    label: 'Aim for a Healthy Weight',
    organization: 'NIH — National Heart, Lung, and Blood Institute',
    url: 'https://www.nhlbi.nih.gov/health/educational/lose_wt/index.htm',
  },
  mifflin1990: {
    label: 'Mifflin MD et al. (1990) — A new predictive equation for resting energy expenditure in healthy individuals',
    organization: 'Am J Clin Nutr (via PubMed)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/',
  },
  compendiumMet: {
    label: 'Compendium of Physical Activities (MET Reference)',
    organization: 'Arizona State University / National Cancer Institute',
    url: 'https://pacompendium.com/',
  },
};

export const ARTICLES: Article[] = [
  // =========================================================================
  // 1. CALORIE & METABOLISM (6 articles)
  // =========================================================================
  {
    slug: 'understanding-calories',
    title: 'Understanding Calories',
    category: 'Calorie & Metabolism',
    readTime: '5 min read',
    summary: 'What a kilocalorie actually measures, how food provides energy, and why quality matters alongside quantity.',
    intro: 'A calorie is simply a unit of energy. On nutrition labels, the word "Calorie" (with a capital C) refers to a kilocalorie (kcal) — the energy your body releases from food to breathe, move, think, and maintain body temperature.',
    sections: [
      {
        heading: 'Calories, kilocalories, and kilojoules',
        body: 'In nutrition, 1 food Calorie equals 1 kcal, which equals 4.184 kilojoules (kJ). Countries such as Australia and many in Europe print kilojoules alongside or instead of kilocalories, so converting between the two helps when comparing international food labels.',
      },
      {
        heading: 'Where food calories come from',
        body: 'Digestible energy in food comes primarily from three macronutrients: protein provides roughly 4 kcal per gram, carbohydrates provide roughly 4 kcal per gram, and dietary fat provides roughly 9 kcal per gram. Alcohol contributes about 7 kcal per gram without supplying essential nutrients.',
      },
      {
        heading: 'Why calorie quality still matters',
        body: 'Two meals with the same calorie count can affect fullness, blood glucose, digestion, and micronutrient status very differently. Whole grains, legumes, fruits, vegetables, and lean proteins supply fiber, vitamins, and minerals alongside energy.',
      },
    ],
    example: 'A snack containing 20 g carbohydrates (80 kcal), 5 g protein (20 kcal), and 6 g fat (54 kcal) totals roughly 154 kcal — or about 644 kJ.',
    practicalTips: [
      'Use calorie figures as helpful estimates rather than exact decimal targets — cooking oils and preparation methods vary.',
      'Pair calorie awareness with whole foods rich in fiber and protein for steadier satiety.',
      'Use the Food Energy Converter if a packaged label lists energy only in kJ.',
    ],
    faqs: [
      { q: 'Are all calories identical inside the body?', a: 'Energetically, 1 kcal measures the same heat energy, but protein, fiber, and minimally processed foods require slightly more energy to digest and keep you fuller longer.' },
      { q: 'Is a nutrition label exact?', a: 'No. Standard food labels use average values and rounded figures, so small day-to-day differences are completely normal.' },
    ],
    relatedCalculators: [
      { label: 'Calorie Calculator', path: '/calorie-calculator' },
      { label: 'Food Energy Converter', path: '/food-energy-converter' },
      { label: 'Meal Calorie Calculator', path: '/meal-calorie-calculator' },
    ],
    relatedArticleSlugs: ['what-is-bmr', 'what-is-tdee', 'calorie-deficit-explained'],
    references: [REFS.whoHealthyDiet, REFS.nhsEatWell, REFS.cdcNutrition],
  },
  {
    slug: 'what-is-bmr',
    title: 'What is BMR?',
    category: 'Calorie & Metabolism',
    readTime: '4 min read',
    summary: 'Learn what Basal Metabolic Rate measures and compare Mifflin-St Jeor, Harris-Benedict, and Katch-McArdle.',
    intro: 'Basal Metabolic Rate (BMR) is the estimated number of calories your body requires over 24 hours simply to keep vital organs running while completely at rest.',
    sections: [
      {
        heading: 'What BMR covers',
        body: 'Even if you stayed awake and motionless in a temperature-controlled room all day, your brain, heart, liver, kidneys, and lungs would continuously consume energy. For most adults, BMR represents roughly 60–70% of total daily calorie expenditure.',
      },
      {
        heading: 'Why different equations exist',
        body: 'The Mifflin-St Jeor equation (1990) is widely used as a general default for healthy adults. The revised Harris-Benedict equation offers a historical comparison, while Katch-McArdle uses lean body mass directly and is helpful if you know an approximate body-fat percentage.',
      },
      {
        heading: 'BMR is not your eating target',
        body: 'Because BMR excludes walking, digestion, chores, and exercise, it is lower than your true daily maintenance energy. Eating below BMR for extended periods without medical guidance can leave you fatigued and under-nourished.',
      },
    ],
    example: 'A 30-year-old female who is 165 cm tall and weighs 62 kg has a Mifflin-St Jeor BMR of: (10 × 62) + (6.25 × 165) − (5 × 30) − 161 = 1,340 kcal/day.',
    practicalTips: [
      'Use BMR as the starting foundation for calculating TDEE rather than as a standalone diet target.',
      'Maintaining lean muscle through resistance training supports resting energy expenditure over time.',
      'Recalculate your BMR after meaningful weight changes or aging milestones.',
    ],
    faqs: [
      { q: 'Which BMR equation should I start with?', a: 'Mifflin-St Jeor is the standard starting point for most adults unless you have a reliable body-fat estimate for Katch-McArdle.' },
      { q: 'Why does BMR tend to decrease with age?', a: 'Gradual loss of lean muscle mass and modest hormonal changes across adulthood typically reduce resting energy needs slightly.' },
    ],
    relatedCalculators: [
      { label: 'BMR Calculator', path: '/bmr-calculator' },
      { label: 'TDEE Calculator', path: '/tdee-calculator' },
      { label: 'Lean Body Mass Calculator', path: '/lean-body-mass-calculator' },
    ],
    relatedArticleSlugs: ['what-is-tdee', 'understanding-metabolism', 'understanding-calories'],
    references: [REFS.mifflin1990, REFS.niddkWeight],
  },
  {
    slug: 'what-is-tdee',
    title: 'What is TDEE?',
    category: 'Calorie & Metabolism',
    readTime: '5 min read',
    summary: 'How Total Daily Energy Expenditure combines BMR, digestion, daily steps, and structured exercise.',
    intro: 'Total Daily Energy Expenditure (TDEE) estimates the total number of calories you burn during a typical day, including rest, digestion, daily errands, and intentional workouts.',
    sections: [
      {
        heading: 'The four parts of daily energy burn',
        body: 'TDEE combines four components: Basal Metabolic Rate (BMR), the Thermic Effect of Food (TEF — energy used to digest meals, often around 10%), Non-Exercise Activity Thermogenesis (NEAT — walking, standing, household chores), and Exercise Activity Thermogenesis (EAT — planned workouts).',
      },
      {
        heading: 'Choosing an activity multiplier honestly',
        body: 'Many people overestimate how intensely they move across an entire week. If you sit at a desk most of the day and walk briefly a few times per week, a Sedentary (1.2×) or Lightly Active (1.375×) estimate is often a safer starting point than Moderate (1.55×).',
      },
      {
        heading: 'Refining your estimate with real trends',
        body: 'Formulas provide a starting hypothesis. Tracking average weekly body weight over 3 to 4 weeks helps confirm whether your estimated maintenance calories truly match your body.',
      },
    ],
    example: 'A 30-year-old female with a 1,340 kcal BMR and Moderate activity (1.55×) has an estimated TDEE of ~2,077 kcal/day (including roughly 208 kcal TEF and 529 kcal combined daily activity).',
    practicalTips: [
      'Start with a conservative activity tier if you work mostly seated.',
      'Remember that daily step counts often change TDEE more consistently than an occasional hard workout.',
      'Revisit TDEE every few months if your routine or body weight shifts noticeably.',
    ],
    faqs: [
      { q: 'Does TDEE stay identical every single day?', a: 'No — active days burn more than rest days, so TDEE is best treated as a 7-day average.' },
      { q: 'Why do online calculators give slightly different TDEE numbers?', a: 'Small differences in BMR formulas or activity multipliers easily shift estimates by 50–150 kcal/day.' },
    ],
    relatedCalculators: [
      { label: 'TDEE Calculator', path: '/tdee-calculator' },
      { label: 'Calorie Calculator', path: '/calorie-calculator' },
      { label: 'Exercise Calorie Calculator', path: '/exercise-calorie-calculator' },
    ],
    relatedArticleSlugs: ['what-is-bmr', 'understanding-metabolism', 'exercise-and-calorie-burning'],
    references: [REFS.mifflin1990, REFS.cdcHealthyWeight, REFS.whoActivity],
  },
  {
    slug: 'understanding-metabolism',
    title: 'Understanding Metabolism',
    category: 'Calorie & Metabolism',
    readTime: '5 min read',
    summary: 'Separating metabolic facts from myths — how your body converts food into fuel and adapts to change.',
    intro: 'Metabolism is the sum of chemical processes that keep you alive — converting nutrients into usable energy, repairing tissues, and regulating temperature. It is dynamic rather than permanently "broken."',
    sections: [
      {
        heading: 'Factors that influence metabolic rate',
        body: 'Body size, lean muscle tissue, age, sex, genetics, sleep quality, thyroid hormones, and daily movement all influence how much energy you expend. Larger bodies and higher muscle mass require more energy to maintain.',
      },
      {
        heading: 'What is metabolic adaptation?',
        body: 'When body weight drops over weeks or months, total energy needs naturally decline because a smaller body requires less fuel to move and keep warm. People may also unconsciously move slightly less (lower NEAT) when tired or restricting calories sharply.',
      },
      {
        heading: 'Practical ways to support metabolic health',
        body: 'Consistent sleep, regular walking, strength training to preserve muscle mass, and adequate protein all help maintain healthy energy levels and metabolic resilience without relying on extreme detoxes or supplements.',
      },
    ],
    example: 'If an adult loses 8 kg, carrying less mass lowers both BMR and walking energy cost slightly — which is a normal physiological adjustment, not a "damaged" metabolism.',
    practicalTips: [
      'Avoid "metabolism-boosting" pill claims; no supplement replaces movement, muscle, and sleep.',
      'Recalculate maintenance needs gradually as your weight changes.',
      'Speak with a doctor if you experience unexplained fatigue, rapid weight shifts, or cold intolerance.',
    ],
    faqs: [
      { q: 'Does eating six small meals speed up metabolism?', a: 'No. At identical total calories and macros, total thermic effect over 24 hours is broadly similar regardless of meal frequency.' },
      { q: 'Can thyroid issues change resting metabolism?', a: 'Yes. Hypothyroidism or hyperthyroidism can measurably shift resting energy expenditure and should be evaluated by a clinician.' },
    ],
    relatedCalculators: [
      { label: 'BMR Calculator', path: '/bmr-calculator' },
      { label: 'TDEE Calculator', path: '/tdee-calculator' },
      { label: 'Calorie Calculator', path: '/calorie-calculator' },
    ],
    relatedArticleSlugs: ['what-is-bmr', 'what-is-tdee', 'common-nutrition-myths'],
    references: [REFS.niddkWeight, REFS.mifflin1990],
  },
  {
    slug: 'calorie-deficit-explained',
    title: 'Calorie Deficit Explained',
    category: 'Calorie & Metabolism',
    readTime: '5 min read',
    summary: 'How moderate, safe energy deficits work and why aggressive restriction often backfires.',
    intro: 'A calorie deficit occurs when your average daily energy intake is lower than your average daily energy expenditure (TDEE), encouraging the body to draw on stored energy reserves.',
    sections: [
      {
        heading: 'Choosing a sustainable deficit size',
        body: 'Most public-health guidance favors moderate deficits of roughly 300–500 kcal/day below maintenance for adults seeking fat loss. That pace supports steadier energy, easier meal adherence, and better retention of lean muscle.',
      },
      {
        heading: 'Safety minimums and who should avoid deficits',
        body: 'Adult minimum reference floors are generally ~1,500 kcal/day for men and ~1,200 kcal/day for women unless supervised directly by a physician. Children, adolescents, and anyone who is pregnant, breastfeeding, or recovering from illness should not attempt unsupervised deficits.',
      },
      {
        heading: 'Why 7,700 kcal per kg is only an approximation',
        body: 'Textbook estimates often cite ~7,700 kcal per kilogram of body tissue change (roughly 3,500 kcal per pound). In real life, water shifts, glycogen stores, and gradual metabolic adaptation make weight loss curved rather than perfectly linear.',
      },
    ],
    example: 'With a maintenance TDEE of 2,200 kcal/day, a modest 350 kcal deficit sets intake near 1,850 kcal/day — roughly 2,450 kcal/week below maintenance.',
    practicalTips: [
      'Anchor meals around vegetables, lean protein, legumes, and high-fiber grains to manage hunger.',
      'Combine moderate eating adjustments with walking and light resistance training.',
      'Focus on 2–4 week average weight trends rather than daily scale spikes.',
    ],
    faqs: [
      { q: 'What happens if a calorie deficit is too steep?', a: 'Very low intake increases fatigue, irritability, nutrient deficiencies, muscle loss, and rebound overeating.' },
      { q: 'Do I have to track calories every day to be in a deficit?', a: 'No. Portion awareness, balanced plates, fewer sugary drinks, and regular activity can also create a gradual deficit.' },
    ],
    relatedCalculators: [
      { label: 'Calorie Calculator', path: '/calorie-calculator' },
      { label: 'TDEE Calculator', path: '/tdee-calculator' },
      { label: 'Weight Loss Planner', path: '/weight-loss-planner' },
    ],
    relatedArticleSlugs: ['what-is-tdee', 'sustainable-weight-goals', 'understanding-weight-fluctuations'],
    references: [REFS.cdcHealthyWeight, REFS.nhlbiWeight, REFS.niddkWeight],
  },
  {
    slug: 'calorie-surplus-explained',
    title: 'Calorie Surplus Explained',
    category: 'Calorie & Metabolism',
    readTime: '4 min read',
    summary: 'How a controlled energy surplus supports healthy weight gain and strength-training recovery.',
    intro: 'A calorie surplus means consuming more energy than you expend over time. Used intentionally and modestly, it supports healthy weight gain for underweight adults or muscle-building phases paired with resistance training.',
    sections: [
      {
        heading: 'Modest surplus vs extreme overeating',
        body: 'Large surpluses rarely build muscle faster — excess energy beyond repair capacity is mainly stored as body fat. A gentle surplus of roughly +200 to +350 kcal/day above maintenance helps keep gains steady and comfortable.',
      },
      {
        heading: 'Pairing energy with training and protein',
        body: 'Resistance exercise supplies the biological signal to build lean tissue, while adequate protein supplies the amino-acid building blocks. Without strength training, weight gained from a surplus tends to be predominantly fat mass.',
      },
      {
        heading: 'Nutrient-dense foods for healthy gain',
        body: 'If appetite is low, calorie-dense whole foods make reaching targets easier without relying heavily on ultra-processed sweets: nuts, nut butters, olive oil, oats, milk, paneer, eggs, avocados, and dried fruit.',
      },
    ],
    example: 'An adult maintaining weight at 2,300 kcal/day might add a modest +250 kcal surplus (2,550 kcal/day) using a smoothie with milk, banana, oats, and peanut butter.',
    practicalTips: [
      'Monitor weekly average weight so gains stay gradual (roughly 0.25–0.5 kg per week if intended).',
      'Include progressive strength exercises 2–4 times per week when targeting lean mass.',
      'Seek medical evaluation if you experience unintentional weight loss or persistent poor appetite.',
    ],
    faqs: [
      { q: 'Can you build muscle without a large surplus?', a: 'Yes — beginners and adults returning to training often gain strength and lean mass even near maintenance calories.' },
      { q: 'Does a surplus require sugary snacks?', a: 'No. Whole-food energy sources support digestion, blood sugar, and heart health far better.' },
    ],
    relatedCalculators: [
      { label: 'Calorie Calculator', path: '/calorie-calculator' },
      { label: 'Protein Calculator', path: '/protein-calculator' },
      { label: 'Macro Calculator', path: '/macro-calculator' },
    ],
    relatedArticleSlugs: ['protein-explained', 'strength-training-basics', 'calorie-deficit-explained'],
    references: [REFS.nhsHealthyWeight, REFS.whoHealthyDiet],
  },

  // =========================================================================
  // 2. BODY & HEALTH (4 articles)
  // =========================================================================
  {
    slug: 'understanding-bmi',
    title: 'Understanding BMI',
    category: 'Body & Health',
    readTime: '5 min read',
    summary: 'What Body Mass Index measures, standard adult WHO bands, and why BMI alone never defines health.',
    intro: 'Body Mass Index (BMI) compares weight in kilograms to height in meters squared (kg/m²). Public-health organizations use it as an inexpensive population screening metric.',
    sections: [
      {
        heading: 'Standard adult WHO reference bands',
        body: 'For most adults aged 20 and older: below 18.5 is classified as underweight, 18.5–24.9 as normal weight, 25.0–29.9 as overweight, and 30.0 or above as obesity. Children and teenagers require age- and sex-specific growth percentiles instead.',
      },
      {
        heading: 'Important limitations to know',
        body: 'BMI cannot distinguish muscle from fat or show where fat is stored. Muscular athletes can read as overweight despite low body fat, while some older adults or individuals of South Asian descent may carry higher cardiometabolic risk at lower BMI values.',
      },
      {
        heading: 'Pairing BMI with richer context',
        body: 'Combining BMI with waist circumference, Waist-to-Height Ratio, blood pressure, blood lipids, glucose screening, sleep quality, and physical fitness provides a far more accurate picture of overall health.',
      },
    ],
    example: 'An adult who is 175 cm (1.75 m) tall and weighs 72 kg has a BMI of 72 ÷ (1.75 × 1.75) = 23.5 kg/m².',
    practicalTips: [
      'Treat BMI as one screening data point, never as a medical diagnosis.',
      'Check waist circumference or Waist-to-Height Ratio alongside BMI.',
      'Discuss clinical risk cutoffs with a doctor — especially if you have South Asian ancestry or athletic muscle mass.',
    ],
    faqs: [
      { q: 'Does a normal BMI guarantee good health?', a: 'No. Cardiometabolic health also depends on blood markers, activity level, waist fat, diet quality, and genetics.' },
      { q: 'Should pregnant individuals use standard BMI charts?', a: 'No. Pregnancy weight gain guidelines are based on pre-pregnancy BMI and managed directly by a healthcare provider.' },
    ],
    relatedCalculators: [
      { label: 'BMI Calculator', path: '/bmi-calculator' },
      { label: 'Waist-to-Height Ratio', path: '/waist-to-height-ratio-calculator' },
      { label: 'Waist-to-Hip Ratio', path: '/waist-to-hip-ratio-calculator' },
    ],
    relatedArticleSlugs: ['healthy-weight-range', 'body-fat-percentage', 'understanding-body-measurements'],
    references: [REFS.whoObesity, REFS.cdcBmi, REFS.nhsHealthyWeight],
  },
  {
    slug: 'body-fat-percentage',
    title: 'Body Fat Percentage',
    category: 'Body & Health',
    readTime: '5 min read',
    summary: 'How body fat percentage differs from BMI and what measurement methods can realistically estimate.',
    intro: 'Body fat percentage represents the share of your total body weight that is fat tissue, with the remaining share consisting of lean body mass (muscle, bone, organs, and water).',
    sections: [
      {
        heading: 'Essential fat vs storage fat',
        body: 'The body needs essential fat to protect organs, regulate hormones, and insulate nerves — roughly 2–5% in men and 10–13% in women. Pushing below healthy physiological ranges can harm hormonal and immune function.',
      },
      {
        heading: 'Comparing measurement methods',
        body: 'DEXA scans offer clinical precision but require imaging facilities. Tape-measure formulas such as the US Navy circumference method are free and convenient for tracking direction over time, typically carrying roughly a ±3–4% margin of error.',
      },
      {
        heading: 'Why trends beat single readings',
        body: 'Hydration, sodium intake, and slight differences in tape placement can shift estimates from week to week. Taking measurements consistently under the same morning conditions makes trends far more reliable.',
      },
    ],
    example: 'A 75 kg adult with an estimated 20% body fat carries about 15 kg of fat mass and 60 kg of lean body mass.',
    practicalTips: [
      'Measure in the morning before eating or exercising, keeping tape snug but not compressing skin.',
      'Compare your own measurements over 4–8 week intervals rather than chasing an exact number.',
      'Use body-fat estimates with Katch-McArdle if you want an alternative BMR equation.',
    ],
    faqs: [
      { q: 'Are smart bathroom scales accurate for body fat?', a: 'Bioelectrical impedance scales fluctuate strongly with hydration, meal timing, and skin temperature; they work better for long-term trends than absolute precision.' },
      { q: 'Why do women naturally carry higher body fat than men?', a: 'Biological differences related to hormones and reproductive health establish higher essential fat ranges for women.' },
    ],
    relatedCalculators: [
      { label: 'Body Fat Calculator', path: '/body-fat-calculator' },
      { label: 'Lean Body Mass Calculator', path: '/lean-body-mass-calculator' },
      { label: 'FFMI Calculator', path: '/ffmi-calculator' },
    ],
    relatedArticleSlugs: ['understanding-bmi', 'understanding-body-measurements', 'strength-training-basics'],
    references: [REFS.cdcBmi, REFS.nhsHealthyWeight],
  },
  {
    slug: 'healthy-weight-range',
    title: 'Healthy Weight Range',
    category: 'Body & Health',
    readTime: '4 min read',
    summary: 'Why a flexible weight range is usually more realistic and helpful than chasing a single "ideal" number.',
    intro: 'Online calculators often display a single "ideal weight," yet healthy bodies come in a wide span of frames, heights, ages, and muscle levels. A range reflects that natural variability much more honestly.',
    sections: [
      {
        heading: 'Where the BMI 18.5–24.9 range comes from',
        body: 'Multiplying height in meters squared by 18.5 and 24.9 produces the broad adult weight span corresponding to the WHO normal BMI category.',
      },
      {
        heading: 'Classic ideal-weight formulas in context',
        body: 'Equations such as Devine, Robinson, Miller, and Hamwi were originally developed decades ago as rough clinical dosing references — not aesthetic standards. That is why they often disagree by several kilograms.',
      },
      {
        heading: 'Picking a personal goal that fits your life',
        body: 'A realistic target considers how you feel, your energy and sleep, lab results reviewed by your doctor, strength levels, and whether you can maintain the eating and activity habits without extreme restriction.',
      },
    ],
    example: 'At 175 cm (1.75 m), the standard BMI 18.5–24.9 reference span extends roughly from 56.7 kg to 76.3 kg — a nearly 20 kg healthy window.',
    practicalTips: [
      'Choose realistic intermediate milestones (for example, 3–5% of body weight at a time) rather than distant numbers.',
      'Reassess how waist measurement and stamina improve alongside weight.',
      'Use the BMI Calculator to view your height-based reference range in metric or imperial units.',
    ],
    faqs: [
      { q: 'Is it unhealthy to sit near the upper edge of the normal range?', a: 'Not necessarily — physically active adults with higher muscle mass frequently sit comfortably near or above the upper boundary.' },
      { q: 'Why do ideal-weight formulas differ by 3–5 kg?', a: 'Each formula was fitted to different historical population samples.' },
    ],
    relatedCalculators: [
      { label: 'BMI Calculator', path: '/bmi-calculator' },
      { label: 'Ideal Weight Calculator', path: '/ideal-weight-calculator' },
      { label: 'Weight Loss Planner', path: '/weight-loss-planner' },
    ],
    relatedArticleSlugs: ['understanding-bmi', 'sustainable-weight-goals', 'healthy-weight-management'],
    references: [REFS.whoObesity, REFS.cdcHealthyWeight, REFS.nhlbiWeight],
  },
  {
    slug: 'understanding-body-measurements',
    title: 'Understanding Body Measurements',
    category: 'Body & Health',
    readTime: '4 min read',
    summary: 'How waist, hip, and neck circumferences provide useful body-composition insight beyond the scale.',
    intro: 'The bathroom scale measures only total gravity pull — it cannot tell whether a change came from fat, muscle, water, or digestion. Simple tape measurements add valuable context.',
    sections: [
      {
        heading: 'Waist circumference and Waist-to-Height Ratio',
        body: 'Excess fat carried around the abdomen (visceral fat) is more strongly linked with cardiometabolic health risks than fat around the hips or thighs. Keeping waist circumference below half of height (WHtR < 0.50) is a widely used general public-health guideline.',
      },
      {
        heading: 'How to measure consistently',
        body: 'Stand relaxed, exhale normally, and keep a flexible tape measure level parallel to the floor without pulling tightly into the skin. Note exact landmarks — for example, waist at navel level or narrowest torso point, and hips at the widest part of the buttocks.',
      },
      {
        heading: 'Tracking progress with calm frequency',
        body: 'Because body circumference shifts gradually, recording measurements every 2 to 4 weeks avoids noise from bloating or daily hydration changes.',
      },
    ],
    example: 'If an adult is 175 cm tall and waist drops from 92 cm to 86 cm over several months, Waist-to-Height Ratio improves from 0.53 to 0.49 — even if scale weight moved modestly.',
    practicalTips: [
      'Use the same tape measure and record right after waking for consistency.',
      'Pair waist tracking with strength or walking consistency metrics.',
      'Store entries locally using the Body Measurement Tracker to compare dates privately.',
    ],
    faqs: [
      { q: 'Should I measure waist while sucking in my stomach?', a: 'No — breathe out naturally and keep your abdominal muscles relaxed.' },
      { q: 'What is Waist-to-Hip Ratio used for?', a: 'It compares abdominal circumference against hip circumference to highlight overall fat distribution.' },
    ],
    relatedCalculators: [
      { label: 'Waist-to-Height Ratio', path: '/waist-to-height-ratio-calculator' },
      { label: 'Waist-to-Hip Ratio', path: '/waist-to-hip-ratio-calculator' },
      { label: 'Body Measurement Tracker', path: '/body-measurements' },
    ],
    relatedArticleSlugs: ['body-fat-percentage', 'understanding-bmi', 'understanding-weight-fluctuations'],
    references: [REFS.nhsHealthyWeight, REFS.cdcBmi],
  },

  // =========================================================================
  // 3. NUTRITION (6 articles)
  // =========================================================================
  {
    slug: 'protein-explained',
    title: 'Protein Explained',
    category: 'Nutrition',
    readTime: '5 min read',
    summary: 'Why dietary protein matters for tissue repair, fullness, and muscle maintenance across every eating style.',
    intro: 'Protein supplies amino acids used to build and repair muscle, skin, enzymes, hormones, and immune cells. It provides approximately 4 kcal per gram.',
    sections: [
      {
        heading: 'Typical daily protein reference ranges',
        body: 'General population minimums start around 0.8 g per kilogram of body weight per day to prevent deficiency. Many physically active adults and individuals in moderate calorie deficits aim higher — commonly 1.2–1.6 g/kg — to support recovery and preserve lean tissue.',
      },
      {
        heading: 'Plant and animal protein sources',
        body: 'Animal sources include eggs, chicken, fish, milk, curd, Greek yogurt, and paneer. Rich plant sources include dal, lentils, chickpeas (chole), kidney beans (rajma), soy chunks, tofu, edamame, nuts, and seeds. Combining legumes and grains naturally balances amino-acid profiles.',
      },
      {
        heading: 'Spreading protein evenly across meals',
        body: 'Distributing protein across breakfast, lunch, dinner, and snacks supports steadier fullness and muscle protein synthesis compared with eating almost all protein in one late meal.',
      },
    ],
    example: 'A 70 kg moderately active adult targeting 1.2–1.6 g/kg aims for roughly 84–112 g of protein per day — about 25–35 g per main meal plus a protein-rich snack.',
    practicalTips: [
      'Check if breakfast is low in protein — adding eggs, curd, paneer, or oats with milk helps.',
      'Pair whole lentils and beans with whole grains for balanced vegetarian protein.',
      'Individuals with chronic kidney disease should follow protein limits set by their physician.',
    ],
    faqs: [
      { q: 'Is a protein powder mandatory?', a: 'No. Whole foods easily meet most needs; powders are purely optional convenience products.' },
      { q: 'Does extra protein automatically build muscle?', a: 'No — resistance exercise is required to trigger muscle growth.' },
    ],
    relatedCalculators: [
      { label: 'Protein Calculator', path: '/protein-calculator' },
      { label: 'Macro Calculator', path: '/macro-calculator' },
      { label: 'Food Database', path: '/food-calorie-calculator' },
    ],
    relatedArticleSlugs: ['carbohydrates-explained', 'healthy-fats', 'strength-training-basics'],
    references: [REFS.whoHealthyDiet, REFS.nhsEatWell, REFS.cdcNutrition],
  },
  {
    slug: 'carbohydrates-explained',
    title: 'Carbohydrates Explained',
    category: 'Nutrition',
    readTime: '5 min read',
    summary: 'How carbohydrates fuel your brain and workouts, and the difference between whole and refined carbs.',
    intro: 'Carbohydrates are the body’s most accessible energy source, delivering approximately 4 kcal per gram. They break down into glucose to fuel brain function, red blood cells, and physical activity.',
    sections: [
      {
        heading: 'Complex vs refined carbohydrates',
        body: 'Minimally processed carbohydrates — oats, brown rice, whole wheat roti, millets (ragi, jowar, bajra), legumes, fruits, and vegetables — retain dietary fiber, vitamins, and minerals that slow digestion and steady blood sugar. Refined sugars and white-flour sweets digest rapidly with less nutrition.',
      },
      {
        heading: 'Guideline energy share',
        body: 'Major dietary guidelines commonly place healthy carbohydrate intakes around 45–65% of daily calories, though active athletes may benefit from the upper end and people managing blood glucose may tailor intake with a clinician.',
      },
      {
        heading: 'Carbohydrates and water storage',
        body: 'Muscle and liver store excess carbohydrate energy as glycogen, and each gram of glycogen binds roughly 3 grams of water. That is why cutting carbs sharply creates a rapid drop on the scale that is mostly water — not fat.',
      },
    ],
    example: 'At 2,000 kcal/day with 45% of energy from carbohydrates: (2,000 × 0.45) ÷ 4 = 225 g of carbohydrates.',
    practicalTips: [
      'Choose whole-grain staples, fruits, and legumes over sugary beverages and pastries.',
      'WHO advises limiting free sugars to less than 10% of total energy (and under 5% for additional benefit).',
      'Balance carbohydrate-rich plates with protein, healthy fats, and vegetables.',
    ],
    faqs: [
      { q: 'Do carbohydrates automatically cause weight gain?', a: 'No. Weight gain results from sustained calorie surplus over time — not from whole-food carbohydrates by themselves.' },
      { q: 'Are fruits too high in sugar?', a: 'Whole fruits pair natural sugars with water, fiber, and micronutrients, making them very different from fruit juice or candy.' },
    ],
    relatedCalculators: [
      { label: 'Macro Calculator', path: '/macro-calculator' },
      { label: 'Fiber Calculator', path: '/fiber-calculator' },
      { label: 'Food Database', path: '/food-calorie-calculator' },
    ],
    relatedArticleSlugs: ['dietary-fiber', 'protein-explained', 'understanding-weight-fluctuations'],
    references: [REFS.whoHealthyDiet, REFS.nhsEatWell, REFS.cdcNutrition],
  },
  {
    slug: 'healthy-fats',
    title: 'Healthy Fats',
    category: 'Nutrition',
    readTime: '4 min read',
    summary: 'Understanding unsaturated, saturated, and trans fats — and why dietary fat is essential for health.',
    intro: 'Dietary fat provides essential fatty acids, builds cell membranes, supports hormone production, and helps absorb fat-soluble vitamins (A, D, E, and K). It is energy-dense at roughly 9 kcal per gram.',
    sections: [
      {
        heading: 'Types of dietary fat',
        body: 'Unsaturated fats (found in nuts, seeds, olive oil, mustard oil, groundnut oil, avocado, and fatty fish) support heart health when replacing saturated fats. Saturated fats occur in fatty meats, butter, ghee, and tropical oils; WHO recommends keeping them below 10% of total energy and limiting industrial trans fats to under 1%.',
      },
      {
        heading: 'Why low-fat extremes can backfire',
        body: 'Very low dietary fat intake can leave meals less satisfying and impair absorption of fat-soluble vitamins. Healthy adults typically consume around 20–35% of daily calories from fat.',
      },
      {
        heading: 'Practical portion awareness',
        body: 'Because fat provides 9 kcal per gram — more than double protein or carbs — measuring cooking oil and ghee by the teaspoon or tablespoon helps keep everyday meals accurate without eliminating flavor.',
      },
    ],
    example: 'At 2,000 kcal/day with 28% from dietary fat: (2,000 × 0.28) ÷ 9 ≈ 62 g of fat per day.',
    practicalTips: [
      'Measure cooking oils with a spoon rather than pouring freely straight from the bottle.',
      'Include small portions of walnuts, almonds, flaxseeds, chia seeds, or fatty fish each week.',
      'Avoid packaged baked goods and snacks listing partially hydrogenated oils (trans fats).',
    ],
    faqs: [
      { q: 'Does eating healthy fat make you gain body fat?', a: 'Only if total daily calories consistently exceed expenditure.' },
      { q: 'Is ghee completely off-limits?', a: 'Small, measured amounts can fit within a balanced diet while staying mindful of overall saturated fat intake.' },
    ],
    relatedCalculators: [
      { label: 'Macro Calculator', path: '/macro-calculator' },
      { label: 'Recipe Nutrition Calculator', path: '/recipe-nutrition-calculator' },
      { label: 'Nutrition Label Calculator', path: '/nutrition-label-calculator' },
    ],
    relatedArticleSlugs: ['protein-explained', 'carbohydrates-explained', 'vitamins-and-minerals'],
    references: [REFS.whoHealthyDiet, REFS.nhsEatWell],
  },
  {
    slug: 'dietary-fiber',
    title: 'Dietary Fiber',
    category: 'Nutrition',
    readTime: '4 min read',
    summary: 'How soluble and insoluble fiber support gut health, fullness, and heart-friendly nutrition.',
    intro: 'Dietary fiber is the indigestible portion of plant foods. While it supplies minimal direct calories, it plays a vital role in digestion, blood-sugar steadiness, cholesterol management, and satiety.',
    sections: [
      {
        heading: 'Soluble vs insoluble fiber',
        body: 'Soluble fiber (oats, dal, beans, apples, flaxseed) dissolves in water to form a gentle gel that slows digestion and helps manage LDL cholesterol. Insoluble fiber (whole wheat, vegetables, nuts, seeds) adds bulk and supports regular bowel movements.',
      },
      {
        heading: 'Daily guideline estimates',
        body: 'A common nutrition benchmark suggests roughly 14 g of fiber per 1,000 kcal eaten — around 25–30+ g per day for most adults, aligning broadly with public-health guidance (such as the NHS 30 g adult target).',
      },
      {
        heading: 'Increase gradually with hydration',
        body: 'Jumping suddenly from low fiber to very high fiber can cause bloating or discomfort. Raise intake slowly over 1–2 weeks while drinking enough water.',
      },
    ],
    example: 'Adding 1 bowl of oats, 1 serving of dal, an apple, and mixed vegetables can easily contribute 18–22 g of fiber before dinner.',
    practicalTips: [
      'Eat whole fruits instead of juice to keep the intact fiber.',
      'Swap refined white flour for whole wheat, millets, or legume flours when practical.',
      'Pair fiber increases with steady fluid intake throughout the day.',
    ],
    faqs: [
      { q: 'Do animal foods contain fiber?', a: 'No — dietary fiber occurs naturally only in plant foods.' },
      { q: 'Does fiber help manage hunger in a calorie deficit?', a: 'Yes — high-fiber foods increase meal volume and slow gastric emptying.' },
    ],
    relatedCalculators: [
      { label: 'Fiber Calculator', path: '/fiber-calculator' },
      { label: 'Water Intake Calculator', path: '/water-intake-calculator' },
      { label: 'Food Database', path: '/food-calorie-calculator' },
    ],
    relatedArticleSlugs: ['carbohydrates-explained', 'daily-hydration', 'healthy-weight-management'],
    references: [REFS.nhsEatWell, REFS.whoHealthyDiet, REFS.cdcNutrition],
  },
  {
    slug: 'vitamins-and-minerals',
    title: 'Vitamins and Minerals',
    category: 'Nutrition',
    readTime: '5 min read',
    summary: 'An overview of essential micronutrients — why varied whole foods usually cover most needs safely.',
    intro: 'Vitamins and minerals (micronutrients) supply zero calories, yet they enable thousands of vital reactions including oxygen transport, bone formation, nerve signaling, immunity, and energy conversion.',
    sections: [
      {
        heading: 'Fat-soluble vs water-soluble vitamins',
        body: 'Water-soluble vitamins (B-complex and vitamin C) dissolve in water and generally need regular intake. Fat-soluble vitamins (A, D, E, and K) are stored in body tissues and absorbed best alongside dietary fats.',
      },
      {
        heading: 'Commonly monitored minerals and vitamins',
        body: 'Key micronutrients frequently checked in routine care include iron (oxygen transport), calcium and vitamin D (bone health), potassium (fluid balance and blood pressure), zinc (immunity), folate, and vitamin B12 (especially important for vegetarian and vegan diets).',
      },
      {
        heading: 'Food first, supplements when clinically indicated',
        body: 'Eating colorful vegetables, fruits, legumes, whole grains, dairy or fortified alternatives, nuts, and seeds covers most daily needs. Targeted supplements (such as vitamin D or B12) are best guided by blood tests and a doctor or pharmacist.',
      },
    ],
    example: 'Pairing iron-rich spinach or lentils with vitamin C from lemon juice, tomatoes, or citrus fruit meaningfully improves plant-iron absorption.',
    practicalTips: [
      'Aim for variety across colors of fruits and vegetables throughout the week.',
      'Be cautious of high-dose megavitamin supplements unless specifically prescribed.',
      'If following a strict plant-based diet, discuss vitamin B12 status with a clinician.',
    ],
    faqs: [
      { q: 'Should everyone take a daily multivitamin?', a: 'Not necessarily. Most healthy adults eating varied diets meet requirements through food, though specific groups may benefit from clinician-recommended supplements.' },
      { q: 'Can you get too much of a vitamin from supplements?', a: 'Yes — particularly fat-soluble vitamins (A, D, E, K) and minerals like iron if taken above safe upper limits.' },
    ],
    relatedCalculators: [
      { label: 'Food Database', path: '/food-calorie-calculator' },
      { label: 'Meal Calorie Calculator', path: '/meal-calorie-calculator' },
      { label: 'Nutrition Label Calculator', path: '/nutrition-label-calculator' },
    ],
    relatedArticleSlugs: ['healthy-fats', 'dietary-fiber', 'common-nutrition-myths'],
    references: [REFS.nihOds, REFS.whoHealthyDiet, REFS.cdcNutrition],
  },
  {
    slug: 'daily-hydration',
    title: 'Daily Hydration',
    category: 'Nutrition',
    readTime: '4 min read',
    summary: 'How much fluid adults generally need, what counts toward hydration, and practical thirst cues.',
    intro: 'Water regulates body temperature, cushions joints, transports nutrients, aids digestion, and supports kidney function. Even mild dehydration can contribute to headaches and lower exercise focus.',
    sections: [
      {
        heading: 'No single universal glass count',
        body: 'Fluid needs vary with body size, sweat loss, physical activity, ambient heat, humidity, and diet. General guidelines often translate to roughly 2–3 liters of total fluids per day for many adults — more during heavy exercise or warm weather.',
      },
      {
        heading: 'What counts toward daily fluids?',
        body: 'Plain water is ideal, and unsweetened tea, moderate coffee, milk, buttermilk, soups, and water-rich foods like cucumbers, melons, oranges, and curd also contribute meaningfully to hydration.',
      },
      {
        heading: 'Simple practical monitoring',
        body: 'Pale straw-yellow urine and infrequent thirst usually indicate comfortable hydration. Very dark yellow urine suggests drinking more, while individuals with heart failure, kidney disease, or fluid-restriction orders must always follow their doctor’s advice.',
      },
    ],
    example: 'A 70 kg adult exercising 30 minutes daily in a mild climate often lands near 2.6–2.7 L of total fluids across beverages and foods.',
    practicalTips: [
      'Drink water steadily across the day rather than forcing large amounts right before bed.',
      'Rehydrate after sweaty workouts, hot commutes, or outdoor chores.',
      'Limit sugar-sweetened sodas and sweetened juices as routine hydration sources.',
    ],
    faqs: [
      { q: 'Does tea or coffee dehydrate you?', a: 'Moderate tea and coffee still contribute net fluid for regular drinkers.' },
      { q: 'Can you drink too much water?', a: 'Yes — extreme overconsumption in a short window can dilute blood sodium (hyponatremia), so drink according to steady need and thirst.' },
    ],
    relatedCalculators: [
      { label: 'Water Intake Calculator', path: '/water-intake-calculator' },
      { label: 'Exercise Calorie Calculator', path: '/exercise-calorie-calculator' },
      { label: 'Fiber Calculator', path: '/fiber-calculator' },
    ],
    relatedArticleSlugs: ['dietary-fiber', 'exercise-and-calorie-burning', 'understanding-weight-fluctuations'],
    references: [REFS.nhsWater, REFS.cdcNutrition],
  },

  // =========================================================================
  // 4. FITNESS & EXERCISE (4 articles)
  // =========================================================================
  {
    slug: 'exercise-and-calorie-burning',
    title: 'Exercise and Calorie Burning',
    category: 'Fitness & Exercise',
    readTime: '5 min read',
    summary: 'How workouts contribute to daily expenditure — and why exercise helps health far beyond calorie burn.',
    intro: 'Physical activity boosts cardiovascular fitness, mood, insulin sensitivity, bone strength, and sleep. While it also burns calories, exercise estimates often surprise people with how modest the pure number is.',
    sections: [
      {
        heading: 'Gross vs net exercise calories',
        body: 'Most calculators report gross burn (total calories used during the activity, including your resting metabolism during those same minutes). Net extra burn above sitting quietly is somewhat lower.',
      },
      {
        heading: 'Why wearables and machines overestimate',
        body: 'Heart-rate watches and treadmill displays rely on population equations and can miss individual efficiency by 15–25% or more. Treating them as rough trends avoids eating back more calories than actually expended.',
      },
      {
        heading: 'Global activity guidelines',
        body: 'WHO recommends adults aim for at least 150–300 minutes of moderate-intensity aerobic activity (or 75–150 minutes of vigorous activity) per week, plus muscle-strengthening activities on 2 or more days.',
      },
    ],
    example: 'A 30-minute brisk walk for a 70 kg adult burns roughly 140–160 gross calories — wonderful for daily health, and easy to offset unintentionally if paired with a high-calorie pastry.',
    practicalTips: [
      'Choose enjoyable, repeatable movement you can stick with week after week.',
      'Use workout burn as a bonus for health rather than an exact license to double meal sizes.',
      'Break up long desk sitting with short 2–5 minute walking pauses.',
    ],
    faqs: [
      { q: 'Is exercise alone usually enough for major weight loss?', a: 'Nutrition habits drive most calorie changes, while regular exercise plays a huge role in health, muscle preservation, and keeping weight off long term.' },
      { q: 'Does sweating more mean more calories burned?', a: 'No — sweat reflects body cooling and fluid loss, not fat loss.' },
    ],
    relatedCalculators: [
      { label: 'Exercise Calorie Calculator', path: '/exercise-calorie-calculator' },
      { label: 'Fitness Tracker', path: '/fitness' },
      { label: 'TDEE Calculator', path: '/tdee-calculator' },
    ],
    relatedArticleSlugs: ['understanding-met-values', 'walking-and-running', 'what-is-tdee'],
    references: [REFS.whoActivity, REFS.cdcActivity, REFS.nhsExercise],
  },
  {
    slug: 'understanding-met-values',
    title: 'Understanding MET Values',
    category: 'Fitness & Exercise',
    readTime: '4 min read',
    summary: 'How Metabolic Equivalent of Task (MET) values standardize exercise intensity across activities.',
    intro: 'MET stands for Metabolic Equivalent of Task — a standardized way researchers express how much energy an activity uses compared with sitting quietly.',
    sections: [
      {
        heading: 'What 1 MET represents',
        body: 'Sitting calmly at rest equals 1.0 MET (approximately 3.5 ml of oxygen per kg of body weight per minute). Light activities fall under 3.0 MET, moderate activities between 3.0 and 5.9 MET, and vigorous activities at 6.0 MET or above.',
      },
      {
        heading: 'The standard MET calorie equation',
        body: 'Exercise calculators commonly use: kcal = (MET × 3.5 × weight in kg ÷ 200) × duration in minutes. Because body weight sits directly in the equation, a heavier individual expends more energy completing the same activity.',
      },
      {
        heading: 'Real-world factors affecting MET accuracy',
        body: 'Pace, hills, wind, fitness efficiency, temperature, and rest breaks between sets all alter true energy cost compared with average Compendium values.',
      },
    ],
    example: 'Brisk walking (~3.8 MET) for 30 minutes at 70 kg: (3.8 × 3.5 × 70 ÷ 200) × 30 ≈ 140 gross kcal.',
    practicalTips: [
      'Match intensity honestly (light, moderate, vigorous) rather than always picking the highest tier.',
      'Use MET numbers consistently so weekly exercise logs remain comparable over time.',
      'Check out the Exercise Calorie Calculator and Fitness Tracker to compare activities side by side.',
    ],
    faqs: [
      { q: 'Where do MET values come from?', a: 'From the peer-reviewed Compendium of Physical Activities compiled from laboratory oxygen-consumption studies.' },
      { q: 'Can you use MET values to plan weekly intensity?', a: 'Yes — moderate activities (3–5.9 MET) count toward the standard 150-minute weekly aerobic guideline.' },
    ],
    relatedCalculators: [
      { label: 'Exercise Calorie Calculator', path: '/exercise-calorie-calculator' },
      { label: 'Fitness Tracker', path: '/fitness' },
      { label: 'Resting Heart Rate Guide', path: '/resting-heart-rate' },
    ],
    relatedArticleSlugs: ['exercise-and-calorie-burning', 'walking-and-running', 'strength-training-basics'],
    references: [REFS.compendiumMet, REFS.cdcActivity, REFS.whoActivity],
  },
  {
    slug: 'strength-training-basics',
    title: 'Strength Training Basics',
    category: 'Fitness & Exercise',
    readTime: '5 min read',
    summary: 'Why resistance training protects muscle, bone density, and joint function — even at home with bodyweight.',
    intro: 'Strength or resistance training involves moving muscles against gravity, bodyweight, bands, or weights. Public-health guidelines recommend it for adults of all ages — not just athletes.',
    sections: [
      {
        heading: 'Core movement patterns for beginners',
        body: 'A balanced full-body routine rotates simple patterns: squatting (chair squats), hinging (hip hinges), pushing (wall or floor push-ups), pulling (band or dumbbell rows), and core bracing (planks or carries).',
      },
      {
        heading: 'How strength training supports weight management',
        body: 'During a moderate calorie deficit, resistance training signals the body to keep lean muscle tissue while drawing more heavily on stored body fat. It also supports everyday strength and balance as we age.',
      },
      {
        heading: 'Progressive overload and recovery',
        body: 'Muscle adapts when gradually challenged over time — adding a small amount of weight, one extra repetition, or slower control — paired with adequate sleep, protein, and rest days between hard sessions.',
      },
    ],
    example: 'Two to three 30-minute full-body bodyweight sessions per week fulfill WHO’s adult muscle-strengthening guideline without needing a commercial gym.',
    practicalTips: [
      'Focus on controlled form and pain-free range of motion before adding heavier resistance.',
      'Allow 48 hours of recovery before training the same major muscle groups intensely again.',
      'Consult a clinician or physical therapist before starting heavy lifting if you have joint or cardiovascular conditions.',
    ],
    faqs: [
      { q: 'Will lifting weights make women overly bulky?', a: 'No — building large muscle mass takes years of dedicated high-volume training, surplus calories, and specific hormonal profiles.' },
      { q: 'Do strength workouts burn calories only during lifting?', a: 'They burn modest calories during the session, and their main long-term benefit is preserving metabolically active muscle mass.' },
    ],
    relatedCalculators: [
      { label: 'Protein Calculator', path: '/protein-calculator' },
      { label: 'FFMI Calculator', path: '/ffmi-calculator' },
      { label: 'Lean Body Mass Calculator', path: '/lean-body-mass-calculator' },
    ],
    relatedArticleSlugs: ['protein-explained', 'body-fat-percentage', 'exercise-and-calorie-burning'],
    references: [REFS.whoActivity, REFS.nhsExercise, REFS.cdcActivity],
  },
  {
    slug: 'walking-and-running',
    title: 'Walking and Running',
    category: 'Fitness & Exercise',
    readTime: '4 min read',
    summary: 'Comparing brisk walking and running for cardiovascular fitness, calorie burn per minute, and joint comfort.',
    intro: 'Walking and running require minimal equipment and remain two of the most accessible aerobic exercises worldwide. Both deliver meaningful heart and mood benefits at different intensity levels.',
    sections: [
      {
        heading: 'Burn per minute vs burn per distance',
        body: 'Per minute, running burns roughly double the calories of brisk walking because intensity (MET) is higher. Per kilometer covered, the gap narrows considerably — running saves time, while walking allows longer comfortable sessions.',
      },
      {
        heading: 'Joint impact and sustainability',
        body: 'Walking places far less repetitive impact on knees, shins, and hips, making it ideal for beginners, recovery days, and high-consistency daily routines. Running builds aerobic capacity quickly when progressed gradually.',
      },
      {
        heading: 'Combining both approaches',
        body: 'Run-walk intervals (for instance, alternating 1 minute of easy jogging with 2 minutes of brisk walking) let beginners build endurance safely while keeping effort manageable.',
      },
    ],
    example: 'For a 70 kg adult, 30 minutes of brisk walking (~3.8 MET) burns roughly 140 gross kcal, while 30 minutes of moderate jogging (~8–9.8 MET) burns roughly 294–360 gross kcal.',
    practicalTips: [
      'Use comfortable, supportive footwear appropriate for walking or running.',
      'Build weekly running mileage gradually to reduce overuse injuries.',
      'Aim for a conversational pace on most easy aerobic sessions.',
    ],
    faqs: [
      { q: 'Is walking 30 minutes daily actually worthwhile?', a: 'Yes — 30 minutes a day sums to 210 minutes weekly, comfortably exceeding the baseline 150-minute WHO guideline.' },
      { q: 'Do you need a 10,000-step rule?', a: 'No — meaningful health benefits appear well below 10,000 steps; increasing consistently from your current baseline is what matters most.' },
    ],
    relatedCalculators: [
      { label: 'Exercise Calorie Calculator', path: '/exercise-calorie-calculator' },
      { label: 'Resting Heart Rate Guide', path: '/resting-heart-rate' },
      { label: 'Fitness Tracker', path: '/fitness' },
    ],
    relatedArticleSlugs: ['exercise-and-calorie-burning', 'understanding-met-values', 'healthy-weight-management'],
    references: [REFS.whoActivity, REFS.nhsExercise, REFS.compendiumMet],
  },

  // =========================================================================
  // 5. WEIGHT MANAGEMENT (4 articles)
  // =========================================================================
  {
    slug: 'healthy-weight-management',
    title: 'Healthy Weight Management',
    category: 'Weight Management',
    readTime: '5 min read',
    summary: 'Core daily habits — balanced meals, sleep, movement, and patience — that support lasting results.',
    intro: 'Healthy weight management is less about short-term strict rules and more about repeatable routines you can maintain happily for years while feeling energetic and well-nourished.',
    sections: [
      {
        heading: 'Balancing nutrition, movement, and sleep',
        body: 'Sustainable weight management rests on four pillars: mostly whole, nutrient-dense meals with adequate protein and fiber; a modest calorie balance aligned with your goal; regular walking and strength movement; and 7–9 hours of quality sleep that helps regulate appetite hormones.',
      },
      {
        heading: 'Environment beats willpower',
        body: 'Keeping washed fruit, curd, roasted chana, or mixed nuts visible and easy to grab reduces reliance on willpower during busy, tiring days.',
      },
      {
        heading: 'Avoiding all-or-nothing thinking',
        body: 'Social meals, holidays, and occasional higher-calorie days are normal parts of life. Returning calmly to regular habits at the next meal matters vastly more than perfection.',
      },
    ],
    example: 'Swapping one sugary daily drink for water or unsweetened tea alongside a 20-minute evening walk creates steady progress with minimal daily friction.',
    practicalTips: [
      'Focus on adding beneficial foods (vegetables, legumes, fruit, water) before restricting favorites.',
      'Track a few simple weekly consistency habits instead of obsessing over every single gram.',
      'Consult a registered dietitian or physician if weight management involves medications or medical conditions.',
    ],
    faqs: [
      { q: 'Why do crash diets fail so often?', a: 'Severe restriction increases hunger hormones, fatigue, and muscle loss, making it very hard to sustain once the diet ends.' },
      { q: 'Does sleep really impact weight?', a: 'Yes — inadequate sleep elevates hunger signals, lowers energy for daily movement, and increases cravings for energy-dense foods.' },
    ],
    relatedCalculators: [
      { label: 'Weight Loss Planner', path: '/weight-loss-planner' },
      { label: 'Calorie Calculator', path: '/calorie-calculator' },
      { label: 'Daily Food Diary', path: '/food-diary' },
    ],
    relatedArticleSlugs: ['sustainable-weight-goals', 'understanding-weight-fluctuations', 'common-nutrition-myths'],
    references: [REFS.cdcHealthyWeight, REFS.niddkWeight, REFS.nhlbiWeight],
  },
  {
    slug: 'understanding-weight-fluctuations',
    title: 'Understanding Weight Fluctuations',
    category: 'Weight Management',
    readTime: '4 min read',
    summary: 'Why scale weight routinely swings 0.5–2 kg day to day — and how to read your true trend.',
    intro: 'Seeing the scale jump upward overnight after a normal meal can be frustrating. Almost always, short-term spikes come from water, sodium, digestion, or glycogen — not sudden body fat.',
    sections: [
      {
        heading: 'Normal reasons for daily swings',
        body: 'Common temporary drivers include higher-sodium restaurant meals (water retention), carbohydrate intake (glycogen binds ~3 g water per gram), intense workouts (temporary muscle inflammation), food volume still moving through digestion, constipation, stress, and menstrual cycle shifts.',
      },
      {
        heading: 'Reading weekly averages instead of single days',
        body: 'Weighing under consistent morning conditions and comparing the 7-day or 14-day average smooths out daily water noise so real fat-loss or maintenance direction becomes unmistakable.',
      },
      {
        heading: 'Pairing scale data with non-scale signals',
        body: 'Waist circumference, how clothing fits, daily stamina, workout strength, and sleep quality often show steady progress during temporary scale plateaus.',
      },
    ],
    example: 'Gaining 1 kg of actual body fat in a single day would require eating roughly 7,700 kcal above your maintenance burn — far more than a typical restaurant dinner.',
    practicalTips: [
      'If weighing daily feels stressful, weigh once weekly on the same morning or rely on waist measurements.',
      'Compare rolling averages across 2–4 weeks before changing your calorie target.',
      'Stay hydrated — paradoxically, adequate water helps flush excess sodium-related retention.',
    ],
    faqs: [
      { q: 'Why does weight drop quickly in week 1 of eating less?', a: 'Lower carb and sodium intake quickly releases stored glycogen and water alongside early fat loss.' },
      { q: 'Can sore muscles temporarily raise scale weight?', a: 'Yes — tissue repair after unfamiliar strength training retains fluid briefly.' },
    ],
    relatedCalculators: [
      { label: 'Weight Loss Planner', path: '/weight-loss-planner' },
      { label: 'Body Measurement Tracker', path: '/body-measurements' },
      { label: 'BMI Calculator', path: '/bmi-calculator' },
    ],
    relatedArticleSlugs: ['healthy-weight-management', 'understanding-body-measurements', 'carbohydrates-explained'],
    references: [REFS.niddkWeight, REFS.cdcHealthyWeight],
  },
  {
    slug: 'sustainable-weight-goals',
    title: 'Sustainable Weight Goals',
    category: 'Weight Management',
    readTime: '4 min read',
    summary: 'How to set realistic pacing, flexible milestones, and maintenance plans that last.',
    intro: 'Setting an overly aggressive deadline is one of the fastest ways to burn out. Realistic goals build momentum because they fit comfortably inside normal family, work, and social routines.',
    sections: [
      {
        heading: 'A realistic weekly pace',
        body: 'Public-health agencies such as the CDC and NHS generally highlight roughly 0.5–1 lb to 0.5–1 kg per week (or ~0.25–0.75 kg/week depending on starting size) as a steady, realistic pace for adults seeking weight loss.',
      },
      {
        heading: 'Process goals vs outcome goals',
        body: 'Outcome goals describe a number ("lose 6 kg"). Process goals describe actions you fully control today ("walk 25 minutes", "include vegetables at lunch", "sleep by 11 pm"). Focusing primarily on process goals drives better long-term follow-through.',
      },
      {
        heading: 'Planning the maintenance phase',
        body: 'Reaching a target is not a finish line back to old habits. Practicing maintenance weeks at your new estimated TDEE teaches you how to sustain results comfortably without ongoing restriction.',
      },
    ],
    example: 'Choosing a steady 0.35–0.5 kg/week pace turns a 5 kg goal into a calm 10–14 week process instead of a draining crash month.',
    practicalTips: [
      'Celebrate milestones in 5% increments — even modest sustained loss benefits blood pressure and glucose.',
      'Re-evaluate targets if life stress spikes; holding steady at maintenance is still success.',
      'Use the Weight Loss Planner to test realistic timelines without dipping below safety minimums.',
    ],
    faqs: [
      { q: 'Are maintenance breaks helpful?', a: 'Yes — pausing briefly at estimated maintenance calories can ease diet fatigue and practice long-term habits.' },
      { q: 'How should I adjust if progress stalls for 3+ weeks?', a: 'Check consistency of portions, cooking oils, liquid calories, and daily steps before making a modest ~100–150 kcal adjustment.' },
    ],
    relatedCalculators: [
      { label: 'Weight Loss Planner', path: '/weight-loss-planner' },
      { label: 'Calorie Calculator', path: '/calorie-calculator' },
      { label: 'TDEE Calculator', path: '/tdee-calculator' },
    ],
    relatedArticleSlugs: ['healthy-weight-management', 'calorie-deficit-explained', 'healthy-weight-range'],
    references: [REFS.cdcHealthyWeight, REFS.nhsHealthyWeight, REFS.nhlbiWeight],
  },
  {
    slug: 'common-nutrition-myths',
    title: 'Common Nutrition Myths',
    category: 'Weight Management',
    readTime: '5 min read',
    summary: 'Fact-checking everyday diet myths about late-night eating, detoxes, carbs, and spot fat loss.',
    intro: 'Nutrition headlines frequently oversimplify complex biology into viral rules. Here is what mainstream evidence says about several persistent myths.',
    sections: [
      {
        heading: 'Myth 1: Eating after 8 pm automatically causes fat gain',
        body: 'Total energy balance and overall food quality across 24 hours matter far more than the exact clock hour. Late-night meals often coincide with weight gain only when they consist of extra snacking on top of full daytime meals.',
      },
      {
        heading: 'Myth 2: Detox juices cleanse toxins from the body',
        body: 'Your liver, kidneys, lungs, and digestive tract continuously filter metabolic waste. Juice cleanses typically supply low protein and fiber while lacking strong clinical evidence for "detoxifying" healthy organs.',
      },
      {
        heading: 'Myth 3: You can spot-reduce belly fat with crunches',
        body: 'Core exercises strengthen abdominal muscles, which improves posture and stability, yet the body draws fat stores broadly based on genetics and hormones — not exclusively from the muscle being exercised.',
      },
      {
        heading: 'Myth 4: Carbs or fats alone make you gain weight',
        body: 'Neither whole-food carbohydrates nor healthy unsaturated fats cause fat gain independently. Sustained energy surplus combined with low diet quality drives long-term gain.',
      },
    ],
    example: 'Doing 100 crunches strengthens core endurance, whereas reducing central waist fat comes gradually from balanced overall nutrition, regular aerobic movement, sleep, and patience.',
    practicalTips: [
      'Be skeptical of any diet promising rapid effortless loss, secret foods, or elimination of entire healthy food groups.',
      'Cross-check nutrition claims against established public-health organizations like WHO, NHS, CDC, or NIH.',
      'Favor boring, sustainable fundamentals: whole foods, protein, fiber, movement, and sleep.',
    ],
    faqs: [
      { q: 'Does lemon water burn body fat?', a: 'No — lemon water is a refreshing low-calorie drink that helps hydration, but it has no special fat-burning effect.' },
      { q: 'Are "fat-free" packaged snacks always healthier?', a: 'Not necessarily — many remove fat while adding extra sugar, salt, and refined starch.' },
    ],
    relatedCalculators: [
      { label: 'Calorie Calculator', path: '/calorie-calculator' },
      { label: 'Macro Calculator', path: '/macro-calculator' },
      { label: 'Food Database', path: '/food-calorie-calculator' },
    ],
    relatedArticleSlugs: ['understanding-metabolism', 'healthy-weight-management', 'carbohydrates-explained'],
    references: [REFS.whoHealthyDiet, REFS.nhsEatWell, REFS.niddkWeight],
  },
];
