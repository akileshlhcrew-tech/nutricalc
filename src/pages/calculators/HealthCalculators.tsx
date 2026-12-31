import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ACTIVITY_LEVELS,
  calcBmrHarrisBenedict,
  calcBmrKatchMcArdle,
  calcBmrMifflin,
  calcBsa,
  calcExactAge,
  calcFfmi,
  calcHealthyWeightRangeKg,
  calcIdealWeightKg,
  calcLeanBodyMassBoer,
  calcNavyBodyFatPct,
  calcTdee,
  calcWHR,
  calcWHtR,
  classifyBodyFat,
  CM_PER_INCH,
  cmToFtIn,
  formatWeight,
  ftInToCm,
  kgToLbs,
  lbsToKg,
  round,
} from '../../utils/formulas';
import { exportReportPdf } from '../../utils/exports';
import { todayIso } from '../../utils/storage';
import { Button, Card, EmptyState, Input, SafetyNotice, SegmentedToggle, Select } from '../../components/ui/Primitives';
import { CalculatorShell } from '../../components/calculators/CalculatorShell';
import type { ActivityLevel, Sex, UnitSystem } from '../../types';

// 1. BMR Calculator
export function BmrCalculatorPage() {
  const { profile } = useApp();
  const [unit, setUnit] = useState<UnitSystem>(profile.unitSystem);
  const [age, setAge] = useState(String(profile.age));
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [cm, setCm] = useState(String(Math.round(profile.heightCm)));
  const [kg, setKg] = useState(String(round(profile.weightKg, 1)));
  const [bf, setBf] = useState(profile.bodyFatPct ? String(profile.bodyFatPct) : '18');

  const hCm = unit === 'metric' ? Number(cm) || 175 : Number(cm) * CM_PER_INCH || 175;
  const wKg = unit === 'metric' ? Number(kg) || 72 : lbsToKg(Number(kg) || 159);
  const a = Number(age) || 29;
  const bfNum = Number(bf);

  const mifflin = Math.round(calcBmrMifflin(wKg, hCm, a, sex));
  const harris = Math.round(calcBmrHarrisBenedict(wKg, hCm, a, sex));
  const katch = bfNum >= 4 && bfNum <= 65 ? Math.round(calcBmrKatchMcArdle(wKg, bfNum)) : null;

  return (
    <CalculatorShell
      calculatorId="bmr"
      title="BMR Calculator"
      subtitle="Compare Basal Metabolic Rate estimates across Mifflin-St Jeor, Revised Harris-Benedict, and Katch-McArdle."
      seoDescription="Calculate your Basal Metabolic Rate (BMR) using three established formulas and compare resting energy expenditure."
      formulaTitle="Mifflin-St Jeor, Harris-Benedict & Katch-McArdle"
      formulaText="Mifflin: 10W + 6.25H − 5A (+5 male / −161 female)  |  Katch-McArdle: 370 + 21.6 × LeanMass(kg)"
      explanation="BMR represents the baseline calories your body needs over 24 hours at complete physical and digestive rest."
      example="A 72 kg, 175 cm, 29-year-old male yields ~1,674 kcal/day via Mifflin-St Jeor."
      limitations="BMR does not include walking, chores, digestion, or exercise. Do not use BMR directly as a daily weight-loss calorie floor without multiplying by activity and consulting safe guidelines."
      faqs={[{ q: 'Which BMR equation is recommended?', a: 'Mifflin-St Jeor is widely preferred for general adult populations unless you have an accurate body-fat measurement for Katch-McArdle.' }]}
      relatedIds={['tdee', 'calorie', 'lean-body-mass', 'body-fat']}
      onExportPdf={() => exportReportPdf({ title: 'BMR Comparison Report', filename: 'nutricalc-bmr.pdf', results: [{ label: 'Mifflin-St Jeor', value: `${mifflin} kcal/day` }, { label: 'Revised Harris-Benedict', value: `${harris} kcal/day` }, { label: 'Katch-McArdle', value: katch ? `${katch} kcal/day` : 'Not provided' }] })}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold">Inputs</h2>
            <SegmentedToggle value={unit} onChange={(next) => { if (next === unit) return; setCm(next === 'imperial' ? String(round(Number(cm) / CM_PER_INCH, 1)) : String(Math.round(Number(cm) * CM_PER_INCH))); setKg(next === 'imperial' ? String(round(kgToLbs(Number(kg)), 1)) : String(round(lbsToKg(Number(kg)), 1))); setUnit(next); }} options={[{ value: 'metric', label: 'Metric' }, { value: 'imperial', label: 'Imperial' }]} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} suffix="yrs" />
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Sex</span>
              <SegmentedToggle value={sex} onChange={setSex} className="w-full grid grid-cols-2" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
            </div>
          </div>
          <Input label="Height" type="number" value={cm} onChange={(e) => setCm(e.target.value)} suffix={unit === 'metric' ? 'cm' : 'in'} />
          <Input label="Weight" type="number" step="0.1" value={kg} onChange={(e) => setKg(e.target.value)} suffix={unit === 'metric' ? 'kg' : 'lb'} />
          <Input label="Body fat % (for Katch-McArdle)" type="number" step="0.5" value={bf} onChange={(e) => setBf(e.target.value)} suffix="%" />
        </Card>
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { name: 'Mifflin-St Jeor', val: mifflin, note: 'Recommended default' },
            { name: 'Revised Harris-Benedict', val: harris, note: '1984 revision' },
            { name: 'Katch-McArdle', val: katch, note: 'Uses lean body mass' },
          ].map((item) => (
            <Card key={item.name} className="flex flex-col justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.note}</p>
              <p className="text-sm font-semibold mt-1 text-slate-900 dark:text-white">{item.name}</p>
              <p className="text-3xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-4">
                {item.val !== null ? item.val.toLocaleString() : '—'}
                <span className="text-xs font-normal text-slate-500 ml-1">kcal</span>
              </p>
            </Card>
          ))}
        </div>
      </div>
    </CalculatorShell>
  );
}

// 2. TDEE Calculator (includes BMR, Thermic Effect of Food & Activity Breakdown)
export function TdeeCalculatorPage() {
  const { profile, updateProfile, showToast } = useApp();
  const [bmrOverride, setBmrOverride] = useState(String(Math.round(calcBmrMifflin(profile.weightKg, profile.heightCm, profile.age, profile.sex))));
  const [activity, setActivity] = useState<ActivityLevel>(profile.activityLevel);
  const bmr = Math.max(800, Number(bmrOverride) || 1600);
  const tdee = Math.round(calcTdee(bmr, activity));
  const tef = Math.round(tdee * 0.1);
  const activityBurn = Math.max(0, tdee - bmr - tef);

  return (
    <CalculatorShell
      calculatorId="tdee"
      title="TDEE Calculator"
      subtitle="Calculate Total Daily Energy Expenditure across every standard activity multiplier, with an estimated breakdown of BMR, digestion (TEF), and movement."
      seoDescription="Estimate your TDEE maintenance calories from BMR and weekly activity level, including thermic effect of food and activity breakdown."
      formulaTitle="TDEE & Energy Component Formula"
      formulaText="TDEE = BMR × Activity Multiplier (1.2 to 1.9)   |   TDEE ≈ BMR + TEF (~10%) + Activity (NEAT + EAT)"
      explanation="TDEE combines resting metabolism (BMR), the thermic effect of food (digesting meals), everyday non-exercise movement (NEAT), and structured exercise (EAT)."
      example="With a 1,650 kcal BMR and Moderate activity (1.55×), TDEE ≈ 2,558 kcal/day (~256 kcal TEF and ~652 kcal activity)."
      limitations="Self-reported activity levels are frequently overestimated; start with a conservative level and adjust based on 3-week weight trends."
      faqs={[
        { q: 'What is the difference between BMR and TDEE?', a: 'BMR is calories burned at rest; TDEE adds movement, digestion, and exercise.' },
        { q: 'What is NEAT?', a: 'Non-Exercise Activity Thermogenesis — walking, posture, chores, and daily movement outside formal workouts.' },
      ]}
      relatedIds={['calorie', 'bmr', 'macro', 'exercise-calorie']}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <Input label="Basal Metabolic Rate (BMR)" type="number" value={bmrOverride} onChange={(e) => setBmrOverride(e.target.value)} suffix="kcal" helper="Pre-filled from your profile using Mifflin-St Jeor." />
          <Select label="Activity level" value={activity} onChange={(e) => setActivity(e.target.value as ActivityLevel)}>
            {ACTIVITY_LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label} (×{l.multiplier})</option>)}
          </Select>
          <Button className="w-full" onClick={() => { updateProfile({ activityLevel: activity, dailyCalorieTarget: tdee }); showToast(`Updated maintenance target to ${tdee.toLocaleString()} kcal.`); }}>
            Save as Daily Target
          </Button>
        </Card>
        <div className="lg:col-span-7 space-y-5">
          <Card className="space-y-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Selected TDEE (Maintenance)</p>
              <p className="text-4xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">{tdee.toLocaleString()} kcal/day</p>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Resting BMR</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-0.5">{Math.round(bmr).toLocaleString()} kcal</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">TEF (~10%)</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-0.5">{tef.toLocaleString()} kcal</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Activity (NEAT + EAT)</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-0.5">{activityBurn.toLocaleString()} kcal</p>
              </div>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 pt-2">
              {ACTIVITY_LEVELS.map((lvl) => (
                <div key={lvl.id} className={`py-3 flex items-center justify-between gap-4 text-sm ${lvl.id === activity ? 'font-semibold text-emerald-700 dark:text-emerald-400' : ''}`}>
                  <div>
                    <p>{lvl.label} (×{lvl.multiplier})</p>
                    <p className="text-xs font-normal text-slate-500 dark:text-slate-400">{lvl.description}</p>
                  </div>
                  <span className="font-mono tabular-nums">{Math.round(bmr * lvl.multiplier).toLocaleString()} kcal</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </CalculatorShell>
  );
}

// 3. Ideal Weight Calculator
export function IdealWeightCalculatorPage() {
  const { profile } = useApp();
  const [unit, setUnit] = useState<UnitSystem>(profile.unitSystem);
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [heightCm, setHeightCm] = useState(String(Math.round(profile.heightCm)));

  const hCm = unit === 'metric' ? Number(heightCm) || 175 : (Number(heightCm) || 69) * CM_PER_INCH;
  const ideal = calcIdealWeightKg(hCm, sex);
  const bmiRange = calcHealthyWeightRangeKg(hCm);

  return (
    <CalculatorShell
      calculatorId="ideal-weight"
      title="Ideal Weight Calculator"
      subtitle="Compare four classic reference equations: Devine, Robinson, Miller, and Hamwi."
      seoDescription="Calculate ideal body weight estimates using Devine, Robinson, Miller, and Hamwi formulas."
      formulaTitle="Classic Reference Equations (over 5 ft / 60 in)"
      formulaText="Devine M: 50 + 2.3×(in−60) | Robinson M: 52 + 1.9×(in−60) | Miller M: 56.2 + 1.41×(in−60) | Hamwi M: 48 + 2.7×(in−60)"
      explanation="These formulas were originally developed for clinical dosing estimates and are commonly shown alongside the BMI 18.5–24.9 reference range."
      example="At 175 cm (68.9 in) for a male, Devine ≈ 70.5 kg, Robinson ≈ 68.9 kg, Miller ≈ 68.7 kg, Hamwi ≈ 72.0 kg."
      limitations="No single number defines an 'ideal' weight for every body frame or muscle level. Use these figures only as loose historical reference points."
      faqs={[{ q: 'Why do the four formulas disagree?', a: 'Each formula was derived from different historical datasets and intended for different clinical contexts.' }]}
      relatedIds={['bmi', 'whtr', 'body-fat', 'lean-body-mass']}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold">Inputs</h2>
            <SegmentedToggle value={unit} onChange={(next) => { if (next === unit) return; setHeightCm(next === 'imperial' ? String(round(Number(heightCm) / CM_PER_INCH, 1)) : String(Math.round(Number(heightCm) * CM_PER_INCH))); setUnit(next); }} options={[{ value: 'metric', label: 'Metric' }, { value: 'imperial', label: 'Imperial' }]} />
          </div>
          <SegmentedToggle value={sex} onChange={setSex} className="w-full grid grid-cols-2" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
          <Input label="Height" type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} suffix={unit === 'metric' ? 'cm' : 'in'} />
          {ideal.belowFiveFeet && <SafetyNotice type="info" title="Height under 5 feet">Classic equations are anchored at 60 inches (152.4 cm); values below 5 ft use the base constant.</SafetyNotice>}
        </Card>
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { name: 'Devine (1974)', kg: ideal.devine },
            { name: 'Robinson (1983)', kg: ideal.robinson },
            { name: 'Miller (1983)', kg: ideal.miller },
            { name: 'Hamwi (1964)', kg: ideal.hamwi },
          ].map((f) => (
            <Card key={f.name}>
              <p className="text-xs text-slate-500 dark:text-slate-400">{f.name}</p>
              <p className="text-3xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-2">{formatWeight(f.kg, unit)}</p>
            </Card>
          ))}
          <Card className="sm:col-span-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">Healthy BMI Range (18.5 – 24.9)</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
              {formatWeight(bmiRange.minKg, unit)} – {formatWeight(bmiRange.maxKg, unit)}
            </p>
          </Card>
        </div>
      </div>
    </CalculatorShell>
  );
}

// 4. US Navy Body Fat Calculator
export function BodyFatCalculatorPage() {
  const { profile, updateProfile, showToast } = useApp();
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [unit, setUnit] = useState<UnitSystem>(profile.unitSystem);
  const [height, setHeight] = useState(unit === 'metric' ? String(Math.round(profile.heightCm)) : String(round(profile.heightCm / CM_PER_INCH, 1)));
  const [waist, setWaist] = useState(unit === 'metric' ? '82' : '32.3');
  const [neck, setNeck] = useState(unit === 'metric' ? '38' : '15');
  const [hip, setHip] = useState(unit === 'metric' ? '96' : '37.8');
  const [weightKg] = useState(profile.weightKg);

  const toCm = (v: string) => (unit === 'metric' ? Number(v) : Number(v) * CM_PER_INCH);
  const bf = calcNavyBodyFatPct(sex, toCm(height), toCm(waist), toCm(neck), toCm(hip));
  const fatMass = bf !== null ? (weightKg * bf) / 100 : null;
  const leanMass = fatMass !== null ? weightKg - fatMass : null;

  return (
    <CalculatorShell
      calculatorId="body-fat"
      title="Body Fat Calculator (US Navy Method)"
      subtitle="Estimate body fat percentage using circumference measurements — waist, neck, height, and hip (for females)."
      seoDescription="Free US Navy body fat percentage calculator with lean mass and fat mass estimates."
      formulaTitle="US Navy Circumference Equations"
      formulaText="Male: 495 ÷ (1.0324 − 0.19077×log10(waist−neck) + 0.15456×log10(height)) − 450"
      explanation="The US Navy method estimates body density from tape measurements taken snugly without compressing the skin."
      example="Measure neck below the larynx, waist at navel (male) or narrowest point (female), and hip at the widest point (female)."
      limitations="Tape-measure methods carry roughly ±3–4% margin of error compared with DEXA scans and are less accurate for extreme body builds."
      faqs={[{ q: 'When is the best time to measure?', a: 'In the morning before eating or intense workouts, keeping tape placement consistent across sessions.' }]}
      relatedIds={['lean-body-mass', 'ffmi', 'whtr', 'whr', 'calorie']}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold">Circumference Inputs</h2>
            <SegmentedToggle value={unit} onChange={(next) => { if (next === unit) return; const conv = (s: string) => next === 'imperial' ? String(round(Number(s) / CM_PER_INCH, 1)) : String(round(Number(s) * CM_PER_INCH, 1)); setHeight(conv(height)); setWaist(conv(waist)); setNeck(conv(neck)); setHip(conv(hip)); setUnit(next); }} options={[{ value: 'metric', label: 'cm' }, { value: 'imperial', label: 'in' }]} />
          </div>
          <SegmentedToggle value={sex} onChange={setSex} className="w-full grid grid-cols-2" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
          <Input label="Height" type="number" step="0.1" value={height} onChange={(e) => setHeight(e.target.value)} suffix={unit === 'metric' ? 'cm' : 'in'} />
          <Input label="Waist circumference" type="number" step="0.1" value={waist} onChange={(e) => setWaist(e.target.value)} suffix={unit === 'metric' ? 'cm' : 'in'} />
          <Input label="Neck circumference" type="number" step="0.1" value={neck} onChange={(e) => setNeck(e.target.value)} suffix={unit === 'metric' ? 'cm' : 'in'} />
          {sex === 'female' && <Input label="Hip circumference" type="number" step="0.1" value={hip} onChange={(e) => setHip(e.target.value)} suffix={unit === 'metric' ? 'cm' : 'in'} />}
          {bf !== null && (
            <Button className="w-full" onClick={() => { updateProfile({ bodyFatPct: round(bf, 1) }); showToast(`Saved ${round(bf, 1)}% body fat to profile for Katch-McArdle.`); }}>
              Save Body Fat % to Profile
            </Button>
          )}
        </Card>
        <div className="lg:col-span-7 space-y-5">
          {bf === null ? (
            <SafetyNotice type="warning" title="Invalid tape measurements">Ensure waist is larger than neck (or waist + hip &gt; neck for females) and all values are positive.</SafetyNotice>
          ) : (
            <Card className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Estimated Body Fat Percentage</p>
              <p className="text-5xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{round(bf, 1).toFixed(1)}%</p>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{classifyBodyFat(bf, sex)}</p>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500">Est. Fat Mass (at {round(weightKg, 1)} kg)</p>
                  <p className="text-xl font-bold font-mono tabular-nums mt-0.5">{formatWeight(fatMass ?? 0, unit)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Est. Lean Mass</p>
                  <p className="text-xl font-bold font-mono tabular-nums mt-0.5">{formatWeight(leanMass ?? 0, unit)}</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}

// 5. Lean Body Mass
export function LeanBodyMassPage() {
  const { profile } = useApp();
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [w, setW] = useState(String(round(profile.weightKg, 1)));
  const [h, setH] = useState(String(Math.round(profile.heightCm)));
  const weightKg = Number(w) || 72;
  const heightCm = Number(h) || 175;
  const lbm = calcLeanBodyMassBoer(weightKg, heightCm, sex);
  const fatPct = weightKg > 0 ? Math.max(0, ((weightKg - lbm) / weightKg) * 100) : 0;

  return (
    <CalculatorShell
      calculatorId="lean-body-mass"
      title="Lean Body Mass Calculator"
      subtitle="Estimate fat-free mass (muscle, bone, organs, and water) using the Boer equation."
      seoDescription="Calculate lean body mass using the Boer formula."
      formulaTitle="Boer Formula (1984)"
      formulaText="Male: 0.407×W + 0.267×H − 19.2   |   Female: 0.252×W + 0.473×H − 48.3"
      explanation="Lean body mass equals total body weight minus body fat mass."
      example="A 72 kg, 175 cm male yields ~56.8 kg estimated lean mass."
      limitations="Population prediction equations are less precise for elite strength athletes or extreme body compositions."
      faqs={[{ q: 'Is lean body mass the same as muscle mass?', a: 'No. It also includes bone mineral, organs, blood, and water.' }]}
      relatedIds={['body-fat', 'ffmi', 'bmr', 'protein']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <SegmentedToggle value={sex} onChange={setSex} className="w-full grid grid-cols-2" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
          <Input label="Weight" type="number" step="0.1" value={w} onChange={(e) => setW(e.target.value)} suffix="kg" />
          <Input label="Height" type="number" value={h} onChange={(e) => setH(e.target.value)} suffix="cm" />
        </Card>
        <Card className="flex flex-col justify-center space-y-3">
          <p className="text-xs text-slate-500">Estimated Lean Body Mass</p>
          <p className="text-4xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{round(lbm, 1)} kg</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Implied body fat ≈ <span className="font-mono tabular-nums font-semibold">{round(fatPct, 1)}%</span></p>
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 6. WHtR
export function WhtrPage() {
  const { profile } = useApp();
  const [waist, setWaist] = useState('82');
  const [height, setHeight] = useState(String(Math.round(profile.heightCm)));
  const waistNum = Number(waist) || 0;
  const heightNum = Number(height) || 0;
  const valid = waistNum > 0 && heightNum > 0;
  const res = calcWHtR(waistNum, heightNum);

  return (
    <CalculatorShell
      calculatorId="whtr"
      title="Waist-to-Height Ratio Calculator"
      subtitle="A quick central-proportion screening ratio comparing waist circumference to height."
      seoDescription="Calculate waist-to-height ratio (WHtR) with general adult screening context."
      formulaTitle="Waist-to-Height Ratio"
      formulaText="WHtR = Waist circumference ÷ Height (same units)"
      explanation="A common public-health rule of thumb is keeping waist circumference under half of your height (< 0.50)."
      example="Waist 82 cm ÷ Height 175 cm = 0.47."
      limitations="Screening metric only; discuss cardiovascular risk factors with a qualified clinician."
      faqs={[{ q: 'Can I use inches?', a: 'Yes, as long as both waist and height use the exact same unit.' }]}
      relatedIds={['whr', 'bmi', 'body-fat']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Input label="Waist circumference" type="number" min={1} step="0.5" value={waist} onChange={(e) => setWaist(e.target.value)} suffix="cm" />
          <Input label="Height" type="number" min={1} step="0.5" value={height} onChange={(e) => setHeight(e.target.value)} suffix="cm" />
        </Card>
        <Card className="flex flex-col justify-center space-y-2">
          <p className="text-xs text-slate-500">WHtR</p>
          {valid ? (
            <>
              <p className="text-5xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white">{round(res.ratio, 2).toFixed(2)}</p>
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{res.label}</p>
            </>
          ) : (
            <p className="text-sm text-amber-700 dark:text-amber-400">Enter positive waist and height measurements (in the same unit).</p>
          )}
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 7. WHR
export function WhrPage() {
  const { profile } = useApp();
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [waist, setWaist] = useState('82');
  const [hip, setHip] = useState('96');
  const waistNum = Number(waist) || 0;
  const hipNum = Number(hip) || 0;
  const valid = waistNum > 0 && hipNum > 0;
  const res = calcWHR(waistNum, hipNum, sex);

  return (
    <CalculatorShell
      calculatorId="whr"
      title="Waist-to-Hip Ratio Calculator"
      subtitle="Compare waist and hip circumference against standard WHO reference thresholds."
      seoDescription="Calculate waist-to-hip ratio (WHR) with WHO reference cutoffs."
      formulaTitle="Waist-to-Hip Ratio"
      formulaText="WHR = Waist circumference ÷ Hip circumference"
      explanation="WHR examines fat distribution around the abdomen relative to the hips."
      example="Waist 82 cm ÷ Hip 96 cm = 0.85."
      limitations="Threshold values vary by population and should be reviewed alongside broader health markers."
      faqs={[{ q: 'Where should I measure hip circumference?', a: 'Around the widest part of the buttocks, keeping the tape level.' }]}
      relatedIds={['whtr', 'bmi', 'body-fat']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <SegmentedToggle value={sex} onChange={setSex} className="w-full grid grid-cols-2" options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
          <Input label="Waist" type="number" min={1} step="0.5" value={waist} onChange={(e) => setWaist(e.target.value)} suffix="cm" />
          <Input label="Hip" type="number" min={1} step="0.5" value={hip} onChange={(e) => setHip(e.target.value)} suffix="cm" />
        </Card>
        <Card className="flex flex-col justify-center space-y-2">
          <p className="text-xs text-slate-500">WHR</p>
          {valid ? (
            <>
              <p className="text-5xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white">{round(res.ratio, 2).toFixed(2)}</p>
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{res.label}</p>
            </>
          ) : (
            <p className="text-sm text-amber-700 dark:text-amber-400">Enter positive waist and hip measurements (in the same unit).</p>
          )}
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 8. BSA
export function BsaPage() {
  const { profile } = useApp();
  const [w, setW] = useState(String(round(profile.weightKg, 1)));
  const [h, setH] = useState(String(Math.round(profile.heightCm)));
  const res = calcBsa(Math.max(1, Number(w) || 72), Math.max(1, Number(h) || 175));

  return (
    <CalculatorShell
      calculatorId="bsa"
      title="Body Surface Area (BSA) Calculator"
      subtitle="Estimate total external surface area of the body in square meters (m²)."
      seoDescription="Calculate Body Surface Area using Du Bois and Mosteller equations."
      formulaTitle="Du Bois & Mosteller Equations"
      formulaText="Du Bois: 0.007184 × W^0.425 × H^0.725   |   Mosteller: √((H × W) ÷ 3600)"
      explanation="BSA is commonly referenced in physiology and clinical research settings."
      example="At 72 kg and 175 cm, BSA is approximately 1.87 m²."
      limitations="Educational reference only; clinical medication dosing must always be performed by medical professionals."
      faqs={[{ q: 'What is a typical adult BSA?', a: 'Most adults fall roughly between 1.6 m² and 2.1 m² depending on height and weight.' }]}
      relatedIds={['bmi', 'ideal-weight', 'lean-body-mass']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Input label="Weight" type="number" step="0.1" value={w} onChange={(e) => setW(e.target.value)} suffix="kg" />
          <Input label="Height" type="number" step="0.5" value={h} onChange={(e) => setH(e.target.value)} suffix="cm" />
        </Card>
        <div className="grid grid-cols-2 gap-4">
          <Card><p className="text-xs text-slate-500">Du Bois</p><p className="text-3xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-2">{round(res.dubois, 2)} m²</p></Card>
          <Card><p className="text-xs text-slate-500">Mosteller</p><p className="text-3xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-2">{round(res.mosteller, 2)} m²</p></Card>
        </div>
      </div>
    </CalculatorShell>
  );
}

// 9. Weight Converter
export function WeightConverterPage() {
  const [val, setVal] = useState('72');
  const [from, setFrom] = useState<'kg' | 'lb' | 'st' | 'g' | 'oz'>('kg');
  const n = Number(val) || 0;
  const inKg = from === 'kg' ? n : from === 'lb' ? lbsToKg(n) : from === 'st' ? n * 6.35029318 : from === 'g' ? n / 1000 : n * 0.028349523125;

  return (
    <CalculatorShell
      calculatorId="weight-converter"
      title="Weight Converter"
      subtitle="Convert instantly between kilograms, pounds, stones, grams, and ounces."
      seoDescription="Free accurate weight unit converter for kg, lbs, stones, grams, and ounces."
      formulaTitle="Exact Conversion Constants"
      formulaText="1 lb = 0.45359237 kg  |  1 st = 14 lb = 6.350293 kg  |  1 oz = 28.3495 g"
      explanation="Uses exact international avoirdupois conversion constants."
      example="72 kg equals 158.73 lb or 11.34 stone."
      limitations="Display values are rounded for readability."
      faqs={[{ q: 'How many pounds are in 1 kilogram?', a: '1 kg ≈ 2.20462 pounds.' }]}
      relatedIds={['height-converter', 'food-energy-converter', 'bmi']}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <Input label="Value" type="number" step="0.01" value={val} onChange={(e) => setVal(e.target.value)} />
          <Select label="From unit" value={from} onChange={(e) => setFrom(e.target.value as typeof from)}>
            <option value="kg">Kilograms (kg)</option>
            <option value="lb">Pounds (lb)</option>
            <option value="st">Stones (st)</option>
            <option value="g">Grams (g)</option>
            <option value="oz">Ounces (oz)</option>
          </Select>
        </Card>
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'Kilograms', v: `${round(inKg, 2)} kg` },
            { label: 'Pounds', v: `${round(kgToLbs(inKg), 2)} lb` },
            { label: 'Stones', v: `${round(inKg / 6.35029318, 2)} st` },
            { label: 'Grams', v: `${Math.round(inKg * 1000).toLocaleString()} g` },
            { label: 'Ounces', v: `${round(inKg / 0.028349523125, 1)} oz` },
          ].map((x) => (
            <Card key={x.label}><p className="text-xs text-slate-500">{x.label}</p><p className="text-xl font-bold font-mono tabular-nums mt-1">{x.v}</p></Card>
          ))}
        </div>
      </div>
    </CalculatorShell>
  );
}

// 10. Height Converter
export function HeightConverterPage() {
  const [cm, setCm] = useState('175');
  const [ft, setFt] = useState('5');
  const [inch, setInch] = useState('9');

  const cmNum = Number(cm) || 0;
  const ftIn = cmToFtIn(cmNum);

  return (
    <CalculatorShell
      calculatorId="height-converter"
      title="Height Converter"
      subtitle="Convert between centimeters, meters, feet, and inches bidirectionally."
      seoDescription="Instant height converter between cm, meters, feet, and inches."
      formulaTitle="Exact Conversion Factor"
      formulaText="1 inch = 2.54 cm   |   1 foot = 12 inches = 30.48 cm"
      explanation="Edit either centimeters or feet/inches to convert immediately."
      example="175 cm equals 5 ft 8.9 in (68.9 inches)."
      limitations="Standard rounded values shown to 1 decimal place."
      faqs={[{ q: 'How many cm is 5 ft 9 in?', a: '5 × 30.48 + 9 × 2.54 = 175.26 cm.' }]}
      relatedIds={['weight-converter', 'bmi', 'ideal-weight']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-base font-semibold">Metric → Imperial</h2>
          <Input label="Centimeters" type="number" step="0.1" value={cm} onChange={(e) => { setCm(e.target.value); const c = cmToFtIn(Number(e.target.value) || 0); setFt(String(c.feet)); setInch(String(round(c.inches, 1))); }} suffix="cm" />
          <div className="pt-2 text-sm text-slate-600 dark:text-slate-400">
            Equals <span className="font-mono font-bold text-[#0F172A] dark:text-white">{ftIn.feet} ft {round(ftIn.inches, 1)} in</span> ({round(cmNum / 100, 2)} m · {round(cmNum / CM_PER_INCH, 1)} in)
          </div>
        </Card>
        <Card className="space-y-4">
          <h2 className="text-base font-semibold">Imperial → Metric</h2>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Feet" type="number" value={ft} onChange={(e) => { setFt(e.target.value); setCm(String(round(ftInToCm(Number(e.target.value) || 0, Number(inch) || 0), 1))); }} suffix="ft" />
            <Input label="Inches" type="number" step="0.5" value={inch} onChange={(e) => { setInch(e.target.value); setCm(String(round(ftInToCm(Number(ft) || 0, Number(e.target.value) || 0), 1))); }} suffix="in" />
          </div>
          <div className="pt-2 text-sm text-slate-600 dark:text-slate-400">
            Equals <span className="font-mono font-bold text-[#0F172A] dark:text-white">{round(ftInToCm(Number(ft) || 0, Number(inch) || 0), 1)} cm</span>
          </div>
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 11. Age Calculator
export function AgeCalculatorPage() {
  const [dob, setDob] = useState('1997-06-15');
  const [ref, setRef] = useState(todayIso());
  const age = useMemo(() => calcExactAge(dob, ref), [dob, ref]);

  return (
    <CalculatorShell
      calculatorId="age"
      title="Age Calculator"
      subtitle="Calculate exact chronological age in years, months, days, total days lived, and days until your next birthday."
      seoDescription="Calculate exact age between two dates in years, months, and days."
      formulaTitle="Calendar Date Difference"
      formulaText="Exact calendar year, month, and day subtraction accounting for variable month lengths."
      explanation="Enter your date of birth and an optional target date to inspect exact chronological age."
      example="Useful for verifying exact age inputs when computing BMR or pediatric growth boundaries."
      limitations="Standard Gregorian calendar calculation."
      faqs={[{ q: 'Can I calculate age on a future date?', a: 'Yes — change the "As of date" field to any date after birth.' }]}
      relatedIds={['calorie', 'bmr', 'rhr']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Input label="Date of birth" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          <Input label="As of date" type="date" value={ref} onChange={(e) => setRef(e.target.value)} />
        </Card>
        <Card className="flex flex-col justify-center space-y-3">
          {!age ? (
            <SafetyNotice type="warning" title="Invalid dates">Date of birth must be earlier than the reference date.</SafetyNotice>
          ) : (
            <>
              <p className="text-xs text-slate-500">Exact Age</p>
              <p className="text-3xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {age.years} yrs · {age.months} mo · {age.days} d
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                Total days: {age.totalDays.toLocaleString()} · Next birthday in {age.nextBirthdayDays} days
              </p>
            </>
          )}
        </Card>
      </div>
    </CalculatorShell>
  );
}



// 12. FFMI Calculator
export function FfmiPage() {
  const { profile } = useApp();
  const [w, setW] = useState(String(round(profile.weightKg, 1)));
  const [h, setH] = useState(String(Math.round(profile.heightCm)));
  const [bf, setBf] = useState(String(profile.bodyFatPct ?? 18));
  const res = calcFfmi(Number(w) || 72, Number(h) || 175, Number(bf) || 18);

  return (
    <CalculatorShell
      calculatorId="ffmi"
      title="FFMI Calculator"
      subtitle="Calculate Fat-Free Mass Index (FFMI) and height-normalized FFMI."
      seoDescription="Calculate Fat-Free Mass Index and normalized FFMI using weight, height, and body fat percentage."
      formulaTitle="FFMI Formula"
      formulaText="FFMI = LeanMass(kg) ÷ Height(m)²   |   Normalized = FFMI + 6.1 × (1.8 − Height(m))"
      explanation="FFMI tracks lean tissue relative to height, making it useful alongside strength training progress."
      example="Typical untrained males often sit around 18–20; regular lifters often reach 20–23."
      limitations="Accuracy depends heavily on how reliably body fat percentage was measured."
      faqs={[{ q: 'Why normalize FFMI to 1.8 m?', a: 'Taller individuals naturally show slightly higher raw FFMI values, so height normalization helps comparisons.' }]}
      relatedIds={['body-fat', 'lean-body-mass', 'bmi']}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <Input label="Weight" type="number" step="0.1" value={w} onChange={(e) => setW(e.target.value)} suffix="kg" />
          <Input label="Height" type="number" value={h} onChange={(e) => setH(e.target.value)} suffix="cm" />
          <Input label="Body fat %" type="number" step="0.5" value={bf} onChange={(e) => setBf(e.target.value)} suffix="%" />
        </Card>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card><p className="text-xs text-slate-500">Lean Mass</p><p className="text-2xl font-bold font-mono tabular-nums mt-2">{round(res.leanMassKg, 1)} kg</p></Card>
          <Card><p className="text-xs text-slate-500">FFMI</p><p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-2">{round(res.ffmi, 1)}</p></Card>
          <Card><p className="text-xs text-slate-500">Normalized</p><p className="text-2xl font-bold font-mono tabular-nums mt-2">{round(res.normalizedFfmi, 1)}</p></Card>
        </div>
      </div>
    </CalculatorShell>
  );
}

// 13. Resting Heart Rate Guide
export function RestingHeartRatePage() {
  const { profile } = useApp();
  const [age, setAge] = useState(String(profile.age));
  const [rhr, setRhr] = useState('64');
  const ageNum = Math.max(10, Math.min(100, Number(age) || 29));
  const rhrNum = Math.max(35, Math.min(130, Number(rhr) || 64));
  const estMax = 220 - ageNum;
  const hrr = estMax - rhrNum;
  const context =
    rhrNum < 55
      ? 'Lower range (common in endurance athletes, or review if dizzy/symptomatic)'
      : rhrNum <= 75
      ? 'Typical healthy adult resting range'
      : rhrNum <= 100
      ? 'Upper-normal adult resting range (60–100 bpm general clinical span)'
      : 'Above typical resting range (≥ 100 bpm) — consult a clinician if persistent';

  const zones = [
    { name: 'Zone 1 — Recovery (50–60%)', low: Math.round(rhrNum + hrr * 0.5), high: Math.round(rhrNum + hrr * 0.6) },
    { name: 'Zone 2 — Easy Aerobic (60–70%)', low: Math.round(rhrNum + hrr * 0.6), high: Math.round(rhrNum + hrr * 0.7) },
    { name: 'Zone 3 — Tempo (70–80%)', low: Math.round(rhrNum + hrr * 0.7), high: Math.round(rhrNum + hrr * 0.8) },
    { name: 'Zone 4 — Threshold (80–90%)', low: Math.round(rhrNum + hrr * 0.8), high: Math.round(rhrNum + hrr * 0.9) },
    { name: 'Zone 5 — Max Effort (90–100%)', low: Math.round(rhrNum + hrr * 0.9), high: estMax },
  ];

  return (
    <CalculatorShell
      calculatorId="rhr"
      title="Resting Heart Rate Guide"
      subtitle="Understand typical adult resting heart rate context and estimate Karvonen training zones."
      seoDescription="Educational resting heart rate guide and Karvonen training zone estimator."
      formulaTitle="Karvonen Heart Rate Reserve"
      formulaText="Est. Max HR = 220 − Age   |   Target = RHR + (Max HR − RHR) × Intensity%"
      explanation="Resting heart rate is best checked first thing in the morning while sitting quietly before caffeine."
      example="A 29-year-old with 64 bpm RHR has an estimated max HR of 191 bpm and Zone 2 around 140–153 bpm."
      limitations="Informational only — heart rate varies with stress, caffeine, fever, medications, and genetics. Always seek medical care for chest pain, dizziness, or persistently irregular pulse."
      faqs={[{ q: 'What is the typical adult resting heart rate range?', a: 'Most healthy adults fall between 60 and 100 beats per minute, while regular endurance exercisers often read lower.' }]}
      relatedIds={['exercise-calorie', 'tdee', 'age']}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4">
          <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} suffix="yrs" />
          <Input label="Resting heart rate" type="number" value={rhr} onChange={(e) => setRhr(e.target.value)} suffix="bpm" />
          <p className="text-sm text-slate-600 dark:text-slate-400 pt-2">{context}</p>
        </Card>
        <Card className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-semibold">Approximate Training Zones (Est. Max {estMax} bpm)</h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {zones.map((z) => (
              <div key={z.name} className="py-2.5 flex justify-between text-sm">
                <span className="text-slate-700 dark:text-slate-300">{z.name}</span>
                <span className="font-mono tabular-nums font-semibold">{z.low} – {z.high} bpm</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </CalculatorShell>
  );
}

// 14. Body Measurement Tracker
export function BodyMeasurementsPage() {
  const { measurements, addMeasurement, deleteMeasurement, showToast } = useApp();
  const [date, setDate] = useState(todayIso());
  const [waist, setWaist] = useState('');
  const [hip, setHip] = useState('');
  const [neck, setNeck] = useState('');
  const [chest, setChest] = useState('');
  const [arm, setArm] = useState('');
  const [thigh, setThigh] = useState('');
  const [notes, setNotes] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number(waist) && !Number(hip) && !Number(neck)) {
      showToast('Enter at least waist, hip, or neck measurement.', 'warning');
      return;
    }
    addMeasurement({
      date,
      waistCm: Math.max(0, Number(waist) || 0),
      hipCm: Math.max(0, Number(hip) || 0),
      neckCm: Math.max(0, Number(neck) || 0),
      chestCm: Number(chest) > 0 ? Number(chest) : undefined,
      armCm: Number(arm) > 0 ? Number(arm) : undefined,
      thighCm: Number(thigh) > 0 ? Number(thigh) : undefined,
      notes: notes.trim(),
    });
    setWaist('');
    setHip('');
    setNeck('');
    setChest('');
    setArm('');
    setThigh('');
    setNotes('');
    showToast('Saved body measurements locally.');
  };

  return (
    <CalculatorShell
      calculatorId="body-measurements"
      title="Body Measurement Tracker"
      subtitle="Track waist, hip, neck, chest, arm, and thigh circumferences privately in your browser."
      seoDescription="Log and compare body measurements privately over time."
      formulaTitle="Consistent Tape Measurement Protocol"
      formulaText="Measure at the exact same anatomical landmark, relaxed posture, and time of day."
      explanation="Body measurements often reveal body-composition progress even when scale weight fluctuates temporarily."
      example="Logging waist and hip monthly lets you track Waist-to-Height Ratio alongside scale trends."
      limitations="All records stay strictly in your browser localStorage."
      faqs={[{ q: 'How often should I measure?', a: 'Every 2 to 4 weeks is usually ideal because circumference changes occur gradually.' }]}
      relatedIds={['body-fat', 'whtr', 'whr']}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <form onSubmit={handleAdd} className="space-y-3.5">
            <h2 className="text-base font-semibold">Log New Entry (cm)</h2>
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Waist" type="number" step="0.1" value={waist} onChange={(e) => setWaist(e.target.value)} suffix="cm" />
              <Input label="Hip" type="number" step="0.1" value={hip} onChange={(e) => setHip(e.target.value)} suffix="cm" />
              <Input label="Neck" type="number" step="0.1" value={neck} onChange={(e) => setNeck(e.target.value)} suffix="cm" />
              <Input label="Chest" type="number" step="0.1" value={chest} onChange={(e) => setChest(e.target.value)} suffix="cm" />
              <Input label="Arm" type="number" step="0.1" value={arm} onChange={(e) => setArm(e.target.value)} suffix="cm" />
              <Input label="Thigh" type="number" step="0.1" value={thigh} onChange={(e) => setThigh(e.target.value)} suffix="cm" />
            </div>
            <Input label="Notes" placeholder="e.g., morning fasted" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <Button type="submit" className="w-full">Save Measurements</Button>
          </form>
        </Card>
        <Card className="lg:col-span-7">
          <h2 className="text-base font-semibold mb-4">Measurement History</h2>
          {measurements.length === 0 ? (
            <EmptyState title="No measurements logged yet" description="Use the form on the left to record your first circumference check-in." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 px-2 text-right">Waist</th>
                    <th className="py-2 px-2 text-right">Hip</th>
                    <th className="py-2 px-2 text-right">Neck</th>
                    <th className="py-2 px-2 text-right">Chest</th>
                    <th className="py-2 px-2 text-right">Arm</th>
                    <th className="py-2 px-2 text-right">Thigh</th>
                    <th className="py-2 pl-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {measurements.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 pr-3">
                        <span className="font-mono text-xs">{m.date}</span>
                        {m.notes && <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[140px]">{m.notes}</p>}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{m.waistCm || '—'}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{m.hipCm || '—'}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{m.neckCm || '—'}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{m.chestCm ?? '—'}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{m.armCm ?? '—'}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{m.thighCm ?? '—'}</td>
                      <td className="py-2.5 pl-2 text-right">
                        <button type="button" onClick={() => deleteMeasurement(m.id)} aria-label="Delete measurement" className="text-slate-400 hover:text-rose-600 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </CalculatorShell>
  );
}
