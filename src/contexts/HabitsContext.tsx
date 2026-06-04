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
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { mockHabits } from '@/data/mock-habits';
import { useGamification } from '@/hooks/useGamification';
import {
  cancelHabitReminders,
  requestNotificationPermissions,
  scheduleHabitReminder,
} from '@/services/notifications/NotificationService';
import { habitsRepository } from '@/repositories/habitsRepository';
import {
  Frequency,
  Habit,
  HabitCategory,
  GoalType,
  ReminderConfig,
} from '@/types/habit';
import { emit } from '@/utils/eventBus';
import { formatDateKey } from '@/utils/date';
import { groupTodayHabits } from '@/utils/schedule';

const TRASH_CLEANUP_DAYS = 30;

type HabitFormData = {
  id?: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: HabitCategory;
  goalType: GoalType;
  dailyGoal: string;
  time?: string;
  daysOfWeek: number[];
  frequency: Frequency;
  reminder: ReminderConfig;
};

interface HabitsContextValue {
  habits: Habit[];
  activeHabits: Habit[];
  trashHabits: Habit[];
  completedCount: number;
  todayPending: Habit[];
  todayCompleted: Habit[];
  futureHabits: Habit[];
  isLoading: boolean;
  trashCount: number;
  toggleHabit: (id: string) => void;
  createHabit: (data: HabitFormData) => void;
  updateHabit: (data: HabitFormData & { id: string }) => void;
  pauseHabit: (id: string) => void;
  resumeHabit: (id: string) => void;
  archiveHabit: (id: string) => void;
  restoreHabit: (id: string) => void;
  duplicateHabit: (id: string) => void;
  moveToTrash: (id: string) => void;
  permanentDelete: (id: string) => void;
  updateCategoryOnHabits: (oldCategoryId: string, newCategoryId: string) => void;
  toggleFavorite: (id: string) => void;
  setHabitTags: (id: string, tags: string[]) => void;
  earnXp: (amount: number) => void;
  spendXp: (amount: number) => void;
  burstConfetti: (color: string) => void;
  level: number;
  levelProgress: number;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  floatingItems: ReturnType<typeof useGamification>['floatingItems'];
  confettiItems: ReturnType<typeof useGamification>['confettiItems'];
}

const HabitsContext = createContext<HabitsContextValue | null>(null);

function calcStreak(completedDates: string[]): number {
  const sorted = [...completedDates].sort().reverse();
  if (sorted.length === 0) return 0;

  const today = new Date();
  const todayKey = formatDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = formatDateKey(yesterday);

  const latest = sorted[0];
  if (latest !== todayKey && latest !== yesterdayKey) return 0;

  let streak = 1;
  let prev = latest;
  for (let i = 1; i < sorted.length; i++) {
    const d = new Date(prev);
    d.setDate(d.getDate() - 1);
    const expected = formatDateKey(d);
    if (sorted[i] === expected) {
      streak++;
      prev = expected;
    } else {
      break;
    }
  }
  return streak;
}

function deriveCompletedToday(habits: Habit[]): Habit[] {
  const todayKey = formatDateKey(new Date());
  return habits.map((h) => ({
    ...h,
    completedToday: h.completedDates.includes(todayKey),
    streak: calcStreak(h.completedDates),
  }));
}

function migrateHabit(h: Habit): Habit {
  const reminder = h.reminder ?? { enabled: false, time: '09:00' };
  return {
    ...h,
    completedDates: h.completedDates ?? [],
    xpEarned: h.xpEarned ?? {},
    status: h.status ?? 'active',
    daysOfWeek: h.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6],
    frequency: h.frequency ?? 'daily',
    time: h.time ?? undefined,
    reminder: {
      ...reminder,
      notificationIds: reminder.notificationIds ?? [],
    },
  };
}

function cleanTrash(habits: Habit[]): Habit[] {
  const cutoff = Date.now() - TRASH_CLEANUP_DAYS * 24 * 60 * 60 * 1000;
  return habits.filter((h) => {
    if (h.status !== 'deleted') return true;
    if (!h.deletedAt) return true;
    return new Date(h.deletedAt).getTime() > cutoff;
  });
}

function LoadingScreen() {
  return (
    <View style={[styles.loading, { backgroundColor: '#F5F5FA' }]}>
      <ActivityIndicator size="large" color="#7C5CFC" />
    </View>
  );
}

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [initialXp, setInitialXp] = useState<number | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  const {
    level,
    levelProgress,
    totalXp,
    currentLevelXp,
    nextLevelXp,
    floatingItems,
    confettiItems,
    xpForHabit,
    earnXp,
    spendXp,
    burstConfetti,
    setTotalXp,
  } = useGamification();

  useEffect(() => {
    habitsRepository.runMigrations().then(() =>
      habitsRepository.getAll()
        .then((saved) => {
          if (saved && saved.length > 0) {
            const migrated = saved.map(migrateHabit);
            const cleaned = cleanTrash(migrated);
            setHabits(deriveCompletedToday(cleaned));
          } else {
            setHabits(deriveCompletedToday(mockHabits));
          }
        })
        .catch(() => setHabits(deriveCompletedToday(mockHabits)))
    );

    habitsRepository.getTotalXp()
      .then((xp) => {
        if (xp !== null) {
          setInitialXp(xp);
        } else {
          setIsLoading(false);
        }
      })
      .catch(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (initialXp === null) return;
    setTotalXp(initialXp);
    setIsLoading(false);
  }, [initialXp]);

  const debouncedSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      habitsRepository.saveAll(habitsRef.current);
    }, 300);
  }, []);

  const debouncedSaveXp = useCallback((xp: number) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => habitsRepository.saveTotalXp(xp), 300);
  }, []);

  const habitsRef = useRef(habits);
  habitsRef.current = habits;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    debouncedSave();
  }, [habits]);

  useEffect(() => {
    if (isFirstRender.current) return;
    debouncedSaveXp(totalXp);
  }, [totalXp]);

  const toggleHabit = useCallback(
    (id: string) => {
      const todayKey = formatDateKey(new Date());
      const habit = habitsRef.current.find((h) => h.id === id);
      if (!habit) return;

      const completing = !habit.completedDates.includes(todayKey);

      if (completing) {
        const newDates = [...habit.completedDates, todayKey];
        const newStreak = calcStreak(newDates);
        const xp = xpForHabit(newStreak);
        const xpEarned = { ...(habit.xpEarned ?? {}), [todayKey]: xp };

        setHabits((prev) =>
          deriveCompletedToday(
            prev.map((h) =>
              h.id === id
                ? { ...h, completedDates: newDates, streak: newStreak, xpEarned }
                : h
            )
          )
        );

        earnXp(xp);
        burstConfetti(habit.color);
        emit('activity', {
          type: 'habit_complete',
          title: 'Has completado un hábito',
          description: habit.name,
          icon: habit.icon,
          xp,
        });
      } else {
        const newDates = habit.completedDates.filter((d) => d !== todayKey);
        const newStreak = calcStreak(newDates);
        const earnedXp = habit.xpEarned?.[todayKey] ?? 0;
        const xpEarned = { ...(habit.xpEarned ?? {}) };
        delete xpEarned[todayKey];

        setHabits((prev) =>
          deriveCompletedToday(
            prev.map((h) =>
              h.id === id
                ? { ...h, completedDates: newDates, streak: newStreak, xpEarned }
                : h
            )
          )
        );

        if (earnedXp > 0) {
          spendXp(earnedXp);
          emit('activity', {
            type: 'habit_uncomplete',
            title: 'Has desmarcado un hábito',
            description: habit.name,
            icon: habit.icon,
            xp: -earnedXp,
          });
        }
      }
    },
    [xpForHabit, earnXp, spendXp, burstConfetti]
  );

  const createHabit = useCallback(async (data: HabitFormData) => {
    const todayKey = formatDateKey(new Date());
    const newHabit: Habit = {
      id: Date.now().toString(),
      name: data.name,
      description: data.description,
      icon: data.icon,
      color: data.color,
      category: data.category,
      goalType: data.goalType,
      dailyGoal: data.dailyGoal,
      streak: 0,
      completedToday: false,
      completedDates: [],
      xpEarned: {},
      status: 'active',
      createdAt: todayKey,
      time: data.time || undefined,
      daysOfWeek: data.daysOfWeek,
      frequency: data.frequency,
      reminder: data.reminder,
    };

    setHabits((prev) => [newHabit, ...prev]);

    if (newHabit.reminder?.enabled && newHabit.time && newHabit.daysOfWeek.length > 0) {
      if (__DEV__) console.log('[HabitsContext] Creando hábito con recordatorio:', newHabit.name);
      const perm = await requestNotificationPermissions();
      if (__DEV__) console.log('[HabitsContext] Permiso:', perm);
      if (perm === 'granted') {
        const ids = await scheduleHabitReminder(newHabit);
        if (__DEV__) console.log('[HabitsContext] IDs obtenidos:', ids);
        if (ids) {
          setHabits((prev) =>
            prev.map((h) =>
              h.id === newHabit.id ? { ...h, reminder: { ...h.reminder, notificationIds: ids } } : h
            )
          );
        }
      }
    }
  }, []);

  const updateHabit = useCallback(async (data: HabitFormData & { id: string }) => {
    const oldHabit = habitsRef.current.find((h) => h.id === data.id);
    if (__DEV__) console.log('[HabitsContext] Editando hábito:', data.name);

    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) =>
          h.id === data.id
            ? {
                ...h,
                name: data.name,
                description: data.description,
                icon: data.icon,
                color: data.color,
                category: data.category,
                goalType: data.goalType,
                dailyGoal: data.dailyGoal,
                time: data.time || undefined,
                daysOfWeek: data.daysOfWeek,
                frequency: data.frequency,
                reminder: data.reminder,
              }
            : h
        )
      )
    );

    emit('activity', {
      type: 'habit_edit',
      title: 'Has editado un hábito',
      description: data.name,
      icon: data.icon,
    });

    const oldIds = oldHabit?.reminder?.notificationIds;
    if (oldIds && oldIds.length > 0) {
      if (__DEV__) console.log('[HabitsContext] Cancelando antiguos:', oldIds);
      cancelHabitReminders(oldIds);
    }

    if (data.reminder?.enabled && data.time && data.daysOfWeek.length > 0) {
      if (__DEV__) console.log('[HabitsContext] Recordatorio activo, programando...');
      const perm = await requestNotificationPermissions();
      if (__DEV__) console.log('[HabitsContext] Permiso:', perm);
      if (perm === 'granted') {
        const updatedHabit: Habit = {
          ...(oldHabit || { completedDates: [], streak: 0, completedToday: false, status: 'active', createdAt: '' }),
          ...data,
          id: data.id,
        };
        const ids = await scheduleHabitReminder(updatedHabit);
        if (__DEV__) console.log('[HabitsContext] Nuevos IDs:', ids);
        if (ids) {
          setHabits((prev) =>
            prev.map((h) =>
              h.id === data.id ? { ...h, reminder: { ...h.reminder, notificationIds: ids } } : h
            )
          );
        }
      }
    } else {
      if (__DEV__) console.log('[HabitsContext] Recordatorio desactivado, limpiando IDs');
      setHabits((prev) =>
        prev.map((h) =>
          h.id === data.id
            ? { ...h, reminder: { ...h.reminder, notificationIds: [] } }
            : h
        )
      );
    }
  }, []);

  const duplicateHabit = useCallback((id: string) => {
    const original = habitsRef.current.find((h) => h.id === id);
    if (!original) return;

    const todayKey = formatDateKey(new Date());
    const copy: Habit = {
      ...original,
      id: Date.now().toString(),
      name: `${original.name} copia`,
      completedDates: [],
      xpEarned: {},
      streak: 0,
      completedToday: false,
      status: 'active',
      createdAt: todayKey,
      pausedAt: undefined,
      archivedAt: undefined,
      deletedAt: undefined,
      reminder: { ...original.reminder, notificationIds: [] },
    };

    setHabits((prev) => deriveCompletedToday([copy, ...prev]));

    emit('activity', {
      type: 'habit_duplicate',
      title: 'Has duplicado un hábito',
      description: copy.name,
      icon: copy.icon,
    });

    if (copy.reminder.enabled && copy.time && copy.daysOfWeek.length > 0) {
      requestNotificationPermissions().then((perm) => {
        if (perm === 'granted') {
          scheduleHabitReminder(copy).then((ids) => {
            if (ids) {
              setHabits((prev) =>
                prev.map((h) =>
                  h.id === copy.id ? { ...h, reminder: { ...h.reminder, notificationIds: ids } } : h
                )
              );
            }
          });
        }
      });
    }
  }, []);

  const pauseHabit = useCallback((id: string) => {
    const habit = habitsRef.current.find((h) => h.id === id);
    if (!habit) return;

    const ids = habit.reminder?.notificationIds;
    if (ids && ids.length > 0) {
      cancelHabitReminders(ids);
    }

    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) =>
          h.id === id
            ? { ...h, status: 'paused', pausedAt: new Date().toISOString(), reminder: { ...h.reminder, notificationIds: [] } }
            : h
        )
      )
    );

    emit('activity', {
      type: 'habit_pause',
      title: 'Has pausado un hábito',
      description: habit.name,
      icon: habit.icon,
    });
  }, []);

  const resumeHabit = useCallback((id: string) => {
    const habit = habitsRef.current.find((h) => h.id === id);
    if (!habit || habit.status !== 'paused') return;

    const newReminder = { ...habit.reminder };

    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) =>
          h.id === id
            ? { ...h, status: 'active', pausedAt: undefined, reminder: newReminder }
            : h
        )
      )
    );

    if (newReminder.enabled && habit.time && habit.daysOfWeek.length > 0) {
      requestNotificationPermissions().then((perm) => {
        if (perm === 'granted') {
          scheduleHabitReminder({
            ...habit,
            status: 'active',
            pausedAt: undefined,
            reminder: newReminder,
          }).then((ids) => {
            if (ids) {
              setHabits((prev) =>
                prev.map((h) =>
                  h.id === id ? { ...h, reminder: { ...h.reminder, notificationIds: ids } } : h
                )
              );
            }
          });
        }
      });
    }

    emit('activity', {
      type: 'habit_resume',
      title: 'Has reanudado un hábito',
      description: habit.name,
      icon: habit.icon,
    });
  }, []);

  const archiveHabit = useCallback((id: string) => {
    const habit = habitsRef.current.find((h) => h.id === id);
    if (!habit) return;

    const ids = habit.reminder?.notificationIds;
    if (ids && ids.length > 0) {
      cancelHabitReminders(ids);
    }

    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) =>
          h.id === id
            ? { ...h, status: 'archived', archivedAt: new Date().toISOString(), reminder: { ...h.reminder, notificationIds: [] } }
            : h
        )
      )
    );

    emit('activity', {
      type: 'habit_archive',
      title: 'Has archivado un hábito',
      description: habit.name,
      icon: habit.icon,
    });
  }, []);

  const restoreHabit = useCallback((id: string) => {
    const habit = habitsRef.current.find((h) => h.id === id);
    if (!habit) return;

    const newStatus = habit.status === 'archived' ? 'active' : 'active';
    const newReminder = { ...habit.reminder };

    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) =>
          h.id === id
            ? { ...h, status: newStatus, archivedAt: undefined, deletedAt: undefined, pausedAt: undefined, reminder: newReminder }
            : h
        )
      )
    );

    if (newReminder.enabled && habit.time && habit.daysOfWeek.length > 0) {
      requestNotificationPermissions().then((perm) => {
        if (perm === 'granted') {
          scheduleHabitReminder({
            ...habit,
            status: newStatus,
            reminder: newReminder,
          }).then((ids) => {
            if (ids) {
              setHabits((prev) =>
                prev.map((h) =>
                  h.id === id ? { ...h, reminder: { ...h.reminder, notificationIds: ids } } : h
                )
              );
            }
          });
        }
      });
    }

    emit('activity', {
      type: 'habit_restore',
      title: 'Has restaurado un hábito',
      description: habit.name,
      icon: habit.icon,
    });
  }, []);

  const moveToTrash = useCallback((id: string) => {
    const habit = habitsRef.current.find((h) => h.id === id);
    if (!habit) return;

    const ids = habit.reminder?.notificationIds;
    if (ids && ids.length > 0) {
      cancelHabitReminders(ids);
    }

    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) =>
          h.id === id
            ? { ...h, status: 'deleted', deletedAt: new Date().toISOString(), reminder: { ...h.reminder, notificationIds: [] } }
            : h
        )
      )
    );

    emit('activity', {
      type: 'habit_trash',
      title: 'Has enviado un hábito a la papelera',
      description: habit.name,
      icon: habit.icon,
    });
  }, []);

  const permanentDelete = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));

    emit('activity', {
      type: 'habit_delete',
      title: 'Has eliminado un hábito definitivamente',
      description: habitsRef.current.find((h) => h.id === id)?.name ?? '',
      icon: '🗑️',
    });
  }, []);

  const updateCategoryOnHabits = useCallback((oldCategoryId: string, newCategoryId: string) => {
    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) => (h.category === oldCategoryId ? { ...h, category: newCategoryId } : h))
      )
    );
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) => (h.id === id ? { ...h, favorite: !h.favorite } : h))
      )
    );
  }, []);

  const setHabitTags = useCallback((id: string, tags: string[]) => {
    setHabits((prev) =>
      deriveCompletedToday(
        prev.map((h) => (h.id === id ? { ...h, tags } : h))
      )
    );
  }, []);

  const activeHabits = useMemo(
    () => habits.filter((h) => h.status === 'active'),
    [habits]
  );

  const trashHabits = useMemo(
    () => habits.filter((h) => h.status === 'deleted'),
    [habits]
  );

  const grouped = groupTodayHabits(activeHabits);
  const completedCount = activeHabits.filter((h) => h.completedToday).length;
  const trashCount = trashHabits.length;

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <HabitsContext.Provider
      value={{
        habits,
        activeHabits,
        trashHabits,
        completedCount,
        todayPending: grouped.pending,
        todayCompleted: grouped.completed,
        futureHabits: grouped.future,
        isLoading,
        trashCount,
        toggleHabit,
        createHabit,
        updateHabit,
        duplicateHabit,
        pauseHabit,
        resumeHabit,
        archiveHabit,
        restoreHabit,
        moveToTrash,
        permanentDelete,
        updateCategoryOnHabits,
        toggleFavorite,
        setHabitTags,
        earnXp,
        spendXp,
        burstConfetti,
        level,
        levelProgress,
        totalXp,
        currentLevelXp,
        nextLevelXp,
        floatingItems,
        confettiItems,
      }}
    >
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits must be used within HabitsProvider');
  return ctx;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5FA',
  },
});
