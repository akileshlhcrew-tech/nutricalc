import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CALCULATORS } from '../../data/calculators';
import { ARTICLES } from '../../data/articles';
import { EXERCISE_LIBRARY } from '../../data/exerciseLibrary';
import { SCIENTIFIC_REFERENCES } from '../../data/scientificReferences';

type SearchTab = 'all' | 'calculators' | 'exercises' | 'foods' | 'articles' | 'references';

export function GlobalSearchModal() {
  const { searchOpen, setSearchOpen, allFoods, searchHistory, addSearchHistory, clearSearchHistory } = useApp();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<SearchTab>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
      setActiveIdx(0);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (s: string) => s.toLowerCase().includes(q);

    const dailyNutrientKeywords = [
      'daily', 'nutrient', 'requirements', 'vitamin', 'vitamins', 'mineral', 'minerals',
      'rda', 'dri', 'icmr', 'nin', 'folate', 'iron', 'b12', 'calcium', 'zinc', 'magnesium',
      'potassium', 'sodium', 'fiber', 'fibre', 'micronutrient', 'micronutrients',
    ];
    const dailyNutrientMatches =
      (tab === 'all' || tab === 'calculators') &&
      (!q ||
        match('Daily Nutrient Requirements') ||
        dailyNutrientKeywords.some((kw) => kw.includes(q) && q.length >= 2))
        ? [
            {
              id: 'page_daily_nutrition',
              title: 'Daily Nutrient Requirements & Summary',
              subtitle: 'Nutrition · Personalized macros, 13 vitamins, 14 minerals, fibre & water',
              kind: 'Nutrition',
              to: '/daily-nutrition',
            },
          ]
        : [];

    const calcMatches =
      tab === 'all' || tab === 'calculators'
        ? [
            ...dailyNutrientMatches,
            ...CALCULATORS.filter((c) => !q || match(c.name) || match(c.category) || c.keywords.some(match)).slice(0, q ? 8 : 5).map((c) => ({
              id: `calc_${c.id}`,
              title: c.name,
              subtitle: `${c.category} · ${c.description}`,
              kind: 'Calculator',
              to: c.path,
            })),
          ]
        : [];

    const foodMatches =
      tab === 'all' || tab === 'foods'
        ? allFoods.filter((f) => !q || match(f.name) || match(f.category)).slice(0, q ? 8 : 4).map((f) => ({
            id: `food_${f.id}`,
            title: f.name,
            subtitle: `${f.category} · ${f.calories} kcal per ${f.servingLabel}`,
            kind: 'Food',
            to: `/food-calorie-calculator?q=${encodeURIComponent(f.name)}`,
          }))
        : [];

    const articleMatches =
      tab === 'all' || tab === 'articles'
        ? ARTICLES.filter((a) => !q || match(a.title) || match(a.category) || match(a.summary)).slice(0, q ? 6 : 3).map((a) => ({
            id: `art_${a.slug}`,
            title: a.title,
            subtitle: `${a.category} · ${a.readTime}`,
            kind: 'Article',
            to: `/health-knowledge-center/${a.slug}`,
          }))
        : [];

    const exerciseMatches =
      tab === 'all' || tab === 'exercises'
        ? EXERCISE_LIBRARY.filter((e) => !q || match(e.name) || match(e.category) || match(e.difficulty) || e.targetMuscles.some(match))
            .slice(0, q ? 6 : 3)
            .map((e) => ({
              id: `ex_${e.slug}`,
              title: e.name,
              subtitle: `${e.category} · ${e.difficulty} · ~${e.metValue} MET`,
              kind: 'Exercise',
              to: `/exercise-library/${e.slug}`,
            }))
        : [];

    const referenceMatches =
      tab === 'all' || tab === 'references'
        ? SCIENTIFIC_REFERENCES.filter((r) => !q || match(r.title) || match(r.category) || match(r.summary))
            .slice(0, q ? 6 : 3)
            .map((r) => ({
              id: `ref_${r.slug}`,
              title: r.title,
              subtitle: `${r.category} · Scientific Reference`,
              kind: 'Reference',
              to: `/scientific-references/${r.slug}`,
            }))
        : [];

    return [...calcMatches, ...exerciseMatches, ...foodMatches, ...articleMatches, ...referenceMatches];
  }, [query, tab, allFoods]);

  if (!searchOpen) return null;

  const selectResult = (to: string) => {
    if (query.trim()) addSearchHistory(query.trim());
    setSearchOpen(false);
    setQuery('');
    navigate(to);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      selectResult(results[activeIdx].to);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search calculators, Indian & global foods, or health guides..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1 rounded-md text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-slate-100 dark:border-slate-800/70 bg-slate-50/60 dark:bg-slate-900/40">
          <div className="flex items-center gap-1 overflow-x-auto">
            {(['all', 'calculators', 'exercises', 'foods', 'articles', 'references'] as SearchTab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setActiveIdx(0);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize cursor-pointer transition-colors ${
                  tab === t
                    ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-400 hidden sm:inline">Arrow keys · Enter · Esc</span>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {!query && searchHistory.length > 0 && (
            <div className="px-3 py-2 mb-1">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Recent searches
                </span>
                <button
                  type="button"
                  onClick={clearSearchHistory}
                  className="hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {searchHistory.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setQuery(h)}
                    className="text-xs text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-4 cursor-pointer"
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No matches found for “{query}”. Try searching for BMI, Idli, Dosa, Protein, or TDEE.
            </div>
          ) : (
            <div className="space-y-0.5">
              {results.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => selectResult(item.to)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                    idx === activeIdx
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-slate-900 dark:text-white'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-0.5">
                      <span>{item.kind}</span>
                    </div>
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.subtitle}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-slate-400" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
