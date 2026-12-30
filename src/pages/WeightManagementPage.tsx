import React, { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatWeight, KCAL_PER_KG_FAT_APPROX, round } from '../utils/formulas';
import { exportToCsv } from '../utils/exports';
import { todayIso } from '../utils/storage';
import { Breadcrumbs, Button, Card, EmptyState, Input, PageSeo, ProgressBar, SafeImage, SafetyNotice } from '../components/ui/Primitives';
import { SITE_IMAGES } from '../utils/images';

export function WeightManagementPage() {
  const { profile, updateProfile, weightLogs, addWeightLog, deleteWeightLog, showToast } = useApp();
  const [date, setDate] = useState(todayIso());
  const [weight, setWeight] = useState(String(round(profile.weightKg, 1)));
  const [notes, setNotes] = useState('');
  const [targetInput, setTargetInput] = useState(String(round(profile.targetWeightKg, 1)));
  const [paceKgWk, setPaceKgWk] = useState('0.4');

  const stats = useMemo(() => {
    const targetKg = Number(targetInput) || profile.targetWeightKg;
    const startKg = weightLogs.length > 0 ? weightLogs[0].weightKg : profile.weightKg;
    const currentKg = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weightKg : profile.weightKg;
    const totalNeeded = Math.abs(startKg - targetKg);
    const totalDone = startKg >= targetKg ? startKg - currentKg : currentKg - startKg;
    const remaining = Math.abs(currentKg - targetKg);
    const pct = totalNeeded > 0 ? Math.min(100, Math.max(0, (totalDone / totalNeeded) * 100)) : 100;
    const pace = Math.max(0.1, Math.min(0.9, Number(paceKgWk) || 0.4));
    const estWeeks = remaining > 0 ? remaining / pace : 0;
    const dailyDelta = Math.round((pace * KCAL_PER_KG_FAT_APPROX) / 7);
    const direction = targetKg < currentKg ? 'loss' : targetKg > currentKg ? 'gain' : 'maintain';
    return { startKg, currentKg, targetKg, totalDone, remaining, pct, pace, estWeeks, dailyDelta, direction };
  }, [weightLogs, profile.weightKg, profile.targetWeightKg, targetInput, paceKgWk]);

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(weight);
    if (!Number.isFinite(w) || w < 20 || w > 350) {
      showToast('Enter a valid body weight in kg.', 'warning');
      return;
    }
    addWeightLog({ date, weightKg: w, notes: notes.trim() });
    updateProfile({ weightKg: w });
    setNotes('');
    showToast(`Recorded ${round(w, 1)} kg on ${date}.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo title="Weight Management & Progress Planner" description="Log actual body weight, track trends, and estimate realistic non-guaranteed goal timelines." />
      <Breadcrumbs items={[{ label: 'Weight Management' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6">
        <div className="lg:col-span-7 flex flex-col items-start gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">Weight Management Planner</h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Track real logged weights over time alongside approximate, non-guaranteed timeline projections.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={weightLogs.length === 0}
            onClick={() => {
              exportToCsv('nutricalc-weight-history.csv', weightLogs.map((w) => ({ Date: w.date, WeightKg: w.weightKg, Notes: w.notes })));
              showToast('Exported weight history CSV.');
            }}
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </Button>
        </div>
        <div className="lg:col-span-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
          <SafeImage
            src={SITE_IMAGES.healthyWeightLifestyle.src}
            alt={SITE_IMAGES.healthyWeightLifestyle.alt}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <SafetyNotice type="info" title="Projections vs. Actual Results">
        Estimated timelines assume steady linear energy balance (~7,700 kcal/kg). Real body weight fluctuates daily with water, glycogen, and adaptation — projections are never guaranteed outcomes.
      </SafetyNotice>

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="p-4"><p className="text-xs text-slate-500">Starting Weight</p><p className="text-xl font-bold font-mono tabular-nums mt-1">{formatWeight(stats.startKg, profile.unitSystem)}</p></Card>
        <Card className="p-4"><p className="text-xs text-slate-500">Current Weight</p><p className="text-xl font-bold font-mono tabular-nums mt-1">{formatWeight(stats.currentKg, profile.unitSystem)}</p></Card>
        <Card className="p-4"><p className="text-xs text-slate-500">Target Weight</p><p className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">{formatWeight(stats.targetKg, profile.unitSystem)}</p></Card>
        <Card className="p-4"><p className="text-xs text-slate-500">Change So Far</p><p className="text-xl font-bold font-mono tabular-nums mt-1">{stats.currentKg - stats.startKg > 0 ? '+' : ''}{formatWeight(stats.currentKg - stats.startKg, profile.unitSystem)}</p></Card>
        <Card className="p-4"><p className="text-xs text-slate-500">Remaining</p><p className="text-xl font-bold font-mono tabular-nums mt-1">{formatWeight(stats.remaining, profile.unitSystem)}</p></Card>
      </div>

      <Card className="mt-6">
        <ProgressBar label="Goal Progress (from logged start)" value={stats.pct} max={100} unit="%" colorClass="bg-emerald-600" />
      </Card>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form + Timeline Estimator */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <form onSubmit={handleLog} className="space-y-4">
              <h2 className="text-base font-semibold">Record Weight Check-In</h2>
              <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Input label="Weight" type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} suffix="kg" />
              <Input label="Notes (optional)" placeholder="e.g., morning after waking" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <Button type="submit" className="w-full"><Plus className="w-4 h-4" /> Log Weight</Button>
            </form>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-base font-semibold">Goal Timeline Estimator</h2>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Target weight" type="number" step="0.5" value={targetInput} onChange={(e) => setTargetInput(e.target.value)} suffix="kg" />
              <Input label="Weekly pace" type="number" step="0.1" min={0.1} max={0.8} value={paceKgWk} onChange={(e) => setPaceKgWk(e.target.value)} suffix="kg/wk" />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const t = Number(targetInput);
                if (!Number.isFinite(t) || t < 20 || t > 350) {
                  showToast('Enter a valid target weight between 20 and 350 kg.', 'warning');
                  return;
                }
                updateProfile({ targetWeightKg: t });
                showToast('Updated target weight.');
              }}
            >
              Save Target Weight
            </Button>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1 text-sm">
              <p className="text-slate-600 dark:text-slate-400">
                Approx. daily {stats.direction === 'loss' ? 'deficit' : stats.direction === 'gain' ? 'surplus' : 'adjustment'}:{' '}
                <strong className="font-mono tabular-nums text-[#0F172A] dark:text-white">{stats.direction === 'maintain' ? '0' : `${stats.direction === 'loss' ? '−' : '+'}${stats.dailyDelta}`} kcal/day</strong>
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                Illustrative timeline: <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">{Math.ceil(stats.estWeeks)} weeks</strong> (estimate only)
              </p>
            </div>
          </Card>
        </div>

        {/* Trend Chart + Log Table */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <h2 className="text-base font-semibold mb-4">Actual Logged Weight Trend</h2>
            {weightLogs.length < 2 ? (
              <EmptyState title="Log at least 2 weigh-ins to draw a trend chart" description="Your chart only displays real entries you record — no fabricated history is shown." />
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weightLogs} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
                    <defs>
                      <linearGradient id="wtGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-15" vertical={false} />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="weightKg" name="Weight (kg)" stroke="#059669" strokeWidth={2.5} fill="url(#wtGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-base font-semibold mb-4">Recorded Weigh-Ins</h2>
            {weightLogs.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No weight entries logged yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                {[...weightLogs].reverse().map((entry) => (
                  <div key={entry.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <span className="font-mono text-xs text-slate-500 mr-3">{entry.date}</span>
                      <span className="font-semibold font-mono tabular-nums">{formatWeight(entry.weightKg, profile.unitSystem)}</span>
                      {entry.notes && <span className="text-xs text-slate-500 ml-2">· {entry.notes}</span>}
                    </div>
                    <button type="button" onClick={() => deleteWeightLog(entry.id)} aria-label="Delete weigh-in" className="text-slate-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
