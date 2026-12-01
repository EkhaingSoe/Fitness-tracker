import { ChevronRight, Pause, Play, Search, Square } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDistance } from '../data/fitnessData';
import { DistanceUnit, WorkoutEntry, WorkoutType } from '../types/fitness';
import { WorkoutIcon } from './WorkoutIcon';

interface WorkoutsViewProps {
  workouts: WorkoutEntry[];
  unit: DistanceUnit;
  onSelectWorkout: (workout: WorkoutEntry) => void;
  liveTimerType: WorkoutType;
  onChangeLiveTimerType: (type: WorkoutType) => void;
  isTimerRunning: boolean;
  timerElapsedSec: number;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onFinishLiveTimer: () => void;
}

const FILTER_TYPES: ('All' | WorkoutType)[] = ['All', 'Run', 'Strength', 'Cycle', 'Mobility'];
const TIMER_TYPES: WorkoutType[] = ['Run', 'Strength', 'Cycle', 'Mobility'];

function formatElapsed(sec: number): string {
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
}

function formatReadableDate(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function WorkoutsView({
  workouts,
  unit,
  onSelectWorkout,
  liveTimerType,
  onChangeLiveTimerType,
  isTimerRunning,
  timerElapsedSec,
  onToggleTimer,
  onResetTimer,
  onFinishLiveTimer,
}: WorkoutsViewProps) {
  const [typeFilter, setTypeFilter] = useState<'All' | WorkoutType>('All');
  const [query, setQuery] = useState('');

  const filteredWorkouts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workouts.filter((w) => {
      if (typeFilter !== 'All' && w.type !== typeFilter) return false;
      if (q && !w.title.toLowerCase().includes(q) && !w.type.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [workouts, typeFilter, query]);

  const totalMin = filteredWorkouts.reduce((s, w) => s + w.durationMin, 0);
  const totalKcal = filteredWorkouts.reduce((s, w) => s + w.calories, 0);
  const estimatedLiveKcal = Math.max(
    0,
    Math.round((timerElapsedSec / 60) * (liveTimerType === 'Run' ? 10.5 : liveTimerType === 'Cycle' ? 8.5 : 6.5)),
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Live Session Recorder */}
      <div className="lg:col-span-5">
        <section
          aria-label="Live workout timer"
          className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800/80 dark:bg-[#14161A]"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Live Session Timer
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Track a session in real time and save to log
              </p>
            </div>
          </div>

          {/* Type Selector */}
          <div
            role="group"
            aria-label="Session type"
            className="mt-4 grid grid-cols-4 gap-1 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#0B0C0E]"
          >
            {TIMER_TYPES.map((t) => {
              const active = liveTimerType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onChangeLiveTimerType(t)}
                  className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          {/* Clock Readout */}
          <div className="my-6 flex flex-col items-center justify-center rounded-2xl bg-zinc-50 py-6 dark:bg-[#0B0C0E]">
            <div className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-zinc-950 dark:text-zinc-50">
              {formatElapsed(timerElapsedSec)}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              <span>{liveTimerType}</span>
              <span aria-hidden="true">·</span>
              <span>Est. {estimatedLiveKcal} kcal</span>
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTimer}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition-transform duration-150 hover:bg-zinc-800 active:scale-[0.98] dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300"
            >
              {isTimerRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{timerElapsedSec > 0 ? 'Resume' : 'Start Session'}</span>
                </>
              )}
            </button>

            {timerElapsedSec > 0 && (
              <>
                <button
                  type="button"
                  onClick={onFinishLiveTimer}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-emerald-600/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300 whitespace-nowrap"
                >
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={onResetTimer}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Right Column: Filterable Workout History */}
      <div className="lg:col-span-7">
        <section
          aria-label="Workout history"
          className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800/80 dark:bg-[#14161A]"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Training Log
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                {filteredWorkouts.length} sessions · {totalMin} min · {totalKcal.toLocaleString()} kcal
              </p>
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sessions..."
                aria-label="Search workouts"
                className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
              />
            </div>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter workouts by type"
            className="no-scrollbar mt-4 flex items-center gap-1 overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#0B0C0E]"
          >
            {FILTER_TYPES.map((t) => {
              const active = typeFilter === t;
              return (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTypeFilter(t)}
                  className={`min-h-[38px] flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          {/* Workout List */}
          {filteredWorkouts.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No matching workouts
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Try clearing your search or selecting All categories.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filteredWorkouts.map((workout) => (
                <button
                  key={workout.id}
                  type="button"
                  onClick={() => onSelectWorkout(workout)}
                  className="group flex min-h-[64px] w-full items-center gap-3.5 py-3.5 text-left transition-colors hover:bg-zinc-50/80 -mx-2 px-2 rounded-2xl dark:hover:bg-zinc-800/40"
                >
                  <WorkoutIcon type={workout.type} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      {workout.title}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                      <span>{formatReadableDate(workout.dateISO)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{workout.durationMin} min</span>
                      <span aria-hidden="true">·</span>
                      <span>{workout.zone}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="font-mono text-xs font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                        {workout.distanceKm
                          ? formatDistance(workout.distanceKm, unit)
                          : `${workout.calories} kcal`}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                        {workout.avgHr} bpm
                      </div>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 text-zinc-400 transition-transform duration-150 group-hover:translate-x-0.5 dark:text-zinc-500"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
