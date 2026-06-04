import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import { CHALLENGES } from '@/data/challenges';
import { ChallengeDef, ChallengeInstance, ChallengeStatus } from '@/types/challenge';
import { Habit } from '@/types/habit';
import {
  countCompletedToday,
  countCompletedThisWeek,
  countCompletedThisMonth,
  countActiveDays,
  countPerfectDays,
  countTotalCompletions,
  getCurrentStreak,
  getMaxStreak,
  getWeekDateKeys,
  getThisMonthDateKeys,
  formatDateKey,
} from '@/utils/stats';
import { habitAppliesToday } from '@/utils/schedule';
import { challengesRepository } from '@/repositories/challengesRepository';

function countWeekActiveDays(habits: Habit[]): number {
  const weekKeys = new Set(getWeekDateKeys());
  const active = new Set<string>();
  habits.forEach((h) =>
    h.completedDates.forEach((d) => {
      if (weekKeys.has(d)) active.add(d);
    })
  );
  return active.size;
}

function countMonthActiveDays(habits: Habit[]): number {
  const monthKeys = new Set(getThisMonthDateKeys());
  const active = new Set<string>();
  habits.forEach((h) =>
    h.completedDates.forEach((d) => {
      if (monthKeys.has(d)) active.add(d);
    })
  );
  return active.size;
}

interface ChallengeWithProgress extends ChallengeDef {
  instance: ChallengeInstance;
  progressValue: { current: number; target: number };
}

interface ChallengesContextValue {
  activeChallenges: ChallengeWithProgress[];
  completedChallenges: ChallengeWithProgress[];
  allChallengeDefs: ChallengeDef[];
  newlyCompleted: ChallengeDef | null;
  dismissNewlyCompleted: () => void;
  totalCompleted: number;
  totalCount: number;
  refresh: () => void;
}

const ChallengesContext = createContext<ChallengesContextValue | null>(null);

function getPeriodKey(type: string): string {
  const now = new Date();
  switch (type) {
    case 'daily':
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    case 'weekly': {
      const monday = new Date(now);
      const day = now.getDay();
      monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
      monday.setHours(0, 0, 0, 0);
      return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
    }
    case 'monthly':
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    default:
      return 'all';
  }
}

function buildContext(habits: Habit[]) {
  const todayKey = formatDateKey(new Date());
  const scheduled = habits.filter((h) => !!h.time);
  const appliesToday = scheduled.filter((h) => habitAppliesToday(h));
  const completedScheduled = appliesToday.filter((h) => h.completedDates.includes(todayKey));

  return {
    habits,
    todayCompleted: countCompletedToday(habits),
    weekCompleted: countCompletedThisWeek(habits),
    monthCompleted: countCompletedThisMonth(habits),
    currentStreak: getCurrentStreak(habits),
    maxStreak: getMaxStreak(habits),
    perfectDays: countPerfectDays(habits),
    activeDays: countActiveDays(habits),
    totalCompletions: countTotalCompletions(habits),
    weekActiveDays: countWeekActiveDays(habits),
    monthActiveDays: countMonthActiveDays(habits),
    scheduledCount: scheduled.length,
    scheduleAdherence: appliesToday.length > 0
      ? Math.round((completedScheduled.length / appliesToday.length) * 100)
      : 0,
  };
}

export function ChallengesProvider({
  children,
  habits,
  onXpEarn,
  onConfetti,
}: {
  children: ReactNode;
  habits: Habit[];
  onXpEarn?: (amount: number) => void;
  onConfetti?: (color: string) => void;
}) {
  const [instances, setInstances] = useState<ChallengeInstance[]>([]);
  const [newlyCompleted, setNewlyCompleted] = useState<ChallengeDef | null>(null);
  const [ready, setReady] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    challengesRepository.getAll()
      .then((parsed) => {
        if (parsed.length > 0) setInstances(parsed);
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);

  const persist = useCallback((entries: ChallengeInstance[]) => {
    challengesRepository.saveAll(entries);
  }, []);

  const dismissNewlyCompleted = useCallback(() => {
    setNewlyCompleted(null);
  }, []);

  useEffect(() => {
    if (!ready) return;

    const ctx = buildContext(habits);
    const instanceMap = new Map(instances.map((i) => [i.challengeId, i]));
    const newUnlocks: ChallengeDef[] = [];
    const nextInstances = [...instances];

    for (const def of CHALLENGES) {
      const existing = instanceMap.get(def.id);
      const currentPeriod = getPeriodKey(def.type);

      if (existing && existing.status === 'completed') {
        if (existing.period !== currentPeriod) {
          const idx = nextInstances.findIndex((i) => i.challengeId === def.id);
          if (idx >= 0) nextInstances.splice(idx, 1);
        }
        continue;
      }

      if (existing && existing.period !== currentPeriod) {
        const idx = nextInstances.findIndex((i) => i.challengeId === def.id);
        if (idx >= 0) nextInstances.splice(idx, 1);
        continue;
      }

      if (def.check(ctx)) {
        const entry: ChallengeInstance = {
          challengeId: def.id,
          status: 'completed' as ChallengeStatus,
          completedAt: new Date().toISOString(),
          period: currentPeriod,
        };
        const idx = nextInstances.findIndex((i) => i.challengeId === def.id);
        if (idx >= 0) {
          nextInstances[idx] = entry;
        } else {
          nextInstances.push(entry);
        }
        newUnlocks.push(def);
      }
    }

    if (newUnlocks.length > 0) {
      setInstances(nextInstances);
      persist(nextInstances);
      setNewlyCompleted(newUnlocks[0]);
      newUnlocks.forEach((d) => {
        onXpEarn?.(d.xpReward);
        onConfetti?.('#F59E0B');
      });
    }
  }, [habits, ready, onXpEarn, onConfetti, persist, instances, refreshKey]);

  const ctx = buildContext(habits);
  const completedSet = new Set(
    instances.filter((i) => i.status === 'completed').map((i) => i.challengeId)
  );

  const allChallengeDefs = CHALLENGES;

  const activeChallenges: ChallengeWithProgress[] = allChallengeDefs
    .filter((d) => !completedSet.has(d.id))
    .map((d) => ({
      ...d,
      instance: instances.find((i) => i.challengeId === d.id) ?? {
        challengeId: d.id,
        status: 'active' as ChallengeStatus,
        period: getPeriodKey(d.type),
      },
      progressValue: d.progress(ctx),
    }));

  const completedChallenges: ChallengeWithProgress[] = allChallengeDefs
    .filter((d) => completedSet.has(d.id))
    .map((d) => ({
      ...d,
      instance: instances.find((i) => i.challengeId === d.id)!,
      progressValue: d.progress(ctx),
    }));

  return (
    <ChallengesContext.Provider
      value={{
        activeChallenges,
        completedChallenges,
        allChallengeDefs,
        newlyCompleted,
        dismissNewlyCompleted,
        totalCompleted: completedChallenges.length,
        totalCount: allChallengeDefs.length,
        refresh,
      }}
    >
      {children}
    </ChallengesContext.Provider>
  );
}

export function useChallenges() {
  const ctx = useContext(ChallengesContext);
  if (!ctx) throw new Error('useChallenges must be used within ChallengesProvider');
  return ctx;
}
