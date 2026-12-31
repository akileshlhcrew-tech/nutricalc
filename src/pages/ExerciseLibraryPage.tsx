import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  EXERCISE_DIFFICULTIES,
  EXERCISE_LIBRARY,
  EXERCISE_LIBRARY_CATEGORIES,
  getExerciseBySlug,
} from '../data/exerciseLibrary';
import { calcExerciseCalories, lbsToKg, round } from '../utils/formulas';
import {
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  Input,
  PageSeo,
  SafeImage,
  SafetyNotice,
  SegmentedToggle,
} from '../components/ui/Primitives';
import { getExerciseImage, SITE_IMAGES } from '../utils/images';
import type { ExerciseDifficulty, ExerciseLibraryCategory } from '../types';

export function FitnessSubNav({ active }: { active: 'tracker' | 'library' | 'calculator' }) {
  const tabs = [
    { id: 'tracker', label: 'Fitness Tracker', to: '/fitness' },
    { id: 'library', label: 'Exercise Library', to: '/exercise-library' },
    { id: 'calculator', label: 'Exercise Calorie Calculator', to: '/exercise-calorie-calculator' },
  ];
  return (
    <div className="mb-6 flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 overflow-x-auto w-fit max-w-full">
      {tabs.map((t) => (
        <Link
          key={t.id}
          to={t.to}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
            active === t.id
              ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}

const DIFFICULTY_STYLES: Record<ExerciseDifficulty, string> = {
  Beginner: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900',
  Intermediate: 'text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-900',
  Advanced: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-900',
};

export function ExerciseLibraryPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ExerciseLibraryCategory>('All');
  const [difficulty, setDifficulty] = useState<'All' | ExerciseDifficulty>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISE_LIBRARY.filter((ex) => {
      if (category !== 'All' && ex.category !== category) return false;
      if (difficulty !== 'All' && ex.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.category.toLowerCase().includes(q) ||
        ex.description.toLowerCase().includes(q) ||
        ex.targetMuscles.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [query, category, difficulty]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title="Exercise Library"
        description={`Explore ${EXERCISE_LIBRARY.length} structured exercises across ${EXERCISE_LIBRARY_CATEGORIES.length} categories with MET-based calorie estimates, step-by-step instructions, and safety guidance.`}
      />
      <Breadcrumbs items={[{ label: 'Fitness', to: '/fitness' }, { label: 'Exercise Library' }]} />
      <FitnessSubNav active="library" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6">
        <div className="lg:col-span-7">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Exercise Library
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Browse guided movement options across {EXERCISE_LIBRARY_CATEGORIES.length} categories with difficulty filters, step-by-step form cues, targeted muscles, safety precautions, and approximate MET-based burn estimates.
          </p>
        </div>
        <div className="lg:col-span-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
          <SafeImage
            src={SITE_IMAGES.exerciseHomeFitness.src}
            alt={SITE_IMAGES.exerciseHomeFitness.alt}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Filters & Search */}
      <Card className="mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-7 relative">
            <label htmlFor="ex-search" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Search exercises
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="ex-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by exercise name, category, or muscle (e.g., Walking, Yoga, Glutes)..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
              />
            </div>
          </div>
          <div className="md:col-span-5">
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">Difficulty level</span>
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...EXERCISE_DIFFICULTIES] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                    difficulty === level
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
          {(['All', ...EXERCISE_LIBRARY_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[#0F172A] dark:bg-emerald-600 text-white border-[#0F172A] dark:border-emerald-600'
                  : 'bg-white dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-between mb-4 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing <strong className="text-slate-900 dark:text-white">{filtered.length}</strong> of {EXERCISE_LIBRARY.length} exercises
        </span>
        {(query || category !== 'All' || difficulty !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setDifficulty('All');
            }}
            className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer font-medium"
          >
            Reset filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching exercises found"
          description="Try broadening your search term or switching category and difficulty back to All."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ex) => (
            <Link
              key={ex.slug}
              to={`/exercise-library/${ex.slug}`}
              className="group flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5 hover:border-emerald-500/70 transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {ex.category}
                </span>
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${DIFFICULTY_STYLES[ex.difficulty]}`}>
                  {ex.difficulty}
                </span>
              </div>

              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                {ex.name}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 flex-1">
                {ex.description}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  {ex.durationRange}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 shrink-0" />
                  {ex.intensityLabel}
                </span>
                <span className="inline-flex items-center gap-1 justify-end font-mono tabular-nums">
                  <Flame className="w-3.5 h-3.5 shrink-0" />
                  ~{ex.metValue} MET
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <span className="truncate text-slate-500 dark:text-slate-400 font-normal pr-2">
                  {ex.targetMuscles.slice(0, 3).join(', ')}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  View guide <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8">
        <SafetyNotice type="info" title="About MET Calorie Burn Estimates">
          MET values reflect approximate population averages from the 2024 Adult Compendium of Physical Activities. Actual calories burned depend on body composition, pace, incline, technique, and efficiency — treat all figures as estimates (±15–25% variance), not exact measurements.{' '}
          <Link to="/scientific-references/met-methodology" className="underline font-medium">
            Read the MET methodology reference
          </Link>
          .
        </SafetyNotice>
      </div>
    </div>
  );
}

export function ExerciseDetailPage() {
  const { slug } = useParams();
  const { profile } = useApp();
  const exercise = slug ? getExerciseBySlug(slug) : undefined;

  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  const [weightInput, setWeightInput] = useState(String(round(profile.weightKg, 1)));
  const [durationInput, setDurationInput] = useState(String(exercise?.defaultDurationMin ?? 30));
  const [intensity, setIntensity] = useState<'light' | 'moderate' | 'vigorous'>(
    exercise ? (exercise.intensityLabel.toLowerCase() as 'light' | 'moderate' | 'vigorous') : 'moderate'
  );

  useEffect(() => {
    if (!exercise) return;
    setDurationInput(String(exercise.defaultDurationMin));
    setIntensity(exercise.intensityLabel.toLowerCase() as 'light' | 'moderate' | 'vigorous');
  }, [exercise?.slug]);

  if (!exercise) {
    return <Navigate to="/exercise-library" replace />;
  }

  const handleUnitChange = (next: 'kg' | 'lb') => {
    if (next === weightUnit) return;
    const numeric = Number(weightInput) || 0;
    if (next === 'lb') {
      setWeightInput(String(round(numeric / 0.45359237, 1)));
    } else {
      setWeightInput(String(round(lbsToKg(numeric), 1)));
    }
    setWeightUnit(next);
  };

  const weightKg = weightUnit === 'kg' ? Math.max(0, Number(weightInput) || 0) : Math.max(0, lbsToKg(Number(weightInput) || 0));
  const minutes = Math.max(0, Number(durationInput) || 0);
  const selectedMet =
    intensity === 'light'
      ? exercise.metLight
      : intensity === 'moderate'
        ? exercise.metModerate
        : exercise.metVigorous;
  const estGrossKcal = Math.round(calcExerciseCalories(selectedMet, weightKg, minutes));
  const lowRange = Math.round(estGrossKcal * 0.85);
  const highRange = Math.round(estGrossKcal * 1.15);

  const related = EXERCISE_LIBRARY.filter(
    (item) => item.slug !== exercise.slug && (item.category === exercise.category || item.difficulty === exercise.difficulty)
  ).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title={`${exercise.name} — Exercise Guide`}
        description={`${exercise.name} (${exercise.category}, ${exercise.difficulty}): step-by-step instructions, benefits, target muscles, safety tips, and MET-based calorie burn estimate.`}
      />
      <Breadcrumbs
        items={[
          { label: 'Fitness', to: '/fitness' },
          { label: 'Exercise Library', to: '/exercise-library' },
          { label: exercise.name },
        ]}
      />
      <FitnessSubNav active="library" />

      <Link
        to="/exercise-library"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Exercise Library
      </Link>

      {/* Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {exercise.category}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${DIFFICULTY_STYLES[exercise.difficulty]}`}>
                {exercise.difficulty}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {exercise.intensityLabel} intensity
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              {exercise.name}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {exercise.description}
            </p>
          </div>

          {(() => {
            const exImg = getExerciseImage(exercise.category);
            return (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                <SafeImage
                  src={exImg.src}
                  alt={exImg.alt}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })()}

          {/* Quick Spec Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Est. Duration</p>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">{exercise.durationRange}</p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Intensity</p>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">{exercise.intensityLabel}</p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Typical MET</p>
              <p className="text-sm font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                ~{exercise.metValue} MET
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Equipment</p>
              <p className="text-xs font-medium text-[#0F172A] dark:text-white mt-0.5">{exercise.equipment}</p>
            </Card>
          </div>

          {/* Step-by-Step Instructions */}
          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Step-by-Step Instructions</h2>
            <ol className="space-y-3">
              {exercise.instructions.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <span className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 font-mono tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </Card>

          {/* Benefits & Targeted Muscles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Card className="space-y-3">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Key Benefits
              </h2>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {exercise.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 mt-1">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="space-y-3">
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-white inline-flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-sky-600 dark:text-sky-400" /> Targeted Muscle Groups
              </h2>
              <div className="flex flex-wrap gap-2">
                {exercise.targetMuscles.map((muscle) => (
                  <span
                    key={muscle}
                    className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] text-slate-700 dark:text-slate-200"
                  >
                    {muscle}
                  </span>
                ))}
              </div>
            </Card>
          </div>

          {/* Safety Precautions */}
          <Card className="space-y-3 border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/15">
            <h2 className="text-base font-semibold text-amber-900 dark:text-amber-200 inline-flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" /> Safety Instructions &amp; Precautions
            </h2>
            <ul className="space-y-2 text-sm text-amber-950/90 dark:text-amber-100/85">
              {exercise.safetyPrecautions.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Embedded MET Calorie Burn Calculator */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
          <Card className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
                Estimated Calorie Burn Calculator
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Approximate MET-based gross expenditure — an estimate, not an exact measurement.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Weight unit</span>
              <SegmentedToggle
                value={weightUnit}
                onChange={handleUnitChange}
                options={[
                  { value: 'kg', label: 'kg' },
                  { value: 'lb', label: 'lbs' },
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Your weight"
                type="number"
                min={20}
                max={350}
                step="0.5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                suffix={weightUnit}
              />
              <Input
                label="Duration"
                type="number"
                min={1}
                max={360}
                step="1"
                value={durationInput}
                onChange={(e) => setDurationInput(e.target.value)}
                suffix="min"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Effort level</span>
              <SegmentedToggle
                value={intensity}
                onChange={setIntensity}
                className="w-full grid grid-cols-3"
                options={[
                  { value: 'light', label: `Light (${exercise.metLight})` },
                  { value: 'moderate', label: `Mod (${exercise.metModerate})` },
                  { value: 'vigorous', label: `Vig (${exercise.metVigorous})` },
                ]}
              />
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 space-y-1.5">
              <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                Estimated Energy Expenditure (Approximate)
              </p>
              <p className="text-4xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                ~{estGrossKcal} <span className="text-base font-medium">kcal</span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                Typical range (±15%): {lowRange} – {highRange} kcal
              </p>
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1 leading-relaxed bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
              <p className="font-mono text-slate-700 dark:text-slate-300">
                kcal ≈ (MET × 3.5 × weight(kg) ÷ 200) × min
              </p>
              <p>
                Gross estimate includes resting metabolism during these {minutes} minutes. Real expenditure varies with speed, terrain, fitness, and body composition.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Link to="/fitness" className="flex-1">
                <Button className="w-full" size="sm">Log in Fitness Tracker</Button>
              </Link>
              <Link to="/scientific-references/estimated-calorie-expenditure" className="flex-1">
                <Button variant="outline" className="w-full" size="sm">Formula Reference</Button>
              </Link>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">Related Exercises</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={`/exercise-library/${r.slug}`}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{r.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {r.category} · {r.difficulty} · ~{r.metValue} MET
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
