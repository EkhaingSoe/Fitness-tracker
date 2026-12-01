import { Minus, Moon, Plus, RotateCcw, Sun, User } from 'lucide-react';
import { useState } from 'react';
import { ATHLETE_AVATAR_URL } from '../data/fitnessData';
import { DistanceUnit, ThemeMode, UserGoals } from '../types/fitness';

interface ProfileViewProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  goals: UserGoals;
  onChangeGoals: (goals: UserGoals) => void;
  onResetSampleData: () => void;
  totalSessions: number;
}

export function ProfileView({
  theme,
  onChangeTheme,
  goals,
  onChangeGoals,
  onResetSampleData,
  totalSessions,
}: ProfileViewProps) {
  const [imgError, setImgError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const adjustGoal = (key: 'moveGoal' | 'activeGoal' | 'stepGoal' | 'weeklyWorkoutsGoal', delta: number, min: number, max: number) => {
    const next = Math.min(max, Math.max(min, goals[key] + delta));
    onChangeGoals({ ...goals, [key]: next });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Athlete Identity & Appearance */}
      <div className="lg:col-span-5 space-y-6">
        <section
          aria-label="Athlete profile"
          className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800/80 dark:bg-[#14161A]"
        >
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800">
              {!imgError ? (
                <img
                  src={ATHLETE_AVATAR_URL}
                  alt="Maya Lin athlete portrait"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-zinc-500 dark:text-zinc-400">
                  <User className="h-7 w-7" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                Maya Lin
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Distance & Hybrid Training · San Francisco
              </p>
              <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                {totalSessions} logged sessions this cycle
              </p>
            </div>
          </div>

          {/* Appearance & Distance Units */}
          <div className="mt-6 space-y-4 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  Appearance
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  High-contrast daylight or OLED dark
                </div>
              </div>
              <div
                role="group"
                aria-label="Theme preference"
                className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#0B0C0E]"
              >
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  aria-pressed={theme === 'light'}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    theme === 'light'
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  aria-pressed={theme === 'dark'}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-zinc-800 text-zinc-50 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  Distance Unit
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Applied across sessions and charts
                </div>
              </div>
              <div
                role="group"
                aria-label="Distance unit"
                className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#0B0C0E]"
              >
                {(['km', 'mi'] as DistanceUnit[]).map((u) => {
                  const active = goals.unit === u;
                  return (
                    <button
                      key={u}
                      type="button"
                      onClick={() => onChangeGoals({ ...goals, unit: u })}
                      aria-pressed={active}
                      className={`min-h-[36px] min-w-[48px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                      }`}
                    >
                      {u}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Right: Interactive Daily Ring Targets */}
      <div className="lg:col-span-7 space-y-6">
        <section
          aria-label="Daily activity targets"
          className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800/80 dark:bg-[#14161A]"
        >
          <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Daily Targets
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Adjusting targets immediately updates your daily rings
          </p>

          <div className="mt-5 divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {/* Move Target */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  Move Energy Goal
                </div>
                <div className="mt-0.5 font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                  {goals.moveGoal} kcal / day
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease move energy goal"
                  onClick={() => adjustGoal('moveGoal', -50, 200, 1500)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Increase move energy goal"
                  onClick={() => adjustGoal('moveGoal', 50, 200, 1500)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Active Minutes Target */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  Active Time Goal
                </div>
                <div className="mt-0.5 font-mono text-xs tabular-nums text-sky-700 dark:text-sky-400">
                  {goals.activeGoal} min / day
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease active time goal"
                  onClick={() => adjustGoal('activeGoal', -5, 15, 180)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Increase active time goal"
                  onClick={() => adjustGoal('activeGoal', 5, 15, 180)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Daily Steps Target */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  Daily Steps Goal
                </div>
                <div className="mt-0.5 font-mono text-xs tabular-nums text-amber-700 dark:text-amber-400">
                  {goals.stepGoal.toLocaleString()} steps / day
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease step goal"
                  onClick={() => adjustGoal('stepGoal', -1000, 3000, 25000)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Increase step goal"
                  onClick={() => adjustGoal('stepGoal', 1000, 3000, 25000)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-[#0B0C0E] dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Data Reset Control */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Data is saved locally on this device
            </span>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restore Defaults</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetSampleData();
                    setConfirmReset(false);
                  }}
                  className="min-h-[40px] rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[40px] rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
