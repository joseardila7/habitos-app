import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { useHabits } from '@/contexts/HabitsContext';
import { Goal, GoalMetric } from '@/types/goal';
import { Habit } from '@/types/habit';
import { formatDateKey } from '@/utils/date';
import { goalsRepository } from '@/repositories/goalsRepository';

type GoalFormData = {
  name: string;
  description: string;
  metric: GoalMetric;
  target: number;
  unit: string;
  color: string;
  icon: string;
  linkedHabitIds: string[];
};

interface GoalAchievementDef {
  id: string;
  name: string;
  icon: string;
  requirement: number;
}

const GOAL_ACHIEVEMENTS: GoalAchievementDef[] = [
  { id: 'goal-first', name: 'Primer objetivo completado', icon: '🥇', requirement: 1 },
  { id: 'goal-5', name: '5 objetivos completados', icon: '🏅', requirement: 5 },
  { id: 'goal-10', name: '10 objetivos completados', icon: '🏆', requirement: 10 },
];

interface GoalsContextValue {
  goals: Goal[];
  activeGoals: Goal[];
  completedGoals: Goal[];
  isLoading: boolean;
  createGoal: (data: GoalFormData) => void;
  updateGoal: (id: string, data: Partial<GoalFormData>) => void;
  addProgress: (goalId: string, amount: number) => void;
  removeGoal: (id: string) => void;
  getGoalProgress: (goal: Goal) => { current: number; target: number; percent: number };
  newlyCompleted: Goal | null;
  dismissNewlyCompleted: () => void;
  goalAchievements: string[];
  goalAchievementDefs: GoalAchievementDef[];
}

const GoalsContext = createContext<GoalsContextValue | null>(null);

const GOAL_XP_CREATE = 25;
const GOAL_XP_ADVANCE = 10;
const GOAL_XP_COMPLETE = 100;

export function GoalsProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newlyCompleted, setNewlyCompleted] = useState<Goal | null>(null);
  const [goalAchievements, setGoalAchievements] = useState<string[]>([]);
  const { habits, earnXp, burstConfetti } = useHabits();
  const lastCompletionCounts = useRef<Record<string, number>>({});
  const prevHabitsVersion = useRef<string>('');

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const goalsRef = useRef(goals);
  goalsRef.current = goals;

  useEffect(() => {
    Promise.all([
      goalsRepository.getAll(),
      goalsRepository.getGoalAchievements(),
    ]).then(([savedGoals, savedAchievements]) => {
      if (savedGoals.length > 0) setGoals(savedGoals);
      if (savedAchievements.length > 0) setGoalAchievements(savedAchievements);
      setIsLoading(false);
    });
  }, []);

  const persist = useCallback((next: Goal[]) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      goalsRepository.saveAll(next);
    }, 300);
  }, []);

  const createGoal = useCallback((data: GoalFormData) => {
    const newGoal: Goal = {
      id: Date.now().toString(),
      name: data.name,
      description: data.description,
      metric: data.metric,
      target: data.target,
      unit: data.unit,
      progress: 0,
      color: data.color,
      icon: data.icon,
      linkedHabitIds: data.linkedHabitIds,
      createdAt: formatDateKey(new Date()),
      completedAt: null,
      history: [],
    };

    const next = [newGoal, ...goalsRef.current];
    setGoals(next);
    persist(next);
    earnXp(GOAL_XP_CREATE);
  }, [earnXp, persist]);

  const updateGoal = useCallback((id: string, data: Partial<GoalFormData>) => {
    const next = goalsRef.current.map((g) =>
      g.id === id ? { ...g, ...data } : g
    );
    setGoals(next);
    persist(next);
  }, [persist]);

  const addProgress = useCallback((goalId: string, amount: number) => {
    if (amount <= 0) return;
    const existing = goalsRef.current.find((g) => g.id === goalId);
    if (!existing || existing.completedAt) return;

    const todayKey = formatDateKey(new Date());
    const newProgress = Math.min(existing.progress + amount, existing.target);
    const newHistory = [...existing.history];
    const lastEntry = newHistory[newHistory.length - 1];
    if (lastEntry && lastEntry.date === todayKey) {
      lastEntry.value += amount;
    } else {
      newHistory.push({ date: todayKey, value: amount });
    }

    const justCompleted = newProgress >= existing.target && !existing.completedAt;

    const next = goalsRef.current.map((g) =>
      g.id === goalId
        ? {
            ...g,
            progress: newProgress,
            history: newHistory,
            completedAt: justCompleted ? new Date().toISOString() : g.completedAt,
          }
        : g
    );

    setGoals(next);
    persist(next);

    if (justCompleted) {
      const completed = next.find((g) => g.id === goalId);
      if (completed) {
        setTimeout(() => setNewlyCompleted(completed), 300);
        earnXp(GOAL_XP_COMPLETE);
        burstConfetti(completed.color);
      }
    } else {
      earnXp(GOAL_XP_ADVANCE);
    }
  }, [earnXp, burstConfetti, persist]);

  const removeGoal = useCallback((id: string) => {
    const next = goalsRef.current.filter((g) => g.id !== id);
    setGoals(next);
    persist(next);
  }, [persist]);

  const dismissNewlyCompleted = useCallback(() => {
    setNewlyCompleted(null);
  }, []);

  // Goal achievements check
  useEffect(() => {
    if (isLoading) return;
    const completedCount = goals.filter((g) => g.completedAt).length;
    const unlockedSet = new Set(goalAchievements);
    const newUnlocks: string[] = [];

    for (const ach of GOAL_ACHIEVEMENTS) {
      if (unlockedSet.has(ach.id)) continue;
      if (completedCount >= ach.requirement) {
        newUnlocks.push(ach.id);
      }
    }

    if (newUnlocks.length > 0) {
      const next = [...goalAchievements, ...newUnlocks];
      setGoalAchievements(next);
      goalsRepository.saveGoalAchievements(next);
      newUnlocks.forEach((id) => {
        earnXp(50);
        burstConfetti('#F59E0B');
      });
    }
  }, [goals, isLoading, goalAchievements, earnXp, burstConfetti]);

  // Auto-progress from linked habits
  useEffect(() => {
    if (isLoading) return;

    const version = habits.map((h) => `${h.id}:${h.completedDates.length}`).join('|');
    if (version === prevHabitsVersion.current) return;
    prevHabitsVersion.current = version;

    const updateBatch: { goalId: string; amount: number }[] = [];

    for (const goal of goalsRef.current) {
      if (goal.completedAt) continue;
      if (goal.linkedHabitIds.length === 0) continue;

      for (const habitId of goal.linkedHabitIds) {
        const habit = habits.find((h) => h.id === habitId);
        if (!habit) continue;

        const prevCount = lastCompletionCounts.current[habitId] ?? 0;
        if (habit.completedDates.length > prevCount) {
          const diff = habit.completedDates.length - prevCount;
          const increment = getHabitIncrement(habit, goal.metric);
          updateBatch.push({ goalId: goal.id, amount: increment * diff });
        }
        lastCompletionCounts.current[habitId] = habit.completedDates.length;
      }
    }

    // Initialize completion counts for new habits
    for (const habit of habits) {
      if (!(habit.id in lastCompletionCounts.current)) {
        lastCompletionCounts.current[habit.id] = habit.completedDates.length;
      }
    }

    if (updateBatch.length === 0) return;

    const todayKey = formatDateKey(new Date());

    const next = goalsRef.current.map((g) => {
      const batchEntry = updateBatch.find((b) => b.goalId === g.id);
      if (!batchEntry || g.completedAt) return g;

      const newProgress = Math.min(g.progress + batchEntry.amount, g.target);
      const newHistory = [...g.history];
      const lastEntry = newHistory[newHistory.length - 1];
      if (lastEntry && lastEntry.date === todayKey) {
        lastEntry.value += batchEntry.amount;
      } else {
        newHistory.push({ date: todayKey, value: batchEntry.amount });
      }

      const justCompleted = newProgress >= g.target && !g.completedAt;

      return {
        ...g,
        progress: newProgress,
        history: newHistory,
        completedAt: justCompleted ? new Date().toISOString() : g.completedAt,
      };
    });

    setGoals(next);
    persist(next);

    for (const g of goalsRef.current) {
      if (!g.completedAt) {
        const batch = updateBatch.find((b) => b.goalId === g.id);
        if (batch && g.progress + batch.amount >= g.target) {
          setTimeout(() => setNewlyCompleted({ ...g, progress: g.progress + batch.amount, completedAt: new Date().toISOString() }), 300);
          earnXp(GOAL_XP_COMPLETE);
          burstConfetti(g.color);
          break;
        }
      }
    }
  }, [habits, isLoading, earnXp, burstConfetti, persist]);

  const getGoalProgress = useCallback((goal: Goal) => {
    const current = Math.min(goal.progress, goal.target);
    const target = goal.target;
    const percent = target > 0 ? (current / target) * 100 : 0;
    return { current, target, percent };
  }, []);

  const activeGoals = useMemo(() => goals.filter((g) => !g.completedAt), [goals]);
  const completedGoals = useMemo(() => goals.filter((g) => g.completedAt), [goals]);

  return (
    <GoalsContext.Provider
      value={{
        goals,
        activeGoals,
        completedGoals,
        isLoading,
        createGoal,
        updateGoal,
        addProgress,
        removeGoal,
        getGoalProgress,
        newlyCompleted,
        dismissNewlyCompleted,
        goalAchievements,
        goalAchievementDefs: GOAL_ACHIEVEMENTS,
      }}
    >
      {children}
    </GoalsContext.Provider>
  );
}

export function useGoals() {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error('useGoals must be used within GoalsProvider');
  return ctx;
}

function getHabitIncrement(habit: Habit, goalMetric: GoalMetric): number {
  switch (goalMetric) {
    case 'contador':
      return 1;
    case 'tiempo': {
      const val = parseGoalValue(habit.dailyGoal);
      return val > 0 ? val : 1;
    }
    case 'cantidad': {
      const val = parseGoalValue(habit.dailyGoal);
      return val > 0 ? val : 1;
    }
    case 'dinero':
      return 1;
    case 'personalizado':
      return 1;
    default:
      return 1;
  }
}

function parseGoalValue(dailyGoal: string): number {
  const cleaned = dailyGoal.replace(/ veces| min| reps/gi, '').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}
