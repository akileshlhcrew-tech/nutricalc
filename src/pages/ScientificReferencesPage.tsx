import React, { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Search } from 'lucide-react';
import {
  getReferenceBySlug,
  REFERENCE_CATEGORIES,
  REFERENCE_CATEGORY_DESCRIPTIONS,
  SCIENTIFIC_REFERENCES,
} from '../data/scientificReferences';
import {
  Breadcrumbs,
  Button,
  Card,
  EmptyState,
  PageSeo,
  SafetyNotice,
} from '../components/ui/Primitives';
import type { ReferenceCategory } from '../types';

export function ScientificReferencesListPage() {
  const [category, setCategory] = useState<'All' | ReferenceCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCIENTIFIC_REFERENCES.filter((ref) => {
      if (category !== 'All' && ref.category !== category) return false;
      if (!q) return true;
      return (
        ref.title.toLowerCase().includes(q) ||
        ref.category.toLowerCase().includes(q) ||
        ref.summary.toLowerCase().includes(q) ||
        ref.formula.toLowerCase().includes(q) ||
        ref.sources.some((s) => s.name.toLowerCase().includes(q) || s.organization.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const grouped = useMemo(() => {
    const cats = category === 'All' ? REFERENCE_CATEGORIES : [category];
    return cats
      .map((cat) => ({
        category: cat,
        description: REFERENCE_CATEGORY_DESCRIPTIONS[cat],
        items: filtered.filter((r) => r.category === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [category, filtered]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title="Scientific References Center"
        description="Verified formulas, variable definitions, worked examples, limitations, and authoritative links from WHO, NHS, CDC, NIH, National Academies, and peer-reviewed publications."
      />
      <Breadcrumbs items={[{ label: 'Scientific References' }]} />

      <div className="max-w-3xl mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Scientific References Center
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Transparent documentation for every equation and public-health guideline behind NutriCalc — including variable meanings, step-by-step example math, estimation limitations, and direct links to authoritative sources.
        </p>
      </div>

      <Card className="mb-8 space-y-4">
        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search equations, methods, or sources (e.g., Mifflin, BMI, MET, NASEM)..."
            aria-label="Search scientific references"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {(['All', ...REFERENCE_CATEGORIES] as const).map((cat) => (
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

      {grouped.length === 0 ? (
        <EmptyState
          title="No matching references found"
          description="Try clearing your search term or switching category filter back to All."
        />
      ) : (
        <div className="space-y-10">
          {grouped.map((group) => (
            <section key={group.category} className="space-y-4">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">{group.category}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{group.description}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {group.items.map((ref) => (
                  <Link
                    key={ref.slug}
                    to={`/scientific-references/${ref.slug}`}
                    className="group flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5 hover:border-emerald-500/70 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium mb-2">
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>{ref.category}</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#0F172A] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                      {ref.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 flex-1 line-clamp-3">
                      {ref.summary}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400 truncate pr-2">
                        {ref.sources.length} verified {ref.sources.length === 1 ? 'source' : 'sources'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                        View reference <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="mt-10">
        <SafetyNotice type="info" title="Educational Documentation — Source Integrity">
          Every citation and link in this center comes from verifiable authoritative organizations (WHO, NHS, CDC, NIH, National Academies, Compendium of Physical Activities) or peer-reviewed literature. Equations provide population estimates and are not clinical diagnoses or medical prescriptions.
        </SafetyNotice>
      </div>
    </div>
  );
}

export function ScientificReferenceDetailPage() {
  const { slug } = useParams();
  const ref = slug ? getReferenceBySlug(slug) : undefined;

  if (!ref) {
    return <Navigate to="/scientific-references" replace />;
  }

  const related = ref.relatedSlugs
    .map((s) => getReferenceBySlug(s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title={`${ref.title} — Scientific Reference`}
        description={`${ref.summary} Includes formula, variable definitions, worked example, limitations, and authoritative citations.`}
      />
      <Breadcrumbs
        items={[
          { label: 'Scientific References', to: '/scientific-references' },
          { label: ref.title },
        ]}
      />

      <Link
        to="/scientific-references"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Scientific References
      </Link>

      <header className="mb-8 space-y-3">
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{ref.category}</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          {ref.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {ref.summary}
        </p>
      </header>

      <div className="space-y-6">
        {/* Formula */}
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
            Formula / Methodology — {ref.formulaTitle}
          </h2>
          <pre className="overflow-x-auto rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-4 text-xs sm:text-sm font-mono text-[#0F172A] dark:text-emerald-300 leading-relaxed whitespace-pre-wrap">
            {ref.formula}
          </pre>
        </Card>

        {/* Variables */}
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Variable Explanations</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                  <th className="py-2 pr-4">Variable</th>
                  <th className="py-2 px-3">Meaning</th>
                  <th className="py-2 pl-3 text-right">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ref.variables.map((v) => (
                  <tr key={v.symbol}>
                    <td className="py-2.5 pr-4 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                      {v.symbol}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{v.meaning}</td>
                    <td className="py-2.5 pl-3 text-right font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {v.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Step-by-step example */}
        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Step-by-Step Example Calculation</h2>
          <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {ref.exampleSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 px-4 py-3 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            Result: {ref.exampleResult}
          </div>
        </Card>

        {/* Limitations */}
        <SafetyNotice type="warning" title="Limitations & Estimation Accuracy">
          {ref.limitations}
        </SafetyNotice>

        {/* Sources */}
        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Authoritative Sources &amp; Citations</h2>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {ref.sources.map((src, i) => (
              <li key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <p className="text-sm font-medium text-[#0F172A] dark:text-white">{src.name}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>{src.organization}</span>
                  <span aria-hidden="true">·</span>
                  <span>Published / Updated: {src.publicationDate}</span>
                </div>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline break-all pt-0.5"
                >
                  {src.url} <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </Card>

        {/* Related Calculator & References */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {ref.relatedCalculator && (
            <Card className="flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Apply this reference</p>
                <h3 className="text-base font-semibold text-[#0F172A] dark:text-white mt-0.5">
                  {ref.relatedCalculator.label}
                </h3>
              </div>
              <Link to={ref.relatedCalculator.path}>
                <Button size="sm">Open Calculator <ArrowRight className="w-3.5 h-3.5" /></Button>
              </Link>
            </Card>
          )}
          {related.length > 0 && (
            <Card className="space-y-2.5">
              <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">Related References</h3>
              <div className="space-y-1.5">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/scientific-references/${item.slug}`}
                    className="flex items-center justify-between gap-2 text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>{item.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
