import { Bike, Dumbbell, Footprints, Wind } from 'lucide-react';
import { WorkoutType } from '../types/fitness';

interface WorkoutIconProps {
  type: WorkoutType;
}

export function WorkoutIcon({ type }: WorkoutIconProps) {
  const styles: Record<WorkoutType, string> = {
    Run: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400',
    Strength: 'bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-400',
    Cycle: 'bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-400',
    Mobility: 'bg-zinc-500/10 text-zinc-700 dark:bg-zinc-400/10 dark:text-zinc-300',
  };

  const Icon =
    type === 'Run'
      ? Footprints
      : type === 'Strength'
        ? Dumbbell
        : type === 'Cycle'
          ? Bike
          : Wind;

  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${styles[type]}`}
      aria-hidden="true"
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
    </div>
  );
}
