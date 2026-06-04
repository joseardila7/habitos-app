export interface DailyBreakdown {
  date: string;
  label: string;
  count: number;
}

export interface HabitStat {
  name: string;
  icon: string;
  count: number;
  color: string;
}

export interface DayStat {
  day: string;
  count: number;
}

export interface WeekStats {
  totalCompletions: number;
  successRate: number;
  activeDays: number;
  perfectDays: number;
  currentStreak: number;
  maxStreak: number;
  xpEarned: number;
  goalsAdvanced: number;
  goalsCompleted: number;
  challengesCompleted: number;
  mostConsistentHabit: HabitStat | null;
  mostForgottenHabit: HabitStat | null;
  bestDay: DayStat | null;
  worstDay: DayStat | null;
  dailyBreakdown: DailyBreakdown[];
}

export interface MonthStats {
  totalCompletions: number;
  activeDays: number;
  perfectDays: number;
  xpEarned: number;
  achievementsUnlocked: number;
  challengesCompleted: number;
  goalsCompleted: number;
  completionTrend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  dailyAverage: number;
  consistencyPercentage: number;
  mostConsistentHabit: HabitStat | null;
  bestDayOfWeek: DayStat | null;
  weeklyBreakdown: { week: string; count: number }[];
}

export interface Insight {
  type: 'positive' | 'neutral' | 'achievement' | 'tip';
  icon: string;
  message: string;
}

export interface WeeklyReview {
  id: string;
  type: 'weekly';
  year: number;
  weekNumber: number;
  startDate: string;
  endDate: string;
  stats: WeekStats;
  insights: Insight[];
  createdAt: string;
}

export interface MonthlyReview {
  id: string;
  type: 'monthly';
  year: number;
  month: number;
  monthLabel: string;
  stats: MonthStats;
  insights: Insight[];
  createdAt: string;
}

export type Review = WeeklyReview | MonthlyReview;

export type ReviewPeriod = 'weekly' | 'monthly';
