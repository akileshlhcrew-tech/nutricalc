import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Download,
  Droplets,
  ExternalLink,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LIFE_STAGE_LABELS } from '../data/nutrientReferences';
import {
  aggregateDailyMicronutrients,
  aggregateDailySaturatedFat,
  calculateDailyNutrientRequirements,
  getFoodRecommendations,
  mapActivityToIcmrWorkTier,
  type ResolvedMicronutrient,
} from '../utils/nutrientRequirements';
import { cmToFtIn, ftInToCm, kgToLbs, lbsToKg, round } from '../utils/formulas';
import { exportToCsv } from '../utils/exports';
import { todayIso } from '../utils/storage';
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
import type { NutrientStandard, Sex, WaterLogEntry } from '../types';

type StatusFilter = 'all' | 'below' | 'meeting' | 'above';
type NutrientStatus = 'unavailable' | 'below' | 'meeting' | 'above';

const WATER_STORAGE_KEY = 'nutricalc_water_today';

function readTodayWaterMl(): number {
  try {
    const raw = localStorage.getItem(WATER_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; entries?: WaterLogEntry[] };
    if (parsed.date !== todayIso() || !Array.isArray(parsed.entries)) return 0;
    return parsed.entries.reduce((sum, entry) => sum + Math.max(0, Number(entry.amountMl) || 0), 0);
  } catch {
    return 0;
  }
}

function isSupplementOnlyUl(item: ResolvedMicronutrient): boolean {
  const note = (item.stageValue?.ulNote ?? '').toLowerCase();
  return (
    note.includes('supplement') ||
    note.includes('synthetic') ||
    note.includes('preformed') ||
    note.includes('fortified')
  );
}

function getNutrientStatus(
  item: ResolvedMicronutrient,
  consumed: number | null
): NutrientStatus {
  if (!item.stageValue || consumed === null) return 'unavailable';
  const target = item.stageValue.target;
  if (item.meta.isLimitMetric) {
    // For sodium (limit metric): <= 100% is meeting safe intake, > 100% is above limit
    return consumed > target ? 'above' : 'meeting';
  }
  const ul = item.stageValue.ul;
  if (ul !== undefined && !isSupplementOnlyUl(item) && consumed > ul) return 'above';
  if (consumed >= target) return 'meeting';
  return 'below';
}

function formatNum(value: number, unit: string): string {
  if (unit === 'IU') return Math.round(value).toLocaleString();
  if (value >= 100) return Math.round(value).toLocaleString();
  if (value >= 10) return round(value, 1).toString();
  return round(value, 2).toString();
}

export function DailyNutritionPage() {
  const { profile, updateProfile, allFoods, diaryEntries, showToast } = useApp();
  const [date, setDate] = useState(todayIso());
  const [showProfileEditor, setShowProfileEditor] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const isImperial = profile.unitSystem === 'imperial';
  const ftIn = cmToFtIn(profile.heightCm);
  const weightLbs = round(kgToLbs(profile.weightKg), 1);

  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [ageInput, setAgeInput] = useState(String(profile.age));
  const [heightCmInput, setHeightCmInput] = useState(String(Math.round(profile.heightCm)));
  const [heightFtInput, setHeightFtInput] = useState(String(ftIn.feet));
  const [heightInInput, setHeightInInput] = useState(String(ftIn.inches));
  const [weightKgInput, setWeightKgInput] = useState(String(round(profile.weightKg, 1)));
  const [weightLbsInput, setWeightLbsInput] = useState(String(weightLbs));

  useEffect(() => {
    if (focusedField !== 'age') setAgeInput(String(profile.age));
    if (focusedField !== 'heightCm') setHeightCmInput(String(Math.round(profile.heightCm)));
    if (focusedField !== 'heightFt') setHeightFtInput(String(ftIn.feet));
    if (focusedField !== 'heightIn') setHeightInInput(String(ftIn.inches));
    if (focusedField !== 'weightKg') setWeightKgInput(String(round(profile.weightKg, 1)));
    if (focusedField !== 'weightLbs') setWeightLbsInput(String(weightLbs));
  }, [profile.age, profile.heightCm, profile.weightKg, profile.unitSystem, focusedField, ftIn.feet, ftIn.inches, weightLbs]);

  const plan = useMemo(() => calculateDailyNutrientRequirements(profile), [profile]);
  const dayEntries = useMemo(() => diaryEntries.filter((e) => e.date === date), [diaryEntries, date]);

  const macroTotals = useMemo(
    () =>
      dayEntries.reduce(
        (acc, e) => ({
          calories: acc.calories + e.calories,
          protein: acc.protein + e.protein,
          carbs: acc.carbs + e.carbs,
          fat: acc.fat + e.fat,
          fiber: acc.fiber + e.fiber,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
      ),
    [dayEntries]
  );

  const satFatAgg = useMemo(
    () => aggregateDailySaturatedFat(dayEntries, allFoods),
    [dayEntries, allFoods]
  );

  const microAgg = useMemo(
    () => aggregateDailyMicronutrients(dayEntries, allFoods),
    [dayEntries, allFoods]
  );

  const loggedWaterMl = useMemo(() => {
    if (date !== todayIso()) return 0;
    return readTodayWaterMl();
  }, [date]);

  const showPregnancyControls = profile.sex === 'female' && profile.age >= 14 && profile.age <= 50;

  const filterList = (items: ResolvedMicronutrient[]) => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (q && !item.meta.name.toLowerCase().includes(q) && !item.meta.shortName.toLowerCase().includes(q)) {
        return false;
      }
      if (statusFilter === 'all') return true;
      const status = getNutrientStatus(item, microAgg[item.meta.key].consumed);
      return status === statusFilter;
    });
  };

  const filteredVitamins = useMemo(
    () => filterList(plan.vitamins),
    [plan.vitamins, search, statusFilter, microAgg]
  );
  const filteredMinerals = useMemo(
    () => filterList(plan.minerals),
    [plan.minerals, search, statusFilter, microAgg]
  );

  const counts = useMemo(() => {
    let below = 0;
    let meeting = 0;
    let above = 0;
    let unavailable = 0;
    for (const item of plan.allMicronutrients) {
      const s = getNutrientStatus(item, microAgg[item.meta.key].consumed);
      if (s === 'below') below += 1;
      else if (s === 'meeting') meeting += 1;
      else if (s === 'above') above += 1;
      else unavailable += 1;
    }
    return { below, meeting, above, unavailable };
  }, [plan.allMicronutrients, microAgg]);

  const handleExportCsv = () => {
    const standardLabel =
      plan.standardRequested === 'icmr_nin' ? 'ICMR-NIN 2020' : 'NASEM / NIH ODS DRI';
    const rows = plan.allMicronutrients.map((item) => {
      const agg = microAgg[item.meta.key];
      const consumed = agg.consumed;
      const sv = item.stageValue;
      const target = sv ? sv.target : null;
      const pct =
        consumed !== null && target !== null && target > 0
          ? Math.round((consumed / target) * 100)
          : 'Data unavailable';
      const remaining =
        consumed !== null && target !== null
          ? round(Math.max(0, target - consumed), 2)
          : 'Data unavailable';
      return {
        Date: date,
        Group: item.meta.group === 'vitamin' ? 'Vitamin' : 'Mineral',
        Nutrient: item.meta.name,
        LifeStage: LIFE_STAGE_LABELS[plan.lifeStage],
        AgeCategory: sv?.ageCategory ?? LIFE_STAGE_LABELS[plan.lifeStage],
        SexCategory: sv?.sexCategory ?? (profile.sex === 'male' ? 'Male' : 'Female'),
        ActivityCategory: sv?.activityCategory ?? 'Not applicable',
        ReferenceBasis: sv?.referenceBasis ?? 'Data unavailable',
        Standard: sv?.sourceStandard ?? standardLabel,
        ReferenceType: sv?.refType ?? 'Data unavailable',
        EAR: sv?.ear ?? 'Not published',
        DailyTarget: target ?? 'Data unavailable',
        Unit: item.meta.unit,
        UpperLimit: sv ? (sv.ul ?? 'Not established') : 'Data unavailable',
        Consumed: consumed !== null ? consumed : 'Data unavailable',
        Remaining: remaining,
        PercentOfTarget: pct,
      };
    });
    exportToCsv(`nutricalc-daily-nutrients-${date}.csv`, rows);
    showToast('Exported daily nutrient summary CSV.');
  };

  const renderNutrientCard = (item: ResolvedMicronutrient) => {
    const agg = microAgg[item.meta.key];
    const consumed = agg.consumed;
    const sv = item.stageValue;
    const target = sv?.target ?? null;
    const ul = sv?.ul;
    const unit = item.meta.unit;
    const status = getNutrientStatus(item, consumed);
    const pct =
      consumed !== null && target !== null && target > 0
        ? Math.round((consumed / target) * 100)
        : null;
    const barPct = pct !== null ? Math.min(100, pct) : 0;
    const supplementUlOnly = isSupplementOnlyUl(item);
    const overUl = consumed !== null && ul !== undefined && consumed > ul;
    const overDietaryUl = overUl && !supplementUlOnly;
    const isExpanded = expandedKey === item.meta.key;
    const recs = getFoodRecommendations(
      item.meta.key,
      allFoods,
      'other',
      4
    );

    let barColor = 'bg-slate-300 dark:bg-slate-700';
    if (status === 'meeting') barColor = 'bg-emerald-600';
    else if (status === 'below') barColor = 'bg-sky-600';
    else if (status === 'above') barColor = item.meta.isLimitMetric || overDietaryUl ? 'bg-rose-500' : 'bg-amber-500';

    const statusLabel =
      status === 'unavailable'
        ? 'Data unavailable'
        : status === 'above'
          ? item.meta.isLimitMetric
            ? 'Above limit'
            : 'Above UL'
          : status === 'meeting'
            ? item.meta.isLimitMetric
              ? 'Within limit'
              : 'Meeting target'
            : 'Below target';

    const statusClass =
      status === 'unavailable'
        ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
        : status === 'meeting'
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
          : status === 'above'
            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
            : 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300';

    return (
      <Card key={item.meta.key} className="p-4 md:p-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white leading-snug">
              {item.meta.name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {sv ? sv.refType : 'Data unavailable'}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded font-medium ${
                  !sv
                    ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                }`}
              >
                {sv
                  ? `${sv.sourceStandard}${sv.activityTierNote ? ` · ${sv.activityTierNote}` : ''}`
                  : plan.standardRequested === 'icmr_nin'
                    ? 'ICMR-NIN 2020'
                    : 'NASEM / NIH ODS DRI'}
              </span>
            </div>
          </div>
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${statusClass}`}>
            {statusLabel}
          </span>
        </div>

        {/* Numbers Row */}
        <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200/70 dark:border-slate-800 p-2.5 text-xs">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {item.meta.isLimitMetric ? 'Daily Limit' : 'Target'}
            </p>
            <p
              className={`font-mono tabular-nums font-semibold mt-0.5 ${
                target === null ? 'italic font-normal text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'
              }`}
            >
              {target === null
                ? 'Data unavailable'
                : `${item.meta.isLimitMetric ? '<' : ''}${formatNum(target, unit)} ${unit}`}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Consumed</p>
            <p
              className={`font-mono tabular-nums font-semibold mt-0.5 ${
                consumed === null ? 'italic font-normal text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'
              }`}
            >
              {consumed === null ? 'Data unavailable' : `${formatNum(consumed, unit)} ${unit}`}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {item.meta.isLimitMetric
                ? consumed !== null && target !== null && consumed > target
                  ? 'Over by'
                  : 'Headroom'
                : 'Remaining'}
            </p>
            <p className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
              {consumed === null || target === null
                ? '—'
                : item.meta.isLimitMetric && consumed > target
                  ? `${formatNum(consumed - target, unit)} ${unit}`
                  : `${formatNum(Math.max(0, target - consumed), unit)} ${unit}`}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${barPct}%` }} />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              {target === null
                ? 'No reference in selected standard'
                : pct !== null
                  ? `${pct}% of ${item.meta.isLimitMetric ? 'limit' : 'target'}`
                  : 'No verified foods logged'}
            </span>
            {target === null ? (
              <span>UL: Data unavailable</span>
            ) : ul !== undefined ? (
              <span className="font-mono tabular-nums">
                UL: {formatNum(ul, unit)} {unit}
              </span>
            ) : (
              <span>No UL set</span>
            )}
          </div>
        </div>

        {overUl && sv && (
          <div
            className={`flex items-start gap-2 rounded-lg border p-2 text-[11px] ${
              supplementUlOnly
                ? 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-800 dark:text-rose-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              {supplementUlOnly
                ? `Total food intake is above ${formatNum(ul!, unit)} ${unit}, which is a reference UL for non-food/supplemental forms only${sv.ulNote ? ` (${sv.ulNote})` : ''}.`
                : `Exceeds ${item.meta.isLimitMetric ? 'safe intake limit' : 'Tolerable Upper Intake Level (UL)'}${sv.ulNote ? ` (${sv.ulNote})` : ''}.`}
            </span>
          </div>
        )}

        {agg.trackedFoodCount > 0 && agg.missingFoodCount > 0 && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Based on {agg.trackedFoodCount} logged food{agg.trackedFoodCount > 1 ? 's' : ''}; {agg.missingFoodCount} lacked verified data for this nutrient.
          </p>
        )}

        <button
          type="button"
          onClick={() => setExpandedKey(isExpanded ? null : item.meta.key)}
          className="mt-auto pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
        >
          <span>{isExpanded ? 'Hide details & sources' : 'Details, food sources & citation'}</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {isExpanded && (
          <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 pt-1">
            {sv && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                <strong>Reference basis:</strong> {sv.referenceBasis ?? 'Age/sex reference'} · {sv.ageCategory ?? LIFE_STAGE_LABELS[plan.lifeStage]} · Sex: {sv.sexCategory ?? (profile.sex === 'male' ? 'Male' : 'Female')}
                {sv.activityCategory ? ` · ${sv.activityCategory}` : ''}
                {sv.ear !== undefined ? ` · EAR: ${formatNum(sv.ear, unit)} ${unit}` : ''}. Height and weight do not independently scale this reference value.
              </p>
            )}
            {item.meta.unitNote && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                <strong>Unit note:</strong> {item.meta.unitNote}
              </p>
            )}
            <div>
              <p className="font-semibold text-slate-900 dark:text-white mb-0.5">Body functions</p>
              <p className="leading-relaxed">{item.meta.functions}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white mb-0.5">Deficiency / excess context</p>
              <p className="leading-relaxed">{item.meta.deficiencyInfo}</p>
            </div>
            {item.meta.pregnancyLactationNote && (
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-2.5 text-amber-900 dark:text-amber-100">
                <p className="font-semibold mb-0.5">Pregnancy / breastfeeding note</p>
                <p className="leading-relaxed">{item.meta.pregnancyLactationNote}</p>
              </div>
            )}
            <div>
              <p className="font-semibold text-slate-900 dark:text-white mb-1">
                Top food sources in database
              </p>
              {recs.length > 0 ? (
                <ul className="space-y-1">
                  {recs.map(({ food, amount }) => (
                    <li key={food.id} className="flex items-center justify-between gap-2 rounded bg-slate-50 dark:bg-[#0B1120] px-2 py-1">
                      <span className="truncate">
                        {food.name}{' '}
                        <span className="text-[10px] text-slate-400">({food.isVegetarian ? 'Veg' : 'Non-Veg'})</span>
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-emerald-700 dark:text-emerald-400 shrink-0">
                        {formatNum(amount, unit)} {unit} / srv
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] italic text-slate-500 dark:text-slate-400">
                  No verified numeric entries in the database yet. Common examples: {item.meta.foodSourceExamples.join(', ')}.
                </p>
              )}
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white mb-0.5">Limitations & UL notes</p>
              <p className="leading-relaxed text-slate-500 dark:text-slate-400">{item.meta.limitations}</p>
            </div>
            <div className="pt-1">
              <a
                href={item.meta.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
              >
                <span>
                  {item.meta.sourceName} ({item.meta.publicationYear})
                </span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title="Personalized Daily Nutrient Requirements"
        description="Calculate personalized daily macronutrients, 13 vitamins, 14 minerals, fibre, and water intake using ICMR-NIN 2020 or NASEM / NIH ODS DRI standards integrated with your food diary."
      />
      <Breadcrumbs items={[{ label: 'Nutrition', to: '/food-calorie-calculator' }, { label: 'Daily Nutrient Targets' }]} />
      <NutritionSubNav active="daily" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6">
        <div className="lg:col-span-7 flex flex-col items-start gap-4">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Daily Nutrient Requirements &amp; Summary
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Personalized daily targets for calories, macronutrients, all 13 vitamins, all 14 minerals, fibre, and water — synced live with your Food Diary and Water Tracker.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              type="date"
              aria-label="Summary date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111A2E]"
            />
            <Button variant="outline" size="sm" onClick={() => setShowProfileEditor((v) => !v)}>
              <SlidersHorizontal className="w-3.5 h-3.5" /> {showProfileEditor ? 'Hide Profile' : 'Edit Profile'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="w-3.5 h-3.5" /> CSV
            </Button>
          </div>
        </div>
        <div className="lg:col-span-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
          <SafeImage
            src={SITE_IMAGES.vitaminsMineralsProduce.src}
            alt={SITE_IMAGES.vitaminsMineralsProduce.alt}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Personalized Profile Editor */}
      {showProfileEditor && (
        <Card className="mb-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Personalized Profile Inputs</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Active life stage: <strong className="text-slate-800 dark:text-slate-200">{LIFE_STAGE_LABELS[plan.lifeStage]}</strong>
                {plan.standardRequested === 'icmr_nin' && (
                  <>
                    {' '}· Work tier (from Calorie/TDEE):{' '}
                    <strong className="text-slate-800 dark:text-slate-200 capitalize">
                      {mapActivityToIcmrWorkTier(profile.activityLevel)}
                    </strong>
                  </>
                )}{' '}
                · Changes save automatically in your browser.
              </p>
            </div>
            <SegmentedToggle
              value={profile.unitSystem}
              onChange={(val) => updateProfile({ unitSystem: val })}
              options={[
                { value: 'metric', label: 'Metric (cm / kg)' },
                { value: 'imperial', label: 'Imperial (ft / lbs)' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input
              label="Age (years)"
              type="number"
              min={4}
              max={110}
              placeholder="e.g. 25"
              value={ageInput}
              onFocus={() => setFocusedField('age')}
              onChange={(e) => {
                const raw = e.target.value;
                setAgeInput(raw);
                if (raw.trim() === '') return;
                const parsed = Number(raw);
                if (Number.isFinite(parsed) && parsed >= 4 && parsed <= 110) {
                  const nextAge = Math.round(parsed);
                  const canPreg = profile.sex === 'female' && nextAge >= 14 && nextAge <= 50;
                  updateProfile({
                    age: nextAge,
                    isPregnant: canPreg ? profile.isPregnant : false,
                    isBreastfeeding: canPreg ? profile.isBreastfeeding : false,
                  });
                }
              }}
              onBlur={() => {
                setFocusedField(null);
                const parsed = Number(ageInput);
                const nextAge =
                  ageInput.trim() !== '' && Number.isFinite(parsed)
                    ? Math.max(4, Math.min(110, Math.round(parsed)))
                    : profile.age;
                const canPreg = profile.sex === 'female' && nextAge >= 14 && nextAge <= 50;
                updateProfile({
                  age: nextAge,
                  isPregnant: canPreg ? profile.isPregnant : false,
                  isBreastfeeding: canPreg ? profile.isBreastfeeding : false,
                });
                setAgeInput(String(nextAge));
              }}
            />

            <Select
              label="Biological sex (for reference tables)"
              value={profile.sex}
              onChange={(e) => {
                const nextSex = e.target.value as Sex;
                updateProfile({
                  sex: nextSex,
                  isPregnant: nextSex === 'female' ? profile.isPregnant : false,
                  isBreastfeeding: nextSex === 'female' ? profile.isBreastfeeding : false,
                });
              }}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </Select>

            {isImperial ? (
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Height (ft)"
                  type="number"
                  min={3}
                  max={8}
                  placeholder="5"
                  value={heightFtInput}
                  onFocus={() => setFocusedField('heightFt')}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setHeightFtInput(raw);
                    if (raw.trim() === '') return;
                    const parsedFt = Number(raw);
                    const inches = Number(heightInInput);
                    if (Number.isFinite(parsedFt) && parsedFt >= 3 && parsedFt <= 8) {
                      const safeIn = Number.isFinite(inches) ? Math.max(0, Math.min(11, inches)) : ftIn.inches;
                      updateProfile({ heightCm: Math.max(90, Math.min(240, round(ftInToCm(parsedFt, safeIn), 1))) });
                    }
                  }}
                  onBlur={() => {
                    setFocusedField(null);
                    const parsedFt = Number(heightFtInput);
                    const safeFt =
                      heightFtInput.trim() !== '' && Number.isFinite(parsedFt)
                        ? Math.max(3, Math.min(8, Math.round(parsedFt)))
                        : ftIn.feet;
                    const nextCm = Math.max(90, Math.min(240, round(ftInToCm(safeFt, ftIn.inches), 1)));
                    updateProfile({ heightCm: nextCm });
                    setHeightFtInput(String(cmToFtIn(nextCm).feet));
                  }}
                />
                <Input
                  label="(in)"
                  type="number"
                  min={0}
                  max={11}
                  placeholder="7"
                  value={heightInInput}
                  onFocus={() => setFocusedField('heightIn')}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setHeightInInput(raw);
                    if (raw.trim() === '') return;
                    const parsedIn = Number(raw);
                    const feet = Number(heightFtInput);
                    if (Number.isFinite(parsedIn) && parsedIn >= 0 && parsedIn <= 11) {
                      const safeFt = Number.isFinite(feet) ? Math.max(3, Math.min(8, feet)) : ftIn.feet;
                      updateProfile({ heightCm: Math.max(90, Math.min(240, round(ftInToCm(safeFt, parsedIn), 1))) });
                    }
                  }}
                  onBlur={() => {
                    setFocusedField(null);
                    const parsedIn = Number(heightInInput);
                    const safeIn =
                      heightInInput.trim() !== '' && Number.isFinite(parsedIn)
                        ? Math.max(0, Math.min(11, Math.round(parsedIn)))
                        : ftIn.inches;
                    const nextCm = Math.max(90, Math.min(240, round(ftInToCm(ftIn.feet, safeIn), 1)));
                    updateProfile({ heightCm: nextCm });
                    setHeightInInput(String(cmToFtIn(nextCm).inches));
                  }}
                />
              </div>
            ) : (
              <Input
                label="Height"
                suffix="cm"
                type="number"
                min={90}
                max={240}
                placeholder="e.g. 170"
                value={heightCmInput}
                onFocus={() => setFocusedField('heightCm')}
                onChange={(e) => {
                  const raw = e.target.value;
                  setHeightCmInput(raw);
                  if (raw.trim() === '') return;
                  const parsed = Number(raw);
                  if (Number.isFinite(parsed) && parsed >= 90 && parsed <= 240) {
                    updateProfile({ heightCm: round(parsed, 1) });
                  }
                }}
                onBlur={() => {
                  setFocusedField(null);
                  const parsed = Number(heightCmInput);
                  const nextCm =
                    heightCmInput.trim() !== '' && Number.isFinite(parsed)
                      ? Math.max(90, Math.min(240, round(parsed, 1)))
                      : profile.heightCm;
                  updateProfile({ heightCm: nextCm });
                  setHeightCmInput(String(Math.round(nextCm)));
                }}
              />
            )}

            {isImperial ? (
              <Input
                label="Weight"
                suffix="lbs"
                type="number"
                min={35}
                max={550}
                step="0.5"
                placeholder="e.g. 150"
                value={weightLbsInput}
                onFocus={() => setFocusedField('weightLbs')}
                onChange={(e) => {
                  const raw = e.target.value;
                  setWeightLbsInput(raw);
                  if (raw.trim() === '') return;
                  const parsed = Number(raw);
                  if (Number.isFinite(parsed) && parsed >= 35 && parsed <= 550) {
                    updateProfile({ weightKg: round(lbsToKg(parsed), 1) });
                  }
                }}
                onBlur={() => {
                  setFocusedField(null);
                  const parsed = Number(weightLbsInput);
                  const nextLbs =
                    weightLbsInput.trim() !== '' && Number.isFinite(parsed)
                      ? Math.max(35, Math.min(550, round(parsed, 1)))
                      : weightLbs;
                  const nextKg = Math.max(15, Math.min(250, round(lbsToKg(nextLbs), 1)));
                  updateProfile({ weightKg: nextKg });
                  setWeightLbsInput(String(round(kgToLbs(nextKg), 1)));
                }}
              />
            ) : (
              <Input
                label="Weight"
                suffix="kg"
                type="number"
                min={15}
                max={250}
                step="0.5"
                placeholder="e.g. 70"
                value={weightKgInput}
                onFocus={() => setFocusedField('weightKg')}
                onChange={(e) => {
                  const raw = e.target.value;
                  setWeightKgInput(raw);
                  if (raw.trim() === '') return;
                  const parsed = Number(raw);
                  if (Number.isFinite(parsed) && parsed >= 15 && parsed <= 250) {
                    updateProfile({ weightKg: round(parsed, 1) });
                  }
                }}
                onBlur={() => {
                  setFocusedField(null);
                  const parsed = Number(weightKgInput);
                  const nextKg =
                    weightKgInput.trim() !== '' && Number.isFinite(parsed)
                      ? Math.max(15, Math.min(250, round(parsed, 1)))
                      : profile.weightKg;
                  updateProfile({ weightKg: nextKg });
                  setWeightKgInput(String(round(nextKg, 1)));
                }}
              />
            )}

            <div className="sm:col-span-2 lg:col-span-4 space-y-1.5">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Reference standard
              </label>
              <SegmentedToggle<NutrientStandard>
                value={plan.standardRequested}
                onChange={(val) => updateProfile({ nutrientStandard: val })}
                options={[
                  { value: 'icmr_nin', label: 'ICMR-NIN 2020 (India)' },
                  { value: 'nasem_dri', label: 'NASEM / NIH ODS DRI' },
                ]}
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Height &amp; weight calculate Calories, Protein, Carbs, Fat, Fibre, and Water. Vitamins (13) &amp; Minerals (14) use official Age &amp; Sex reference tables (plus ICMR-NIN 2020 work tier for B1/B2/B3/B6 only) — never synthetic scaling or silent fallback.
              </p>
            </div>
          </div>

          {showPregnancyControls && (
            <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={Boolean(profile.isPregnant)}
                  onChange={(e) =>
                    updateProfile({
                      isPregnant: e.target.checked,
                      isBreastfeeding: e.target.checked ? false : profile.isBreastfeeding,
                    })
                  }
                  className="rounded border-slate-300"
                />
                Pregnant
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={Boolean(profile.isBreastfeeding)}
                  onChange={(e) =>
                    updateProfile({
                      isBreastfeeding: e.target.checked,
                      isPregnant: e.target.checked ? false : profile.isPregnant,
                    })
                  }
                  className="rounded border-slate-300"
                />
                Breastfeeding / Lactating
              </label>
            </div>
          )}
        </Card>
      )}

      {/* Safety & Special Notes */}
      <div className="space-y-3 mb-8">
        <SafetyNotice type="warning" title="Educational Reference Only — Not Medical Advice or Diagnosis">
          Daily nutrient targets represent population reference values (RDA, AI, Safe Intake, or CDRR) — not individualized clinical prescriptions. NutriCalc does not diagnose deficiencies or automatically recommend dietary supplements. People with kidney disease, heart conditions, hypertension, diabetes, malabsorption, pregnancy, or prescription medications (e.g., blood thinners) should consult a licensed doctor or registered dietitian before making major dietary or supplement changes.
        </SafetyNotice>
        {plan.specialNotes.length > 0 && (
          <SafetyNotice type="info" title={`Notes for ${LIFE_STAGE_LABELS[plan.lifeStage]}`}>
            <ul className="list-disc pl-4 space-y-1">
              {plan.specialNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </SafetyNotice>
        )}
      </div>

      {/* Section 1: Calories, Macronutrients & Fibre */}
      <section className="mb-10">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Calories, Macronutrients &amp; Fibre
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {plan.macros.caloriesNote} · Logged entries on {date}: {dayEntries.length}
            </p>
          </div>
          <Link to="/food-diary" className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap">
            Log meals in Food Diary →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="p-5 space-y-2.5">
            <ProgressBar
              label="Calories"
              value={macroTotals.calories}
              max={plan.macros.calories}
              unit="kcal"
              colorClass="bg-emerald-600"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Remaining: <span className="font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200">{Math.max(0, Math.round(plan.macros.calories - macroTotals.calories)).toLocaleString()} kcal</span> · Maintenance estimate
            </p>
          </Card>

          <Card className="p-5 space-y-2.5">
            <ProgressBar
              label="Protein"
              value={macroTotals.protein}
              max={plan.macros.proteinGrams}
              unit="g"
              colorClass="bg-emerald-600"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Recommended range: <span className="font-mono tabular-nums">{plan.macros.proteinRange[0]}–{plan.macros.proteinRange[1]} g/day</span>
            </p>
          </Card>

          <Card className="p-5 space-y-2.5">
            <ProgressBar
              label="Carbohydrates"
              value={macroTotals.carbs}
              max={plan.macros.carbsGrams}
              unit="g"
              colorClass="bg-sky-600"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              AMDR 45–65%: <span className="font-mono tabular-nums">{plan.macros.carbsRange[0]}–{plan.macros.carbsRange[1]} g/day</span>
            </p>
          </Card>

          <Card className="p-5 space-y-2.5">
            <ProgressBar
              label="Total Fat"
              value={macroTotals.fat}
              max={plan.macros.totalFatGrams}
              unit="g"
              colorClass="bg-amber-500"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              AMDR 20–35%: <span className="font-mono tabular-nums">{plan.macros.totalFatRange[0]}–{plan.macros.totalFatRange[1]} g/day</span>
            </p>
          </Card>

          <Card className="p-5 space-y-2.5">
            {satFatAgg.consumed !== null ? (
              <ProgressBar
                label="Saturated Fat (WHO <10% kcal)"
                value={satFatAgg.consumed}
                max={plan.macros.saturatedFatMaxGrams}
                unit="g"
                colorClass={satFatAgg.consumed > plan.macros.saturatedFatMaxGrams ? 'bg-rose-500' : 'bg-teal-600'}
              />
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-200">Saturated Fat (WHO &lt;10%)</span>
                  <span className="text-xs italic text-slate-500">Data unavailable</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upper limit: <span className="font-mono tabular-nums">&lt;{plan.macros.saturatedFatMaxGrams} g/day</span>
              {satFatAgg.consumed !== null && satFatAgg.missingFoodCount > 0 ? ` · ${satFatAgg.missingFoodCount} food(s) missing data` : ''}
            </p>
          </Card>

          <Card className="p-5 space-y-2.5">
            <ProgressBar
              label="Dietary Fibre"
              value={macroTotals.fiber}
              max={plan.macros.fiberGrams}
              unit="g"
              colorClass="bg-teal-600"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              14 g per 1,000 kcal guideline · Remaining: <span className="font-mono tabular-nums">{Math.max(0, round(plan.macros.fiberGrams - macroTotals.fiber, 1))} g</span>
            </p>
          </Card>
        </div>
      </section>

      {/* Section 2: Water / Total Fluid Intake */}
      <section className="mb-10">
        <Card className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <h2 className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-white">
                Water &amp; Total Fluid Intake
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl">
              Estimated drinking-water target: <strong className="font-mono tabular-nums text-slate-900 dark:text-white">{plan.macros.waterDrinkingMl.toLocaleString()} ml/day</strong> (~{round(plan.macros.waterDrinkingMl / 1000, 2)} L), representing ~80% of total fluid intake (<strong className="font-mono tabular-nums">{plan.macros.waterTotalMl.toLocaleString()} ml/day</strong> including ~20% from foods). Adjust climate and exercise duration inside the Water Intake Calculator.
            </p>
            <div className="pt-1 max-w-xl">
              <ProgressBar
                label={date === todayIso() ? 'Logged Drinking Water Today' : 'Water Log (Available for Today Only)'}
                value={loggedWaterMl}
                max={plan.macros.waterDrinkingMl}
                unit="ml"
                colorClass="bg-sky-600"
              />
            </div>
          </div>
          <Link to="/water-intake-calculator">
            <Button variant="outline">Open Water Tracker</Button>
          </Link>
        </Card>
      </section>

      {/* Filter & Search Bar for Micronutrients */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter vitamins & minerals (e.g., Iron, B12, Vitamin D)..."
            className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedToggle<StatusFilter>
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'all', label: `All (${plan.allMicronutrients.length})` },
              { value: 'below', label: `Below target (${counts.below})` },
              { value: 'meeting', label: `Meeting (${counts.meeting})` },
              { value: 'above', label: `Above (${counts.above})` },
            ]}
          />
          {counts.unavailable > 0 && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {counts.unavailable} data unavailable
            </span>
          )}
        </div>
      </div>

      {/* Section 3: Complete Vitamins (13) */}
      <section className="mb-10">
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Vitamins ({filteredVitamins.length} / {plan.vitamins.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            All 13 essential vitamins. Values show “Data unavailable” honestly when logged foods lack verified micronutrient records.
          </p>
        </div>
        {filteredVitamins.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-500">
            No vitamins match the current search or status filter.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVitamins.map(renderNutrientCard)}
          </div>
        )}
      </section>

      {/* Section 4: Complete Minerals (14) */}
      <section className="mb-10">
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Minerals ({filteredMinerals.length} / {plan.minerals.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            All 14 essential macro- and trace minerals. Note that sodium is displayed as a safe upper limit rather than a minimum target.
          </p>
        </div>
        {filteredMinerals.length === 0 ? (
          <Card className="p-8 text-center text-sm text-slate-500">
            No minerals match the current search or status filter.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMinerals.map(renderNutrientCard)}
          </div>
        )}
      </section>
    </div>
  );
}
