export type WorkoutType = 'Run' | 'Strength' | 'Cycle' | 'Mobility';

export type IntensityZone = 'Zone 1' | 'Zone 2' | 'Zone 3' | 'Zone 4' | 'Zone 5';

export type TabId = 'today' | 'workouts' | 'trends' | 'profile';

export type ThemeMode = 'light' | 'dark';

export type DistanceUnit = 'km' | 'mi';

export interface WorkoutEntry {
  id: string;
  title: string;
  type: WorkoutType;
  dateISO: string;
  startTime: string;
  durationMin: number;
  calories: number;
  distanceKm?: number;
  avgHr: number;
  zone: IntensityZone;
  effort: number; // 1-10 RPE
  notes?: string;
}

export interface DailyBiometrics {
  dateISO: string;
  dayShort: string;
  dayNumber: string;
  fullLabel: string;
  baseSteps: number;
  baseMoveKcal: number;
  baseActiveMin: number;
  restingHr: number;
  hrvMs: number;
  sleepHours: number;
  readinessLabel: 'Optimal' | 'Steady' | 'Recover';
}

export interface UserGoals {
  moveGoal: number;
  activeGoal: number;
  stepGoal: number;
  weeklyWorkoutsGoal: number;
  unit: DistanceUnit;
}

export interface TrendPoint {
  label: string;
  dateRange: string;
  activeMin: number;
  moveKcal: number;
  distanceKm: number;
}
