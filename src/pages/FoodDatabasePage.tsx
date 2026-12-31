import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Scale, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FOOD_CATEGORIES } from '../data/foods';
import { round } from '../utils/formulas';
import { todayIso } from '../utils/storage';
import { Breadcrumbs, Button, Card, Input, Modal, PageSeo, SafeImage, SafetyNotice, Select } from '../components/ui/Primitives';
import { SITE_IMAGES } from '../utils/images';
import type { FoodItem, MealCategory } from '../types';

export function NutritionSubNav({ active }: { active: 'database' | 'diary' | 'daily' | 'water' | 'macros' }) {
  const tabs = [
    { id: 'database', label: 'Food Database', to: '/food-calorie-calculator' },
    { id: 'diary', label: 'Food Diary', to: '/food-diary' },
    { id: 'daily', label: 'Daily Nutrient Targets', to: '/daily-nutrition' },
    { id: 'water', label: 'Water Intake Calculator', to: '/water-intake-calculator' },
    { id: 'macros', label: 'Macro Calculator', to: '/macro-calculator' },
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

export function FoodDatabasePage() {
  const {
    allFoods,
    recentFoodIds,
    markRecentFood,
    addCustomFood,
    deleteCustomFood,
    addDiaryEntry,
    showToast,
  } = useApp();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [category, setCategory] = useState<string>('All');
  const [filterMode, setFilterMode] = useState<'all' | 'veg' | 'recent'>('all');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [addModalFood, setAddModalFood] = useState<FoodItem | null>(null);
  const [logServings, setLogServings] = useState('1');
  const [logMeal, setLogMeal] = useState<MealCategory>('lunch');
  const [logDate, setLogDate] = useState(todayIso());
  const [customOpen, setCustomOpen] = useState(false);

  const [cfName, setCfName] = useState('');
  const [cfCat, setCfCat] = useState<FoodItem['category']>('South Indian');
  const [cfLabel, setCfLabel] = useState('1 serving (100 g)');
  const [cfGrams, setCfGrams] = useState('100');
  const [cfCal, setCfCal] = useState('');
  const [cfP, setCfP] = useState('');
  const [cfC, setCfC] = useState('');
  const [cfF, setCfF] = useState('');
  const [cfFib, setCfFib] = useState('');
  const [cfVeg, setCfVeg] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allFoods.filter((food) => {
      const catOk = category === 'All' || food.category === category;
      const modeOk =
        filterMode === 'all' ||
        (filterMode === 'veg' && food.isVegetarian) ||
        (filterMode === 'recent' && recentFoodIds.includes(food.id));
      const qOk = !q || food.name.toLowerCase().includes(q) || food.category.toLowerCase().includes(q);
      return catOk && modeOk && qOk;
    });
  }, [allFoods, query, category, filterMode, recentFoodIds]);

  const compareItems = useMemo(() => allFoods.filter((f) => compareIds.includes(f.id)), [allFoods, compareIds]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast('You can compare up to 3 foods at once.', 'info');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addModalFood) return;
    const qty = Math.max(0.1, Number(logServings) || 1);
    addDiaryEntry({
      date: logDate,
      meal: logMeal,
      foodId: addModalFood.id,
      foodName: addModalFood.name,
      servings: qty,
      servingLabel: addModalFood.servingLabel,
      calories: round(addModalFood.calories * qty, 1),
      protein: round(addModalFood.protein * qty, 1),
      carbs: round(addModalFood.carbs * qty, 1),
      fat: round(addModalFood.fat * qty, 1),
      fiber: round(addModalFood.fiber * qty, 1),
    });
    markRecentFood(addModalFood.id);
    showToast(`Added ${addModalFood.name} to ${logMeal}.`);
    setAddModalFood(null);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfName.trim() || !cfCal) {
      showToast('Enter at least a food name and calories.', 'warning');
      return;
    }
    const kcal = Number(cfCal);
    if (!Number.isFinite(kcal) || kcal < 0) {
      showToast('Enter a valid non-negative calorie value.', 'warning');
      return;
    }
    addCustomFood({
      name: cfName.trim(),
      category: cfCat,
      servingLabel: cfLabel.trim() || '1 serving',
      servingGrams: Math.max(1, Number(cfGrams) || 100),
      calories: kcal,
      protein: Math.max(0, Number(cfP) || 0),
      carbs: Math.max(0, Number(cfC) || 0),
      fat: Math.max(0, Number(cfF) || 0),
      fiber: Math.max(0, Number(cfFib) || 0),
      isVegetarian: cfVeg,
    });
    setCustomOpen(false);
    setCfName(''); setCfCal(''); setCfP(''); setCfC(''); setCfF(''); setCfFib('');
    showToast('Custom food saved to your local database.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title="Food Calorie Database (Indian & International)"
        description="Search offline Indian and international foods with estimated calories, protein, carbs, fat, and fiber. Log directly to your daily food diary."
      />
      <Breadcrumbs items={[{ label: 'Nutrition' }, { label: 'Food Database' }]} />
      <NutritionSubNav active="database" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6">
        <div className="lg:col-span-7 flex flex-col items-start gap-4">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Food Calorie Database
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Search South Indian, North Indian, and international staples. Compare items, save custom dishes, and log directly to your diary.
            </p>
          </div>
          <Button onClick={() => setCustomOpen(true)}>
            <Plus className="w-4 h-4" /> Add Custom Food
          </Button>
        </div>
        <div className="lg:col-span-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
          <SafeImage
            src={SITE_IMAGES.mealPrepIndianGlobal.src}
            alt={SITE_IMAGES.mealPrepIndianGlobal.alt}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <SafetyNotice type="info" title="Estimated Nutrition Reference Values">
        Built-in entries represent typical prepared servings averaged from public datasets (IFCT / USDA references). Exact nutrition varies by recipe, oil, and brand — not laboratory verified for your specific dish.
      </SafetyNotice>

      {/* Search & Filters */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="relative md:col-span-5">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search idli, dosa, dal, paneer, chicken, oats..."
            className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            {FOOD_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <div className="md:col-span-4 flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          {([['all', 'All'], ['veg', 'Vegetarian'], ['recent', 'Recent']] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterMode(id)}
              className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md cursor-pointer transition-colors ${filterMode === id ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Strip */}
      {compareItems.length > 0 && (
        <Card className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2"><Scale className="w-4 h-4 text-emerald-600" /> Food Comparison ({compareItems.length}/3)</h2>
            <button type="button" onClick={() => setCompareIds([])} className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer">Clear</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 text-left">
                  <th className="py-2 pr-3">Metric</th>
                  {compareItems.map((f) => <th key={f.id} className="py-2 px-3 text-right font-semibold text-slate-900 dark:text-white">{f.name}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums text-xs">
                <tr><td className="py-2 font-sans text-slate-500">Serving</td>{compareItems.map((f) => <td key={f.id} className="py-2 px-3 text-right font-sans">{f.servingLabel}</td>)}</tr>
                <tr><td className="py-2 font-sans text-slate-500">Calories</td>{compareItems.map((f) => <td key={f.id} className="py-2 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">{f.calories} kcal</td>)}</tr>
                <tr><td className="py-2 font-sans text-slate-500">Protein</td>{compareItems.map((f) => <td key={f.id} className="py-2 px-3 text-right">{f.protein} g</td>)}</tr>
                <tr><td className="py-2 font-sans text-slate-500">Carbohydrates</td>{compareItems.map((f) => <td key={f.id} className="py-2 px-3 text-right">{f.carbs} g</td>)}</tr>
                <tr><td className="py-2 font-sans text-slate-500">Fat</td>{compareItems.map((f) => <td key={f.id} className="py-2 px-3 text-right">{f.fat} g</td>)}</tr>
                <tr><td className="py-2 font-sans text-slate-500">Fiber</td>{compareItems.map((f) => <td key={f.id} className="py-2 px-3 text-right">{f.fiber} g</td>)}</tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Count + Results Table */}
      <div className="mt-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing <strong className="text-slate-900 dark:text-white">{filtered.length}</strong> of {allFoods.length} foods
        </span>
        {(query || category !== 'All' || filterMode !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setFilterMode('all');
            }}
            className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer font-medium"
          >
            Reset filters
          </button>
        )}
      </div>
      <Card className="mt-2 p-0 md:p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-left text-xs text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3 font-medium">Food Item</th>
                <th className="py-3 px-3 font-medium">Serving</th>
                <th className="py-3 px-3 font-medium text-right">Calories</th>
                <th className="py-3 px-3 font-medium text-right">Protein</th>
                <th className="py-3 px-3 font-medium text-right">Carbs</th>
                <th className="py-3 px-3 font-medium text-right">Fat</th>
                <th className="py-3 px-3 font-medium text-right">Fiber</th>
                <th className="py-3 pl-3 pr-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-slate-500">
                    No matching foods found. Try adding a custom food entry.
                  </td>
                </tr>
              ) : (
                filtered.map((food) => {
                  const compared = compareIds.includes(food.id);
                  return (
                    <tr key={food.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 pl-5 pr-3 min-w-[210px]">
                        <p className="font-medium text-slate-900 dark:text-white">{food.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {food.category} · {food.isVegetarian ? 'Vegetarian' : 'Non-Veg'}{food.isCustom ? ' · Custom' : ' · Est.'}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">{food.servingLabel}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">{food.calories} kcal</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs">{food.protein} g</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs">{food.carbs} g</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs">{food.fat} g</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs">{food.fiber} g</td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCompare(food.id)}
                            className={`px-2 py-1 rounded-md text-xs font-medium cursor-pointer border ${compared ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}
                          >
                            Compare
                          </button>
                          <Button size="sm" onClick={() => { setAddModalFood(food); setLogServings('1'); }}>
                            Log
                          </Button>
                          {food.isCustom && (
                            <button type="button" onClick={() => { deleteCustomFood(food.id); showToast('Custom food deleted.', 'info'); }} aria-label="Delete custom food" className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Log to Diary Modal */}
      <Modal open={!!addModalFood} onClose={() => setAddModalFood(null)} title={addModalFood ? `Log ${addModalFood.name}` : 'Log Food'}>
        {addModalFood && (
          <form onSubmit={handleLog} className="space-y-4">
            <p className="text-xs text-slate-500">{addModalFood.sourceNote}</p>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Servings" type="number" step="0.25" min={0.1} value={logServings} onChange={(e) => setLogServings(e.target.value)} helper={`1 serving = ${addModalFood.servingLabel}`} />
              <Input label="Date" type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} />
            </div>
            <Select label="Meal category" value={logMeal} onChange={(e) => setLogMeal(e.target.value as MealCategory)}>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snacks">Snacks</option>
            </Select>
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-3 text-xs font-mono tabular-nums grid grid-cols-2 gap-2">
              <span>Calories: <strong>{Math.round(addModalFood.calories * (Number(logServings) || 1))} kcal</strong></span>
              <span>Protein: <strong>{round(addModalFood.protein * (Number(logServings) || 1), 1)} g</strong></span>
              <span>Carbs: <strong>{round(addModalFood.carbs * (Number(logServings) || 1), 1)} g</strong></span>
              <span>Fat: <strong>{round(addModalFood.fat * (Number(logServings) || 1), 1)} g</strong></span>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={() => setAddModalFood(null)}>Cancel</Button>
              <Button type="submit">Add to Diary</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Custom Food Modal */}
      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title="Create Custom Food">
        <form onSubmit={handleCreateCustom} className="space-y-4">
          <Input label="Food name" placeholder="e.g., Homemade Ragi Dosa" value={cfName} onChange={(e) => setCfName(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={cfCat} onChange={(e) => setCfCat(e.target.value as FoodItem['category'])}>
              {FOOD_CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Serving label" value={cfLabel} onChange={(e) => setCfLabel(e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Grams" type="number" value={cfGrams} onChange={(e) => setCfGrams(e.target.value)} />
            <Input label="Calories" type="number" value={cfCal} onChange={(e) => setCfCal(e.target.value)} required />
            <Input label="Protein (g)" type="number" step="0.1" value={cfP} onChange={(e) => setCfP(e.target.value)} />
            <Input label="Carbs (g)" type="number" step="0.1" value={cfC} onChange={(e) => setCfC(e.target.value)} />
            <Input label="Fat (g)" type="number" step="0.1" value={cfF} onChange={(e) => setCfF(e.target.value)} />
            <Input label="Fiber (g)" type="number" step="0.1" value={cfFib} onChange={(e) => setCfFib(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={cfVeg} onChange={(e) => setCfVeg(e.target.checked)} className="rounded" />
            Vegetarian food
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setCustomOpen(false)}>Cancel</Button>
            <Button type="submit">Save Custom Food</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
