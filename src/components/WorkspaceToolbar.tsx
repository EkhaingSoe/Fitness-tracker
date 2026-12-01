import { Moon, Sun, Timer } from 'lucide-react';
import { ThemeMode } from '../types/fitness';

interface WorkspaceToolbarProps {
  title: string;
  subtitleParts: string[];
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  onStartLiveTimer: () => void;
  isTimerRunning: boolean;
  timerElapsedSec: number;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function WorkspaceToolbar({
  title,
  subtitleParts,
  theme,
  onChangeTheme,
  onStartLiveTimer,
  isTimerRunning,
  timerElapsedSec,
}: WorkspaceToolbarProps) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-5 pb-3 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-3xl text-balance">
          {title}
        </h1>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          {subtitleParts.map((part, idx) => (
            <span key={part} className="inline-flex items-center gap-2">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span>{part}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Workspace Controls: Live Timer + Segmented Light/Dark Theme Switch */}
      <div className="flex items-center justify-between gap-2.5 sm:justify-end">
        <button
          type="button"
          onClick={onStartLiveTimer}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
            isTimerRunning
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-300'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-[#14161A] dark:text-zinc-300 dark:hover:bg-zinc-800/70'
          }`}
        >
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">
            {isTimerRunning || timerElapsedSec > 0
              ? `Live ${formatClock(timerElapsedSec)}`
              : 'Live Session'}
          </span>
        </button>

        <div
          role="group"
          aria-label="Color theme"
          className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-[#14161A]"
        >
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            aria-pressed={theme === 'light'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
              theme === 'light'
                ? 'bg-white text-zinc-950 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
              theme === 'dark'
                ? 'bg-zinc-800 text-zinc-50 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dark</span>
          </button>
        </div>
      </div>
    </div>
  );
}
