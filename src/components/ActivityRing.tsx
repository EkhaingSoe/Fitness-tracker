import { useState } from 'react';

type RingKey = 'move' | 'active' | 'steps';

interface ActivityRingProps {
  moveKcal: number;
  moveGoal: number;
  activeMin: number;
  activeGoal: number;
  steps: number;
  stepGoal: number;
}

export function ActivityRing({
  moveKcal,
  moveGoal,
  activeMin,
  activeGoal,
  steps,
  stepGoal,
}: ActivityRingProps) {
  const [focusedRing, setFocusedRing] = useState<RingKey>('move');

  const movePct = Math.min(1, moveKcal / Math.max(1, moveGoal));
  const activePct = Math.min(1, activeMin / Math.max(1, activeGoal));
  const stepsPct = Math.min(1, steps / Math.max(1, stepGoal));

  const rings: {
    key: RingKey;
    label: string;
    valueText: string;
    goalText: string;
    pct: number;
    radius: number;
    strokeClass: string;
    trackClass: string;
    accentTextClass: string;
  }[] = [
    {
      key: 'move',
      label: 'Move Energy',
      valueText: `${moveKcal.toLocaleString()}`,
      goalText: `/ ${moveGoal.toLocaleString()} kcal`,
      pct: movePct,
      radius: 82,
      strokeClass: 'stroke-emerald-600 dark:stroke-emerald-400',
      trackClass: 'stroke-emerald-600/15 dark:stroke-emerald-400/15',
      accentTextClass: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      key: 'active',
      label: 'Active Time',
      valueText: `${activeMin}`,
      goalText: `/ ${activeGoal} min`,
      pct: activePct,
      radius: 64,
      strokeClass: 'stroke-sky-600 dark:stroke-sky-400',
      trackClass: 'stroke-sky-600/15 dark:stroke-sky-400/15',
      accentTextClass: 'text-sky-700 dark:text-sky-400',
    },
    {
      key: 'steps',
      label: 'Daily Steps',
      valueText: `${steps.toLocaleString()}`,
      goalText: `/ ${stepGoal.toLocaleString()}`,
      pct: stepsPct,
      radius: 46,
      strokeClass: 'stroke-amber-600 dark:stroke-amber-400',
      trackClass: 'stroke-amber-600/15 dark:stroke-amber-400/15',
      accentTextClass: 'text-amber-700 dark:text-amber-400',
    },
  ];

  const activeData = rings.find((r) => r.key === focusedRing) ?? rings[0];

  return (
    <section
      aria-label="Daily activity summary"
      className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800/80 dark:bg-[#14161A]"
    >
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Concentric SVG Rings */}
        <div className="relative flex h-[200px] w-[200px] shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Move ${Math.round(movePct * 100)}%, Active ${Math.round(activePct * 100)}%, Steps ${Math.round(stepsPct * 100)}%`}
          >
            {rings.map((ring) => {
              const circumference = 2 * Math.PI * ring.radius;
              const offset = circumference * (1 - ring.pct);
              const isFocused = focusedRing === ring.key;
              return (
                <g key={ring.key}>
                  <circle
                    cx="100"
                    cy="100"
                    r={ring.radius}
                    fill="none"
                    strokeWidth={isFocused ? 13 : 11}
                    className={`${ring.trackClass} transition-all duration-300`}
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r={ring.radius}
                    fill="none"
                    strokeWidth={isFocused ? 13 : 11}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className={`${ring.strokeClass} transition-[stroke-dashoffset,stroke-width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`}
                  />
                </g>
              );
            })}
          </svg>

          {/* Center Tabular Readout */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {activeData.label}
            </span>
            <span className="mt-0.5 font-display text-2xl font-bold tracking-tight tabular-nums text-zinc-950 dark:text-zinc-50">
              {Math.round(activeData.pct * 100)}%
            </span>
          </div>
        </div>

        {/* Interactive Ring Metrics Breakdown */}
        <div className="w-full flex-1 space-y-2">
          {rings.map((ring) => {
            const isFocused = focusedRing === ring.key;
            const rawPct = Math.round(
              (ring.key === 'move'
                ? moveKcal / Math.max(1, moveGoal)
                : ring.key === 'active'
                  ? activeMin / Math.max(1, activeGoal)
                  : steps / Math.max(1, stepGoal)) * 100,
            );

            return (
              <button
                key={ring.key}
                type="button"
                onClick={() => setFocusedRing(ring.key)}
                className={`flex min-h-[52px] w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition-colors duration-150 ${
                  isFocused
                    ? 'bg-zinc-100/90 dark:bg-zinc-800/70'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                }`}
              >
                <div className="min-w-0">
                  <div className={`text-xs font-medium ${ring.accentTextClass}`}>
                    {ring.label}
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-display text-lg font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
                      {ring.valueText}
                    </span>
                    <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                      {ring.goalText}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-xs font-medium tabular-nums text-zinc-600 dark:text-zinc-300">
                  {rawPct}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
