import { Check } from 'lucide-react';
import { DailyBiometrics } from '../types/fitness';

interface DateScrollerProps {
  days: DailyBiometrics[];
  selectedDateISO: string;
  onSelectDate: (dateISO: string) => void;
  completedDates: Set<string>;
}

export function DateScroller({
  days,
  selectedDateISO,
  onSelectDate,
  completedDates,
}: DateScrollerProps) {
  return (
    <div
      className="no-scrollbar flex items-center justify-between gap-1.5 overflow-x-auto pb-1"
      role="tablist"
      aria-label="Select day"
    >
      {days.map((day) => {
        const isSelected = day.dateISO === selectedDateISO;
        const isCompleted = completedDates.has(day.dateISO);

        return (
          <button
            key={day.dateISO}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-label={day.fullLabel}
            onClick={() => onSelectDate(day.dateISO)}
            className={`group flex min-h-[58px] min-w-[46px] flex-1 flex-col items-center justify-center rounded-2xl px-2 py-2 transition-colors duration-150 ${
              isSelected
                ? 'bg-zinc-950 text-white dark:bg-emerald-400 dark:text-zinc-950'
                : 'border border-zinc-200/80 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800/80 dark:bg-[#14161A] dark:text-zinc-300 dark:hover:border-zinc-700'
            }`}
          >
            <span
              className={`text-[11px] font-medium leading-none ${
                isSelected
                  ? 'text-zinc-300 dark:text-zinc-900'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {day.dayShort}
            </span>
            <span className="mt-1.5 font-display text-sm font-semibold tabular-nums leading-none">
              {day.dayNumber}
            </span>
            <span className="mt-1 flex h-3 items-center justify-center">
              {isCompleted ? (
                <Check
                  className={`h-2.5 w-2.5 ${
                    isSelected
                      ? 'text-emerald-400 dark:text-zinc-950'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                  strokeWidth={2.75}
                  aria-label="Goal met"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={`h-1 w-1 rounded-full ${
                    isSelected
                      ? 'bg-zinc-600 dark:bg-zinc-950/30'
                      : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
