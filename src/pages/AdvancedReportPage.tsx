import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Calendar,
  Download,
  Droplets,
  ExternalLink,
  FileText,
  Footprints,
  HeartPulse,
  Leaf,
  Lock,
  Pill,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Breadcrumbs,
  Button,
  Card,
  Input,
  PageSeo,
  SafetyNotice,
  Select,
  cn,
} from '../components/ui/Primitives';
import type { Sex } from '../types';
import {
  SUPPORTED_COUNTRIES,
  generateAdvancedHealthReport,
  type AdvancedHealthReport,
  type AdvancedMicronutrientRow,
  type RecommendedFoodRow,
} from '../utils/advancedReport';
import { downloadAdvancedHealthReportPdf } from '../utils/advancedReportPdf';

interface FormState {
  fullName: string;
  age: string;
  sex: Sex;
  heightCm: string;
  weightKg: string;
  country: string;
}

const EMPTY_FORM: FormState = {
  fullName: '',
  age: '',
  sex: 'male',
  heightCm: '',
  weightKg: '',
  country: 'India',
};

const REPORT_SECTIONS = [
  { id: 'body-analysis', label: 'Body & Weight' },
  { id: 'daily-nutrition', label: 'Macros & Energy' },
  { id: 'vitamins', label: 'Vitamins (13)' },
  { id: 'minerals', label: 'Minerals (14)' },
  { id: 'water', label: 'Water' },
  { id: 'activity-steps', label: 'Steps & Plan' },
  { id: 'foods', label: 'Foods' },
  { id: 'references', label: 'References' },
];

function MicronutrientTable({
  rows,
  groupLabel,
}: {
  rows: AdvancedMicronutrientRow[];
  groupLabel: 'Vitamin' | 'Mineral';
}) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[780px] text-left border-collapse text-sm">
        <thead className="bg-slate-50 dark:bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <tr>
            <th className="px-4 py-3 font-semibold">{groupLabel}</th>
            <th className="px-4 py-3 font-semibold">Target</th>
            <th className="px-4 py-3 font-semibold">EAR</th>
            <th className="px-4 py-3 font-semibold">Upper Limit (UL)</th>
            <th className="px-4 py-3 font-semibold">Reference Basis</th>
            <th className="px-4 py-3 font-semibold">Standard</th>
            <th className="px-4 py-3 font-semibold text-right">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {rows.map((row) => {
            const isExpanded = expandedKey === row.meta.key;
            const sv = row.stageValue;
            return (
              <React.Fragment key={row.meta.key}>
                <tr className="bg-white dark:bg-[#111A2E] hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                    <div>{row.meta.name}</div>
                    <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      Unit: {row.meta.unit}
                      {row.meta.unitNote ? ` · ${row.meta.unitNote}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {row.isUnavailable || !sv ? (
                      <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                        Data unavailable
                      </span>
                    ) : (
                      <div>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {sv.target} {row.meta.unit}
                        </span>
                        <span className="ml-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {sv.refType}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-xs text-slate-600 dark:text-slate-300">
                    {!row.isUnavailable && sv?.ear !== undefined
                      ? `${sv.ear} ${row.meta.unit}`
                      : 'Data unavailable'}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {row.isUnavailable || !sv ? (
                      <span className="text-slate-400">Data unavailable</span>
                    ) : sv.ul !== undefined ? (
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                          {sv.ul} {row.meta.unit}
                        </span>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {row.ulClassification}
                          {sv.ulNote ? ` — ${sv.ulNote}` : ''}
                        </div>
                        {row.displayConversionNote && (
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                            {row.displayConversionNote}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">None established</span>
                        {row.displayConversionNote && (
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                            {row.displayConversionNote}
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {sv ? (
                      <>
                        <div>{sv.ageCategory}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {sv.sexCategory}
                          {sv.activityCategory ? ` · ${sv.activityCategory}` : ''}
                        </div>
                      </>
                    ) : (
                      'Data unavailable'
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {sv ? sv.sourceStandard : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setExpandedKey(isExpanded ? null : row.meta.key)}
                      className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {isExpanded ? 'Hide' : 'View'}
                    </button>
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="bg-slate-50/90 dark:bg-slate-900/50">
                    <td colSpan={7} className="px-4 py-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs leading-relaxed">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white mb-1">Functions</p>
                          <p className="text-slate-600 dark:text-slate-300">{row.meta.functions}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white mb-1">Food Sources</p>
                          <p className="text-slate-600 dark:text-slate-300">
                            {row.meta.foodSourceExamples.join(', ')}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white mb-1">Deficiency Information</p>
                          <p className="text-slate-600 dark:text-slate-300">{row.meta.deficiencyInfo}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white mb-1">Reference & Limitations</p>
                          <p className="text-slate-600 dark:text-slate-300 mb-1.5">{row.tableRef}</p>
                          {row.ulSourceNote && (
                            <p className="text-amber-700 dark:text-amber-400 mb-1.5">{row.ulSourceNote}</p>
                          )}
                          <p className="text-slate-500 dark:text-slate-400 mb-1.5">{row.meta.limitations}</p>
                          <a
                            href={row.meta.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                          >
                            {row.meta.sourceName} ({row.meta.publicationYear})
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function FoodTable({ rows }: { rows: RecommendedFoodRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[760px] text-left border-collapse text-sm">
        <thead className="bg-slate-50 dark:bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <tr>
            <th className="px-4 py-3 font-semibold">Food</th>
            <th className="px-4 py-3 font-semibold">Serving</th>
            <th className="px-4 py-3 font-semibold text-right">Calories</th>
            <th className="px-4 py-3 font-semibold text-right">Protein</th>
            <th className="px-4 py-3 font-semibold text-right">Carbs</th>
            <th className="px-4 py-3 font-semibold text-right">Fat</th>
            <th className="px-4 py-3 font-semibold text-right">Fibre</th>
            <th className="px-4 py-3 font-semibold">Verified Vitamins & Minerals</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {rows.map((r) => (
            <tr key={r.food.id} className="bg-white dark:bg-[#111A2E] hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
              <td className="px-4 py-3">
                <div className="font-medium text-slate-900 dark:text-white">{r.food.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {r.regionTag} · {r.food.category}
                </div>
              </td>
              <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{r.food.servingLabel}</td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-900 dark:text-white font-medium">
                {r.food.calories} kcal
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-emerald-700 dark:text-emerald-400 font-medium">
                {r.food.protein} g
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                {r.food.carbs} g
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                {r.food.fat} g
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                {r.food.fiber} g
              </td>
              <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                {r.verifiedMicros.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {r.verifiedMicros.map((m) => (
                      <span
                        key={m.key}
                        className="inline-block rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-700 dark:text-slate-200 tabular-nums"
                      >
                        {m.shortName}: {m.value} {m.unit}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-400 italic">Data unavailable</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AdvancedReportPage() {
  // Strictly session-only in-memory state — personal health data is NEVER persisted without consent.
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [report, setReport] = useState<AdvancedHealthReport | null>(null);
  const [foodTab, setFoodTab] = useState<'vegetarian' | 'non_vegetarian'>('vegetarian');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const bmiMarkerPct = useMemo(() => {
    if (!report || report.isMinor) return 0;
    const min = 14;
    const max = 40;
    return Math.max(0, Math.min(100, ((report.body.bmi - min) / (max - min)) * 100));
  }, [report]);

  const hydrationChartData = useMemo(() => {
    if (!report) return [];
    return [
      { name: 'Drinking Water', liters: report.hydration.drinkingWaterLiters, fill: '#0284C7' },
      { name: 'Food Moisture', liters: report.hydration.foodWaterLiters, fill: '#059669' },
      { name: 'Total Daily AI', liters: report.hydration.totalWaterLiters, fill: '#0F172A' },
    ];
  }, [report]);

  const validateAndGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    const nameTrim = form.fullName.trim();
    const ageNum = Number(form.age);
    const heightNum = Number(form.heightCm);
    const weightNum = Number(form.weightKg);

    if (!nameTrim || nameTrim.length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!form.age.trim() || !Number.isFinite(ageNum) || ageNum < 4 || ageNum > 110) {
      nextErrors.age = 'Please enter a valid age between 4 and 110 years.';
    }
    if (!form.heightCm.trim() || !Number.isFinite(heightNum) || heightNum < 90 || heightNum > 240) {
      nextErrors.heightCm = 'Please enter a valid height between 90 and 240 cm.';
    }
    if (!form.weightKg.trim() || !Number.isFinite(weightNum) || weightNum < 15 || weightNum > 250) {
      nextErrors.weightKg = 'Please enter a valid weight between 15 and 250 kg.';
    }
    if (!form.country) {
      nextErrors.country = 'Please select your country.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const generated = generateAdvancedHealthReport({
      fullName: nameTrim,
      age: ageNum,
      sex: form.sex,
      heightCm: heightNum,
      weightKg: weightNum,
      country: form.country,
    });
    setReport(generated);
    setTimeout(() => {
      document.getElementById('advanced-report-start')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setReport(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPdf = async () => {
    if (!report || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadAdvancedHealthReportPdf(report);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-8">
      <PageSeo
        title="Advanced A–Z Personalized Health Report"
        description="Generate a complete, scientifically referenced A–Z personalized health, nutrition, vitamin, mineral, hydration, step, exercise, and food report PDF from just six personal inputs."
      />

      <Breadcrumbs items={[{ label: 'Advanced' }]} />

      {/* Hero Header */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0F172A] via-slate-900 to-emerald-950 text-white p-6 md:p-10 border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Advanced Section · 6-Input A–Z Health Report Generator</span>
            </div>
            <h1
              className="text-3xl md:text-4xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Personalized A–Z Health, Nutrition & Lifestyle Report
            </h1>
            <p className="text-sm md:text-base text-slate-300 leading-relaxed">
              Enter only six basic details to generate a scientifically referenced report covering body &amp; weight
              analysis, daily macronutrients, all 13 vitamins, all 14 minerals, hydration, WHO step &amp; activity
              guidance, a 7-day exercise plan, and verified NutriCalc food recommendations — downloadable as a branded
              multi-page PDF.
            </p>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl bg-white/5 border border-white/10 p-4 shrink-0">
            <img
              src="/nutricalc-icon.png"
              alt="NutriCalc official logo"
              width={48}
              height={48}
              className="w-12 h-12 rounded-lg bg-white p-1 object-contain"
            />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-white flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                100% Local &amp; Private
              </p>
              <p className="text-slate-300 max-w-[210px] leading-snug">
                No sign-up required. Personal details are never sent externally or saved without consent.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Six-Input Form */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 mb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Enter Your Six Personal Details
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              No extra questions asked. Calculations transparently disclose a sedentary baseline for energy &amp; hydration.
            </p>
          </div>
          {(report || form.fullName || form.age || form.heightCm || form.weightKg) && (
            <Button type="button" variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Profile
            </Button>
          )}
        </div>

        <form onSubmit={validateAndGenerate} className="space-y-6" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <Input
              label="1. Full Name"
              type="text"
              placeholder="e.g., Arjun Kumar"
              value={form.fullName}
              onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
              error={errors.fullName}
              required
            />
            <Input
              label="2. Age"
              type="number"
              min={4}
              max={110}
              step={1}
              suffix="yrs"
              placeholder="e.g., 28"
              value={form.age}
              onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
              error={errors.age}
              required
            />
            <Select
              label="3. Biological Sex"
              value={form.sex}
              onChange={(e) => setForm((prev) => ({ ...prev, sex: e.target.value as Sex }))}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </Select>
            <Input
              label="4. Height"
              type="number"
              min={90}
              max={240}
              step={0.1}
              suffix="cm"
              placeholder="e.g., 172"
              value={form.heightCm}
              onChange={(e) => setForm((prev) => ({ ...prev, heightCm: e.target.value }))}
              error={errors.heightCm}
              required
            />
            <Input
              label="5. Current Weight"
              type="number"
              min={15}
              max={250}
              step={0.1}
              suffix="kg"
              placeholder="e.g., 68"
              value={form.weightKg}
              onChange={(e) => setForm((prev) => ({ ...prev, weightKg: e.target.value }))}
              error={errors.weightKg}
              required
            />
            <Select
              label="6. Country"
              value={form.country}
              onChange={(e) => setForm((prev) => ({ ...prev, country: e.target.value }))}
            >
              {SUPPORTED_COUNTRIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {form.country === 'India'
                ? 'Country standard: ICMR-NIN 2020 (India) tables with Asian-Indian BMI screening context.'
                : 'Country standard: NASEM / NIH ODS Dietary Reference Intakes (international scientific reference).'}
            </p>
            <Button type="submit" size="lg">
              <FileText className="w-4 h-4" />
              Generate My Complete A–Z Report
            </Button>
          </div>
        </form>
      </Card>

      {/* Generated Dashboard Report */}
      {report && (
        <div id="advanced-report-start" className="space-y-8 scroll-mt-20">
          {/* Sticky section nav + PDF CTA */}
          <div className="sticky top-16 z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-2.5 bg-[#F8FAFC]/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {REPORT_SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    {sec.label}
                  </a>
                ))}
              </div>
              <Button type="button" size="sm" onClick={handleDownloadPdf} disabled={isDownloadingPdf}>
                <Download className="w-3.5 h-3.5" />
                {isDownloadingPdf ? 'Generating PDF…' : 'Download My Complete Health Report (PDF)'}
              </Button>
            </div>
          </div>

          {/* Executive Summary Card */}
          <Card className="border-emerald-200 dark:border-emerald-900/60">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-4">
                <img
                  src="/nutricalc-icon.png"
                  alt="NutriCalc logo"
                  width={52}
                  height={52}
                  className="w-13 h-13 rounded-xl border border-slate-200 bg-white p-1 object-contain shrink-0"
                />
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Personalized Health Report · {report.generatedAt}
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {report.input.fullName}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {report.input.age} yrs · {report.input.sex === 'male' ? 'Male' : 'Female'} ·{' '}
                    {report.input.heightCm} cm · {report.input.weightKg} kg · {report.input.country} ·{' '}
                    {report.lifeStageLabel} · {report.standardLabel}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button type="button" size="lg" onClick={handleDownloadPdf} disabled={isDownloadingPdf}>
                  <Download className="w-4 h-4" />
                  {isDownloadingPdf ? 'Building PDF…' : 'Download My Complete Health Report (PDF)'}
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={handleReset}>
                  <RotateCcw className="w-4 h-4" />
                  Reset Profile
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 border border-slate-200/80 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">BMI &amp; Screening</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                  {report.body.bmi.toFixed(1)}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">
                  WHO: {report.body.bmiClassification}
                </p>
                {report.body.asianBmi && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium mt-0.5">
                    Asian-Indian: {report.body.asianBmi.category}
                  </p>
                )}
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 border border-slate-200/80 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Sedentary Maintenance</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                  {report.body.maintenanceTdee.toLocaleString()} kcal
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  BMR {report.body.bmr.toLocaleString()} × 1.2
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 border border-slate-200/80 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Protein / Fibre</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                  {report.nutrition.proteinGrams}g / {report.nutrition.fiberGrams}g
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {report.nutrition.proteinRdaPerKg} g/kg protein RDA
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 border border-slate-200/80 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Water AI (NASEM 2005)</p>
                <p className="text-2xl font-bold text-sky-700 dark:text-sky-400 tabular-nums mt-1">
                  {report.hydration.totalWaterLiters.toFixed(1)} L
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {report.hydration.drinkingWaterLiters.toFixed(1)} L beverages + ~{report.hydration.foodWaterLiters.toFixed(1)} L food
                </p>
              </div>
            </div>

            <div className="mt-5">
              <SafetyNotice type="info" title="Transparent Baseline Disclosure">
                {report.countryMeta.regionNote} Because activity level, exercise duration, and medical history are not
                collected in this 6-input report, calorie maintenance and applicable ICMR B-vitamin work tiers use a{' '}
                <strong>sedentary baseline</strong>.
              </SafetyNotice>
            </div>
          </Card>

          {/* SECTION 1: Body & Weight Analysis */}
          <section id="body-analysis" className="scroll-mt-32 space-y-4">
            <div className="flex items-center gap-2.5">
              <Scale className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                1. Body &amp; Weight Analysis
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <Card className="lg:col-span-2 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      WHO International Standard
                    </p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {report.body.bmi.toFixed(1)} kg/m² ·{' '}
                      <span
                        className={cn(
                          report.body.bmiSeverity === 'good' && 'text-emerald-600 dark:text-emerald-400',
                          report.body.bmiSeverity === 'warning' && 'text-amber-600 dark:text-amber-400',
                          report.body.bmiSeverity === 'alert' && 'text-rose-600 dark:text-rose-400',
                          report.body.bmiSeverity === 'info' && 'text-sky-600 dark:text-sky-400'
                        )}
                      >
                        {report.body.bmiClassification}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {report.body.bmiDescription}
                    </p>
                  </div>

                  {report.body.asianBmi ? (
                    <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60">
                      <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                        {report.body.asianBmi.standardName}
                      </p>
                      <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        <span
                          className={cn(
                            report.body.asianBmi.severity === 'good' && 'text-emerald-600 dark:text-emerald-400',
                            report.body.asianBmi.severity === 'warning' && 'text-amber-700 dark:text-amber-400',
                            report.body.asianBmi.severity === 'alert' && 'text-rose-600 dark:text-rose-400'
                          )}
                        >
                          {report.body.asianBmi.category}
                        </span>{' '}
                        <span className="text-xs font-normal text-slate-600 dark:text-slate-300">
                          ({report.body.asianBmi.rangeLabel})
                        </span>
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {report.body.asianBmi.explanation}
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Healthy Weight Range</p>
                      <p className="text-xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {report.body.healthyRangeKg
                          ? `${report.body.healthyRangeKg.minKg.toFixed(1)} – ${report.body.healthyRangeKg.maxKg.toFixed(1)} kg`
                          : 'Growth chart required'}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {report.body.weightStatusNote}
                      </p>
                    </div>
                  )}
                </div>

                {report.body.asianBmi && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      WHO Healthy Weight Range (18.5–24.9 kg/m²):{' '}
                      <span className="tabular-nums text-slate-900 dark:text-white">
                        {report.body.healthyRangeKg
                          ? `${report.body.healthyRangeKg.minKg.toFixed(1)} – ${report.body.healthyRangeKg.maxKg.toFixed(1)} kg`
                          : 'Growth chart required'}
                      </span>
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{report.body.weightStatusNote}</span>
                  </div>
                )}

                {/* Adult BMI visual scale */}
                {!report.isMinor && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>Standard WHO Adult BMI Scale (14–40 kg/m²)</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                        Your BMI: {report.body.bmi.toFixed(1)}
                      </span>
                    </div>
                    <div className="relative h-3.5 rounded-full overflow-hidden flex">
                      <div className="h-full bg-sky-400" style={{ width: `${((18.5 - 14) / 26) * 100}%` }} title="Underweight (<18.5)" />
                      <div className="h-full bg-emerald-500" style={{ width: `${((25 - 18.5) / 26) * 100}%` }} title="Normal (18.5–24.9)" />
                      <div className="h-full bg-amber-400" style={{ width: `${((30 - 25) / 26) * 100}%` }} title="Overweight (25–29.9)" />
                      <div className="h-full bg-rose-500 flex-1" title="Obesity (≥30)" />
                      <div
                        className="absolute top-0 bottom-0 w-1.5 bg-slate-950 dark:bg-white ring-2 ring-white dark:ring-slate-950 rounded-full -translate-x-1/2"
                        style={{ left: `${bmiMarkerPct}%` }}
                        aria-label={`BMI marker at ${report.body.bmi.toFixed(1)}`}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>14</span>
                      <span>18.5</span>
                      <span>25.0</span>
                      <span>30.0</span>
                      <span>40+</span>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Healthy Weight Management Guidance
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed list-disc pl-5">
                    {report.body.managementGuidance.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                </div>
              </Card>

              <Card className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Metabolic Estimates
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-baseline justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                    <span className="text-slate-600 dark:text-slate-400">BMR (Mifflin-St Jeor)</span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {report.body.bmr.toLocaleString()} kcal
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                    <span className="text-slate-600 dark:text-slate-400">Maintenance TDEE (1.2×)</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {report.body.maintenanceTdee.toLocaleString()} kcal
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between pb-1">
                    <span className="text-slate-600 dark:text-slate-400">Maintain Current Weight</span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {report.body.caloriesToMaintain.toLocaleString()} kcal
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {report.body.bmrNote}
                  </p>
                </div>

                {report.body.idealWeightEquations && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Reference Weight Equations (Adult)
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2">
                        <span className="text-slate-500 dark:text-slate-400">Devine</span>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {report.body.idealWeightEquations.devine} kg
                        </div>
                      </div>
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2">
                        <span className="text-slate-500 dark:text-slate-400">Robinson</span>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {report.body.idealWeightEquations.robinson} kg
                        </div>
                      </div>
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2">
                        <span className="text-slate-500 dark:text-slate-400">Miller</span>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {report.body.idealWeightEquations.miller} kg
                        </div>
                      </div>
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2">
                        <span className="text-slate-500 dark:text-slate-400">Hamwi</span>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {report.body.idealWeightEquations.hamwi} kg
                        </div>
                      </div>
                    </div>
                    {report.body.idealWeightEquations.belowFiveFeet && (
                      <p className="text-[11px] text-amber-700 dark:text-amber-400">
                        Equations are anchored to 5 ft (152.4 cm); values below 5 ft are illustrative only.
                      </p>
                    )}
                  </div>
                )}
              </Card>
            </div>
          </section>

          {/* SECTION 2: Daily Nutrition Requirements */}
          <section id="daily-nutrition" className="scroll-mt-32 space-y-4">
            <div className="flex items-center gap-2.5">
              <Utensils className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                2. Complete Daily Nutrition Requirements
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <Card className="flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                    Macro Energy Distribution
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    Matches the table values exactly: Protein RDA + WHO ≤30% fat guideline + remaining energy as carbohydrates ({report.nutrition.calories.toLocaleString()} kcal).
                  </p>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={report.nutrition.macroSplit}
                          dataKey="calories"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={2}
                        >
                          {report.nutrition.macroSplit.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val: unknown) => [`${Math.round(Number(val))} kcal`, 'Energy']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {report.nutrition.macroSplit.map((m) => (
                    <div key={m.name} className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                        {m.name}
                      </span>
                      <span className="tabular-nums text-slate-600 dark:text-slate-400">
                        {m.grams} g · {m.pct}% ({m.calories} kcal)
                      </span>
                    </div>
                  ))}
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
                    {report.nutrition.consistencyNote}
                  </p>
                </div>
              </Card>

              <div className="lg:col-span-2 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full min-w-[640px] text-left border-collapse text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Nutrient</th>
                      <th className="px-4 py-3 font-semibold text-right">Target</th>
                      <th className="px-4 py-3 font-semibold">Range / Limit</th>
                      <th className="px-4 py-3 font-semibold">Methodology &amp; Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {report.nutrition.rows.map((row) => (
                      <tr key={row.key} className="bg-white dark:bg-[#111A2E]">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                          <div>{row.label}</div>
                          <span className="inline-block mt-0.5 rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                            {row.basisType}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                          {row.target} {row.unit}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{row.range}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          <div>{row.methodology}</div>
                          <a
                            href={row.referenceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline mt-0.5 font-medium"
                          >
                            {row.reference}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* SECTION 3: All 13 Vitamins */}
          <section id="vitamins" className="scroll-mt-32 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Pill className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  3. All 13 Vitamins ({report.micronutrientSummary.vitaminsAvailable} / {report.micronutrientSummary.vitaminsTotal} Established)
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Click &ldquo;View&rdquo; on any row for functions, food sources, deficiency info &amp; source links.
              </span>
            </div>
            <MicronutrientTable rows={report.vitamins} groupLabel="Vitamin" />
          </section>

          {/* SECTION 4: All 14 Minerals */}
          <section id="minerals" className="scroll-mt-32 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  4. All 14 Minerals ({report.micronutrientSummary.mineralsAvailable} / {report.micronutrientSummary.mineralsTotal} Established)
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Total intake UL vs Supplemental-only UL (e.g., Magnesium) are explicitly labeled.
              </span>
            </div>
            <MicronutrientTable rows={report.minerals} groupLabel="Mineral" />
            <SafetyNotice type="info" title="Tolerable Upper Intake Level (UL) Source & Basis Disclosure">
              {report.ulDisclosureNote}
            </SafetyNotice>
          </section>

          {/* SECTION 5: Daily Water Requirements */}
          <section id="water" className="scroll-mt-32 space-y-4">
            <div className="flex items-center gap-2.5">
              <Droplets className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                5. Daily Water Requirements
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <Card className="space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  <div className="rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 p-4">
                    <p className="text-xs font-medium text-sky-700 dark:text-sky-300">
                      Total Daily Water AI — {report.hydration.lifeStageLabel}
                    </p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {report.hydration.totalWaterLiters.toFixed(1)} L · {report.hydration.totalWaterMl.toLocaleString()} mL
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                      Official NASEM/IOM (2005) population Adequate Intake (all beverages + food moisture)
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Total Beverages (Plain Water + Drinks)
                    </p>
                    <p className="text-xl font-bold text-sky-700 dark:text-sky-400 tabular-nums mt-0.5">
                      {report.hydration.drinkingWaterLiters.toFixed(1)} L · {report.hydration.drinkingWaterMl.toLocaleString()} mL
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      ~{report.hydration.glassesApprox250} cups (250 mL) including water, milk, tea, coffee &amp; soup
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Observed Survey Average from Food (~{report.hydration.observedFoodPctApprox}%)
                    </p>
                    <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                      ~{report.hydration.foodWaterLiters.toFixed(1)} L · ~{report.hydration.foodWaterMl.toLocaleString()} mL
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      NOT a fixed personal 80/20 rule; varies with fruits, vegetables, sambar, dal &amp; curd
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Total Water Breakdown (Litres/day)
                </h3>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hydrationChartData} margin={{ top: 8, right: 12, left: -14, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} unit=" L" />
                      <Tooltip formatter={(val: unknown) => [`${Number(val).toFixed(2)} L`, 'Volume']} />
                      <Bar dataKey="liters" radius={[6, 6, 0, 0]}>
                        {hydrationChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {report.hydration.methodologyNote}
                </p>
              </Card>

              <Card className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Suggested Drinking Schedule
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {report.hydration.schedule.map((slot, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2.5 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white text-xs">{slot.time}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{slot.label}</p>
                      </div>
                      <span className="font-semibold text-sky-700 dark:text-sky-400 tabular-nums text-xs">
                        {slot.amountMl} mL
                      </span>
                    </div>
                  ))}
                </div>
                {report.hydration.ageNote && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 pt-1 leading-relaxed">
                    {report.hydration.ageNote}
                  </p>
                )}
              </Card>
            </div>
          </section>

          {/* SECTION 6 & 7: Daily Steps, WHO Activity & Weekly Exercise Plan */}
          <section id="activity-steps" className="scroll-mt-32 space-y-5">
            <div className="flex items-center gap-2.5">
              <Footprints className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                6 &amp; 7. Daily Steps, WHO Activity &amp; Weekly Exercise Plan
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {report.activity.stepsLabel}
                </p>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {report.activity.stepsRangeText}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {report.activity.stepsNote}
                </p>
              </Card>
              <Card className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  WHO Official Recommendation
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {report.activity.weeklyAerobicTarget}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Walking duration: {report.activity.walkingDurationText}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {report.activity.vigorousMinutesText}
                </p>
              </Card>
              <Card className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Strength, Flexibility &amp; Recovery
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>Strength:</strong> {report.activity.strengthGuidance}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>Flexibility:</strong> {report.activity.flexibilityGuidance}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  <strong>Recovery:</strong> {report.activity.recoveryGuidance}
                </p>
              </Card>
            </div>

            <Card className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Beginner-Friendly 7-Day Plan — {report.activity.ageBracket}
                </h3>
                <a
                  href={report.activity.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  WHO 2020 Guidelines <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full min-w-[720px] text-left border-collapse text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Day</th>
                      <th className="px-4 py-3 font-semibold">Focus</th>
                      <th className="px-4 py-3 font-semibold">Activity</th>
                      <th className="px-4 py-3 font-semibold">Duration</th>
                      <th className="px-4 py-3 font-semibold">Intensity</th>
                      <th className="px-4 py-3 font-semibold">Safety Tip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {report.weeklyPlan.map((d) => (
                      <tr key={d.day} className="bg-white dark:bg-[#111A2E]">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{d.day}</td>
                        <td className="px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">{d.focus}</td>
                        <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">{d.activity}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">{d.duration}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{d.intensity}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">{d.safetyTip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <SafetyNotice type="warning" title="Exercise Safety Precautions">
                <ul className="list-disc pl-4 space-y-1">
                  {report.exerciseSafetyWarnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </SafetyNotice>
            </Card>
          </section>

          {/* SECTION 8: Personalized Food Recommendations */}
          <section id="foods" className="scroll-mt-32 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    8. Personalized Food Recommendations
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sourced strictly from the existing NutriCalc Food Database (Tamil Nadu / South Indian, North Indian &amp; International).
                  </p>
                </div>
              </div>

              <div className="inline-flex rounded-lg p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start">
                <button
                  type="button"
                  onClick={() => setFoodTab('vegetarian')}
                  className={cn(
                    'px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer',
                    foodTab === 'vegetarian'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  )}
                >
                  Vegetarian ({report.foods.vegetarian.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFoodTab('non_vegetarian')}
                  className={cn(
                    'px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer',
                    foodTab === 'non_vegetarian'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  )}
                >
                  Non-Vegetarian ({report.foods.nonVegetarian.length})
                </button>
              </div>
            </div>

            <FoodTable
              rows={foodTab === 'vegetarian' ? report.foods.vegetarian : report.foods.nonVegetarian}
            />

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {report.foods.disclaimer}
            </p>
          </section>

          {/* SECTION 9: Scientific References & Health Disclaimer */}
          <section id="references" className="scroll-mt-32 space-y-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                9. Scientific References &amp; Sources
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.references.map((ref) => (
                <Card key={ref.id} className="space-y-2 p-4 md:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {ref.organization}
                    </p>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                      {ref.year}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {ref.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {ref.scope}
                  </p>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline pt-1"
                  >
                    Visit official source <ExternalLink className="w-3 h-3" />
                  </a>
                </Card>
              ))}
            </div>

            <SafetyNotice type="info" title="Health Disclaimer">
              {report.disclaimer}
            </SafetyNotice>

            {/* Bottom PDF Download CTA */}
            <Card className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900 dark:bg-slate-900 text-white border-slate-800">
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-sm font-bold">Ready to save or print your report?</p>
                  <p className="text-xs text-slate-300">
                    Downloads a clean, multi-page PDF with the official NutriCalc logo, all tables, and page numbers.
                  </p>
                </div>
              </div>
              <Button type="button" size="lg" onClick={handleDownloadPdf} disabled={isDownloadingPdf}>
                <Download className="w-4 h-4" />
                {isDownloadingPdf ? 'Generating PDF…' : 'Download My Complete Health Report (PDF)'}
              </Button>
            </Card>
          </section>
        </div>
      )}
    </div>
  );
}
