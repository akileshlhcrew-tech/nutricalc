import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Clock, ExternalLink, Search } from 'lucide-react';
import { ARTICLES, KNOWLEDGE_CATEGORIES, KNOWLEDGE_CATEGORY_DESCRIPTIONS } from '../data/articles';
import { Breadcrumbs, Card, PageSeo, SafeImage, SafetyNotice } from '../components/ui/Primitives';
import { getArticleImage } from '../utils/images';
import type { KnowledgeCategory } from '../types';

export function ArticlesListPage() {
  const [category, setCategory] = useState<'All' | KnowledgeCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((a) => {
      const catMatch = category === 'All' || a.category === category;
      const qMatch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.sections.some((s) => s.heading.toLowerCase().includes(q) || s.body.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
  }, [category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo
        title="Health Knowledge Center"
        description="Evidence-based educational guides covering calories, metabolism, BMI, body composition, nutrition, fitness, and sustainable weight management with scientific references."
      />
      <Breadcrumbs items={[{ label: 'Health Knowledge Center' }]} />

      <div className="max-w-3xl mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Health Knowledge Center
        </h1>
        <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Clear, practical guides on calories, metabolism, body metrics, nutrition, exercise, and weight management — written for everyday understanding and backed by public-health references.
        </p>
      </div>

      {/* Category overview strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
        {KNOWLEDGE_CATEGORIES.map((cat) => {
          const count = ARTICLES.filter((a) => a.category === cat).length;
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(active ? 'All' : cat)}
              className={`text-left rounded-xl border p-4 cursor-pointer transition-colors ${
                active
                  ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] hover:border-emerald-500/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={`text-xs font-semibold ${active ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#0F172A] dark:text-white'}`}>
                  {cat}
                </p>
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {count}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {KNOWLEDGE_CATEGORY_DESCRIPTIONS[cat]}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search and filter bar */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between mb-8">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 overflow-x-auto">
          {(['All', ...KNOWLEDGE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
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

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, topics, terms..."
            aria-label="Search Health Knowledge Center articles"
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Article cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            No articles matched “{query}”.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try searching for BMR, protein, BMI, hydration, MET, or myths.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => {
            const img = getArticleImage(article.slug, article.category);
            return (
              <Link
                key={article.slug}
                to={`/health-knowledge-center/${article.slug}`}
                className="group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] flex flex-col justify-between hover:border-emerald-500/60 transition-colors"
              >
                <div>
                  <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <SafeImage
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">{article.category}</span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Clock className="w-3.5 h-3.5" />
                        {article.readTime}
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-lg font-semibold text-[#0F172A] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                      {article.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>
                </div>
                <div className="m-6 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>Read article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Educational disclaimer */}
      <div className="mt-12">
        <SafetyNotice type="info" title="Educational Information — Not Medical Advice">
          All articles in the NutriCalc Health Knowledge Center provide general educational information sourced from public-health organizations (WHO, NHS, CDC, NIH) and peer-reviewed reference literature. They are not intended to diagnose, treat, cure, or prevent any medical condition. Consult a licensed physician or registered dietitian for personalized medical or nutrition advice.
        </SafetyNotice>
      </div>
    </div>
  );
}

export function ArticleDetailPage() {
  const { slug } = useParams();
  const article = ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Article not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The guide you were looking for could not be found in the Health Knowledge Center.
        </p>
        <Link
          to="/health-knowledge-center"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Health Knowledge Center
        </Link>
      </div>
    );
  }

  const relatedArticles = article.relatedArticleSlugs
    .map((s) => ARTICLES.find((a) => a.slug === s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo title={`${article.title} — Health Knowledge Center`} description={article.summary} />
      <Breadcrumbs
        items={[
          { label: 'Health Knowledge Center', to: '/health-knowledge-center' },
          { label: article.category },
          { label: article.title },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <article className="lg:col-span-8 space-y-8">
          <header className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {article.readTime}
              </span>
              <span aria-hidden="true">·</span>
              <span>Educational Guide</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
              {article.title}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">{article.intro}</p>
          </header>

          {(() => {
            const heroImg = getArticleImage(article.slug, article.category);
            return (
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                <SafeImage
                  src={heroImg.src}
                  alt={heroImg.alt}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })()}

          <div className="space-y-6">
            {article.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="text-xl font-semibold text-[#0F172A] dark:text-white">{sec.heading}</h2>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>

          <Card className="bg-slate-50 dark:bg-[#111A2E] space-y-2">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">Practical Example</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{article.example}</p>
          </Card>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Key Takeaways &amp; Practical Tips</h2>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {article.practicalTips.map((tip, i) => (
                <li key={i} className="flex gap-2.5 leading-relaxed">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          {article.faqs.length > 0 && (
            <Card className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Frequently Asked Questions</h2>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {article.faqs.map((faq, i) => (
                  <div key={i} className="py-3.5 first:pt-0 last:pb-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{faq.q}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Scientific References & Source Links */}
          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Scientific References &amp; Sources
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {article.references.map((ref) => (
                <li key={ref.url} className="leading-relaxed">
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                  >
                    <span>
                      {ref.organization}: {ref.label}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </Card>

          <SafetyNotice type="info" title="General Educational Content">
            This guide is intended strictly for general health education and is not a substitute for professional medical diagnosis, advice, or individualized treatment. If you have a medical condition or specific dietary requirement, speak with a qualified healthcare professional.
          </SafetyNotice>

          <Link
            to="/health-knowledge-center"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            <ArrowLeft className="w-4 h-4" /> Browse all Knowledge Center articles
          </Link>
        </article>

        {/* Sidebar: Related Calculators & Related Articles */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <Card className="space-y-4">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">Related Calculators</h2>
            <div className="space-y-2.5">
              {article.relatedCalculators.map((rc) => (
                <Link
                  key={rc.path}
                  to={rc.path}
                  className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  <span>{rc.label}</span>
                  <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                </Link>
              ))}
            </div>
          </Card>

          {relatedArticles.length > 0 && (
            <Card className="space-y-4">
              <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">Related Articles</h2>
              <div className="space-y-3">
                {relatedArticles.map((ra) => (
                  <Link
                    key={ra.slug}
                    to={`/health-knowledge-center/${ra.slug}`}
                    className="block p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">{ra.category}</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{ra.title}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{ra.summary}</p>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
