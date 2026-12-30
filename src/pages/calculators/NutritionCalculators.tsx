import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EXERCISE_ACTIVITIES } from '../../data/exercises';
import {
  calcExerciseCalories,
  calcMacrosFromCalories,
  KJ_PER_KCAL,
  round,
} from '../../utils/formulas';
import { exportReportPdf } from '../../utils/exports';
import { Button, Card, Input, SafetyNotice, SegmentedToggle, Select } from '../../components/ui/Primitives';
import { CalculatorShell } from '../../components/calculators/CalculatorShell';

// 1. Macro Calculator
export function MacroCalculatorPage() {
  const { profile, updateProfile, showToast } = useApp();
  const [calories, setCalories] = useState(String(profile.dailyCalorieTarget));
  const [preset, setPreset] = useState<'balanced' | 'low_carb' | 'high_protein' | 'custom'>('balanced');
  const [pPct, setPPct] = useState('25');
  const [cPct, setCPct] = useState('45');
  const [fPct, setFPct] = useState('30');

  const applyPreset = (p: typeof preset) => {
    setPreset(p);
    if (p === 'balanced') { setPPct('25'); setCPct('45'); setFPct('30'); }
    if (p === 'low_carb') { setPPct('30'); setCPct('25'); setFPct('45'); }
    if (p === 'high_protein') { setPPct('35'); setCPct('40'); setFPct('25'); }
  };

  const totalPct = (Number(pPct) || 0) + (Number(cPct) || 0) + (Number(fPct) || 0);
  const kcal = Math.max(800, Number(calories) || 2000);
  const validSplit = Math.abs(totalPct - 100) < 0.01;
  const macros = calcMacrosFromCalories(kcal, Number(pPct) || 0, Number(cPct) || 0, Number(fPct) || 0);
  const chartData = [
    { name: 'Protein', value: Math.round(macros.proteinCalories), color: '#059669' },
    { name: 'Carbs', value: Math.round(macros.carbsCalories), color: '#0284c7' },
    { name: 'Fat', value: Math.round(macros.fatCalories), color: '#d97706' },
  ];

  return (
    <CalculatorShell
      calculatorId="macro"
      title="Macro Calculator"
      subtitle="Break your daily calorie target into grams of protein, carbohydrates, and dietary fat."
      seoDescription="Free macro calculator with balanced, low-carb, high-protein, and custom validated percentage splits."
      formulaTitle="Macronutrient Energy Factors"
      formulaText="Protein = 4 kcal/g   |   Carbohydrates = 4 kcal/g   |   Dietary Fat = 9 kcal/g"
      explanation="Every preset adds up to exactly 100%. Custom macro ratios are validated live before applying to your profile."
      example="At 2,000 kcal with 25% protein / 45% carbs / 30% fat: 125 g protein, 225 g carbs, 67 g fat."
      limitations="Recommendations are general educational estimates — not individualized medical diet prescriptions. People with kidney, metabolic, or digestive conditions should consult a registered dietitian."
      faqs={[{ q: 'Do custom percentages need to equal 100%?', a: 'Yes. NutriCalc enforces a 100% sum so calorie and gram allocations stay mathematically consistent.' }]}
      relatedIds={['calorie', 'protein', 'fiber', 'water-intake']}
      onExportPdf={() => {
        if (!validSplit) return;
        exportReportPdf({
          title: 'Daily Macronutrient Report',
          filename: 'nutricalc-macros.pdf',
          results: [
            { label: 'Daily Energy Target', value: `${kcal.toLocaleString()} kcal` },
            { label: `Protein (${pPct}%)`, value: `${Math.round(macros.proteinGrams)} g (${Math.round(macros.proteinCalories)} kcal)` },
            { label: `Carbohydrates (${cPct}%)`, value: `${Math.round(macros.carbsGrams)} g (${Math.round(macros.carbsCalories)} kcal)` },
            { label: `Dietary Fat (${fPct}%)`, value: `${Math.round(macros.fatGrams)} g (${Math.round(macros.fatCalories)} kcal)` },
          ],
        });
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <Input label="Daily calorie target" type="number" value={calories} onChange={(e) => setCalories(e.target.value)} suffix="kcal" />
          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Dietary style</span>
            <div className="grid grid-cols-2 gap-2">
              {([['balanced', 'Balanced'], ['low_carb', 'Low Carb'], ['high_protein', 'High Protein'], ['custom', 'Custom']] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => applyPreset(id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${preset === id ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300' : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Protein %" type="number" value={pPct} onChange={(e) => { setPPct(e.target.value); setPreset('custom'); }} suffix="%" />
            <Input label="Carbs %" type="number" value={cPct} onChange={(e) => { setCPct(e.target.value); setPreset('custom'); }} suffix="%" />
            <Input label="Fat %" type="number" value={fPct} onChange={(e) => { setFPct(e.target.value); setPreset('custom'); }} suffix="%" />
          </div>
          {!validSplit && (
            <SafetyNotice type="warning" title={`Total is ${round(totalPct, 1)}% — must equal 100%`}>
              Adjust Protein, Carbs, and Fat percentages so their sum equals exactly 100%.
            </SafetyNotice>
          )}
          <Button
            className="w-full"
            disabled={!validSplit}
            onClick={() => {
              updateProfile({ dailyCalorieTarget: kcal, macroTargets: { ...profile.macroTargets, proteinPct: Number(pPct), carbsPct: Number(cPct), fatPct: Number(fPct) } });
              showToast('Saved macro targets to your profile and diary.');
            }}
          >
            Apply to My Diary
          </Button>
        </Card>

        <Card className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={56} outerRadius={84} paddingAngle={2}>
                  {chartData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => `${v ?? 0} kcal`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Protein', g: macros.proteinGrams, cal: macros.proteinCalories, pct: pPct, color: 'text-emerald-700 dark:text-emerald-400' },
              { label: 'Carbohydrates', g: macros.carbsGrams, cal: macros.carbsCalories, pct: cPct, color: 'text-sky-700 dark:text-sky-400' },
              { label: 'Dietary Fat', g: macros.fatGrams, cal: macros.fatCalories, pct: fPct, color: 'text-amber-600 dark:text-amber-400' },
            ].map((m) => (
              <div key={m.label} className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">{m.label} · {m.pct}%</p>
                <p className={`text-2xl font-bold font-mono tabular-nums ${m.color}`}>
                  {Math.round(m.g)} g <span className="text-xs font-normal text-slate-500">({Math.round(m.cal)} kcal)</span>
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 2. Protein Calculator
export function ProteinCalculatorPage() {
  const { profile } = useApp();
  const [weight, setWeight] = useState(String(round(profile.weightKg, 1)));
  const [goal, setGoal] = useState<'baseline' | 'active' | 'strength'>('active');
  const w = Number(weight) || 70;
  const factors = { baseline: [0.8, 1.0], active: [1.2, 1.6], strength: [1.6, 2.0] }[goal];

  return (
    <CalculatorShell
      calculatorId="protein"
      title="Protein Calculator"
      subtitle="Estimate general daily protein ranges based on body weight and activity level."
      seoDescription="Calculate recommended daily protein intake ranges in grams per kilogram."
      formulaTitle="Weight-Based Protein Range"
      formulaText="Daily Protein (g) = Body Weight (kg) × Factor (0.8–2.0 g/kg)"
      explanation="Population minimums start near 0.8 g/kg; active adults commonly aim for 1.2–1.6 g/kg to support recovery and satiety."
      example="A 70 kg moderately active adult at 1.2–1.6 g/kg targets 84–112 g protein/day."
      limitations="High-protein targets are not appropriate for everyone, particularly individuals with kidney disease."
      faqs={[{ q: 'Can vegetarian diets reach these numbers?', a: 'Yes — paneer, Greek yogurt, curd, dal, rajma, chole, tofu, soy chunks, and milk all help.' }]}
      relatedIds={['macro', 'calorie', 'fiber', 'lean-body-mass']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Input label="Body weight" type="number" step="0.5" value={weight} onChange={(e) => setWeight(e.target.value)} suffix="kg" />
          <Select label="Activity & goal context" value={goal} onChange={(e) => setGoal(e.target.value as typeof goal)}>
            <option value="baseline">General sedentary adult (0.8–1.0 g/kg)</option>
            <option value="active">Regular exercise / weight loss (1.2–1.6 g/kg)</option>
            <option value="strength">Strength training focus (1.6–2.0 g/kg)</option>
          </Select>
        </Card>
        <Card className="flex flex-col justify-center space-y-2">
          <p className="text-xs text-slate-500">Estimated Daily Protein Range</p>
          <p className="text-4xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {Math.round(w * factors[0])} – {Math.round(w * factors[1])} g
          </p>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            ≈ {Math.round(w * factors[0] * 4)} – {Math.round(w * factors[1] * 4)} kcal/day from protein
          </p>
        </Card>
      </div>
    </CalculatorShell>
  );
}



// 5. Fiber Calculator
export function FiberCalculatorPage() {
  const { profile } = useApp();
  const [kcal, setKcal] = useState(String(profile.dailyCalorieTarget));
  const target = ((Number(kcal) || 2000) / 1000) * 14;

  return (
    <CalculatorShell
      calculatorId="fiber"
      title="Fiber Calculator"
      subtitle="Calculate guideline daily fiber intake based on total calorie consumption."
      seoDescription="Estimate daily dietary fiber needs using the 14 g per 1,000 kcal rule."
      formulaTitle="Institute of Medicine Guideline"
      formulaText="Daily Fiber (g) ≈ 14 g × (Daily Calories ÷ 1,000)"
      explanation="Fiber supports gut health, steady energy, and fullness after meals."
      example="At 2,000 kcal/day, guideline fiber is approximately 28 g."
      limitations="Increase fiber gradually and pair with sufficient fluids to minimize digestive discomfort."
      faqs={[{ q: 'What are easy fiber-rich foods?', a: 'Dal, rajma, chole, oats, chia seeds, apples, broccoli, and whole wheat roti.' }]}
      relatedIds={['macro', 'water-intake', 'protein']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card><Input label="Daily calorie intake" type="number" value={kcal} onChange={(e) => setKcal(e.target.value)} suffix="kcal" /></Card>
        <Card className="flex flex-col justify-center">
          <p className="text-xs text-slate-500">Guideline Daily Fiber Target</p>
          <p className="text-4xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">{Math.round(target)} g/day</p>
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 6. Water Intake Calculator
export function WaterIntakePage() {
  const { profile, updateProfile, showToast } = useApp();
  const [weight, setWeight] = useState(String(round(profile.weightKg, 1)));
  const [exerciseMin, setExerciseMin] = useState('30');
  const [climate, setClimate] = useState<'temperate' | 'warm'>('temperate');

  const liters = (Number(weight) || 70) * 0.033 + ((Number(exerciseMin) || 0) / 30) * 0.35 + (climate === 'warm' ? 0.4 : 0);

  return (
    <CalculatorShell
      calculatorId="water-intake"
      title="Water Intake Calculator"
      subtitle="Estimate approximate daily fluid requirements adjusted for body weight, exercise, and climate."
      seoDescription="Calculate daily water intake in liters, milliliters, ounces, and cups."
      formulaTitle="Hydration Baseline Estimate"
      formulaText="Base ≈ 33 ml/kg body weight + 0.35 L per 30 min exercise + warm-climate allowance"
      explanation="Includes total fluids from drinking water, milk, soups, tea, and water-rich produce."
      example="A 70 kg adult exercising 30 min in temperate weather starts around 2.7 L/day."
      limitations="Individuals with heart failure, kidney disease, or fluid-restriction orders must follow their physician's fluid targets."
      faqs={[{ q: 'Do coffee and tea count toward hydration?', a: 'Moderate caffeinated drinks still contribute net fluid for regular drinkers.' }]}
      relatedIds={['fiber', 'exercise-calorie', 'calorie']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Input label="Body weight" type="number" step="0.5" value={weight} onChange={(e) => setWeight(e.target.value)} suffix="kg" />
          <Input label="Daily exercise duration" type="number" value={exerciseMin} onChange={(e) => setExerciseMin(e.target.value)} suffix="min" />
          <SegmentedToggle value={climate} onChange={setClimate} className="w-full grid grid-cols-2" options={[{ value: 'temperate', label: 'Mild climate' }, { value: 'warm', label: 'Warm / humid' }]} />
          <Button className="w-full" onClick={() => { updateProfile({ waterLitersGoal: round(liters, 1) }); showToast(`Saved ${round(liters, 1)} L hydration goal.`); }}>Save Goal</Button>
        </Card>
        <Card className="flex flex-col justify-center space-y-2">
          <p className="text-xs text-slate-500">Estimated Total Daily Fluids</p>
          <p className="text-4xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400">{round(liters, 2).toFixed(2)} L</p>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-mono tabular-nums">
            ≈ {Math.round(liters * 1000)} ml · {Math.round(liters * 33.814)} fl oz · {round(liters * 4.226, 1)} cups
          </p>
        </Card>
      </div>
    </CalculatorShell>
  );
}



// 9. Food Energy Converter
export function FoodEnergyConverterPage() {
  const [kcal, setKcal] = useState('250');
  const [kj, setKj] = useState(String(round(250 * KJ_PER_KCAL, 1)));
  return (
    <CalculatorShell
      calculatorId="food-energy-converter"
      title="Food Energy Converter"
      subtitle="Convert food energy labels instantly between kilocalories (kcal) and kilojoules (kJ)."
      seoDescription="Convert kcal to kJ and kJ to kcal accurately."
      formulaTitle="Thermochemical Conversion"
      formulaText="1 kcal = 1 food Calorie = 4.184 kJ = 4,184 J"
      explanation="Many international packages list energy in kilojoules (kJ) alongside or instead of kcal."
      example="1,000 kJ ÷ 4.184 = 239 kcal."
      limitations="Exact conversion factor; label rounding may cause ±1 kcal difference."
      faqs={[{ q: 'Is "Calorie" with a capital C equal to kcal?', a: 'Yes, on nutrition labels 1 Calorie = 1 kcal.' }]}
      relatedIds={['weight-converter', 'nutrition-label', 'calorie']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card><Input label="Kilocalories (kcal / food Calories)" type="number" value={kcal} onChange={(e) => { setKcal(e.target.value); setKj(String(round((Number(e.target.value) || 0) * KJ_PER_KCAL, 1))); }} suffix="kcal" /></Card>
        <Card><Input label="Kilojoules (kJ)" type="number" value={kj} onChange={(e) => { setKj(e.target.value); setKcal(String(round((Number(e.target.value) || 0) / KJ_PER_KCAL, 1))); }} suffix="kJ" /></Card>
      </div>
    </CalculatorShell>
  );
}

// 10. Exercise Calorie Calculator
export function ExerciseCaloriePage() {
  const { profile } = useApp();
  const [activityId, setActivityId] = useState('running');
  const [intensity, setIntensity] = useState<'light' | 'moderate' | 'vigorous'>('moderate');
  const [weight, setWeight] = useState(String(round(profile.weightKg, 1)));
  const [minutes, setMinutes] = useState('30');
  const act = EXERCISE_ACTIVITIES.find((a) => a.id === activityId) ?? EXERCISE_ACTIVITIES[0];
  const met = intensity === 'light' ? act.metLight : intensity === 'moderate' ? act.metModerate : act.metVigorous;
  const kcal = Math.round(calcExerciseCalories(met, Number(weight) || 70, Number(minutes) || 0));

  return (
    <CalculatorShell
      calculatorId="exercise-calorie"
      title="Exercise Calorie Calculator"
      subtitle="Estimate approximate calories burned during workouts using MET intensity values."
      seoDescription="Estimate workout calories burned using Compendium MET formulas."
      formulaTitle="Compendium MET Formula"
      formulaText="kcal = (MET × 3.5 × weight(kg) ÷ 200) × duration(min)"
      explanation="MET compares activity intensity relative to resting metabolism (1 MET)."
      example="A 70 kg person running moderately (9.8 MET) for 30 min burns roughly 360 kcal (gross estimate)."
      limitations="Gross estimate includes resting energy used during the same minutes; real burn varies ±15–25%."
      faqs={[{ q: 'Should I eat back all estimated workout calories?', a: 'Usually no — start conservatively and monitor your actual weekly weight trend.' }]}
      relatedIds={['tdee', 'water-intake', 'rhr']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Select label="Activity" value={activityId} onChange={(e) => setActivityId(e.target.value)}>
            {EXERCISE_ACTIVITIES.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </Select>
          <SegmentedToggle value={intensity} onChange={setIntensity} className="w-full grid grid-cols-3" options={[{ value: 'light', label: 'Light' }, { value: 'moderate', label: 'Moderate' }, { value: 'vigorous', label: 'Vigorous' }]} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Body weight" type="number" step="0.5" value={weight} onChange={(e) => setWeight(e.target.value)} suffix="kg" />
            <Input label="Duration" type="number" value={minutes} onChange={(e) => setMinutes(e.target.value)} suffix="min" />
          </div>
        </Card>
        <Card className="flex flex-col justify-center space-y-2">
          <p className="text-xs text-slate-500">Estimated Gross Expenditure ({met} MET)</p>
          <p className="text-5xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{kcal} kcal</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{act.description}</p>
        </Card>
      </div>
    </CalculatorShell>
  );
}



// 12. Meal Calorie Calculator
export function MealCaloriePage() {
  const { allFoods } = useApp();
  const [selectedId, setSelectedId] = useState(allFoods[0]?.id ?? '');
  const [servings, setServings] = useState('1');
  const [items, setItems] = useState<Array<{ key: string; name: string; servings: number; cal: number; p: number; c: number; f: number; fib: number }>>([]);

  const add = () => {
    const food = allFoods.find((x) => x.id === selectedId);
    const qty = Number(servings) || 1;
    if (!food) return;
    setItems((prev) => [...prev, { key: `${food.id}_${Date.now()}`, name: food.name, servings: qty, cal: food.calories * qty, p: food.protein * qty, c: food.carbs * qty, f: food.fat * qty, fib: food.fiber * qty }]);
  };

  const totals = useMemo(() => items.reduce((acc, x) => ({ cal: acc.cal + x.cal, p: acc.p + x.p, c: acc.c + x.c, f: acc.f + x.f, fib: acc.fib + x.fib }), { cal: 0, p: 0, c: 0, f: 0, fib: 0 }), [items]);

  return (
    <CalculatorShell
      calculatorId="meal-calorie"
      title="Meal Calorie Calculator"
      subtitle="Combine multiple foods from the offline database to calculate a complete plate's calories and macros."
      seoDescription="Build a custom meal and compute total calories, protein, carbs, fat, and fiber."
      formulaTitle="Additive Serving Math"
      formulaText="Meal Total = Σ (Food Nutrient per Serving × Number of Servings)"
      explanation="Mix South Indian, North Indian, and international items to preview meal nutrition before logging."
      example="2 Idlis + 1 Sambar + 1 Chutney sums up quickly with clear macro totals."
      limitations="Values come from public-dataset estimates; cooking oils and portion sizes alter exact totals."
      faqs={[{ q: 'Are these values lab-verified?', a: 'No — they are clearly labeled general prepared-food estimates.' }]}
      relatedIds={['recipe-nutrition', 'serving-size', 'macro']}
    >
      <Card className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-7">
            <Select label="Food item" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              {allFoods.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.calories} kcal / {f.servingLabel})</option>)}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Input label="Servings" type="number" step="0.25" min={0.25} value={servings} onChange={(e) => setServings(e.target.value)} />
          </div>
          <div className="md:col-span-3">
            <Button onClick={add} className="w-full"><Plus className="w-4 h-4" /> Add to Meal</Button>
          </div>
        </div>
        {items.length > 0 && (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 pt-2">
            {items.map((it) => (
              <div key={it.key} className="py-2.5 flex items-center justify-between text-sm">
                <span>{it.name} × {it.servings}</span>
                <div className="flex items-center gap-4 font-mono tabular-nums text-xs">
                  <span>{Math.round(it.cal)} kcal · {round(it.p, 1)}g P</span>
                  <button type="button" onClick={() => setItems((p) => p.filter((x) => x.key !== it.key))} className="text-slate-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div><p className="text-xs text-slate-500">Calories</p><p className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{Math.round(totals.cal)} kcal</p></div>
          <div><p className="text-xs text-slate-500">Protein</p><p className="text-xl font-bold font-mono tabular-nums">{round(totals.p, 1)} g</p></div>
          <div><p className="text-xs text-slate-500">Carbs</p><p className="text-xl font-bold font-mono tabular-nums">{round(totals.c, 1)} g</p></div>
          <div><p className="text-xs text-slate-500">Fat</p><p className="text-xl font-bold font-mono tabular-nums">{round(totals.f, 1)} g</p></div>
          <div><p className="text-xs text-slate-500">Fiber</p><p className="text-xl font-bold font-mono tabular-nums">{round(totals.fib, 1)} g</p></div>
        </div>
      </Card>
    </CalculatorShell>
  );
}

// 13. Nutrition Label Calculator
export function NutritionLabelPage() {
  const [labelServing, setLabelServing] = useState('30');
  const [eaten, setEaten] = useState('45');
  const [cal, setCal] = useState('150');
  const [p, setP] = useState('4');
  const [c, setC] = useState('20');
  const [f, setF] = useState('6');
  const mult = (Number(eaten) || 0) / Math.max(0.1, Number(labelServing) || 1);

  return (
    <CalculatorShell
      calculatorId="nutrition-label"
      title="Nutrition Label Calculator"
      subtitle="Scale packaged food label numbers accurately for the exact grams you actually eat."
      seoDescription="Scale nutrition facts label values to any serving size."
      formulaTitle="Linear Portion Scaling"
      formulaText="Scale Factor = Actual Eaten (g) ÷ Label Serving Size (g)"
      explanation="Prevents misreading multi-serving snack bags or cereal boxes."
      example="If a 30 g serving lists 150 kcal and you eat 45 g (1.5×), actual energy is 225 kcal."
      limitations="Packaged labels themselves carry a permissible margin of rounding error."
      faqs={[{ q: 'Where is serving size printed?', a: 'At the top of the Nutrition Facts panel, directly beneath servings per container.' }]}
      relatedIds={['serving-size', 'food-energy-converter', 'meal-calorie']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="grid grid-cols-2 gap-3">
          <Input label="Label serving (g)" type="number" value={labelServing} onChange={(e) => setLabelServing(e.target.value)} suffix="g" />
          <Input label="Amount eaten (g)" type="number" value={eaten} onChange={(e) => setEaten(e.target.value)} suffix="g" />
          <Input label="Label kcal" type="number" value={cal} onChange={(e) => setCal(e.target.value)} />
          <Input label="Label protein (g)" type="number" value={p} onChange={(e) => setP(e.target.value)} />
          <Input label="Label carbs (g)" type="number" value={c} onChange={(e) => setC(e.target.value)} />
          <Input label="Label fat (g)" type="number" value={f} onChange={(e) => setF(e.target.value)} />
        </Card>
        <Card className="flex flex-col justify-center space-y-2">
          <p className="text-xs text-slate-500">Scaled Actual Portion ({round(mult, 2)}× servings)</p>
          <p className="text-4xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{Math.round((Number(cal) || 0) * mult)} kcal</p>
          <p className="text-sm font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Protein {round((Number(p) || 0) * mult, 1)} g · Carbs {round((Number(c) || 0) * mult, 1)} g · Fat {round((Number(f) || 0) * mult, 1)} g
          </p>
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 14. Serving Size Calculator
export function ServingSizePage() {
  const [grams, setGrams] = useState('100');
  const [density, setDensity] = useState('0.8');
  const [baseKcalPer100, setBaseKcalPer100] = useState('130');
  const g = Number(grams) || 0;
  const ml = g / Math.max(0.1, Number(density) || 1);
  const kcal = (g / 100) * (Number(baseKcalPer100) || 0);

  return (
    <CalculatorShell
      calculatorId="serving-size"
      title="Serving Size Calculator"
      subtitle="Estimate conversions between grams, milliliters, cups, tablespoons, and teaspoons."
      seoDescription="Convert food weights, volumes, and calories per 100 g."
      formulaTitle="Weight & Volume Estimate"
      formulaText="Volume (ml) = Grams ÷ Density   |   1 tbsp ≈ 15 ml   |   1 cup ≈ 240 ml"
      explanation="Adjust density for water/milk (~1.0), grains/cooked rice (~0.8), or cooking oil (~0.92)."
      example="100 g cooked food at density 0.8 ≈ 125 ml (~0.52 metric cups)."
      limitations="Dry ingredients vary significantly in packing density; a kitchen scale is most consistent."
      faqs={[{ q: 'How many teaspoons equal 1 tablespoon?', a: '3 teaspoons equal 1 tablespoon (~15 ml).' }]}
      relatedIds={['nutrition-label', 'recipe-nutrition', 'meal-calorie']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Input label="Portion weight" type="number" value={grams} onChange={(e) => setGrams(e.target.value)} suffix="g" />
          <Select label="Food density profile" value={density} onChange={(e) => setDensity(e.target.value)}>
            <option value="1">Water / milk / broth (~1.0 g/ml)</option>
            <option value="0.92">Cooking oil (~0.92 g/ml)</option>
            <option value="0.8">Cooked rice / grains (~0.80 g/ml)</option>
            <option value="0.6">Flour / oats (~0.60 g/ml)</option>
          </Select>
          <Input label="Energy per 100 g" type="number" value={baseKcalPer100} onChange={(e) => setBaseKcalPer100(e.target.value)} suffix="kcal" />
        </Card>
        <Card className="grid grid-cols-2 gap-4 items-center">
          <div><p className="text-xs text-slate-500">Calories</p><p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{Math.round(kcal)} kcal</p></div>
          <div><p className="text-xs text-slate-500">Approx. Volume</p><p className="text-2xl font-bold font-mono tabular-nums">{Math.round(ml)} ml</p></div>
          <div><p className="text-xs text-slate-500">Metric Cups (240 ml)</p><p className="text-xl font-bold font-mono tabular-nums">{round(ml / 240, 2)}</p></div>
          <div><p className="text-xs text-slate-500">Tablespoons (15 ml)</p><p className="text-xl font-bold font-mono tabular-nums">{round(ml / 15, 1)}</p></div>
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 15. Recipe Nutrition Calculator
export function RecipeNutritionPage() {
  const [servings, setServings] = useState('4');
  const [name, setName] = useState('');
  const [cal, setCal] = useState('');
  const [p, setP] = useState('');
  const [c, setC] = useState('');
  const [f, setF] = useState('');
  const [ingredients, setIngredients] = useState<Array<{ id: string; name: string; cal: number; p: number; c: number; f: number }>>([
    { id: '1', name: 'Cooked Yellow Dal (400 g)', cal: 372, p: 20.4, c: 49, f: 10.8 },
    { id: '2', name: 'Cooking Ghee / Oil (1 tbsp)', cal: 120, p: 0, c: 0, f: 13.5 },
  ]);

  const add = () => {
    if (!name.trim()) return;
    setIngredients((prev) => [...prev, { id: String(Date.now()), name: name.trim(), cal: Number(cal) || 0, p: Number(p) || 0, c: Number(c) || 0, f: Number(f) || 0 }]);
    setName(''); setCal(''); setP(''); setC(''); setF('');
  };

  const count = Math.max(1, Number(servings) || 1);
  const sum = ingredients.reduce((a, x) => ({ cal: a.cal + x.cal, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { cal: 0, p: 0, c: 0, f: 0 });

  return (
    <CalculatorShell
      calculatorId="recipe-nutrition"
      title="Recipe Nutrition Calculator"
      subtitle="Add homemade recipe ingredients and divide automatically by total servings."
      seoDescription="Calculate per-serving calories and macros for home-cooked recipes."
      formulaTitle="Per-Serving Division"
      formulaText="Per Serving = Total Recipe Nutrients ÷ Number of Servings"
      explanation="Ideal for batch-cooked dals, curries, soups, stir-fries, and baked goods."
      example="A 4-serving pot of dal totaling 492 kcal gives ~123 kcal per serving."
      limitations="Moisture loss during cooking changes weight per cup, not total nutrients in the pot."
      faqs={[{ q: 'Should I include cooking oil?', a: 'Yes — even 1 tbsp of oil or ghee adds ~120 kcal across the recipe.' }]}
      relatedIds={['meal-calorie', 'serving-size', 'nutrition-label']}
    >
      <Card className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 items-end">
          <div className="col-span-2"><Input label="Ingredient" placeholder="e.g., Paneer 150 g" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <Input label="kcal" type="number" value={cal} onChange={(e) => setCal(e.target.value)} />
          <Input label="P (g)" type="number" value={p} onChange={(e) => setP(e.target.value)} />
          <Input label="C (g)" type="number" value={c} onChange={(e) => setC(e.target.value)} />
          <Input label="F (g)" type="number" value={f} onChange={(e) => setF(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Button onClick={add}><Plus className="w-4 h-4" /> Add Ingredient</Button>
          <div className="w-36"><Input label="Total servings" type="number" min={1} value={servings} onChange={(e) => setServings(e.target.value)} /></div>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {ingredients.map((ing) => (
            <div key={ing.id} className="py-2.5 flex justify-between items-center text-sm">
              <span>{ing.name}</span>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span>{ing.cal} kcal</span>
                <button type="button" onClick={() => setIngredients((prev) => prev.filter((x) => x.id !== ing.id))} className="text-slate-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div><p className="text-xs text-slate-500">Per Serving kcal</p><p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{Math.round(sum.cal / count)} kcal</p></div>
          <div><p className="text-xs text-slate-500">Protein / serving</p><p className="text-xl font-bold font-mono tabular-nums">{round(sum.p / count, 1)} g</p></div>
          <div><p className="text-xs text-slate-500">Carbs / serving</p><p className="text-xl font-bold font-mono tabular-nums">{round(sum.c / count, 1)} g</p></div>
          <div><p className="text-xs text-slate-500">Fat / serving</p><p className="text-xl font-bold font-mono tabular-nums">{round(sum.f / count, 1)} g</p></div>
        </div>
      </Card>
    </CalculatorShell>
  );
}
