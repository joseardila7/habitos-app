import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';

import { AchievementUnlockModal } from '@/components/AchievementUnlockModal';
import { ACHIEVEMENTS } from '@/data/achievements';
import { achievementsRepository } from '@/repositories/achievementsRepository';
import { AchievementDef, UnlockedEntry } from '@/types/achievement';
import { Habit } from '@/types/habit';

interface AchievementsContextValue {
  unlocked: UnlockedEntry[];
  achievementDefs: AchievementDef[];
  totalUnlocked: number;
  totalCount: number;
  newlyUnlocked: AchievementDef | null;
  dismissNewlyUnlocked: () => void;
}

const AchievementsContext = createContext<AchievementsContextValue | null>(null);

function countPerfectDays(habits: Habit[]): number {
  if (habits.length === 0) return 0;
  const dateCounts = new Map<string, number>();
  habits.forEach((h) => {
    h.completedDates.forEach((d) => {
      dateCounts.set(d, (dateCounts.get(d) ?? 0) + 1);
    });
  });
  let perfect = 0;
  for (const count of dateCounts.values()) {
    if (count >= habits.length) perfect++;
  }
  return perfect;
}

function countActiveDays(habits: Habit[]): number {
  const dates = new Set<string>();
  habits.forEach((h) => h.completedDates.forEach((d) => dates.add(d)));
  return dates.size;
}

function countTotalCompletions(habits: Habit[]): number {
  return habits.reduce((sum, h) => sum + h.completedDates.length, 0);
}

export function AchievementsProvider({
  children,
  habits,
  level,
  onXpEarn,
  onConfetti,
}: {
  children: ReactNode;
  habits: Habit[];
  level: number;
  onXpEarn?: (amount: number) => void;
  onConfetti?: (color: string) => void;
}) {
  const [unlocked, setUnlocked] = useState<UnlockedEntry[]>([]);
  const [newlyUnlocked, setNewlyUnlocked] = useState<AchievementDef | null>(null);
  const [ready, setReady] = useState(false);
  const prevUnlockedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    achievementsRepository.getAll()
      .then((saved) => {
        if (saved.length > 0) {
          setUnlocked(saved);
          prevUnlockedRef.current = new Set(saved.map((e) => e.achievementId));
        }
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);

  const persist = useCallback((entries: UnlockedEntry[]) => {
    achievementsRepository.saveAll(entries);
  }, []);

  const dismissNewlyUnlocked = useCallback(() => {
    setNewlyUnlocked(null);
  }, []);

  useEffect(() => {
    if (!ready) return;

    const ctx = {
      habits,
      level,
      perfectDayCount: countPerfectDays(habits),
      activeDayCount: countActiveDays(habits),
      totalCompletions: countTotalCompletions(habits),
    };

    const unlockedSet = new Set(unlocked.map((e) => e.achievementId));
    const newUnlocks: AchievementDef[] = [];

    const nextEntries = [...unlocked];

    for (const def of ACHIEVEMENTS) {
      if (unlockedSet.has(def.id)) continue;
      if (def.check(ctx)) {
        const entry: UnlockedEntry = {
          achievementId: def.id,
          unlockedAt: new Date().toISOString(),
        };
        nextEntries.push(entry);
        newUnlocks.push(def);
      }
    }

    if (newUnlocks.length > 0) {
      setUnlocked(nextEntries);
      persist(nextEntries);
      setNewlyUnlocked(newUnlocks[0]);
      newUnlocks.forEach((d) => {
        onXpEarn?.(d.xpReward);
        onConfetti?.('#F59E0B');
      });
    }
  }, [habits, level, ready, onXpEarn, onConfetti, persist, unlocked]);

  const achievementDefs = ACHIEVEMENTS;

  return (
    <AchievementsContext.Provider
      value={{
        unlocked,
        achievementDefs,
        totalUnlocked: unlocked.length,
        totalCount: ACHIEVEMENTS.length,
        newlyUnlocked,
        dismissNewlyUnlocked,
      }}
    >
      {children}
      <AchievementUnlockModal
        achievement={newlyUnlocked}
        onDismiss={dismissNewlyUnlocked}
      />
    </AchievementsContext.Provider>
  );
}

export function useAchievements() {
  const ctx = useContext(AchievementsContext);
  if (!ctx) throw new Error('useAchievements must be used within AchievementsProvider');
  return ctx;
}
