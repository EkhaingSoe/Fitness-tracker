import { useEffect, useMemo, useState } from 'react';
import { BottomTabBar } from './components/BottomTabBar';
import { ProfileView } from './components/ProfileView';
import { TodayView } from './components/TodayView';
import { TopBar } from './components/TopBar';
import { TrendsView } from './components/TrendsView';
import { WorkoutSheet } from './components/WorkoutSheet';
import { WorkoutsView } from './components/WorkoutsView';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import {
  DEFAULT_GOALS,
  INITIAL_DAILY_BIOMETRICS,
  INITIAL_WORKOUTS,
} from './data/fitnessData';
import { TabId, ThemeMode, UserGoals, WorkoutEntry, WorkoutType } from './types/fitness';

const STORAGE_THEME = 'cadence-theme';
const STORAGE_WORKOUTS = 'cadence-workouts-v1';
const STORAGE_GOALS = 'cadence-goals-v1';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedDateISO, setSelectedDateISO] = useState<string>(
    INITIAL_DAILY_BIOMETRICS[INITIAL_DAILY_BIOMETRICS.length - 1].dateISO,
  );

  const [workouts, setWorkouts] = useState<WorkoutEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_WORKOUTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial data
    }
    return INITIAL_WORKOUTS;
  });

  const [goals, setGoals] = useState<UserGoals>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GOALS);
      if (raw) {
        return { ...DEFAULT_GOALS, ...JSON.parse(raw) };
      }
    } catch {
      // Fallback to default goals
    }
    return DEFAULT_GOALS;
  });

  // Bottom sheet / modal state
  const [sheetState, setSheetState] = useState<{
    open: boolean;
    mode: 'create' | 'inspect';
    workout: WorkoutEntry | null;
  }>({ open: false, mode: 'create', workout: null });

  // Live session timer state
  const [liveTimerType, setLiveTimerType] = useState<WorkoutType>('Run');
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerElapsedSec, setTimerElapsedSec] = useState(0);

  // Sync theme to <html> class & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WORKOUTS, JSON.stringify(workouts));
    } catch {
      // Ignore storage errors
    }
  }, [workouts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GOALS, JSON.stringify(goals));
    } catch {
      // Ignore storage errors
    }
  }, [goals]);

  // Live session stopwatch interval
  useEffect(() => {
    if (!isTimerRunning) return;
    const id = window.setInterval(() => {
      setTimerElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerRunning]);

  const selectedDay = useMemo(
    () =>
      INITIAL_DAILY_BIOMETRICS.find((d) => d.dateISO === selectedDateISO) ??
      INITIAL_DAILY_BIOMETRICS[INITIAL_DAILY_BIOMETRICS.length - 1],
    [selectedDateISO],
  );

  const workoutsForSelectedDay = useMemo(
    () => workouts.filter((w) => w.dateISO === selectedDay.dateISO),
    [workouts, selectedDay.dateISO],
  );

  const handleCreateWorkout = (entry: Omit<WorkoutEntry, 'id'>) => {
    const created: WorkoutEntry = {
      ...entry,
      id: `w-${Date.now()}`,
    };
    setWorkouts((prev) => [created, ...prev]);
    setSelectedDateISO(entry.dateISO);
    setSheetState({ open: false, mode: 'create', workout: null });
  };

  const handleDeleteWorkout = (id: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
    setSheetState({ open: false, mode: 'create', workout: null });
  };

  const handleStartOrOpenLiveTimer = () => {
    setActiveTab('workouts');
    if (!isTimerRunning && timerElapsedSec === 0) {
      setIsTimerRunning(true);
    }
  };

  const handleFinishLiveTimer = () => {
    const durationMin = Math.max(1, Math.round(timerElapsedSec / 60));
    const kcalPerMin = liveTimerType === 'Run' ? 10.5 : liveTimerType === 'Cycle' ? 8.5 : 6.5;
    const calories = Math.max(15, Math.round((timerElapsedSec / 60) * kcalPerMin));
    const latestDayISO = INITIAL_DAILY_BIOMETRICS[INITIAL_DAILY_BIOMETRICS.length - 1].dateISO;

    const newWorkout: WorkoutEntry = {
      id: `w-${Date.now()}`,
      title: `Live ${liveTimerType} Session`,
      type: liveTimerType,
      dateISO: latestDayISO,
      startTime: new Date().toTimeString().slice(0, 5),
      durationMin,
      calories,
      distanceKm:
        liveTimerType === 'Run'
          ? Number((durationMin * 0.17).toFixed(1))
          : liveTimerType === 'Cycle'
            ? Number((durationMin * 0.42).toFixed(1))
            : undefined,
      avgHr: liveTimerType === 'Run' ? 152 : liveTimerType === 'Cycle' ? 140 : 124,
      zone: liveTimerType === 'Mobility' ? 'Zone 1' : 'Zone 3',
      effort: liveTimerType === 'Mobility' ? 3 : 6,
      notes: 'Recorded using Live Session Timer.',
    };

    setWorkouts((prev) => [newWorkout, ...prev]);
    setIsTimerRunning(false);
    setTimerElapsedSec(0);
    setSelectedDateISO(latestDayISO);
    setSheetState({ open: true, mode: 'inspect', workout: newWorkout });
  };

  const handleResetSampleData = () => {
    setWorkouts(INITIAL_WORKOUTS);
    setGoals(DEFAULT_GOALS);
    setSelectedDateISO(INITIAL_DAILY_BIOMETRICS[INITIAL_DAILY_BIOMETRICS.length - 1].dateISO);
  };

  const toolbarHeader = useMemo(() => {
    if (activeTab === 'today') {
      const weekSessions = workouts.length;
      return {
        title: selectedDay.fullLabel,
        subtitleParts: [
          `${weekSessions} of ${goals.weeklyWorkoutsGoal} weekly sessions`,
          `${selectedDay.readinessLabel} readiness`,
        ],
      };
    }
    if (activeTab === 'workouts') {
      return {
        title: 'Workouts',
        subtitleParts: [`${workouts.length} recorded sessions`, `Distance in ${goals.unit}`],
      };
    }
    if (activeTab === 'trends') {
      return {
        title: 'Training Trends',
        subtitleParts: ['Volume & heart rate distribution', 'Rolling cycle'],
      };
    }
    return {
      title: 'Profile & Targets',
      subtitleParts: ['Daily ring goals', 'Display preferences'],
    };
  }, [activeTab, selectedDay, workouts.length, goals.weeklyWorkoutsGoal, goals.unit]);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-zinc-950 transition-colors duration-200 dark:bg-[#0B0C0E] dark:text-zinc-100">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenLogSheet={() => setSheetState({ open: true, mode: 'create', workout: null })}
      />

      <WorkspaceToolbar
        title={toolbarHeader.title}
        subtitleParts={toolbarHeader.subtitleParts}
        theme={theme}
        onChangeTheme={setTheme}
        onStartLiveTimer={handleStartOrOpenLiveTimer}
        isTimerRunning={isTimerRunning}
        timerElapsedSec={timerElapsedSec}
      />

      <main className="mx-auto max-w-6xl px-4 pt-3 pb-24 sm:px-6 md:pb-12 lg:px-8">
        {activeTab === 'today' && (
          <TodayView
            days={INITIAL_DAILY_BIOMETRICS}
            selectedDay={selectedDay}
            onSelectDate={setSelectedDateISO}
            workoutsForDay={workoutsForSelectedDay}
            allWorkouts={workouts}
            goals={goals}
            onSelectWorkout={(w) =>
              setSheetState({ open: true, mode: 'inspect', workout: w })
            }
            onOpenLogSheet={() =>
              setSheetState({ open: true, mode: 'create', workout: null })
            }
          />
        )}

        {activeTab === 'workouts' && (
          <WorkoutsView
            workouts={workouts}
            unit={goals.unit}
            onSelectWorkout={(w) =>
              setSheetState({ open: true, mode: 'inspect', workout: w })
            }
            liveTimerType={liveTimerType}
            onChangeLiveTimerType={setLiveTimerType}
            isTimerRunning={isTimerRunning}
            timerElapsedSec={timerElapsedSec}
            onToggleTimer={() => setIsTimerRunning((r) => !r)}
            onResetTimer={() => {
              setIsTimerRunning(false);
              setTimerElapsedSec(0);
            }}
            onFinishLiveTimer={handleFinishLiveTimer}
          />
        )}

        {activeTab === 'trends' && (
          <TrendsView
            days={INITIAL_DAILY_BIOMETRICS}
            workouts={workouts}
            unit={goals.unit}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            theme={theme}
            onChangeTheme={setTheme}
            goals={goals}
            onChangeGoals={setGoals}
            onResetSampleData={handleResetSampleData}
            totalSessions={workouts.length}
          />
        )}
      </main>

      <BottomTabBar activeTab={activeTab} onSelectTab={setActiveTab} />

      {sheetState.open && (
        <WorkoutSheet
          mode={sheetState.mode}
          workout={sheetState.workout}
          selectedDateISO={selectedDay.dateISO}
          days={INITIAL_DAILY_BIOMETRICS}
          unit={goals.unit}
          onClose={() => setSheetState({ open: false, mode: 'create', workout: null })}
          onCreateWorkout={handleCreateWorkout}
          onDeleteWorkout={handleDeleteWorkout}
        />
      )}
    </div>
  );
}
