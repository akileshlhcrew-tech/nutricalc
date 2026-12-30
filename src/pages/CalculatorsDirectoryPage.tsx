import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { CALCULATOR_CATEGORIES, CALCULATORS } from '../data/calculators';
import { Breadcrumbs, PageSeo } from '../components/ui/Primitives';

export function CalculatorsDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('cat') || 'All';
  const [category, setCategory] = useState<string>(initialCat);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CALCULATORS.filter((c) => {
      const catMatch = category === 'All' || c.category === category;
      const qMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.includes(q));
      return catMatch && qMatch;
    });
  }, [category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title={`All ${CALCULATORS.length} Health, Calorie & Nutrition Calculators`}
        description="Browse every NutriCalc tool including Calorie, BMI, BMR, TDEE, Body Fat, Ideal Weight, Macro, Protein, Water Intake, and Recipe Nutrition calculators."
      />
      <Breadcrumbs items={[{ label: 'Calculators' }]} />

      <div className="max-w-2xl mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Health &amp; Nutrition Calculators
        </h1>
        <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400">
          {CALCULATORS.length} free, transparent calculators built on standard scientific equations — saved directly to your browser.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between mb-8">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 overflow-x-auto">
          {CALCULATOR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setSearchParams(cat === 'All' ? {} : { cat });
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter calculators..."
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          No calculators matched “{query}”.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((calc) => (
            <div
              key={calc.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5 flex flex-col justify-between hover:border-emerald-500/60 transition-colors"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{calc.category}</p>
                <Link to={calc.path} className="block mt-1">
                  <h3 className="text-base font-semibold text-[#0F172A] dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                    {calc.name}
                  </h3>
                </Link>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {calc.description}
                </p>
              </div>
              <Link
                to={calc.path}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                Open Calculator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
