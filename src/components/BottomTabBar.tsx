import { Activity, BarChart3, Dumbbell, User } from 'lucide-react';
import { TabId } from '../types/fitness';

interface BottomTabBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; Icon: typeof Activity }[] = [
  { id: 'today', label: 'Today', Icon: Activity },
  { id: 'workouts', label: 'Workouts', Icon: Dumbbell },
  { id: 'trends', label: 'Trends', Icon: BarChart3 },
  { id: 'profile', label: 'Profile', Icon: User },
];

export function BottomTabBar({ activeTab, onSelectTab }: BottomTabBarProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200/80 bg-white/90 backdrop-blur-md md:hidden dark:border-zinc-800/80 dark:bg-[#0B0C0E]/90"
    >
      <div className="grid h-[60px] grid-cols-4 items-center px-2 pb-[env(safe-area-inset-bottom)]">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center rounded-xl transition-colors duration-150 ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-6 rounded-full bg-emerald-600 dark:bg-emerald-400"
                />
              )}
              <Icon
                className="h-[20px] w-[20px]"
                strokeWidth={isActive ? 2.25 : 1.75}
                aria-hidden="true"
              />
              <span className="mt-1 text-[11px] font-medium tracking-tight leading-none whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
