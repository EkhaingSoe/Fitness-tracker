import { Plus } from 'lucide-react';
import { TabId } from '../types/fitness';

interface TopBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onOpenLogSheet: () => void;
}

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'workouts', label: 'Workouts' },
  { id: 'trends', label: 'Trends' },
  { id: 'profile', label: 'Profile' },
];

export function TopBar({ activeTab, onSelectTab, onOpenLogSheet }: TopBarProps) {
  return (
    <header className="border-b border-zinc-200/80 bg-[#F7F8FA]/95 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#0B0C0E]/95">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          className="font-display text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 dark:text-zinc-50 min-h-[44px] flex items-center"
        >
          Cadence
        </button>

        {/* Zone 2: 4 clean single-line navigation links (Desktop) */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative min-h-[44px] px-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 flex items-center ${
                  isActive
                    ? 'text-zinc-950 dark:text-zinc-50'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenLogSheet}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-transform duration-150 hover:bg-zinc-800 active:scale-[0.98] whitespace-nowrap shrink-0 dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Log Workout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
