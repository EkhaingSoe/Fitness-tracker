import { useMemo, useState } from 'react';
import { formatDistance, TREND_30_DAYS, TREND_90_DAYS } from '../data/fitnessData';
import { DailyBiometrics, DistanceUnit, TrendPoint, WorkoutEntry } from '../types/fitness';

interface TrendsViewProps {
  days: DailyBiometrics[];
  workouts: WorkoutEntry[];
  unit: DistanceUnit;
}

type Timeframe = '7d' | '30d' | '90d';
type MetricKey = 'activeMin' | 'moveKcal' | 'distanceKm';

export function TrendsView({ days, workouts, unit }: TrendsViewProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('7d');
  const [metric, setMetric] = useState<MetricKey>('activeMin');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const sevenDayPoints: TrendPoint[] = useMemo(() => {
    return days.map((d) => {
      const dayWorkouts = workouts.filter((w) => w.dateISO === d.dateISO);
      return {
        label: `${d.dayShort} ${d.dayNumber}`,
        dateRange: d.fullLabel,
        activeMin: d.baseActiveMin + dayWorkouts.reduce((s, w) => s + w.durationMin, 0),
        moveKcal: d.baseMoveKcal + dayWorkouts.reduce((s, w) => s + w.calories, 0),
        distanceKm: Number(
          dayWorkouts.reduce((s, w) => s + (w.distanceKm ?? 0), 0).toFixed(1),
        ),
      };
    });
  }, [days, workouts]);

  const points =
    timeframe === '7d'
      ? sevenDayPoints
      : timeframe === '30d'
        ? TREND_30_DAYS
        : TREND_90_DAYS;

  const getValue = (p: TrendPoint) => {
    if (metric === 'distanceKm') {
      return unit === 'mi' ? Number((p.distanceKm * 0.621371).toFixed(1)) : p.distanceKm;
    }
    return p[metric];
  };

  const maxVal = Math.max(1, ...points.map(getValue));
  const totalVal = points.reduce((s, p) => s + getValue(p), 0);
  const avgVal = totalVal / points.length;

  const metricLabel =
    metric === 'activeMin'
      ? 'Active Minutes'
      : metric === 'moveKcal'
        ? 'Move Energy'
        : 'Distance';

  const metricUnit =
    metric === 'activeMin' ? 'min' : metric === 'moveKcal' ? 'kcal' : unit;

  const focusedPoint =
    activeIndex !== null && points[activeIndex] ? points[activeIndex] : points[points.length - 1];

  // Heart rate zone distribution calculated directly from logged workouts
  const zoneTotals = useMemo(() => {
    const map: Record<string, { zone: string; label: string; min: number; colorClass: string }> = {
      'Zone 1': { zone: 'Zone 1', label: 'Recovery', min: 0, colorClass: 'bg-zinc-400 dark:bg-zinc-500' },
      'Zone 2': { zone: 'Zone 2', label: 'Aerobic Base', min: 0, colorClass: 'bg-sky-500 dark:bg-sky-400' },
      'Zone 3': { zone: 'Zone 3', label: 'Tempo', min: 0, colorClass: 'bg-emerald-500 dark:bg-emerald-400' },
      'Zone 4': { zone: 'Zone 4', label: 'Threshold', min: 0, colorClass: 'bg-amber-500 dark:bg-amber-400' },
      'Zone 5': { zone: 'Zone 5', label: 'VO2 Max', min: 0, colorClass: 'bg-rose-500 dark:bg-rose-400' },
    };
    for (const w of workouts) {
      if (map[w.zone]) {
        map[w.zone].min += w.durationMin;
      }
    }
    const list = Object.values(map);
    const total = Math.max(
      1,
      list.reduce((s, item) => s + item.min, 0),
    );
    return { list, total };
  }, [workouts]);

  const totalDistanceKm = workouts.reduce((s, w) => s + (w.distanceKm ?? 0), 0);
  const avgDuration =
    workouts.length > 0
      ? Math.round(workouts.reduce((s, w) => s + w.durationMin, 0) / workouts.length)
      : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Volume Trend Chart */}
      <div className="lg:col-span-7 space-y-6">
        <section
          aria-label="Training volume trends"
          className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800/80 dark:bg-[#14161A]"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {metricLabel} · {focusedPoint.dateRange}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                  {metric === 'distanceKm'
                    ? getValue(focusedPoint).toFixed(1)
                    : Math.round(getValue(focusedPoint)).toLocaleString()}
                </span>
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {metricUnit}
                </span>
              </div>
            </div>

            {/* Timeframe Switch */}
            <div
              role="tablist"
              aria-label="Timeframe"
              className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#0B0C0E] self-start sm:self-auto"
            >
              {(
                [
                  { id: '7d', label: '7 Days' },
                  { id: '30d', label: '30 Days' },
                  { id: '90d', label: '90 Days' },
                ] as const
              ).map((tf) => {
                const active = timeframe === tf.id;
                return (
                  <button
                    key={tf.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setTimeframe(tf.id);
                      setActiveIndex(null);
                    }}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {tf.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Metric Selector */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-zinc-100 pb-4 dark:border-zinc-800/80">
            {(
              [
                { id: 'activeMin', label: 'Active Time' },
                { id: 'moveKcal', label: 'Move Energy' },
                { id: 'distanceKm', label: 'Distance' },
              ] as const
            ).map((m) => {
              const active = metric === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-emerald-400 dark:text-zinc-950'
                      : 'border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Interactive Bar Chart */}
          <div className="mt-6">
            <div className="flex h-48 items-end justify-between gap-2 sm:gap-3">
              {points.map((pt, idx) => {
                const val = getValue(pt);
                const heightPct = Math.max(6, Math.round((val / maxVal) * 100));
                const isSelected =
                  activeIndex !== null ? activeIndex === idx : idx === points.length - 1;

                return (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    aria-label={`${pt.dateRange}: ${val} ${metricUnit}`}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
                  >
                    <span
                      className={`font-mono text-[11px] tabular-nums transition-opacity ${
                        isSelected
                          ? 'opacity-100 font-semibold text-zinc-950 dark:text-zinc-50'
                          : 'opacity-0 group-hover:opacity-100 text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {metric === 'distanceKm' ? val.toFixed(1) : Math.round(val)}
                    </span>
                    <div className="flex w-full flex-1 items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[38px] rounded-t-xl transition-all duration-300 ${
                          isSelected
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : 'bg-zinc-200 group-hover:bg-zinc-300 dark:bg-zinc-800 dark:group-hover:bg-zinc-700'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[11px] tabular-nums whitespace-nowrap ${
                        isSelected
                          ? 'font-semibold text-zinc-950 dark:text-zinc-50'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {pt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400 tabular-nums">
            <span>
              Period Total:{' '}
              <strong className="font-medium text-zinc-900 dark:text-zinc-100">
                {metric === 'distanceKm' ? totalVal.toFixed(1) : Math.round(totalVal).toLocaleString()}{' '}
                {metricUnit}
              </strong>
            </span>
            <span>
              Average:{' '}
              <strong className="font-medium text-zinc-900 dark:text-zinc-100">
                {metric === 'distanceKm' ? avgVal.toFixed(1) : Math.round(avgVal).toLocaleString()}{' '}
                {metricUnit}
              </strong>
            </span>
          </div>
        </section>
      </div>

      {/* Right: Heart Rate Zones & Quantitative Summary */}
      <div className="lg:col-span-5 space-y-6">
        <section
          aria-label="Heart rate zone distribution"
          className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800/80 dark:bg-[#14161A]"
        >
          <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Heart Rate Zones
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Time in effort zones across logged sessions
          </p>

          {/* Stacked Proportion Bar */}
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            {zoneTotals.list.map((z) => {
              const pct = (z.min / zoneTotals.total) * 100;
              if (pct <= 0) return null;
              return (
                <div
                  key={z.zone}
                  style={{ width: `${pct}%` }}
                  className={`${z.colorClass} transition-all duration-300`}
                  title={`${z.zone} (${z.label}): ${z.min} min`}
                />
              );
            })}
          </div>

          {/* Explicit Text + Numeric Breakdown (No color-only state) */}
          <div className="mt-5 space-y-3">
            {zoneTotals.list.map((z) => {
              const pct = Math.round((z.min / zoneTotals.total) * 100);
              return (
                <div key={z.zone} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-sm ${z.colorClass}`} aria-hidden="true" />
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">{z.zone}</span>
                    <span className="text-zinc-500 dark:text-zinc-400">{z.label}</span>
                  </div>
                  <div className="font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {z.min} min · {pct}%
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quantitative Consistency Strip */}
        <section
          aria-label="Training consistency metrics"
          className="grid grid-cols-3 gap-3"
        >
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-[#14161A]">
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Sessions
            </div>
            <div className="mt-1.5 font-display text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
              {workouts.length}
            </div>
            <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Last 7 days
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-[#14161A]">
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Distance
            </div>
            <div className="mt-1.5 font-display text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
              {formatDistance(totalDistanceKm, unit).split(' ')[0]}
            </div>
            <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {unit} logged
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-[#14161A]">
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Avg Block
            </div>
            <div className="mt-1.5 font-display text-xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
              {avgDuration}
            </div>
            <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              min / session
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
