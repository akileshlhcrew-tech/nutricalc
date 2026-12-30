import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  Droplets,
  Info,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ACTIVITY_LEVELS,
  calcHydrationNeeds,
  cmToFtIn,
  ftInToCm,
  kgToLbs,
  lbsToKg,
  round,
} from '../utils/formulas';
import type { HydrationClimate } from '../utils/formulas';
import { readLocal, todayIso, uid, writeLocal } from '../utils/storage';
import {
  Breadcrumbs,
  Button,
  Card,
  Input,
  PageSeo,
  ProgressBar,
  SafeImage,
  SafetyNotice,
  SegmentedToggle,
  Select,
} from '../components/ui/Primitives';
import { SITE_IMAGES } from '../utils/images';
import { NutritionSubNav } from './FoodDatabasePage';
import type { ActivityLevel, Sex, WaterLogEntry } from '../types';

const WATER_STORAGE_KEY = 'nutricalc_water_today';

interface DailyWaterStorage {
  date: string;
  entries: WaterLogEntry[];
}

function loadTodayWater(): WaterLogEntry[] {
  const today = todayIso();
  const saved = readLocal<DailyWaterStorage | null>(WATER_STORAGE_KEY, null);
  if (!saved || saved.date !== today || !Array.isArray(saved.entries)) {
    return [];
  }
  return saved.entries;
}

function nowTimeString(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function WaterIntakePage() {
  const { profile, updateProfile, showToast } = useApp();

  // User inputs
  const [age, setAge] = useState(String(profile.age));
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ftin'>('cm');
  const [heightCm, setHeightCm] = useState(String(Math.round(profile.heightCm)));
  const initFtIn = cmToFtIn(profile.heightCm);
  const [heightFt, setHeightFt] = useState(String(initFtIn.feet));
  const [heightIn, setHeightIn] = useState(String(Math.round(initFtIn.inches)));

  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  const [weightInput, setWeightInput] = useState(String(round(profile.weightKg, 1)));

  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activityLevel);
  const [exerciseMinutes, setExerciseMinutes] = useState('30');
  const [climate, setClimate] = useState<HydrationClimate>('moderate');
  const [glassSizeMl, setGlassSizeMl] = useState('250');

  // Local daily tracker (current day only — no Favorites or History)
  const [entries, setEntries] = useState<WaterLogEntry[]>(() => loadTodayWater());
  const [currentIntakeOverrideMl, setCurrentIntakeOverrideMl] = useState<string>('');
  const [customMl, setCustomMl] = useState('300');
  const [customLabel, setCustomLabel] = useState('Water');

  useEffect(() => {
    writeLocal(WATER_STORAGE_KEY, { date: todayIso(), entries });
  }, [entries]);

  const handleHeightUnitChange = (next: 'cm' | 'ftin') => {
    if (next === heightUnit) return;
    if (next === 'ftin') {
      const converted = cmToFtIn(Number(heightCm) || 170);
      setHeightFt(String(converted.feet));
      setHeightIn(String(Math.round(converted.inches)));
    } else {
      const cmVal = ftInToCm(Number(heightFt) || 5, Number(heightIn) || 7);
      setHeightCm(String(Math.round(cmVal)));
    }
    setHeightUnit(next);
  };

  const handleWeightUnitChange = (next: 'kg' | 'lb') => {
    if (next === weightUnit) return;
    const val = Number(weightInput) || 70;
    if (next === 'lb') {
      setWeightInput(String(round(kgToLbs(val), 1)));
    } else {
      setWeightInput(String(round(lbsToKg(val), 1)));
    }
    setWeightUnit(next);
  };

  const effectiveHeightCm =
    heightUnit === 'cm'
      ? Number(heightCm) || 170
      : ftInToCm(Number(heightFt) || 5, Number(heightIn) || 7);

  const effectiveWeightKg =
    weightUnit === 'kg'
      ? Number(weightInput) || 70
      : lbsToKg(Number(weightInput) || 154);

  const result = useMemo(
    () =>
      calcHydrationNeeds({
        age: Number(age) || 30,
        sex,
        heightCm: effectiveHeightCm,
        weightKg: effectiveWeightKg,
        activityLevel,
        exerciseMinutes: Number(exerciseMinutes) || 0,
        climate,
        glassSizeMl: Number(glassSizeMl) || 250,
      }),
    [age, sex, effectiveHeightCm, effectiveWeightKg, activityLevel, exerciseMinutes, climate, glassSizeMl]
  );

  const trackedTotalMl = useMemo(() => entries.reduce((sum, e) => sum + e.amountMl, 0), [entries]);
  const baselineOffsetMl = Math.max(0, Math.round(Number(currentIntakeOverrideMl) || 0));
  const totalCurrentMl = trackedTotalMl + baselineOffsetMl;
  const targetMl = Math.round(result.drinkingWaterLiters * 1000);
  const remainingMl = Math.max(0, targetMl - totalCurrentMl);
  const remainingGlasses = round(remainingMl / result.glassSizeMl, 1);
  const progressPct = targetMl > 0 ? Math.min(100, Math.round((totalCurrentMl / targetMl) * 100)) : 0;

  const addWaterEntry = (amountMl: number, label = 'Water') => {
    const cleanAmount = Math.round(Number(amountMl));
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0 || cleanAmount > 2500) {
      showToast('Enter a quantity between 1 ml and 2,500 ml per entry.', 'warning');
      return;
    }
    const entry: WaterLogEntry = {
      id: uid('w'),
      time: nowTimeString(),
      amountMl: cleanAmount,
      label: label.trim() || 'Water',
    };
    setEntries((prev) => [entry, ...prev]);
    showToast(`Added ${cleanAmount} ml (${entry.label}).`);
  };

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const resetToday = () => {
    setEntries([]);
    setCurrentIntakeOverrideMl('');
    showToast('Today’s water tracker entries have been cleared.', 'info');
  };

  const formatDeltaL = (val: number) => `${val > 0 ? '+' : ''}${val.toFixed(2)} L`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title="Personalized Water Intake Calculator"
        description="Estimate daily total fluid and drinking-water targets transparently using age, sex, body weight, activity, exercise, and climate — plus a private local daily water tracker."
      />
      <Breadcrumbs items={[{ label: 'Nutrition', to: '/food-calorie-calculator' }, { label: 'Water Intake Calculator' }]} />
      <NutritionSubNav active="water" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6">
        <div className="lg:col-span-7">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Personalized Water Intake Calculator
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Estimate your approximate total fluid requirement and suggested drinking-water target using transparent National Academies (IOM) and exercise hydration principles, then track today’s intake privately in your browser.
          </p>
        </div>
        <div className="lg:col-span-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
          <SafeImage
            src={SITE_IMAGES.hydrationFreshWater.src}
            alt={SITE_IMAGES.hydrationFreshWater.alt}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Prominent Health Safety Warning */}
      <div className="mb-6">
        <SafetyNotice type="warning" title="Important Hydration Safety Notice — Not a Medical Prescription">
          Hydration requirements vary significantly from person to person depending on sweat rate, diet, medications, and health status. Do <strong>not</strong> use generic calculator estimates if you have <strong>kidney disease, heart failure or other heart conditions, liver disease, or any medically prescribed fluid restriction</strong> — always follow your physician’s specific target. Avoid forcing excessive water intake, which can cause dangerously low blood sodium (hyponatremia).
        </SafetyNotice>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: User Inputs */}
        <Card className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Your Hydration Inputs</h2>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Age"
              type="number"
              min={14}
              max={110}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              suffix="yrs"
            />
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Gender</span>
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

          {/* Height */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Height</span>
              <SegmentedToggle
                value={heightUnit}
                onChange={handleHeightUnitChange}
                options={[
                  { value: 'cm', label: 'cm' },
                  { value: 'ftin', label: 'ft-in' },
                ]}
              />
            </div>
            {heightUnit === 'cm' ? (
              <Input
                label=""
                aria-label="Height in cm"
                type="number"
                min={120}
                max={240}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                suffix="cm"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label=""
                  aria-label="Height feet"
                  type="number"
                  min={4}
                  max={8}
                  value={heightFt}
                  onChange={(e) => setHeightFt(e.target.value)}
                  suffix="ft"
                />
                <Input
                  label=""
                  aria-label="Height inches"
                  type="number"
                  min={0}
                  max={11}
                  value={heightIn}
                  onChange={(e) => setHeightIn(e.target.value)}
                  suffix="in"
                />
              </div>
            )}
          </div>

          {/* Weight */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Weight</span>
              <SegmentedToggle
                value={weightUnit}
                onChange={handleWeightUnitChange}
                options={[
                  { value: 'kg', label: 'kg' },
                  { value: 'lb', label: 'lbs' },
                ]}
              />
            </div>
            <Input
              label=""
              aria-label={`Weight in ${weightUnit}`}
              type="number"
              min={weightUnit === 'kg' ? 30 : 66}
              max={weightUnit === 'kg' ? 250 : 550}
              step="0.5"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              suffix={weightUnit}
            />
          </div>

          <Select
            label="Daily activity level"
            value={activityLevel}
            onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
          >
            {ACTIVITY_LEVELS.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.label} — {lvl.description}
              </option>
            ))}
          </Select>

          <Input
            label="Daily exercise duration"
            type="number"
            min={0}
            max={360}
            value={exerciseMinutes}
            onChange={(e) => setExerciseMinutes(e.target.value)}
            suffix="min"
          />

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Climate</span>
            <SegmentedToggle
              value={climate}
              onChange={setClimate}
              className="w-full grid grid-cols-3"
              options={[
                { value: 'cold', label: 'Cold' },
                { value: 'moderate', label: 'Moderate' },
                { value: 'hot', label: 'Hot' },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Prior intake today (opt.)"
              type="number"
              min={0}
              max={6000}
              step="50"
              placeholder="0"
              value={currentIntakeOverrideMl}
              onChange={(e) => setCurrentIntakeOverrideMl(e.target.value)}
              suffix="ml"
              helper="Added to logged entries"
            />
            <Input
              label="Preferred glass size"
              type="number"
              min={100}
              max={1000}
              step="25"
              value={glassSizeMl}
              onChange={(e) => setGlassSizeMl(e.target.value)}
              suffix="ml"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[200, 250, 300, 350, 500].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setGlassSizeMl(String(sz))}
                className={`px-2.5 py-1 text-xs rounded border cursor-pointer transition-colors ${
                  Number(glassSizeMl) === sz
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 font-medium'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                {sz} ml glass
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              updateProfile({ waterLitersGoal: round(result.drinkingWaterLiters, 1) });
              showToast(`Saved ${round(result.drinkingWaterLiters, 1)} L drinking-water target.`);
            }}
          >
            Save Target to Local Profile
          </Button>
        </Card>

        {/* Right: Results, Tracker & Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          {/* Primary Results Summary */}
          <Card className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/25 p-4">
                <p className="text-xs font-medium text-sky-800 dark:text-sky-300">
                  Suggested Drinking-Water Target (~80%)
                </p>
                <p className="text-4xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400 mt-1">
                  {result.drinkingWaterLiters.toFixed(2)} L
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  ≈ {result.glassesApprox} glasses × {result.glassSizeMl} ml · Range {result.rangeLowLiters.toFixed(1)}–{result.rangeHighLiters.toFixed(1)} L
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1120] p-4">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Est. Total Daily Fluid (Food + Drinks)
                </p>
                <p className="text-4xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-1">
                  {result.totalFluidLiters.toFixed(2)} L
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  Includes ≈ {result.foodWaterLiters.toFixed(2)} L (~20%) from foods
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Current Intake</p>
                <p className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {(totalCurrentMl / 1000).toFixed(2)} L
                </p>
                <p className="text-[11px] text-slate-500 font-mono tabular-nums">{totalCurrentMl} ml</p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Remaining Target</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#0F172A] dark:text-white">
                  {(remainingMl / 1000).toFixed(2)} L
                </p>
                <p className="text-[11px] text-slate-500 font-mono tabular-nums">≈ {remainingGlasses} glasses</p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Glass Size</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#0F172A] dark:text-white">
                  {result.glassSizeMl} ml
                </p>
                <p className="text-[11px] text-slate-500">{Math.round(result.glassesApprox)} glasses/day</p>
              </div>
            </div>

            <ProgressBar
              label={`Daily Drinking-Water Progress (${progressPct}%)`}
              value={totalCurrentMl}
              max={targetMl}
              unit="ml"
              colorClass="bg-sky-600"
            />

            {(result.wasCappedForSafety || result.exerciseWasCapped || result.ageNote) && (
              <div className="space-y-2 pt-1">
                {result.wasCappedForSafety && (
                  <p className="text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      The suggested drinking-water target is capped at 4.50 L/day to avoid recommending excessive intake. For heavy endurance training or extreme heat, monitor sweat loss and electrolytes individually.
                    </span>
                  </p>
                )}
                {result.exerciseWasCapped && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Exercise fluid allowance is capped at +1.50 L/day here. Long endurance sessions (&gt;90 min) should be guided by individual pre/post-exercise weight checks and appropriate electrolyte intake.
                    </span>
                  </p>
                )}
                {result.ageNote && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{result.ageNote}</span>
                  </p>
                )}
              </div>
            )}
          </Card>

          {/* Daily Water Tracker */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400" /> Today’s Water Tracker
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Saved locally for {todayIso()} only — automatically resets each new day.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={resetToday}
                disabled={entries.length === 0 && !currentIntakeOverrideMl}
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Today
              </Button>
            </div>

            {/* Quick-add buttons */}
            <div className="flex flex-wrap gap-2">
              {[150, 250, 500].map((ml) => (
                <Button
                  key={ml}
                  size="sm"
                  variant="secondary"
                  onClick={() => addWaterEntry(ml, 'Water')}
                >
                  <Plus className="w-3.5 h-3.5" /> {ml} ml
                </Button>
              ))}
              {Number(glassSizeMl) > 0 && ![150, 250, 500].includes(Number(glassSizeMl)) && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addWaterEntry(Number(glassSizeMl), '1 Glass')}
                >
                  <Plus className="w-3.5 h-3.5" /> {Number(glassSizeMl)} ml (my glass)
                </Button>
              )}
            </div>

            {/* Custom quantity */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addWaterEntry(Number(customMl), customLabel);
              }}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-2 border-t border-slate-100 dark:border-slate-800"
            >
              <div className="sm:col-span-4">
                <Input
                  label="Custom quantity"
                  type="number"
                  min={1}
                  max={2500}
                  value={customMl}
                  onChange={(e) => setCustomMl(e.target.value)}
                  suffix="ml"
                />
              </div>
              <div className="sm:col-span-5">
                <Input
                  label="Beverage label"
                  type="text"
                  placeholder="e.g., Water, Herbal tea"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                />
              </div>
              <div className="sm:col-span-3">
                <Button type="submit" className="w-full">
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </div>
            </form>

            {/* Logged entries for today */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              {entries.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                  No water entries logged yet today. Use a quick-add button above to record your first drink.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                  {entries.map((entry) => (
                    <div key={entry.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                          {entry.time}
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {entry.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono tabular-nums text-xs font-semibold text-sky-700 dark:text-sky-400">
                          +{entry.amountMl} ml
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteEntry(entry.id)}
                          aria-label={`Remove ${entry.amountMl} ml entry`}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Suggested Hydration Schedule */}
          <Card className="space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Suggested Daily Hydration Schedule
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Spreading intake evenly supports comfort and steady hydration rather than drinking large volumes at once.
            </p>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.schedule.map((slot, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-16 shrink-0 text-xs font-mono font-medium text-emerald-700 dark:text-emerald-400">
                      {slot.time}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300 truncate">{slot.label}</span>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#0F172A] dark:text-white shrink-0">
                    ~{slot.amountMl} ml
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Transparent Methodology Breakdown */}
      <Card className="mt-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Transparent Estimation Breakdown &amp; Assumptions
          </h2>
          <Link
            to="/scientific-references/established-hydration-guidelines"
            className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            View Scientific References →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Step-by-step components
            </h3>
            <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
              <div className="py-2 flex justify-between gap-3">
                <dt className="text-slate-600 dark:text-slate-400">Baseline beverages (NASEM/IOM ~80% share)</dt>
                <dd className="font-mono tabular-nums font-medium">{result.baseBeverageLiters.toFixed(2)} L</dd>
              </div>
              <div className="py-2 flex justify-between gap-3">
                <dt className="text-slate-600 dark:text-slate-400">Body weight adjustment (capped ±0.45 L)</dt>
                <dd className="font-mono tabular-nums font-medium">{formatDeltaL(result.weightAdjustmentLiters)}</dd>
              </div>
              <div className="py-2 flex justify-between gap-3">
                <dt className="text-slate-600 dark:text-slate-400">Daily lifestyle activity allowance</dt>
                <dd className="font-mono tabular-nums font-medium">{formatDeltaL(result.activityAdjustmentLiters)}</dd>
              </div>
              <div className="py-2 flex justify-between gap-3">
                <dt className="text-slate-600 dark:text-slate-400">Exercise allowance ({exerciseMinutes || 0} min)</dt>
                <dd className="font-mono tabular-nums font-medium">{formatDeltaL(result.exerciseAdjustmentLiters)}</dd>
              </div>
              <div className="py-2 flex justify-between gap-3">
                <dt className="text-slate-600 dark:text-slate-400">Climate adjustment ({climate})</dt>
                <dd className="font-mono tabular-nums font-medium">{formatDeltaL(result.climateAdjustmentLiters)}</dd>
              </div>
              <div className="py-2 flex justify-between gap-3 font-semibold text-sky-700 dark:text-sky-400">
                <dt>Suggested drinking-water target</dt>
                <dd className="font-mono tabular-nums">{result.drinkingWaterLiters.toFixed(2)} L</dd>
              </div>
              <div className="py-2 flex justify-between gap-3 font-semibold text-[#0F172A] dark:text-white">
                <dt>Est. total daily fluids (+ ~20% from food)</dt>
                <dd className="font-mono tabular-nums">{result.totalFluidLiters.toFixed(2)} L</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Key assumptions &amp; practical cues
            </h3>
            <p>
              The <strong>National Academies (2004/2005)</strong> report notes that healthy adults typically obtain roughly <strong>80%</strong> of total water from drinking water and other beverages and roughly <strong>20%</strong> from solid foods (fruits, vegetables, soups, dals, cooked grains).
            </p>
            <p>
              No single formula predicts an exact personal water requirement. Your height ({Math.round(effectiveHeightCm)} cm) provides general body-size context alongside weight, while actual needs shift day to day with humidity, salt intake, caffeine, fever, and sweat rate.
            </p>
            <p>
              For most healthy adults, combining <strong>thirst cues</strong> with <strong>pale-yellow urine color</strong> is more reliable than forcing rigid hourly quotas.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
