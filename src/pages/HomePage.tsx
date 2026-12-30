import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, ChevronDown, Lock, Scale, ShieldCheck, Utensils } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CALCULATORS } from '../data/calculators';
import { ARTICLES } from '../data/articles';
import {
  ACTIVITY_LEVELS,
  calcBmi,
  calcBmrMifflin,
  calcTdee,
  classifyBmi,
  ftInToCm,
  lbsToKg,
} from '../utils/formulas';
import { Button, Card, Input, PageSeo, SafeImage, SegmentedToggle, Select } from '../components/ui/Primitives';
import { SITE_IMAGES } from '../utils/images';
import type { ActivityLevel, Sex, UnitSystem } from '../types';

const SAMPLE_WEIGHT_TREND = [
  { week: 'Wk 1', kg: 74.2 },
  { week: 'Wk 2', kg: 73.8 },
  { week: 'Wk 3', kg: 73.4 },
  { week: 'Wk 4', kg: 73.1 },
  { week: 'Wk 5', kg: 72.5 },
  { week: 'Wk 6', kg: 72.1 },
];

const HOME_FAQS = [
  {
    q: 'Are NutriCalc tools free without creating an account?',
    a: 'Yes. All calculators, the food database, daily food diary, fitness tracker, analytics charts, and PDF/CSV exports run directly in your browser with no login or paid API key required.',
  },
  {
    q: 'Where is my personal health data stored?',
    a: 'Everything you log stays strictly in your browser using localStorage. Clearing your browser site data will remove your saved logs, so export a CSV or PDF copy from individual tool pages whenever you like.',
  },
  {
    q: 'Which calorie formula should I start with?',
    a: 'NutriCalc defaults to Mifflin-St Jeor, widely recommended for most adults. On the full Calorie Calculator page you can compare it side-by-side with Revised Harris-Benedict and Katch-McArdle.',
  },
  {
    q: 'Can NutriCalc replace a doctor or registered dietitian?',
    a: 'No. Calculations are educational estimates based on published equations and public nutrition averages. Please consult a qualified clinician for medical conditions, pregnancy, or youth nutrition.',
  },
];

export function HomePage() {
  const [unit, setUnit] = useState<UnitSystem>('metric');
  const [age, setAge] = useState('29');
  const [sex, setSex] = useState<Sex>('male');
  const [cm, setCm] = useState('175');
  const [ft, setFt] = useState('5');
  const [inch, setInch] = useState('9');
  const [kg, setKg] = useState('72');
  const [lbs, setLbs] = useState('159');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const quickResult = useMemo(() => {
    const a = Math.max(10, Math.min(100, Number(age) || 29));
    const hCm = unit === 'metric' ? Number(cm) || 175 : ftInToCm(Number(ft) || 5, Number(inch) || 9);
    const wKg = unit === 'metric' ? Number(kg) || 72 : lbsToKg(Number(lbs) || 159);
    const bmr = calcBmrMifflin(wKg, hCm, a, sex);
    const tdee = calcTdee(bmr, activity);
    const bmi = calcBmi(wKg, hCm);
    const bmiCat = classifyBmi(bmi);
    const isMinor = a < 18;
    const minSafe = sex === 'male' ? 1500 : 1200;
    const mildLoss = isMinor ? tdee : Math.max(minSafe, tdee - 300);
    return { bmr: Math.round(bmr), tdee: Math.round(tdee), mildLoss: Math.round(mildLoss), bmi: bmi.toFixed(1), bmiLabel: bmiCat.label, isMinor };
  }, [unit, age, sex, cm, ft, inch, kg, lbs, activity]);

  const popularCalcs = CALCULATORS.filter((c) => c.featured);

  return (
    <div>
      <PageSeo
        title="NutriCalc – Health & Nutrition Calculators"
        description="NutriCalc provides free health, calorie, nutrition and fitness calculators to help you make informed wellness decisions."
        exactTitle
      />

      {/* Section 1: Hero */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Understand Your Body. Transform Your Health.
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#0F172A] dark:text-white leading-[1.08]">
                Your Health Journey Starts With Understanding.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Calculate your daily calorie needs, understand your body, track nutrition and make smarter health decisions with powerful free tools.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/calorie-calculator"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  Calculate My Calories
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/calculators"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/70 rounded-lg transition-colors whitespace-nowrap"
                >
                  Explore All Tools
                </Link>
              </div>
              <div className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{CALCULATORS.length} free calculators</span>
                <span aria-hidden="true">·</span>
                <span>Indian &amp; global food database</span>
                <span aria-hidden="true">·</span>
                <span>No account required</span>
              </div>
            </div>

            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[320px] lg:min-h-[420px]">
              <SafeImage
                src={SITE_IMAGES.heroNutrition.src}
                alt={SITE_IMAGES.heroNutrition.alt}
                loading="eager"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-6">
                <div className="w-full grid grid-cols-3 gap-4 text-white border-t border-white/25 pt-4">
                  <div>
                    <p className="text-[11px] text-slate-300">Sample Target</p>
                    <p className="text-xl font-bold font-mono tabular-nums">2,140 kcal</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-300">Protein Split</p>
                    <p className="text-xl font-bold font-mono tabular-nums">134 g</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-300">Illustrative Data</p>
                    <p className="text-xl font-bold font-mono tabular-nums">30 g fiber</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Quick Calorie Calculator */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">Quick Calorie Estimator</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Instant Mifflin-St Jeor estimate — compare all 3 equations on the full page.
                  </p>
                </div>
                <SegmentedToggle
                  value={unit}
                  onChange={setUnit}
                  options={[
                    { value: 'metric', label: 'Metric' },
                    { value: 'imperial', label: 'Imperial' },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Age" type="number" min={10} max={100} value={age} onChange={(e) => setAge(e.target.value)} suffix="yrs" />
                <div className="space-y-1.5">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Sex (for equation)</span>
                  <SegmentedToggle
                    value={sex}
                    onChange={setSex}
                    className="w-full grid grid-cols-2"
                    options={[
                      { value: 'male', label: 'Male' },
                      { value: 'female', label: 'Female' },
                    ]}
                  />
                </div>
                {unit === 'metric' ? (
                  <>
                    <Input label="Height" type="number" value={cm} onChange={(e) => setCm(e.target.value)} suffix="cm" />
                    <Input label="Weight" type="number" value={kg} onChange={(e) => setKg(e.target.value)} suffix="kg" />
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <Input label="Feet" type="number" value={ft} onChange={(e) => setFt(e.target.value)} suffix="ft" />
                      <Input label="Inches" type="number" value={inch} onChange={(e) => setInch(e.target.value)} suffix="in" />
                    </div>
                    <Input label="Weight" type="number" value={lbs} onChange={(e) => setLbs(e.target.value)} suffix="lb" />
                  </>
                )}
                <div className="sm:col-span-2">
                  <Select label="Activity level" value={activity} onChange={(e) => setActivity(e.target.value as ActivityLevel)}>
                    {ACTIVITY_LEVELS.map((lvl) => (
                      <option key={lvl.id} value={lvl.id}>
                        {lvl.label} — {lvl.description}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card className="bg-[#0F172A] dark:bg-[#111A2E] text-white border-slate-800 space-y-6">
              <div>
                <p className="text-xs text-slate-400">Estimated Maintenance (TDEE)</p>
                <p className="mt-1 text-4xl font-bold font-mono tabular-nums text-emerald-400">
                  {quickResult.tdee.toLocaleString()} <span className="text-base font-normal text-slate-300">kcal/day</span>
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                <div>
                  <p className="text-xs text-slate-400">Resting BMR</p>
                  <p className="text-xl font-semibold font-mono tabular-nums mt-0.5">{quickResult.bmr.toLocaleString()} kcal</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Mild Deficit Est.</p>
                  <p className="text-xl font-semibold font-mono tabular-nums mt-0.5">
                    {quickResult.isMinor ? 'Not applied' : `${quickResult.mildLoss.toLocaleString()} kcal`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">BMI Screening</p>
                  <p className="text-xl font-semibold font-mono tabular-nums mt-0.5">{quickResult.bmi}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Reference Band</p>
                  <p className="text-sm font-medium mt-1.5 text-slate-200">{quickResult.bmiLabel}</p>
                </div>
              </div>
              <Link
                to="/calorie-calculator"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                Open Full Calorie Calculator
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Section 3: Popular Calculators */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Popular Calculators
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Start with our most used evidence-based tools.
            </p>
          </div>
          <Link to="/calculators" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap">
            View all {CALCULATORS.length}
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularCalcs.map((calc) => (
            <Link
              key={calc.id}
              to={calc.path}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5 hover:border-emerald-500/60 transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{calc.category}</p>
                <h3 className="mt-1.5 text-base font-semibold text-[#0F172A] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                  {calc.name}
                </h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {calc.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Open tool <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 4: Explore by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white mb-8">
          Explore by Category
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { title: 'Health & Body Metrics', desc: 'BMI, Ideal Weight, US Navy Body Fat, Lean Mass, WHtR, WHR, BSA, and FFMI.', to: '/calculators?cat=Body%20Metrics', icon: Scale },
            { title: 'Nutrition & Food Diary', desc: 'Macro calculators, Indian & global food database, serving converter, and daily diary.', to: '/food-calorie-calculator', icon: Utensils },
            { title: 'Fitness & Exercise', desc: 'MET-based calorie expenditure, workout history, and weekly activity duration charts.', to: '/fitness', icon: Calculator },
            { title: 'Weight Management', desc: 'Goal timeline planner, deficit/surplus targets, weight log, and trend analysis.', to: '/weight-loss-planner', icon: ShieldCheck },
          ].map((cat) => (
            <Link
              key={cat.title}
              to={cat.to}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-6 hover:border-emerald-500/60 transition-colors"
            >
              <cat.icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-3" />
              <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">{cat.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Sections 5, 6, 7: Illustrative Preview (Nutrition + Weight Chart) */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0D1426] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Illustrative Preview — Sample Figures Shown Below</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                Nutrition Tracking &amp; Progress Analytics
              </h2>
            </div>
            <Link to="/food-diary" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap">
              Open Your Food Diary
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <Card className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Illustrative Daily Macro Snapshot</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-1">
                  1,680 / 2,140 kcal
                </p>
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Protein', val: '104 / 134 g', pct: 78, bar: 'bg-emerald-600' },
                  { label: 'Carbohydrates', val: '198 / 241 g', pct: 82, bar: 'bg-sky-600' },
                  { label: 'Fat', val: '52 / 71 g', pct: 73, bar: 'bg-amber-500' },
                  { label: 'Dietary Fiber', val: '24 / 30 g', pct: 80, bar: 'bg-teal-600' },
                ].map((m) => (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{m.label}</span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{m.val}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${m.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your live food diary displays only your own saved entries — never sample figures.
              </p>
            </Card>

            <Card className="lg:col-span-7 flex flex-col">
              <div className="mb-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Illustrative Example — Weight Trend Chart</p>
                <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mt-0.5">6-Week Progress Visualization</h3>
              </div>
              <div className="h-60 w-full mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={SAMPLE_WEIGHT_TREND} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="homeSampleGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis domain={[71, 75]} stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        borderColor: '#1E293B',
                        borderRadius: '8px',
                        color: '#F8FAFC',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="kg" name="Weight (kg)" stroke="#059669" strokeWidth={2.5} fill="url(#homeSampleGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Section 8: Why NutriCalc */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white mb-10">
          Why NutriCalc?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-slate-200 dark:border-slate-800 pt-8">
          {[
            { num: '01.', title: 'Transparent Equations', body: 'Every calculator cites its scientific formula (Mifflin-St Jeor, Harris-Benedict, Katch-McArdle, US Navy, Devine, MET) alongside clear limitations.' },
            { num: '02.', title: 'Private by Default', body: 'No mandatory sign-up and no external tracking database. Your food logs, weight history, and custom recipes live strictly in your browser.' },
            { num: '03.', title: 'Indian & Global Foods', body: 'Search South Indian, North Indian, and international foods with transparent estimated-value labels and one-click diary logging.' },
            { num: '04.', title: 'Free Export & Reports', body: 'Download clean PDF summaries, CSV spreadsheets, or full JSON backups at zero cost whenever you want to review or archive your data.' },
          ].map((item) => (
            <div key={item.num} className="space-y-2.5">
              <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">{item.num}</p>
              <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 9: Educational Articles + Imagery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Learn the Science Behind Your Numbers
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Plain-language guides covering energy balance, macros, Indian &amp; global meals, and sustainable fitness.
            </p>
          </div>
          <Link to="/health-knowledge-center" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap">
            All {ARTICLES.length} articles
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Link
            to="/food-diary"
            className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] flex flex-col sm:flex-row"
          >
            <div className="sm:w-48 h-44 sm:h-auto shrink-0 overflow-hidden">
              <SafeImage
                src="/src/assets/images/meal_prep_indian_global_1798615688630.jpg"
                alt="Balanced Indian meal prep bowls with dal, rice, roti, paneer, and spinach"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-center space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">Food Diary · Indian &amp; Global Foods</p>
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">Log Meals &amp; Track Daily Macros</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Record South Indian, North Indian, and international dishes with instant calorie and macro progress.
              </p>
            </div>
          </Link>

          <Link
            to="/fitness"
            className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] flex flex-col sm:flex-row"
          >
            <div className="sm:w-48 h-44 sm:h-auto shrink-0 overflow-hidden">
              <SafeImage
                src="/src/assets/images/fitness_morning_run_1798615689395.jpg"
                alt="Runner jogging along a tree-lined waterfront path at morning blue hour"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-center space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">Fitness &amp; Exercise · MET Estimates</p>
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">Track Workouts &amp; Weekly Minutes</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Log walking, running, yoga, strength training, and sports with realistic expenditure ranges.
              </p>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ARTICLES.slice(0, 3).map((art, idx) => {
            const cardImg = [
              SITE_IMAGES.caloriesMetabolism,
              SITE_IMAGES.bodyHealthMeasurement,
              SITE_IMAGES.vitaminsMineralsProduce,
            ][idx];
            return (
              <Link
                key={art.slug}
                to={`/health-knowledge-center/${art.slug}`}
                className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] hover:border-emerald-500/60 transition-colors flex flex-col"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <SafeImage
                    src={cardImg.src}
                    alt={cardImg.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {art.category} · {art.readTime}
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-[#0F172A] dark:text-white">{art.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{art.summary}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section 10: FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white mb-6 text-center">
          Frequently Asked Questions
        </h2>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] divide-y divide-slate-200 dark:divide-slate-800">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-white">{item.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Privacy Note / CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-2xl bg-[#0F172A] dark:bg-[#111A2E] border border-slate-800 p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
              <Lock className="w-3.5 h-3.5" /> Local-first privacy — zero account required
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Ready to map out your daily numbers?</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Run the complete Calorie Calculator, compare all three equations, and save your target directly to your NutriCalc profile.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/calorie-calculator"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap"
            >
              Calculate My Calories
            </Link>
            <Link
              to="/health-knowledge-center"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg border border-slate-700 text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Health Knowledge Center
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
