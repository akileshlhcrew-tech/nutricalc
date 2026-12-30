import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  calcBmi,
  calcHealthyWeightRangeKg,
  classifyBmi,
  cmToFtIn,
  formatWeight,
  ftInToCm,
  kgToLbs,
  lbsToKg,
  round,
} from '../../utils/formulas';
import { exportReportPdf } from '../../utils/exports';
import { Card, Input, SafetyNotice, SegmentedToggle } from '../../components/ui/Primitives';
import { CalculatorShell } from '../../components/calculators/CalculatorShell';
import type { UnitSystem } from '../../types';

const BMI_BANDS = [
  { label: 'Underweight', range: '< 18.5', widthPct: 18, color: 'bg-sky-500' },
  { label: 'Normal range', range: '18.5 – 24.9', widthPct: 28, color: 'bg-emerald-600' },
  { label: 'Overweight', range: '25.0 – 29.9', widthPct: 22, color: 'bg-amber-500' },
  { label: 'Obesity I+', range: '≥ 30.0', widthPct: 32, color: 'bg-rose-500' },
];

export function BmiCalculatorPage() {
  const { profile } = useApp();
  const [unit, setUnit] = useState<UnitSystem>(profile.unitSystem);
  const [cm, setCm] = useState(String(Math.round(profile.heightCm)));
  const initFt = cmToFtIn(profile.heightCm);
  const [ft, setFt] = useState(String(initFt.feet));
  const [inch, setInch] = useState(String(Math.round(initFt.inches)));
  const [kg, setKg] = useState(String(round(profile.weightKg, 1)));
  const [lbs, setLbs] = useState(String(round(kgToLbs(profile.weightKg), 1)));

  const result = useMemo(() => {
    const hCm = unit === 'metric' ? Number(cm) : ftInToCm(Number(ft), Number(inch));
    const wKg = unit === 'metric' ? Number(kg) : lbsToKg(Number(lbs));
    if (!Number.isFinite(hCm) || hCm < 80 || hCm > 250 || !Number.isFinite(wKg) || wKg < 20 || wKg > 350) return null;
    const bmi = calcBmi(wKg, hCm);
    const info = classifyBmi(bmi);
    const healthy = calcHealthyWeightRangeKg(hCm);
    const markerPct = Math.min(98, Math.max(2, ((bmi - 14) / (40 - 14)) * 100));
    return { hCm, wKg, bmi, info, healthy, markerPct };
  }, [unit, cm, ft, inch, kg, lbs]);

  return (
    <CalculatorShell
      calculatorId="bmi"
      title="BMI Calculator"
      subtitle="Calculate Body Mass Index (BMI), see standard WHO adult reference classifications, and estimate a healthy weight range for your height."
      seoDescription="Free BMI calculator with metric and imperial units, WHO adult classification chart, healthy weight range estimate, and clear limitations."
      formulaTitle="Body Mass Index Formula"
      formulaText="BMI = weight (kg) ÷ height (m)²    |    Imperial: BMI = 703 × weight (lb) ÷ height (in)²"
      explanation="BMI relates body mass to squared height as a simple population screening measure. It does not directly measure body fat percentage or muscle mass."
      example="At 175 cm (1.75 m) and 72 kg: BMI = 72 ÷ (1.75 × 1.75) = 23.5 kg/m² (Normal adult reference range)."
      limitations="BMI is a screening tool — never a medical diagnosis. Muscular individuals, older adults, pregnant people, children, and different ethnic populations (including South Asian adults) may have different clinical risk profiles than standard adult cutoffs suggest."
      faqs={[
        { q: 'Is a normal BMI a guarantee of good health?', a: 'No. Blood pressure, blood lipids, glucose, waist circumference, sleep, and fitness habits provide much richer health context.' },
        { q: 'Should I use BMI for children?', a: 'Standard adult BMI bands do not apply to children or teenagers; pediatricians use age- and sex-specific growth percentiles.' },
      ]}
      relatedIds={['whtr', 'whr', 'ideal-weight', 'body-fat', 'lean-body-mass']}
      onExportPdf={() => {
        if (!result) return;
        exportReportPdf({
          title: 'BMI Screening Report',
          filename: 'nutricalc-bmi-report.pdf',
          inputs: [
            { label: 'Height', value: `${round(result.hCm, 1)} cm` },
            { label: 'Weight', value: `${round(result.wKg, 1)} kg` },
          ],
          results: [
            { label: 'BMI Value', value: `${round(result.bmi, 1)} kg/m²` },
            { label: 'WHO Adult Reference', value: result.info.label, note: result.info.description },
            { label: 'Estimated Healthy Range (18.5–24.9)', value: `${formatWeight(result.healthy.minKg, unit)} – ${formatWeight(result.healthy.maxKg, unit)}` },
          ],
          formulaNote: 'BMI = weight (kg) ÷ height (m)². Screening estimate only, not a medical diagnosis.',
        });
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Enter Height &amp; Weight</h2>
            <SegmentedToggle
              value={unit}
              onChange={(next) => {
                if (next === unit) return;
                if (next === 'imperial') {
                  const conv = cmToFtIn(Number(cm) || 175);
                  setFt(String(conv.feet));
                  setInch(String(Math.round(conv.inches)));
                  setLbs(String(round(kgToLbs(Number(kg) || 72), 1)));
                } else {
                  setCm(String(Math.round(ftInToCm(Number(ft) || 5, Number(inch) || 9))));
                  setKg(String(round(lbsToKg(Number(lbs) || 159), 1)));
                }
                setUnit(next);
              }}
              options={[
                { value: 'metric', label: 'Metric' },
                { value: 'imperial', label: 'Imperial' },
              ]}
            />
          </div>
          {unit === 'metric' ? (
            <>
              <Input label="Height" type="number" value={cm} onChange={(e) => setCm(e.target.value)} suffix="cm" />
              <Input label="Weight" type="number" step="0.1" value={kg} onChange={(e) => setKg(e.target.value)} suffix="kg" />
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Feet" type="number" value={ft} onChange={(e) => setFt(e.target.value)} suffix="ft" />
                <Input label="Inches" type="number" value={inch} onChange={(e) => setInch(e.target.value)} suffix="in" />
              </div>
              <Input label="Weight" type="number" step="0.5" value={lbs} onChange={(e) => setLbs(e.target.value)} suffix="lb" />
            </>
          )}
        </Card>

        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <SafetyNotice type="warning" title="Enter valid height and weight">
              Please supply height between 80–250 cm and weight between 20–350 kg.
            </SafetyNotice>
          ) : (
            <>
              <Card className="space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Calculated BMI (kg/m²)</p>
                    <p className="text-5xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-1">
                      {round(result.bmi, 1).toFixed(1)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Adult Screening Category</p>
                    <p
                      className={`text-lg font-semibold mt-1 ${
                        result.info.severity === 'good'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : result.info.severity === 'warning'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {result.info.label}
                    </p>
                  </div>
                </div>

                {/* BMI Scale Bar */}
                <div className="space-y-2 pt-2">
                  <div className="relative h-3.5 rounded-full overflow-hidden flex">
                    {BMI_BANDS.map((band) => (
                      <div key={band.label} className={band.color} style={{ width: `${band.widthPct}%` }} />
                    ))}
                    <div
                      className="absolute top-0 bottom-0 w-1 bg-[#0F172A] dark:bg-white ring-2 ring-white dark:ring-[#0F172A]"
                      style={{ left: `calc(${result.markerPct}% - 2px)` }}
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600 dark:text-slate-400">
                    {BMI_BANDS.map((b) => (
                      <div key={b.label}>
                        <span className="font-medium text-slate-800 dark:text-slate-200">{b.label}</span>
                        <br />
                        <span className="font-mono tabular-nums">{b.range}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-3 border-t border-slate-200 dark:border-slate-800">
                  {result.info.description}
                </p>
              </Card>

              <Card>
                <p className="text-xs text-slate-500 dark:text-slate-400">Estimated Healthy BMI Weight Range (18.5 – 24.9)</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
                  {formatWeight(result.healthy.minKg, unit)} – {formatWeight(result.healthy.maxKg, unit)}
                </p>
              </Card>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
}
