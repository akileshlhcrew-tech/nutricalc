import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Plus, Trash2 } from 'lucide-react';
import { addDays, format, parseISO, startOfWeek } from 'date-fns';
import { useApp } from '../context/AppContext';
import { EXERCISE_ACTIVITIES } from '../data/exercises';
import { calcExerciseCalories, round } from '../utils/formulas';
import { exportReportPdf, exportToCsv } from '../utils/exports';
import { todayIso } from '../utils/storage';
import { Breadcrumbs, Button, Card, EmptyState, Input, PageSeo, ProgressBar, SafetyNotice, SegmentedToggle, Select } from '../components/ui/Primitives';
import { FitnessSubNav } from './ExerciseLibraryPage';

export function FitnessPage() {
  const { profile, updateProfile, workouts, addWorkout, deleteWorkout, showToast } = useApp();
  const [date, setDate] = useState(todayIso());
  const [activityId, setActivityId] = useState('walking');
  const [intensity, setIntensity] = useState<'light' | 'moderate' | 'vigorous'>('moderate');
  const [duration, setDuration] = useState('35');
  const [weight, setWeight] = useState(String(round(profile.weightKg, 1)));
  const [notes, setNotes] = useState('');
  const [goalDraft, setGoalDraft] = useState(String(profile.fitnessWeeklyMinutesGoal));

  const activeActivity = EXERCISE_ACTIVITIES.find((a) => a.id === activityId) ?? EXERCISE_ACTIVITIES[0];
  const metUsed = intensity === 'light' ? activeActivity.metLight : intensity === 'moderate' ? activeActivity.metModerate : activeActivity.metVigorous;
  const estBurn = Math.round(calcExerciseCalories(metUsed, Number(weight) || profile.weightKg, Number(duration) || 0));

  const weekStart = startOfWeek(parseISO(todayIso()), { weekStartsOn: 1 });
  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = format(addDays(weekStart, i), 'yyyy-MM-dd');
        const list = workouts.filter((w) => w.date === d);
        return {
          date: d,
          label: format(addDays(weekStart, i), 'EEE'),
          minutes: list.reduce((a, b) => a + b.durationMinutes, 0),
          calories: list.reduce((a, b) => a + b.caloriesBurned, 0),
          count: list.length,
        };
      }),
    [workouts, weekStart]
  );

  const weeklyMinutes = weekDays.reduce((a, b) => a + b.minutes, 0);
  const weeklyCalories = weekDays.reduce((a, b) => a + b.calories, 0);

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number(duration);
    if (!Number.isFinite(mins) || mins <= 0) {
      showToast('Enter a valid workout duration in minutes.', 'warning');
      return;
    }
    addWorkout({
      date,
      activityId,
      activityName: activeActivity.name,
      intensity,
      durationMinutes: mins,
      weightKgUsed: Number(weight) || profile.weightKg,
      metUsed,
      caloriesBurned: estBurn,
      notes: notes.trim(),
    });
    setNotes('');
    showToast(`Logged ${mins} min of ${activeActivity.name} (~${estBurn} kcal est.).`);
  };

  const handleExportCsv = () => {
    exportToCsv(
      'nutricalc-workouts.csv',
      workouts.map((w) => ({
        Date: w.date,
        Activity: w.activityName,
        Intensity: w.intensity,
        DurationMin: w.durationMinutes,
        MET: w.metUsed,
        EstCaloriesBurned: w.caloriesBurned,
        Notes: w.notes,
      }))
    );
    showToast('Exported workout history CSV.');
  };

  const handleExportPdf = () => {
    exportReportPdf({
      title: 'Fitness & Workout Summary',
      filename: 'nutricalc-fitness-report.pdf',
      results: [
        { label: 'This Week Active Minutes', value: `${weeklyMinutes} / ${profile.fitnessWeeklyMinutesGoal} min` },
        { label: 'This Week Est. Expenditure', value: `${Math.round(weeklyCalories).toLocaleString()} kcal` },
        { label: 'Total Logged Workouts', value: String(workouts.length) },
      ],
      formulaNote: 'MET gross energy formula: kcal = (MET × 3.5 × weight(kg) ÷ 200) × duration(min). Individual expenditure varies.',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
      <PageSeo title="Fitness & Exercise Tracker" description="Log workouts across walking, running, cycling, swimming, yoga, strength, and sports using MET-based calorie expenditure estimates." />
      <Breadcrumbs items={[{ label: 'Fitness' }]} />
      <FitnessSubNav active="tracker" />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">Fitness &amp; Exercise Tracker</h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Track weekly activity minutes, log workouts, and compare approximate MET-based expenditure.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={workouts.length === 0}><Download className="w-3.5 h-3.5" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={handleExportPdf}><Download className="w-3.5 h-3.5" /> PDF</Button>
        </div>
      </div>

      <SafetyNotice type="info" title="Approximate MET Estimates">
        Expenditure figures use Compendium of Physical Activities MET averages (gross kcal including resting metabolism). Treat them as relative guides (±15–25% variance).
      </SafetyNotice>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Log Workout Form */}
        <Card className="lg:col-span-5">
          <form onSubmit={handleLog} className="space-y-4">
            <h2 className="text-base font-semibold">Log Workout</h2>
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Select label="Activity" value={activityId} onChange={(e) => setActivityId(e.target.value)}>
              {EXERCISE_ACTIVITIES.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.category})</option>)}
            </Select>
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">Intensity</span>
              <SegmentedToggle value={intensity} onChange={setIntensity} className="w-full grid grid-cols-3" options={[{ value: 'light', label: 'Light' }, { value: 'moderate', label: 'Moderate' }, { value: 'vigorous', label: 'Vigorous' }]} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Duration" type="number" min={1} value={duration} onChange={(e) => setDuration(e.target.value)} suffix="min" />
              <Input label="Body weight" type="number" step="0.5" value={weight} onChange={(e) => setWeight(e.target.value)} suffix="kg" />
            </div>
            <Input label="Notes (optional)" placeholder="e.g., 5 km park loop" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Estimated burn ({metUsed} MET)</span>
              <span className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">~{estBurn} kcal</span>
            </div>
            <Button type="submit" className="w-full"><Plus className="w-4 h-4" /> Save Workout</Button>
          </form>
        </Card>

        {/* Weekly Summary + Chart */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">This Week’s Active Minutes</p>
                <p className="text-3xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white mt-0.5">
                  {weeklyMinutes} min <span className="text-sm font-normal text-slate-500">· ~{Math.round(weeklyCalories)} kcal</span>
                </p>
              </div>
              <div className="flex items-end gap-2">
                <div className="w-24"><Input label="Weekly goal" type="number" value={goalDraft} onChange={(e) => setGoalDraft(e.target.value)} suffix="m" /></div>
                <Button variant="outline" size="sm" onClick={() => { updateProfile({ fitnessWeeklyMinutesGoal: Math.max(30, Number(goalDraft) || 150) }); showToast('Updated weekly fitness goal.'); }}>Set</Button>
              </div>
            </div>
            <ProgressBar label="Weekly Minutes Progress" value={weeklyMinutes} max={profile.fitnessWeeklyMinutesGoal} unit="min" colorClass="bg-emerald-600" />
            <div className="h-48 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekDays} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-15" vertical={false} />
                  <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                  <Bar dataKey="minutes" name="Minutes" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold mb-4">Exercise History</h2>
            {workouts.length === 0 ? (
              <EmptyState title="No workouts logged yet" description="Record your first walk, run, yoga session, or strength workout to see your weekly chart." />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[340px] overflow-y-auto">
                {workouts.map((w) => (
                  <div key={w.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white">{w.activityName} <span className="text-xs font-normal text-slate-500 capitalize">· {w.intensity}</span></p>
                      <p className="text-xs text-slate-500">{w.date}{w.notes ? ` · ${w.notes}` : ''}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums text-xs">
                      <span>{w.durationMinutes} min · ~{w.caloriesBurned} kcal</span>
                      <button type="button" onClick={() => deleteWorkout(w.id)} aria-label="Delete workout" className="text-slate-400 hover:text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Activity Comparison Table */}
      <Card className="mt-8">
        <h2 className="text-base font-semibold mb-4">Activity MET Comparison (30 min @ {round(profile.weightKg, 1)} kg)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500">
                <th className="py-2 pr-4">Activity</th>
                <th className="py-2 px-3 text-right">Light</th>
                <th className="py-2 px-3 text-right">Moderate</th>
                <th className="py-2 pl-3 text-right">Vigorous</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {EXERCISE_ACTIVITIES.map((a) => (
                <tr key={a.id}>
                  <td className="py-2.5 pr-4 font-medium">{a.name}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs">~{Math.round(calcExerciseCalories(a.metLight, profile.weightKg, 30))} kcal ({a.metLight})</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs">~{Math.round(calcExerciseCalories(a.metModerate, profile.weightKg, 30))} kcal ({a.metModerate})</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-xs">~{Math.round(calcExerciseCalories(a.metVigorous, profile.weightKg, 30))} kcal ({a.metVigorous})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
