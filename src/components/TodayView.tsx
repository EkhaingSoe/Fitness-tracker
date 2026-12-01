import { ChevronRight, Plus } from 'lucide-react';
import { formatDistance, formatSleep } from '../data/fitnessData';
import { DailyBiometrics, UserGoals, WorkoutEntry } from '../types/fitness';
import { ActivityRing } from './ActivityRing';
import { DateScroller } from './DateScroller';
import { WorkoutIcon } from './WorkoutIcon';

interface TodayViewProps {
  days: DailyBiometrics[];
  selectedDay: DailyBiometrics;
  onSelectDate: (dateISO: string) => void;
  workoutsForDay: WorkoutEntry[];
  allWorkouts: WorkoutEntry[];
  goals: UserGoals;
  onSelectWorkout: (workout: WorkoutEntry) => void;
  onOpenLogSheet: () => void;
}

export function TodayView({
  days,
  selectedDay,
  onSelectDate,
  workoutsForDay,
  allWorkouts,
  goals,
  onSelectWorkout,
  onOpenLogSheet,
}: TodayViewProps) {
  // Compute daily totals from base passive activity + logged workouts for the day
  const workoutKcal = workoutsForDay.reduce((sum, w) => sum + w.calories, 0);
  const workoutMin = workoutsForDay.reduce((sum, w) => sum + w.durationMin, 0);
  const workoutSteps = workoutsForDay.reduce((sum, w) => {
    if (w.type === 'Run') return sum + Math.round((w.distanceKm ?? 5) * 1250);
    if (w.type === 'Mobility') return sum + Math.round(w.durationMin * 45);
    return sum + Math.round(w.durationMin * 25);
  }, 0);

  const totalMove = selectedDay.baseMoveKcal + workoutKcal;
  const totalActive = selectedDay.baseActiveMin + workoutMin;
  const totalSteps = selectedDay.baseSteps + workoutSteps;

  // Determine which dates met their active goal for DateScroller ticks
  const completedDates = new Set<string>();
  for (const d of days) {
    const dayWorkouts = allWorkouts.filter((w) => w.dateISO === d.dateISO);
    const active = d.baseActiveMin + dayWorkouts.reduce((s, w) => s + w.durationMin, 0);
    if (active >= goals.activeGoal) {
      completedDates.add(d.dateISO);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left / Primary Column */}
      <div className="space-y-5 lg:col-span-7">
        <DateScroller
          days={days}
          selectedDateISO={selectedDay.dateISO}
          onSelectDate={onSelectDate}
          completedDates={completedDates}
        />

        <ActivityRing
          moveKcal={totalMove}
          moveGoal={goals.moveGoal}
          activeMin={totalActive}
          activeGoal={goals.activeGoal}
          steps={totalSteps}
          stepGoal={goals.stepGoal}
        />

        {/* 2-Column Compact Biometric Cards */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5 dark:border-zinc-800/80 dark:bg-[#14161A]">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Resting Heart Rate
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                {selectedDay.restingHr}
              </span>
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                bpm
              </span>
            </div>
            <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {selectedDay.readinessLabel} readiness · {selectedDay.hrvMs} ms HRV
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5 dark:border-zinc-800/80 dark:bg-[#14161A]">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Sleep Duration
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                {formatSleep(selectedDay.sleepHours)}
              </span>
            </div>
            <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {selectedDay.sleepHours >= 7.5
                ? 'Target reached · 8h goal'
                : `${(8 - selectedDay.sleepHours).toFixed(1)}h under 8h goal`}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Day's Workout Sessions */}
      <div className="lg:col-span-5">
        <section
          aria-label="Logged sessions for selected day"
          className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800/80 dark:bg-[#14161A]"
        >
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-zinc-100 dark:border-zinc-800/80">
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Sessions
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                {workoutsForDay.length === 0
                  ? 'Rest day · No sessions logged'
                  : `${workoutsForDay.length} ${workoutsForDay.length === 1 ? 'session' : 'sessions'} · ${workoutKcal} kcal`}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenLogSheet}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-400/10 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>

          {workoutsForDay.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No sessions recorded on {selectedDay.fullLabel.split(',')[0]}
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Log a run, strength block, or mobility flow to update your rings.
              </p>
              <button
                type="button"
                onClick={onOpenLogSheet}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                Log a Session
              </button>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {workoutsForDay.map((workout) => (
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
                      <span>{workout.type}</span>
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
                          ? formatDistance(workout.distanceKm, goals.unit)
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
