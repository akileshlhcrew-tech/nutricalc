import React from 'react';
import { Link } from 'react-router-dom';
import { Download, Printer } from 'lucide-react';
import { CALCULATORS } from '../../data/calculators';
import { Breadcrumbs, Button, Card, PageSeo, SafetyNotice } from '../ui/Primitives';

interface CalculatorShellProps {
  calculatorId: string;
  title: string;
  subtitle: string;
  seoDescription: string;
  formulaTitle: string;
  formulaText: string;
  explanation: string;
  example: string;
  limitations: string;
  faqs: Array<{ q: string; a: string }>;
  relatedIds: string[];
  onExportPdf?: () => void;
  onExportCsv?: () => void;
  children: React.ReactNode;
}

export function CalculatorShell({
  title,
  subtitle,
  seoDescription,
  formulaTitle,
  formulaText,
  explanation,
  example,
  limitations,
  faqs,
  relatedIds,
  onExportPdf,
  onExportCsv,
  children,
}: CalculatorShellProps) {
  const related = CALCULATORS.filter((c) => relatedIds.includes(c.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo title={title} description={seoDescription} />
      <Breadcrumbs items={[{ label: 'Calculators', to: '/calculators' }, { label: title }]} />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            {title}
          </h1>
          <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {onExportPdf && (
            <Button variant="outline" size="sm" onClick={onExportPdf}>
              <Download className="w-3.5 h-3.5" /> PDF
            </Button>
          )}
          {onExportCsv && (
            <Button variant="outline" size="sm" onClick={onExportCsv}>
              <Download className="w-3.5 h-3.5" /> CSV
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" /> Print
          </Button>
        </div>
      </div>

      {children}

      {/* Methodology, Limitations, FAQ, Related */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">{formulaTitle}</h2>
            <p className="text-sm font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 text-slate-800 dark:text-slate-200 leading-relaxed overflow-x-auto">
              {formulaText}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{explanation}</p>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">Worked Example</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{example}</p>
            </div>
          </Card>

          <SafetyNotice type="info" title="Limitations & Health Note">
            {limitations}
          </SafetyNotice>

          {faqs.length > 0 && (
            <Card className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">Frequently Asked Questions</h2>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{faq.q}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4 no-print">
          <Card>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white mb-4">Related Tools</h2>
            <div className="space-y-3">
              {related.map((tool) => (
                <Link
                  key={tool.id}
                  to={tool.path}
                  className="block p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{tool.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{tool.description}</p>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
