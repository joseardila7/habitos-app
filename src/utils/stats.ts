import { Habit, WEEKDAYS_SHORT_DISPLAY } from '@/types/habit';
import { formatDateKey, getTodayKey, getWeekDateKeys, getThisMonthDateKeys } from '@/utils/date';
export { formatDateKey, getTodayKey, getWeekDateKeys, getThisMonthDateKeys };

export function getCompletedCountForDate(habits: Habit[], dateKey: string): number {
  return habits.filter((h) => h.completedDates.includes(dateKey)).length;
}

export function countCompletedToday(habits: Habit[]): number {
  return getCompletedCountForDate(habits, getTodayKey());
}

export function countCompletedThisWeek(habits: Habit[]): number {
  return getWeekDateKeys().reduce(
    (sum, key) => sum + getCompletedCountForDate(habits, key),
    0
  );
}

export function countCompletedThisMonth(habits: Habit[]): number {
  return getThisMonthDateKeys().reduce(
    (sum, key) => sum + getCompletedCountForDate(habits, key),
    0
  );
}

export function countTotalCompletions(habits: Habit[]): number {
  return habits.reduce((sum, h) => sum + h.completedDates.length, 0);
}

export function countActiveDays(habits: Habit[]): number {
  const dates = new Set<string>();
  habits.forEach((h) => h.completedDates.forEach((d) => dates.add(d)));
  return dates.size;
}

export function countPerfectDays(habits: Habit[]): number {
  if (habits.length === 0) return 0;
  const dateBuckets = new Map<string, number>();
  habits.forEach((h) =>
    h.completedDates.forEach((d) => {
      dateBuckets.set(d, (dateBuckets.get(d) ?? 0) + 1);
    })
  );
  let perfect = 0;
  for (const count of dateBuckets.values()) {
    if (count >= habits.length) perfect++;
  }
  return perfect;
}

export function getCurrentStreak(habits: Habit[]): number {
  const allDates = new Set<string>();
  habits.forEach((h) => h.completedDates.forEach((d) => allDates.add(d)));
  const sorted = [...allDates].sort().reverse();
  if (sorted.length === 0) return 0;

  const today = getTodayKey();
  const yesterday = formatDateKey(new Date(new Date().setDate(new Date().getDate() - 1)));

  const latest = sorted[0];
  if (latest !== today && latest !== yesterday) return 0;

  let streak = 1;
  let prev = latest;
  for (let i = 1; i < sorted.length; i++) {
    const expected = formatDateKey(new Date(new Date(prev).setDate(new Date(prev).getDate() - 1)));
    if (sorted[i] === expected) {
      streak++;
      prev = expected;
    } else {
      break;
    }
  }
  return streak;
}

export function getMaxStreak(habits: Habit[]): number {
  const allDates = new Set<string>();
  habits.forEach((h) => h.completedDates.forEach((d) => allDates.add(d)));
  const sorted = [...allDates].sort();
  if (sorted.length === 0) return 0;

  let maxStreak = 1;
  let currentStreak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prevDate = sorted[i - 1];
    const expected = formatDateKey(new Date(new Date(prevDate).setDate(new Date(prevDate).getDate() + 1)));
    if (sorted[i] === expected) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }
  return maxStreak;
}

export function getBestDay(habits: Habit[]): { date: string; count: number } | null {
  const dateBuckets = new Map<string, number>();
  habits.forEach((h) =>
    h.completedDates.forEach((d) => {
      dateBuckets.set(d, (dateBuckets.get(d) ?? 0) + 1);
    })
  );
  let best: { date: string; count: number } | null = null;
  for (const [date, count] of dateBuckets) {
    if (!best || count > best.count) {
      best = { date, count };
    }
  }
  return best;
}

export function getDailyAverage(habits: Habit[]): number {
  const active = countActiveDays(habits);
  const total = countTotalCompletions(habits);
  if (active === 0) return 0;
  return +(total / active).toFixed(1);
}

export function getConsistencyPercentage(habits: Habit[]): number {
  const total = countTotalCompletions(habits);
  if (total === 0) return 0;
  const totalHabits = habits.length;
  if (totalHabits === 0) return 0;
  const today = new Date();
  const firstDate = new Date(
    Math.min(
      ...habits.map((h) => new Date(h.createdAt).getTime())
    )
  );
  const daysSinceStart = Math.max(
    1,
    Math.floor((today.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
  );
  const maxPossible = daysSinceStart * totalHabits;
  return Math.min(100, +((total / maxPossible) * 100).toFixed(1));
}

export function getCategoryStats(habits: Habit[]) {
  const catCounts = new Map<string, { total: number; completed: number }>();
  const todayKey = getTodayKey();

  habits.forEach((h) => {
    const existing = catCounts.get(h.category) ?? { total: 0, completed: 0 };
    existing.total++;
    if (h.completedDates.includes(todayKey)) existing.completed++;
    catCounts.set(h.category, existing);
  });

  const entries = [...catCounts.entries()].map(([category, stats]) => ({
    category,
    ...stats,
    percentage: stats.total > 0 ? +((stats.completed / stats.total) * 100).toFixed(1) : 0,
  }));

  entries.sort((a, b) => b.completed - a.completed);

  return entries;
}

export function getDailyStatsForWeek(habits: Habit[]): { day: string; completed: number }[] {
  const weekKeys = getWeekDateKeys();
  const dayNames = WEEKDAYS_SHORT_DISPLAY;
  return weekKeys.map((key, i) => ({
    day: dayNames[i],
    completed: getCompletedCountForDate(habits, key),
  }));
}

export function getDailyStatsForMonth(habits: Habit[]): { day: number; level: number }[] {
  const monthKeys = getThisMonthDateKeys();
  const total = habits.length;
  return monthKeys.map((key) => {
    const completed = getCompletedCountForDate(habits, key);
    const level =
      total === 0 || completed === 0
        ? 0
        : completed >= total
          ? 4
          : completed >= total * 0.67
            ? 3
            : completed >= total * 0.34
              ? 2
              : 1;
    return { day: parseInt(key.split('-')[2], 10), level };
  });
}

export const MONTHLY_LEVEL_COLORS = [
  'transparent',
  '#EDE9FE',
  '#C4B5FD',
  '#A78BFA',
  '#7C5CFC',
];
