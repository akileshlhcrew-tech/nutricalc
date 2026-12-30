# NutriCalc

**Understand Your Body. Transform Your Health.**

NutriCalc is a free, privacy-first health, calorie, nutrition, and fitness calculator platform built with React, TypeScript, Vite, Tailwind CSS, and Recharts. Personal logs stay locally in your browser via `localStorage` — no account, no mandatory backend, and no paid API key required.

Developer: **Akilesh S**, Data Analyst

## Included Features

- **Primary Calorie Calculator** comparing Mifflin-St Jeor, Revised Harris-Benedict, and Katch-McArdle formulas with safety minimums and weekly energy projections (including deficit/surplus options).
- **Body Metrics & Health Calculators** (15 tools): BMI (includes healthy weight range), BMR, TDEE (includes BMR/TEF/Activity breakdown), Ideal Weight (Devine, Robinson, Miller, Hamwi), US Navy Body Fat, Lean Body Mass, Waist-to-Height Ratio, Waist-to-Hip Ratio, Body Surface Area, Weight & Height Converters, Age Calculator, FFMI, Resting Heart Rate guide, and Body Measurement Tracker.
- **Nutrition & Activity Calculators** (10 tools): Macro (Protein/Carbs/Fat splits), Protein, Fiber, Water Intake, Food Energy Converter, Exercise Calorie, Meal Calorie, Nutrition Label, Serving Size, and Recipe Nutrition calculators.
- **Offline Food Calorie Database** with South Indian, North Indian, and international foods, custom food creation, comparison, and diary logging.
- **Daily Food Diary** with live calorie ring, macro progress bars, saved meal presets, and CSV/PDF export.
- **Fitness & Exercise Tracker** with MET-based calorie expenditure estimates, workout log, weekly activity breakdown, and Recharts charts.
- **Weight Management Planner** with real weigh-in tracking and timeline estimates.
- **Health Knowledge Center** with 24 original educational articles across 5 categories (`Calorie & Metabolism`, `Body & Health`, `Nutrition`, `Fitness & Exercise`, `Weight Management`), search, category filters, FAQs, related calculators, related articles, and public-health reference links (WHO, NHS, CDC, NIH).
- **PDF & CSV Exports** powered by `jsPDF` and `PapaParse`, plus Light & Dark Mode and global search (`Ctrl+K`).

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Output directory: `dist`.

## Deploying on Vercel Hobby

1. Push this repository to GitHub (never commit `.env` files).
2. Import the repository into Vercel.
3. Framework preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`.
4. `vercel.json` is included so client-side routes work on page refresh.

*Health Disclaimer: NutriCalc provides educational health and fitness information. It is not a substitute for professional medical advice, diagnosis, or treatment.*
