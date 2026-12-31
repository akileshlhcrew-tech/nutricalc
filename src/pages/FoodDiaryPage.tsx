import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Download, Plus, Trash2 } from 'lucide-react';
import { addDays, format, parseISO } from 'date-fns';
import { useApp } from '../context/AppContext';
import { FOOD_CATEGORIES } from '../data/foods';
import { calcMacrosFromCalories, round } from '../utils/formulas';
import { aggregateDailyMicronutrients, calculateDailyNutrientRequirements } from '../utils/nutrientRequirements';
import { exportReportPdf, exportToCsv } from '../utils/exports';
import { todayIso } from '../utils/storage';
import { Breadcrumbs, Button, Card, EmptyState, Input, Modal, PageSeo, ProgressBar, ProgressRing, SafeImage, Select } from '../components/ui/Primitives';
import { SITE_IMAGES } from '../utils/images';
import { NutritionSubNav } from './FoodDatabasePage';
import type { MealCategory, MicronutrientKey } from '../types';

const SNAPSHOT_KEYS: MicronutrientKey[] = [
  'iron',
  'calcium',
  'vitamin_c',
  'vitamin_b12',
  'vitamin_d',
  'vitamin_b9',
  'sodium',
];

const MEALS: Array<{ id: MealCategory; label: string }> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
];

export function FoodDiaryPage() {
  const {
    profile,
    allFoods,
    diaryEntries,
    addDiaryEntry,
    updateDiaryEntry,
    deleteDiaryEntry,
    duplicateDiaryDate,
    savedMeals,
    addSavedMeal,
    deleteSavedMeal,
    showToast,
  } = useApp();

  const [date, setDate] = useState(todayIso());
  const [addMeal, setAddMeal] = useState<MealCategory | null>(null);
  const [selectedFoodId, setSelectedFoodId] = useState(allFoods[0]?.id ?? '');
  const [servings, setServings] = useState('1');

  const dayEntries = useMemo(() => diaryEntries.filter((e) => e.date === date), [diaryEntries, date]);

  const totals = useMemo(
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

  const macroTargets = calcMacrosFromCalories(
    profile.dailyCalorieTarget,
    profile.macroTargets.proteinPct,
    profile.macroTargets.carbsPct,
    profile.macroTargets.fatPct
  );

  const remaining = Math.round(profile.dailyCalorieTarget - totals.calories);

  const nutrientPlan = useMemo(() => calculateDailyNutrientRequirements(profile), [profile]);
  const microAgg = useMemo(
    () => aggregateDailyMicronutrients(dayEntries, allFoods),
    [dayEntries, allFoods]
  );

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addMeal) return;
    const f = allFoods.find((x) => x.id === selectedFoodId);
    if (!f) return;
    const qty = Math.max(0.1, Number(servings) || 1);
    addDiaryEntry({
      date,
      meal: addMeal,
      foodId: f.id,
      foodName: f.name,
      servings: qty,
      servingLabel: f.servingLabel,
      calories: round(f.calories * qty, 1),
      protein: round(f.protein * qty, 1),
      carbs: round(f.carbs * qty, 1),
      fat: round(f.fat * qty, 1),
      fiber: round(f.fiber * qty, 1),
    });
    setAddMeal(null);
    setServings('1');
    showToast(`Added ${f.name} to ${addMeal}.`);
  };

  const handleSaveMealPreset = (mealId: MealCategory) => {
    const items = dayEntries.filter((e) => e.meal === mealId);
    if (items.length === 0) return;
    const allVeg = items.every((it) => allFoods.find((f) => f.id === it.foodId)?.isVegetarian ?? false);
    addSavedMeal({
      name: `${mealId.charAt(0).toUpperCase() + mealId.slice(1)} (${date})`,
      meal: mealId,
      isVegetarian: allVeg,
      items: items.map(({ foodId, foodName, servings: s, servingLabel, calories, protein, carbs, fat, fiber }) => ({
        foodId, foodName, servings: s, servingLabel, calories, protein, carbs, fat, fiber,
      })),
    });
    showToast('Saved meal combination for quick reuse.');
  };

  const handleApplySavedMeal = (smId: string) => {
    const sm = savedMeals.find((m) => m.id === smId);
    if (!sm) return;
    sm.items.forEach((it) => {
      addDiaryEntry({ date, meal: sm.meal, ...it });
    });
    showToast(`Logged saved meal: ${sm.name}`);
  };

  const parsedDate = parseISO(date);
  const prevDate = date && !Number.isNaN(parsedDate.getTime()) ? format(addDays(parsedDate, -1), 'yyyy-MM-dd') : '';

  const handleExportCsv = () => {
    exportToCsv(
      `nutricalc-food-diary-${date}.csv`,
      dayEntries.map((e) => ({ Date: e.date, Meal: e.meal, Food: e.foodName, Servings: e.servings, Calories: e.calories, ProteinG: e.protein, CarbsG: e.carbs, FatG: e.fat, FiberG: e.fiber }))
    );
    showToast('Exported diary CSV.');
  };

  const handleExportPdf = () => {
    exportReportPdf({
      title: `Food Diary Summary — ${date}`,
      filename: `nutricalc-diary-${date}.pdf`,
      results: [
        { label: 'Total Calories', value: `${Math.round(totals.calories)} / ${profile.dailyCalorieTarget} kcal` },
        { label: 'Protein', value: `${round(totals.protein, 1)} / ${Math.round(macroTargets.proteinGrams)} g` },
        { label: 'Carbohydrates', value: `${round(totals.carbs, 1)} / ${Math.round(macroTargets.carbsGrams)} g` },
        { label: 'Dietary Fat', value: `${round(totals.fat, 1)} / ${Math.round(macroTargets.fatGrams)} g` },
        { label: 'Fiber', value: `${round(totals.fiber, 1)} / ${profile.macroTargets.fiberGrams} g` },
      ],
      formulaNote: `${dayEntries.length} logged food items saved locally in your browser.`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo title="Daily Food Diary" description="Log breakfast, lunch, dinner, and snacks with live calorie and macronutrient progress bars." />
      <Breadcrumbs items={[{ label: 'Nutrition' }, { label: 'Food Diary' }]} />
      <NutritionSubNav active="diary" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6">
        <div className="lg:col-span-7 flex flex-col items-start gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">Daily Food Diary</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Track meals date-wise and compare intake against your personal targets.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111A2E]" />
            <Button
              variant="outline"
              size="sm"
              disabled={!prevDate}
              onClick={() => {
                if (!prevDate) return;
                const copied = duplicateDiaryDate(prevDate, date);
                if (copied > 0) {
                  showToast(`Copied ${copied} ${copied === 1 ? 'entry' : 'entries'} from ${prevDate}.`);
                } else {
                  showToast(`No food entries logged on ${prevDate} to copy.`, 'info');
                }
              }}
            >
              <Copy className="w-3.5 h-3.5" /> Copy Yesterday
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={dayEntries.length === 0}>
              <Download className="w-3.5 h-3.5" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPdf}>
              <Download className="w-3.5 h-3.5" /> PDF
            </Button>
          </div>
        </div>
        <div className="lg:col-span-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
          <SafeImage
            src={SITE_IMAGES.caloriesMetabolism.src}
            alt={SITE_IMAGES.caloriesMetabolism.alt}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Summary Strip */}
      <Card className="mb-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 flex items-center gap-5">
          <ProgressRing
            value={totals.calories}
            max={profile.dailyCalorieTarget}
            label={`${Math.round(totals.calories)}`}
            sublabel={`of ${profile.dailyCalorieTarget}`}
          />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{remaining >= 0 ? 'Remaining Today' : 'Over Target'}</p>
            <p className={`text-2xl font-bold font-mono tabular-nums ${remaining >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
              {Math.abs(remaining).toLocaleString()} kcal
            </p>
            <p className="text-xs text-slate-500 mt-1">{dayEntries.length} items logged on {date}</p>
          </div>
        </div>
        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ProgressBar label="Protein" value={totals.protein} max={macroTargets.proteinGrams} colorClass="bg-emerald-600" />
          <ProgressBar label="Carbohydrates" value={totals.carbs} max={macroTargets.carbsGrams} colorClass="bg-sky-600" />
          <ProgressBar label="Dietary Fat" value={totals.fat} max={macroTargets.fatGrams} colorClass="bg-amber-500" />
          <ProgressBar label="Fiber" value={totals.fiber} max={profile.macroTargets.fiberGrams} colorClass="bg-teal-600" />
        </div>
      </Card>

      {/* Compact Daily Micronutrient Snapshot */}
      <Card className="mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Daily Micronutrient Snapshot</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live totals from logged foods with verified composition data ({nutrientPlan.standardRequested === 'icmr_nin' ? 'ICMR-NIN 2020' : 'NASEM / NIH ODS DRI'}).
            </p>
          </div>
          <Link to="/daily-nutrition" className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0">
            View all 27 vitamins &amp; minerals →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {SNAPSHOT_KEYS.map((key) => {
            const item = nutrientPlan.allMicronutrients.find((n) => n.meta.key === key);
            if (!item) return null;
            const consumed = microAgg[key].consumed;
            const target = item.stageValue?.target ?? null;
            const unit = item.meta.unit;
            const pct =
              consumed !== null && target !== null && target > 0
                ? Math.round((consumed / target) * 100)
                : null;
            const isOverLimit =
              item.meta.isLimitMetric && consumed !== null && target !== null && consumed > target;
            return (
              <div
                key={key}
                className="rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-800 p-2.5"
              >
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate">{item.meta.shortName}</p>
                <p
                  className={`mt-1 text-xs font-mono tabular-nums font-semibold ${
                    consumed === null
                      ? 'italic font-normal text-slate-400'
                      : isOverLimit
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {consumed === null ? 'Data unavailable' : `${round(consumed, consumed >= 10 ? 0 : 1)} ${unit}`}
                </p>
                <p className="mt-0.5 text-[10px] font-mono tabular-nums text-slate-500">
                  {target === null
                    ? 'Data unavailable'
                    : `${item.meta.isLimitMetric ? '<' : ''}${target} ${unit} ${pct !== null ? `· ${pct}%` : ''}`}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Meal Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {MEALS.map((meal) => {
          const items = dayEntries.filter((e) => e.meal === meal.id);
          const mealKcal = Math.round(items.reduce((a, b) => a + b.calories, 0));
          return (
            <Card key={meal.id} className="flex flex-col space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">{meal.label}</h2>
                  <p className="text-xs font-mono tabular-nums text-slate-500">{mealKcal} kcal</p>
                </div>
                <div className="flex items-center gap-2">
                  {items.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={() => handleSaveMealPreset(meal.id)}>Save Meal</Button>
                  )}
                  <Button size="sm" onClick={() => setAddMeal(meal.id)}>
                    <Plus className="w-3.5 h-3.5" /> Add
                  </Button>
                </div>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">No foods logged for {meal.label.toLowerCase()} yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{item.foodName}</p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">
                          {Math.round(item.calories)} kcal · P {item.protein}g · C {item.carbs}g · F {item.fat}g
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="number"
                          step="0.25"
                          min={0.25}
                          aria-label="Servings"
                          value={item.servings}
                          onChange={(e) => {
                            const nextQty = Math.max(0.25, Number(e.target.value) || 0.25);
                            const baseFood = allFoods.find((f) => f.id === item.foodId);
                            if (baseFood) {
                              updateDiaryEntry(item.id, {
                                servings: nextQty,
                                calories: round(baseFood.calories * nextQty, 1),
                                protein: round(baseFood.protein * nextQty, 1),
                                carbs: round(baseFood.carbs * nextQty, 1),
                                fat: round(baseFood.fat * nextQty, 1),
                                fiber: round(baseFood.fiber * nextQty, 1),
                              });
                              return;
                            }
                            const ratio = item.servings > 0 ? nextQty / item.servings : 1;
                            updateDiaryEntry(item.id, {
                              servings: nextQty,
                              calories: round(item.calories * ratio, 1),
                              protein: round(item.protein * ratio, 1),
                              carbs: round(item.carbs * ratio, 1),
                              fat: round(item.fat * ratio, 1),
                              fiber: round(item.fiber * ratio, 1),
                            });
                          }}
                          className="w-16 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] font-mono tabular-nums text-center"
                        />
                        <button type="button" onClick={() => deleteDiaryEntry(item.id)} aria-label="Delete entry" className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Saved Meal Presets */}
      <Card className="mt-8">
        <h2 className="text-base font-semibold mb-4">Saved Meals</h2>
        {savedMeals.length === 0 ? (
          <EmptyState title="No saved meals yet" description="Log a meal combination above and click 'Save Meal' to reuse it anytime with one click." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedMeals.map((sm) => {
              const total = Math.round(sm.items.reduce((a, b) => a + b.calories, 0));
              return (
                <div key={sm.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{sm.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{sm.items.length} items · {total} kcal</p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Button size="sm" onClick={() => handleApplySavedMeal(sm.id)}>Log Again</Button>
                    <button type="button" onClick={() => deleteSavedMeal(sm.id)} className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer">Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal open={!!addMeal} onClose={() => setAddMeal(null)} title={addMeal ? `Add to ${addMeal.charAt(0).toUpperCase() + addMeal.slice(1)}` : 'Add Food'}>
        <form onSubmit={handleQuickAdd} className="space-y-4">
          <Select label="Select food" value={selectedFoodId} onChange={(e) => setSelectedFoodId(e.target.value)}>
            {FOOD_CATEGORIES.filter((c) => c !== 'All').map((cat) => {
              const group = allFoods.filter((f) => f.category === cat);
              if (group.length === 0) return null;
              return (
                <optgroup key={cat} label={cat}>
                  {group.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.calories} kcal / {f.servingLabel})
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </Select>
          <Input label="Servings" type="number" step="0.25" min={0.1} value={servings} onChange={(e) => setServings(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setAddMeal(null)}>Cancel</Button>
            <Button type="submit">Add to Diary</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
