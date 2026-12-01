import { Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { formatDistance } from '../data/fitnessData';
import {
  DailyBiometrics,
  DistanceUnit,
  IntensityZone,
  WorkoutEntry,
  WorkoutType,
} from '../types/fitness';
import { WorkoutIcon } from './WorkoutIcon';

interface WorkoutSheetProps {
  mode: 'create' | 'inspect';
  workout: WorkoutEntry | null;
  selectedDateISO: string;
  days: DailyBiometrics[];
  unit: DistanceUnit;
  onClose: () => void;
  onCreateWorkout: (entry: Omit<WorkoutEntry, 'id'>) => void;
  onDeleteWorkout: (id: string) => void;
}

const WORKOUT_TYPES: WorkoutType[] = ['Run', 'Strength', 'Cycle', 'Mobility'];
const ZONES: IntensityZone[] = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5'];

export function WorkoutSheet({
  mode,
  workout,
  selectedDateISO,
  days,
  unit,
  onClose,
  onCreateWorkout,
  onDeleteWorkout,
}: WorkoutSheetProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<WorkoutType>('Run');
  const [dateISO, setDateISO] = useState(selectedDateISO);
  const [durationMin, setDurationMin] = useState('35');
  const [calories, setCalories] = useState('320');
  const [distanceInput, setDistanceInput] = useState('5.5');
  const [avgHr, setAvgHr] = useState('148');
  const [zone, setZone] = useState<IntensityZone>('Zone 3');
  const [effort, setEffort] = useState(6);
  const [notes, setNotes] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedDur = Math.max(1, parseInt(durationMin, 10) || 30);
    const parsedKcal = Math.max(10, parseInt(calories, 10) || 220);
    const parsedHr = Math.min(210, Math.max(60, parseInt(avgHr, 10) || 140));
    const parsedDistRaw = parseFloat(distanceInput);
    const distanceKm =
      (type === 'Run' || type === 'Cycle') && !Number.isNaN(parsedDistRaw) && parsedDistRaw > 0
        ? unit === 'mi'
          ? Number((parsedDistRaw / 0.621371).toFixed(2))
          : parsedDistRaw
        : undefined;

    onCreateWorkout({
      title: title.trim() || `${type} Session`,
      type,
      dateISO,
      startTime: new Date().toTimeString().slice(0, 5),
      durationMin: parsedDur,
      calories: parsedKcal,
      distanceKm,
      avgHr: parsedHr,
      zone,
      effort,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'Log Workout' : workout?.title ?? 'Session Details'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl border border-zinc-200/80 bg-white px-5 pt-2 pb-6 shadow-2xl md:max-w-lg md:rounded-3xl md:p-6 dark:border-zinc-800 dark:bg-[#14161A]">
        {/* Mobile Drag Handle */}
        <div
          aria-hidden="true"
          className="mx-auto my-2 h-1.5 w-10 rounded-full bg-zinc-300 md:hidden dark:bg-zinc-700"
        />

        {mode === 'inspect' && workout ? (
          <div>
            <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-4 dark:border-zinc-800">
              <div className="flex items-center gap-3 min-w-0">
                <WorkoutIcon type={workout.type} />
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                    {workout.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                    {workout.type} · {workout.dateISO} · {workout.startTime}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close session details"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-zinc-50 p-3.5 dark:bg-[#0B0C0E]">
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Duration
                </div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                  {workout.durationMin} min
                </div>
              </div>

              <div className="rounded-2xl bg-zinc-50 p-3.5 dark:bg-[#0B0C0E]">
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Move Energy
                </div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                  {workout.calories} kcal
                </div>
              </div>

              <div className="rounded-2xl bg-zinc-50 p-3.5 dark:bg-[#0B0C0E]">
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Avg Heart Rate
                </div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                  {workout.avgHr} bpm
                </div>
              </div>

              {workout.distanceKm !== undefined && (
                <div className="rounded-2xl bg-zinc-50 p-3.5 dark:bg-[#0B0C0E]">
                  <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Distance
                  </div>
                  <div className="mt-1 font-display text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                    {formatDistance(workout.distanceKm, unit)}
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-zinc-50 p-3.5 dark:bg-[#0B0C0E]">
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Primary Zone
                </div>
                <div className="mt-1 font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                  {workout.zone}
                </div>
              </div>

              <div className="rounded-2xl bg-zinc-50 p-3.5 dark:bg-[#0B0C0E]">
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Perceived Effort
                </div>
                <div className="mt-1 font-display text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                  {workout.effort} / 10
                </div>
              </div>
            </div>

            {workout.notes && (
              <div className="mt-4 rounded-2xl border border-zinc-200/80 p-4 dark:border-zinc-800">
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Session Notes
                </div>
                <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {workout.notes}
                </p>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-zinc-800 dark:text-rose-400 dark:hover:bg-rose-950/30"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete Session</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDeleteWorkout(workout.id)}
                    className="min-h-[44px] rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[44px] rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
                  >
                    Cancel
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl bg-zinc-950 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
              <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                Log Workout
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close log workout form"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Workout Type */}
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Activity Type
              </label>
              <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#0B0C0E]">
                {WORKOUT_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                      type === t
                        ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Title & Date */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="workout-title"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Session Title
                </label>
                <input
                  id="workout-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`Evening ${type}`}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100"
                />
              </div>

              <div>
                <label
                  htmlFor="workout-date"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Day
                </label>
                <select
                  id="workout-date"
                  value={dateISO}
                  onChange={(e) => setDateISO(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100"
                >
                  {days.map((d) => (
                    <option key={d.dateISO} value={d.dateISO}>
                      {d.fullLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label
                  htmlFor="workout-duration"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Duration (min)
                </label>
                <input
                  id="workout-duration"
                  type="number"
                  min={1}
                  max={600}
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100"
                />
              </div>

              <div>
                <label
                  htmlFor="workout-kcal"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Energy (kcal)
                </label>
                <input
                  id="workout-kcal"
                  type="number"
                  min={10}
                  max={4000}
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100"
                />
              </div>

              <div>
                <label
                  htmlFor="workout-hr"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Avg HR (bpm)
                </label>
                <input
                  id="workout-hr"
                  type="number"
                  min={60}
                  max={210}
                  value={avgHr}
                  onChange={(e) => setAvgHr(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100"
                />
              </div>

              {(type === 'Run' || type === 'Cycle') && (
                <div>
                  <label
                    htmlFor="workout-distance"
                    className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                  >
                    Distance ({unit})
                  </label>
                  <input
                    id="workout-distance"
                    type="number"
                    step="0.1"
                    min={0}
                    value={distanceInput}
                    onChange={(e) => setDistanceInput(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100"
                  />
                </div>
              )}
            </div>

            {/* Zone & Effort */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="workout-zone"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                >
                  Intensity Zone
                </label>
                <select
                  id="workout-zone"
                  value={zone}
                  onChange={(e) => setZone(e.target.value as IntensityZone)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100"
                >
                  {ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="workout-effort"
                    className="text-xs font-medium text-zinc-600 dark:text-zinc-400"
                  >
                    Effort (RPE)
                  </label>
                  <span className="font-mono text-xs font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                    {effort} / 10
                  </span>
                </div>
                <input
                  id="workout-effort"
                  type="range"
                  min={1}
                  max={10}
                  value={effort}
                  onChange={(e) => setEffort(Number(e.target.value))}
                  className="mt-3.5 w-full accent-emerald-600 dark:accent-emerald-400"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="workout-notes"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                Notes (optional)
              </label>
              <textarea
                id="workout-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Pacing, splits, or how you felt..."
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[46px] rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[46px] flex-1 sm:flex-initial rounded-xl bg-zinc-950 px-6 py-2.5 text-xs font-semibold text-white transition-transform duration-150 hover:bg-zinc-800 active:scale-[0.98] dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300"
              >
                Save Session
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
