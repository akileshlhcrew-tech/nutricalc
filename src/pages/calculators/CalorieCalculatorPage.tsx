import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ACTIVITY_LEVELS,
  calcBmrHarrisBenedict,
  calcBmrKatchMcArdle,
  calcBmrMifflin,
  calcTdee,
  cmToFtIn,
  evaluateCalorieSafety,
  ftInToCm,
  KCAL_PER_KG_FAT_APPROX,
  kgToLbs,
  lbsToKg,
  round,
} from '../../utils/formulas';
import { exportReportPdf, exportToCsv } from '../../utils/exports';
import { Button, Card, Input, SafetyNotice, SegmentedToggle, Select } from '../../components/ui/Primitives';
import { CalculatorShell } from '../../components/calculators/CalculatorShell';
import type { ActivityLevel, BmrFormula, CalorieGoal, Sex, UnitSystem } from '../../types';

const GOALS: Array<{ id: CalorieGoal; label: string; deltaKcal: number; paceKgPerWk: number }> = [
  { id: 'loss_mild', label: 'Mild weight loss (~0.25 kg/wk)', deltaKcal: -275, paceKgPerWk: -0.25 },
  { id: 'loss_moderate', label: 'Moderate weight loss (~0.5 kg/wk)', deltaKcal: -550, paceKgPerWk: -0.5 },
  { id: 'loss_aggressive', label: 'Faster loss (~0.75 kg/wk — caution)', deltaKcal: -825, paceKgPerWk: -0.75 },
  { id: 'maintain', label: 'Maintain current weight', deltaKcal: 0, paceKgPerWk: 0 },
  { id: 'gain_mild', label: 'Mild weight gain (~0.25 kg/wk)', deltaKcal: 275, paceKgPerWk: 0.25 },
  { id: 'gain_moderate', label: 'Moderate weight gain (~0.5 kg/wk)', deltaKcal: 550, paceKgPerWk: 0.5 },
];

export function CalorieCalculatorPage() {
  const { profile, updateProfile, showToast } = useApp();
  const [unit, setUnit] = useState<UnitSystem>(profile.unitSystem);
  const [age, setAge] = useState(String(profile.age));
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [cm, setCm] = useState(String(Math.round(profile.heightCm)));
  const initialFtIn = cmToFtIn(profile.heightCm);
  const [ft, setFt] = useState(String(initialFtIn.feet));
  const [inch, setInch] = useState(String(Math.round(initialFtIn.inches)));
  const [kg, setKg] = useState(String(round(profile.weightKg, 1)));
  const [lbs, setLbs] = useState(String(round(kgToLbs(profile.weightKg), 1)));
  const [activity, setActivity] = useState<ActivityLevel>(profile.activityLevel);
  const [formula, setFormula] = useState<BmrFormula>(profile.preferredFormula);
  const [bodyFatPct, setBodyFatPct] = useState(profile.bodyFatPct ? String(profile.bodyFatPct) : '18');
  const [goal, setGoal] = useState<CalorieGoal>('loss_mild');

  const computed = useMemo(() => {
    const ageNum = Number(age);
    const heightCm = unit === 'metric' ? Number(cm) : ftInToCm(Number(ft), Number(inch));
    const weightKg = unit === 'metric' ? Number(kg) : lbsToKg(Number(lbs));
    const bf = Number(bodyFatPct);

    const valid =
      Number.isFinite(ageNum) && ageNum >= 10 && ageNum <= 105 &&
      Number.isFinite(heightCm) && heightCm >= 100 && heightCm <= 250 &&
      Number.isFinite(weightKg) && weightKg >= 25 && weightKg <= 320;

    if (!valid) return null;

    const bmrMifflin = calcBmrMifflin(weightKg, heightCm, ageNum, sex);
    const bmrHarris = calcBmrHarrisBenedict(weightKg, heightCm, ageNum, sex);
    const hasBf = Number.isFinite(bf) && bf >= 4 && bf <= 65;
    const bmrKatch = hasBf ? calcBmrKatchMcArdle(weightKg, bf) : null;

    const activeBmr =
      formula === 'harris'
        ? bmrHarris
        : formula === 'katch' && bmrKatch !== null
        ? bmrKatch
        : bmrMifflin;

    const tdee = calcTdee(activeBmr, activity);
    const selectedGoal = GOALS.find((g) => g.id === goal) ?? GOALS[3];

    const rawTarget = ageNum < 18 && selectedGoal.deltaKcal < 0 ? tdee : tdee + selectedGoal.deltaKcal;
    const safety = evaluateCalorieSafety(rawTarget, ageNum, sex);
    const finalTarget = safety.adjustedKcal;
    const dailyDelta = finalTarget - Math.round(tdee);
    const weeklyBalance = dailyDelta * 7;
    const estWeeklyChangeKg = weeklyBalance / KCAL_PER_KG_FAT_APPROX;

    const comparisonData = [
      { name: 'Mifflin-St Jeor', bmr: Math.round(bmrMifflin), tdee: Math.round(calcTdee(bmrMifflin, activity)) },
      { name: 'Harris-Benedict', bmr: Math.round(bmrHarris), tdee: Math.round(calcTdee(bmrHarris, activity)) },
      ...(bmrKatch !== null
        ? [{ name: 'Katch-McArdle', bmr: Math.round(bmrKatch), tdee: Math.round(calcTdee(bmrKatch, activity)) }]
        : []),
    ];

    const projections = GOALS.map((g) => {
      const candidate = ageNum < 18 && g.deltaKcal < 0 ? tdee : tdee + g.deltaKcal;
      const evalSafety = evaluateCalorieSafety(candidate, ageNum, sex);
      return {
        ...g,
        calories: evalSafety.adjustedKcal,
        adjusted: evalSafety.belowMinimum || (ageNum < 18 && g.deltaKcal < 0),
        delta: evalSafety.adjustedKcal - Math.round(tdee),
      };
    });

    return {
      ageNum,
      heightCm,
      weightKg,
      bf: hasBf ? bf : undefined,
      activeBmr: Math.round(activeBmr),
      bmrMifflin: Math.round(bmrMifflin),
      bmrHarris: Math.round(bmrHarris),
      bmrKatch: bmrKatch !== null ? Math.round(bmrKatch) : null,
      tdee: Math.round(tdee),
      finalTarget,
      rangeLow: Math.max(safety.safeFloorKcal, finalTarget - 75),
      rangeHigh: finalTarget + 75,
      dailyDelta,
      weeklyBalance,
      estWeeklyChangeKg,
      safety,
      comparisonData,
      projections,
    };
  }, [unit, age, sex, cm, ft, inch, kg, lbs, activity, formula, bodyFatPct, goal]);

  const handleApplyToProfile = () => {
    if (!computed) return;
    updateProfile({
      age: computed.ageNum,
      sex,
      heightCm: computed.heightCm,
      weightKg: computed.weightKg,
      bodyFatPct: computed.bf,
      activityLevel: activity,
      unitSystem: unit,
      preferredFormula: formula,
      dailyCalorieTarget: computed.finalTarget,
    });
    showToast(`Saved ${computed.finalTarget.toLocaleString()} kcal/day as your daily target.`);
  };

  const handlePdf = () => {
    if (!computed) return;
    exportReportPdf({
      title: 'Daily Calorie Report',
      subtitle: `Formula: ${formula === 'mifflin' ? 'Mifflin-St Jeor' : formula === 'harris' ? 'Revised Harris-Benedict' : 'Katch-McArdle'}`,
      filename: 'nutricalc-calorie-report.pdf',
      inputs: [
        { label: 'Age', value: `${computed.ageNum} years` },
        { label: 'Sex (equation)', value: sex === 'male' ? 'Male' : 'Female' },
        { label: 'Height', value: `${round(computed.heightCm, 1)} cm` },
        { label: 'Weight', value: `${round(computed.weightKg, 1)} kg (${round(kgToLbs(computed.weightKg), 1)} lb)` },
        { label: 'Activity Level', value: ACTIVITY_LEVELS.find((a) => a.id === activity)?.label ?? activity },
      ],
      results: [
        { label: 'Recommended Daily Target', value: `${computed.finalTarget.toLocaleString()} kcal/day`, note: `Adaptive range: ${computed.rangeLow.toLocaleString()} – ${computed.rangeHigh.toLocaleString()} kcal/day` },
        { label: 'Basal Metabolic Rate (BMR)', value: `${computed.activeBmr.toLocaleString()} kcal/day` },
        { label: 'Maintenance Calories (TDEE)', value: `${computed.tdee.toLocaleString()} kcal/day` },
        { label: 'Weekly Energy Balance', value: `${computed.weeklyBalance > 0 ? '+' : ''}${computed.weeklyBalance.toLocaleString()} kcal/week` },
        { label: 'Estimated Weekly Change', value: `${computed.estWeeklyChangeKg > 0 ? '+' : ''}${round(computed.estWeeklyChangeKg, 2)} kg/week`, note: 'Approximate estimate assuming ~7,700 kcal per kg body tissue change.' },
      ],
      formulaNote:
        'Mifflin-St Jeor: Male = 10W + 6.25H − 5A + 5; Female = 10W + 6.25H − 5A − 161. Revised Harris-Benedict (1984): Male = 88.362 + 13.397W + 4.799H − 5.677A; Female = 447.593 + 9.247W + 3.098H − 4.330A. Katch-McArdle: 370 + 21.6 × LBM.',
    });
  };

  const handleCsv = () => {
    if (!computed) return;
    exportToCsv(
      'nutricalc-calorie-projections.csv',
      computed.projections.map((p) => ({
        Goal: p.label,
        DailyCalories: p.calories,
        DailyDeltaFromTDEE: p.delta,
        WeeklyEnergyBalance: p.delta * 7,
        SafetyAdjusted: p.adjusted ? 'Yes' : 'No',
      }))
    );
    showToast('Downloaded calorie projections CSV.');
  };

  return (
    <CalculatorShell
      calculatorId="calorie"
      title="Calorie Calculator"
      subtitle="Estimate Basal Metabolic Rate (BMR), maintenance energy (TDEE), and safe daily calorie targets comparing three established equations."
      seoDescription="Advanced free calorie calculator comparing Mifflin-St Jeor, Revised Harris-Benedict, and Katch-McArdle equations with safety floors and weekly projections."
      formulaTitle="BMR & TDEE Equations"
      formulaText="Mifflin-St Jeor: 10×W(kg) + 6.25×H(cm) − 5×A + s (s = +5 male, −161 female)  |  TDEE = BMR × Activity Multiplier"
      explanation="BMR estimates resting energy expenditure. Multiplying BMR by an activity factor yields Total Daily Energy Expenditure (TDEE). NutriCalc also calculates Revised Harris-Benedict (1984) and Katch-McArdle (when body-fat percentage is supplied) so you can inspect how closely they agree."
      example="A 29-year-old male (175 cm, 72 kg, moderately active 1.55×) has a Mifflin-St Jeor BMR of 1,674 kcal and maintenance TDEE of ~2,594 kcal. A mild deficit target (~275 kcal/day) sets daily intake near 2,319 kcal."
      limitations="All equations estimate population averages — individual energy expenditure varies with genetics, lean mass, sleep, medications, and thyroid status. Adult weight-loss calculations are not applied to users under 18. If pregnant, breastfeeding, or managing a medical condition, consult a licensed clinician."
      faqs={[
        { q: 'Why does Katch-McArdle require body fat percentage?', a: 'Katch-McArdle calculates BMR purely from lean body mass: weight × (1 − body fat %). That makes it useful when you know an approximate body-fat reading.' },
        { q: 'Why was my calorie target raised automatically?', a: 'NutriCalc applies conservative safety floors (1,500 kcal/day adult males; 1,200 kcal/day adult females) to avoid extreme, unsupervised restriction.' },
        { q: 'How often should I recalculate?', a: 'Recalculate after roughly every 4–5 kg of weight change, or if your weekly exercise routine changes substantially.' },
      ]}
      relatedIds={['bmr', 'tdee', 'macro', 'bmi', 'protein']}
      onExportPdf={handlePdf}
      onExportCsv={handleCsv}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Inputs */}
        <Card className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Your Measurements</h2>
            <SegmentedToggle
              value={unit}
              onChange={(next) => {
                if (next === unit) return;
                if (next === 'imperial') {
                  const { feet, inches } = cmToFtIn(Number(cm) || 175);
                  setFt(String(feet));
                  setInch(String(Math.round(inches)));
                  setLbs(String(round(kgToLbs(Number(kg) || 72), 1)));
                } else {
                  setCm(String(Math.round(ftInToCm(Number(ft) || 5, Number(inch) || 9))));
                  setKg(String(round(lbsToKg(Number(lbs) || 159), 1)));
                }
                setUnit(next);
              }}
              options={[
                { value: 'metric', label: 'Metric' },
                { value: 'imperial', label: 'Imperial' },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Age" type="number" min={10} max={105} value={age} onChange={(e) => setAge(e.target.value)} suffix="yrs" />
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Sex</span>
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
          </div>

          {unit === 'metric' ? (
            <div className="grid grid-cols-2 gap-4">
              <Input label="Height" type="number" value={cm} onChange={(e) => setCm(e.target.value)} suffix="cm" />
              <Input label="Weight" type="number" step="0.1" value={kg} onChange={(e) => setKg(e.target.value)} suffix="kg" />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <Input label="Feet" type="number" value={ft} onChange={(e) => setFt(e.target.value)} suffix="ft" />
              <Input label="Inches" type="number" value={inch} onChange={(e) => setInch(e.target.value)} suffix="in" />
              <Input label="Weight" type="number" step="0.5" value={lbs} onChange={(e) => setLbs(e.target.value)} suffix="lb" />
            </div>
          )}

          <Select label="Activity level" value={activity} onChange={(e) => setActivity(e.target.value as ActivityLevel)}>
            {ACTIVITY_LEVELS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label} (×{a.multiplier}) — {a.description}
              </option>
            ))}
          </Select>

          <Select label="Goal & weekly pace" value={goal} onChange={(e) => setGoal(e.target.value as CalorieGoal)}>
            {GOALS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </Select>

          <Select label="BMR formula" value={formula} onChange={(e) => setFormula(e.target.value as BmrFormula)}>
            <option value="mifflin">Mifflin-St Jeor (Recommended default)</option>
            <option value="harris">Revised Harris-Benedict (1984)</option>
            <option value="katch">Katch-McArdle (Requires body-fat %)</option>
          </Select>

          {formula === 'katch' && (
            <Input
              label="Body fat percentage"
              type="number"
              step="0.5"
              min={4}
              max={65}
              value={bodyFatPct}
              onChange={(e) => setBodyFatPct(e.target.value)}
              suffix="%"
              helper="Don't know it? Estimate it in the Body Fat Calculator."
            />
          )}

          <Button onClick={handleApplyToProfile} className="w-full" disabled={!computed}>
            <Check className="w-4 h-4" /> Set as My Daily Target
          </Button>
        </Card>

        {/* Results */}
        <div className="lg:col-span-7 space-y-6">
          {!computed ? (
            <SafetyNotice type="warning" title="Check your input values">
              Please enter a valid age (10–105), height (100–250 cm), and weight (25–320 kg) to calculate estimates.
            </SafetyNotice>
          ) : (
            <>
              {computed.safety.warnings.map((w, i) => (
                <SafetyNotice key={i} type="warning" title="Safety Adjustment Applied">
                  {w}
                </SafetyNotice>
              ))}

              <Card className="bg-[#0F172A] dark:bg-[#111A2E] text-white border-slate-800">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="sm:col-span-2">
                    <p className="text-xs text-slate-400">Recommended Daily Calorie Target</p>
                    <p className="mt-1 text-4xl sm:text-5xl font-bold font-mono tabular-nums text-emerald-400">
                      {computed.finalTarget.toLocaleString()}
                      <span className="text-base font-normal text-slate-300 ml-2">kcal/day</span>
                    </p>
                    <p className="mt-2 text-xs text-slate-300 font-mono tabular-nums">
                      Flexible range: {computed.rangeLow.toLocaleString()} – {computed.rangeHigh.toLocaleString()} kcal/day
                    </p>
                  </div>
                  <div className="sm:border-l sm:border-slate-800 sm:pl-6 flex flex-col justify-center space-y-3">
                    <div>
                      <p className="text-xs text-slate-400">Daily {computed.dailyDelta <= 0 ? 'Deficit' : 'Surplus'}</p>
                      <p className="text-lg font-bold font-mono tabular-nums">
                        {computed.dailyDelta > 0 ? '+' : ''}{computed.dailyDelta} kcal
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Weekly Balance</p>
                      <p className="text-lg font-bold font-mono tabular-nums">
                        {computed.weeklyBalance > 0 ? '+' : ''}{computed.weeklyBalance.toLocaleString()} kcal
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-800 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">BMR (Rest)</p>
                    <p className="text-xl font-semibold font-mono tabular-nums">{computed.activeBmr.toLocaleString()} kcal</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">TDEE (Maintenance)</p>
                    <p className="text-xl font-semibold font-mono tabular-nums">{computed.tdee.toLocaleString()} kcal</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Est. Weekly Change</p>
                    <p className="text-xl font-semibold font-mono tabular-nums">
                      {computed.estWeeklyChangeKg > 0 ? '+' : ''}{round(computed.estWeeklyChangeKg, 2)} kg
                    </p>
                  </div>
                </div>
              </Card>

              {/* Formula Comparison */}
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Formula Comparison</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {computed.bmrKatch === null ? 'Enter body-fat % under Katch-McArdle to compare all 3.' : 'Comparing all 3 equations'}
                  </p>
                </div>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={computed.comparisonData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-15" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                      />
                      <Bar dataKey="bmr" name="BMR (kcal)" fill="#0284c7" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="tdee" name="TDEE (kcal)" fill="#059669" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Goal Projection Table */}
              <Card>
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-white mb-4">Goal-Based Daily Options</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 pr-4 font-medium">Goal</th>
                        <th className="py-2.5 px-3 font-medium text-right">Calories / day</th>
                        <th className="py-2.5 pl-3 font-medium text-right">Vs Maintenance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {computed.projections.map((p) => (
                        <tr key={p.id} className={p.id === goal ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold' : ''}>
                          <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                            {p.label}
                            {p.adjusted && <span className="ml-2 text-xs font-normal text-amber-600 dark:text-amber-400">(Safety floor applied)</span>}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-[#0F172A] dark:text-white">
                            {p.calories.toLocaleString()} kcal
                          </td>
                          <td className="py-3 pl-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                            {p.delta > 0 ? '+' : ''}{p.delta} kcal
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}
