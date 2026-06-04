import { Habit, WEEKDAYS_SHORT_DISPLAY } from '@/types/habit';
import { Goal } from '@/types/goal';
import { UnlockedEntry } from '@/types/achievement';
import { ChallengeInstance } from '@/types/challenge';
import {
  WeeklyReview,
  MonthlyReview,
  WeekStats,
  MonthStats,
  Insight,
  DailyBreakdown,
} from '@/types/review';

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekMonday(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getWeekDates(monday: Date): Date[] {
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function getWeekDateKeys(monday: Date): string[] {
  return getWeekDates(monday).map(formatDateKey);
}

export function getISOWeekNumber(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(
    ((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
  );
}

export function getMonthDateKeys(year: number, month: number): string[] {
  const totalDays = new Date(year, month, 0).getDate();
  const keys: string[] = [];
  for (let d = 1; d <= totalDays; d++) {
    keys.push(`${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  return keys;
}

export function getMonthLabel(month: number): string {
  const names = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];
  return names[month - 1] || '';
}

function getWeekdayLabel(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDay();
  return WEEKDAYS_SHORT_DISPLAY[day === 0 ? 6 : day - 1];
}

export function generateWeeklyReview(
  monday: Date,
  habits: Habit[],
  goals: Goal[],
  challengeInstances: ChallengeInstance[],
  achievementEntries: UnlockedEntry[]
): WeeklyReview {
  const weekDates = getWeekDates(monday);
  const weekKeys = getWeekDateKeys(monday);
  const startDate = formatDateKey(monday);
  const endDate = formatDateKey(weekDates[6]);
  const weekNumber = getISOWeekNumber(monday);
  const year = monday.getFullYear();

  const dailyBreakdown: DailyBreakdown[] = weekKeys.map((key, i) => ({
    date: key,
    label: WEEKDAYS_SHORT_DISPLAY[i],
    count: habits.filter((h) => h.completedDates.includes(key)).length,
  }));

  const totalCompletions = dailyBreakdown.reduce((s, d) => s + d.count, 0);
  const activeDays = dailyBreakdown.filter((d) => d.count > 0).length;
  const allHabitsCount = habits.length;
  const perfectDays = dailyBreakdown.filter((d) => d.count >= allHabitsCount && allHabitsCount > 0).length;
  const successRate = allHabitsCount > 0
    ? Math.round((totalCompletions / (allHabitsCount * 7)) * 100)
    : 0;

  const currentStreak = calcStreakAtDate(habits, weekDates[6]);

  const maxStreakAll = calcMaxStreak(habits);

  const xpEarned = totalCompletions * 12;

  const goalsAdvanced = goals.filter((g) =>
    !g.completedAt && g.history.some((h) => weekKeys.includes(h.date))
  ).length;
  const goalsCompleted = goals.filter((g) =>
    g.completedAt && weekKeys.some((key) => {
      const completedDate = g.completedAt ? g.completedAt.split('T')[0] : '';
      return completedDate === key;
    })
  ).length;

  const challengesCompleted = challengeInstances.filter((ci) =>
    ci.completedAt && weekKeys.includes(ci.completedAt.split('T')[0])
  ).length;

  const habitCounts = habits.map((h) => ({
    name: h.name,
    icon: h.icon,
    color: h.color,
    count: weekKeys.filter((key) => h.completedDates.includes(key)).length,
  }));
  const sortedHabits = [...habitCounts].sort((a, b) => b.count - a.count);
  const mostConsistent = sortedHabits.length > 0 && sortedHabits[0].count > 0
    ? { name: sortedHabits[0].name, icon: sortedHabits[0].icon, count: sortedHabits[0].count, color: sortedHabits[0].color }
    : null;
  const leastConsistent = sortedHabits.length > 0
    ? { name: sortedHabits[sortedHabits.length - 1].name, icon: sortedHabits[sortedHabits.length - 1].icon, count: sortedHabits[sortedHabits.length - 1].count, color: sortedHabits[sortedHabits.length - 1].color }
    : null;

  const dayCounts: Record<string, number> = {};
  for (const day of dailyBreakdown) {
    const label = day.label;
    dayCounts[label] = (dayCounts[label] || 0) + day.count;
  }
  let bestDay: { day: string; count: number } | null = null;
  let worstDay: { day: string; count: number } | null = null;
  for (const [day, count] of Object.entries(dayCounts)) {
    if (!bestDay || count > bestDay.count) bestDay = { day, count };
    if (!worstDay || count < worstDay.count) worstDay = { day, count };
  }

  const stats: WeekStats = {
    totalCompletions,
    successRate: Math.min(successRate, 100),
    activeDays,
    perfectDays,
    currentStreak,
    maxStreak: maxStreakAll,
    xpEarned,
    goalsAdvanced,
    goalsCompleted,
    challengesCompleted,
    mostConsistentHabit: mostConsistent,
    mostForgottenHabit: leastConsistent && mostConsistent && leastConsistent.count < mostConsistent.count ? leastConsistent : null,
    bestDay,
    worstDay,
    dailyBreakdown,
  };

  const insights = generateWeekInsights(stats, habits);

  return {
    id: `weekly-${year}-${weekNumber}`,
    type: 'weekly',
    year,
    weekNumber,
    startDate,
    endDate,
    stats,
    insights,
    createdAt: new Date().toISOString(),
  };
}

export function generateMonthlyReview(
  year: number,
  month: number,
  habits: Habit[],
  goals: Goal[],
  challengeInstances: ChallengeInstance[],
  achievementEntries: UnlockedEntry[],
  previousMonthCompletions?: number
): MonthlyReview {
  const monthKeys = getMonthDateKeys(year, month);
  const monthLabel = getMonthLabel(month);

  const dailyBreakdown: { date: string; count: number; dayLabel: string }[] = monthKeys.map((key) => ({
    date: key,
    count: habits.filter((h) => h.completedDates.includes(key)).length,
    dayLabel: getWeekdayLabel(key),
  }));

  const totalCompletions = dailyBreakdown.reduce((s, d) => s + d.count, 0);
  const activeDays = dailyBreakdown.filter((d) => d.count > 0).length;
  const allHabitsCount = habits.length;
  const perfectDays = dailyBreakdown.filter((d) => d.count >= allHabitsCount && allHabitsCount > 0).length;
  const xpEarned = totalCompletions * 12;
  const dailyAverage = activeDays > 0 ? +(totalCompletions / activeDays).toFixed(1) : 0;
  const consistencyPercentage = allHabitsCount > 0 && monthKeys.length > 0
    ? Math.round((totalCompletions / (allHabitsCount * monthKeys.length)) * 100)
    : 0;

  const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
  const monthEnd = `${year}-${String(month).padStart(2, '0')}-${String(monthKeys.length).padStart(2, '0')}`;
  const achievementsUnlocked = achievementEntries.filter((e) => {
    const d = e.unlockedAt.split('T')[0];
    return d >= monthStart && d <= monthEnd;
  }).length;
  const challengesCompleted = challengeInstances.filter((ci) =>
    ci.completedAt && ci.completedAt.split('T')[0] >= monthStart && ci.completedAt.split('T')[0] <= monthEnd
  ).length;
  const goalsCompleted = goals.filter((g) =>
    g.completedAt && g.completedAt.split('T')[0] >= monthStart && g.completedAt.split('T')[0] <= monthEnd
  ).length;

  const habitCounts = habits.map((h) => ({
    name: h.name,
    icon: h.icon,
    color: h.color,
    count: monthKeys.filter((key) => h.completedDates.includes(key)).length,
  }));
  const sortedHabits = [...habitCounts].sort((a, b) => b.count - a.count);
  const mostConsistent = sortedHabits.length > 0 && sortedHabits[0].count > 0
    ? { name: sortedHabits[0].name, icon: sortedHabits[0].icon, count: sortedHabits[0].count, color: sortedHabits[0].color }
    : null;

  const dayOfWeekCounts: Record<string, { count: number; days: number }> = {};
  for (const entry of dailyBreakdown) {
    const d = new Date(entry.date);
    const dayIdx = d.getDay();
    const label = WEEKDAYS_SHORT_DISPLAY[dayIdx === 0 ? 6 : dayIdx - 1];
    if (!dayOfWeekCounts[label]) dayOfWeekCounts[label] = { count: 0, days: 0 };
    dayOfWeekCounts[label].count += entry.count;
    dayOfWeekCounts[label].days++;
  }
  let bestDayOfWeek: { day: string; count: number } | null = null;
  for (const [day, data] of Object.entries(dayOfWeekCounts)) {
    const avg = data.days > 0 ? Math.round(data.count / data.days) : 0;
    if (!bestDayOfWeek || avg > bestDayOfWeek.count) bestDayOfWeek = { day, count: avg };
  }

  const weekChunks: { week: string; count: number }[] = [];
  for (let i = 0; i < monthKeys.length; i += 7) {
    const chunkKeys = monthKeys.slice(i, i + 7);
    const count = chunkKeys.reduce((s, k) => s + (dailyBreakdown.find((d) => d.date === k)?.count ?? 0), 0);
    const weekStart = new Date(chunkKeys[0]);
    const wn = getISOWeekNumber(weekStart);
    weekChunks.push({ week: `Sem ${wn}`, count });
  }

  const trendPercentage = previousMonthCompletions && previousMonthCompletions > 0
    ? Math.round(((totalCompletions - previousMonthCompletions) / previousMonthCompletions) * 100)
    : 0;
  let completionTrend: 'up' | 'down' | 'stable' = 'stable';
  if (trendPercentage > 5) completionTrend = 'up';
  else if (trendPercentage < -5) completionTrend = 'down';

  const stats: MonthStats = {
    totalCompletions,
    activeDays,
    perfectDays,
    xpEarned,
    achievementsUnlocked,
    challengesCompleted,
    goalsCompleted,
    completionTrend,
    trendPercentage,
    dailyAverage,
    consistencyPercentage: Math.min(consistencyPercentage, 100),
    mostConsistentHabit: mostConsistent,
    bestDayOfWeek,
    weeklyBreakdown: weekChunks,
  };

  const insights = generateMonthInsights(stats, previousMonthCompletions);

  return {
    id: `monthly-${year}-${month}`,
    type: 'monthly',
    year,
    month,
    monthLabel,
    stats,
    insights,
    createdAt: new Date().toISOString(),
  };
}

function generateWeekInsights(stats: WeekStats, habits: Habit[]): Insight[] {
  const insights: Insight[] = [];

  if (stats.perfectDays > 0) {
    insights.push({
      type: 'positive',
      icon: '💯',
      message: stats.perfectDays === 1
        ? 'Has tenido 1 día perfecto esta semana.'
        : `Has tenido ${stats.perfectDays} días perfectos esta semana.`,
    });
  }

  if (stats.activeDays >= 5) {
    insights.push({
      type: 'positive',
      icon: '📅',
      message: `Has sido activo ${stats.activeDays} de 7 días. ¡Buena constancia!`,
    });
  } else if (stats.activeDays <= 2) {
    insights.push({
      type: 'neutral',
      icon: '💪',
      message: 'Esta semana ha sido tranquila. La próxima será mejor.',
    });
  }

  if (stats.mostConsistentHabit) {
    insights.push({
      type: 'positive',
      icon: stats.mostConsistentHabit.icon,
      message: `Tu hábito más constante: ${stats.mostConsistentHabit.name} (${stats.mostConsistentHabit.count} veces).`,
    });
  }

  if (stats.mostForgottenHabit && stats.mostConsistentHabit && stats.mostForgottenHabit.count < stats.mostConsistentHabit.count) {
    insights.push({
      type: 'tip',
      icon: '🎯',
      message: `Puedes mejorar con: ${stats.mostForgottenHabit.name}. ¡Intenta hacerlo más a menudo!`,
    });
  }

  if (stats.bestDay && stats.bestDay.count > 0) {
    insights.push({
      type: 'neutral',
      icon: '⭐',
      message: `Tu mejor día: ${stats.bestDay.day} (${stats.bestDay.count} completados).`,
    });
  }

  if (stats.goalsCompleted > 0) {
    insights.push({
      type: 'achievement',
      icon: '🏆',
      message: `Has completado ${stats.goalsCompleted} objetivo${stats.goalsCompleted > 1 ? 's' : ''}. ¡Enhorabuena!`,
    });
  }

  if (stats.challengesCompleted > 0) {
    insights.push({
      type: 'achievement',
      icon: '⚡',
      message: `Has superado ${stats.challengesCompleted} reto${stats.challengesCompleted > 1 ? 's' : ''}.`,
    });
  }

  if (stats.currentStreak >= 7) {
    insights.push({
      type: 'positive',
      icon: '🔥',
      message: `Llevas una racha de ${stats.currentStreak} días. ¡No la rompas!`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: 'neutral',
      icon: '🌱',
      message: 'Esta semana estás empezando. Cada pequeño paso cuenta.',
    });
  }

  return insights;
}

function generateMonthInsights(stats: MonthStats, prevCompletions?: number): Insight[] {
  const insights: Insight[] = [];

  if (stats.completionTrend === 'up') {
    insights.push({
      type: 'positive',
      icon: '📈',
      message: `Has mejorado un ${Math.abs(stats.trendPercentage)}% respecto al mes anterior.`,
    });
  } else if (stats.completionTrend === 'down') {
    insights.push({
      type: 'neutral',
      icon: '📉',
      message: `Este mes has bajado un ${Math.abs(stats.trendPercentage)}% respecto al anterior. ¡Ánimo!`,
    });
  }

  if (stats.perfectDays >= 10) {
    insights.push({
      type: 'positive',
      icon: '💫',
      message: `Has conseguido ${stats.perfectDays} días perfectos. ¡Impresionante!`,
    });
  } else if (stats.perfectDays >= 5) {
    insights.push({
      type: 'positive',
      icon: '✨',
      message: `Has tenido ${stats.perfectDays} días perfectos este mes.`,
    });
  } else if (stats.perfectDays > 0) {
    insights.push({
      type: 'neutral',
      icon: '🌱',
      message: `${stats.perfectDays} días perfectos este mes. ¡Sigue así!`,
    });
  }

  if (stats.activeDays >= 25) {
    insights.push({
      type: 'positive',
      icon: '🔥',
      message: `Has sido constante ${stats.activeDays} de ${stats.perfectDays + stats.activeDays} días. Increíble.`,
    });
  }

  if (stats.mostConsistentHabit) {
    insights.push({
      type: 'positive',
      icon: stats.mostConsistentHabit.icon,
      message: `Tu hábito más practicado: ${stats.mostConsistentHabit.name} (${stats.mostConsistentHabit.count} veces).`,
    });
  }

  if (stats.bestDayOfWeek && stats.bestDayOfWeek.count > 0) {
    insights.push({
      type: 'neutral',
      icon: '📊',
      message: `Los ${stats.bestDayOfWeek.day} han sido tus días más productivos.`,
    });
  }

  if (stats.goalsCompleted > 0) {
    insights.push({
      type: 'achievement',
      icon: '🏆',
      message: `Has completado ${stats.goalsCompleted} objetivo${stats.goalsCompleted > 1 ? 's' : ''} este mes.`,
    });
  }

  if (stats.achievementsUnlocked > 0) {
    insights.push({
      type: 'achievement',
      icon: '⭐',
      message: `Has desbloqueado ${stats.achievementsUnlocked} logro${stats.achievementsUnlocked > 1 ? 's' : ''}.`,
    });
  }

  if (stats.challengesCompleted > 0) {
    insights.push({
      type: 'achievement',
      icon: '⚡',
      message: `Has superado ${stats.challengesCompleted} reto${stats.challengesCompleted > 1 ? 's' : ''}.`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: 'neutral',
      icon: '🌱',
      message: 'Este es tu primer mes. ¡Grandes cosas están por venir!',
    });
  }

  return insights;
}

function calcStreakAtDate(habits: Habit[], date: Date): number {
  const allDates = new Set<string>();
  habits.forEach((h) => h.completedDates.forEach((d) => allDates.add(d)));
  const sorted = [...allDates].sort().reverse();
  if (sorted.length === 0) return 0;

  const targetKey = formatDateKey(date);
  const prevKey = formatDateKey(new Date(date.getTime() - 86400000));

  const latest = sorted[0];
  if (latest !== targetKey && latest !== prevKey) return 0;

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

function calcMaxStreak(habits: Habit[]): number {
  const allDates = new Set<string>();
  habits.forEach((h) => h.completedDates.forEach((d) => allDates.add(d)));
  const sorted = [...allDates].sort();
  if (sorted.length === 0) return 0;
  let maxStreak = 1;
  let currentStreak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prevDate = sorted[i - 1];
    const expected = formatDateKey(new Date(new Date(prevDate).getTime() + 86400000));
    if (sorted[i] === expected) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }
  return maxStreak;
}


