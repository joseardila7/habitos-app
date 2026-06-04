import { Habit, WEEKDAYS_SHORT } from '@/types/habit';
import { formatDateKey } from '@/utils/stats';

export function getTodayDayIndex(): number {
  return new Date().getDay();
}

export function getTomorrowDayIndex(): number {
  return (new Date().getDay() + 1) % 7;
}

export function habitAppliesToday(habit: Habit): boolean {
  const today = getTodayDayIndex();
  return habit.daysOfWeek.includes(today);
}

export function habitAppliesOnDate(habit: Habit, dateKey: string): boolean {
  const d = new Date(dateKey);
  const dayIndex = d.getDay();
  return habit.daysOfWeek.includes(dayIndex);
}

export function getHabitDaysLabel(habit: Habit): string {
  if (habit.frequency === 'daily') return 'Todos los días';
  if (habit.frequency === 'weekdays') return 'Lun - Vie';
  if (habit.frequency === 'weekends') return 'Sáb - Dom';
  return habit.daysOfWeek
    .sort((a, b) => a - b)
    .map((d) => WEEKDAYS_SHORT[d])
    .join(', ');
}

export function getHabitTimeLabel(habit: Habit): string {
  if (!habit.time) return '';
  return habit.time;
}

export function isHabitScheduled(habit: Habit): boolean {
  return !!habit.time || habit.daysOfWeek.length < 7;
}

interface GroupedHabits {
  pending: Habit[];
  completed: Habit[];
  future: Habit[];
}

export function groupTodayHabits(habits: Habit[]): GroupedHabits {
  const pending: Habit[] = [];
  const completed: Habit[] = [];
  const future: Habit[] = [];

  for (const h of habits) {
    if (habitAppliesToday(h)) {
      if (h.completedToday) {
        completed.push(h);
      } else {
        pending.push(h);
      }
    } else {
      future.push(h);
    }
  }

  const byTime = (a: Habit, b: Habit) => {
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;
    return 0;
  };

  pending.sort(byTime);
  completed.sort(byTime);

  return { pending, completed, future };
}

export function getHabitsForDay(habits: Habit[], dayIndex: number): Habit[] {
  return habits.filter((h) => h.daysOfWeek.includes(dayIndex));
}

export function getTomorrowHabits(habits: Habit[]): Habit[] {
  return getHabitsForDay(habits, getTomorrowDayIndex());
}

export function getScheduledHabitsCount(habits: Habit[]): number {
  return habits.filter((h) => !!h.time).length;
}

export function getCompletedOnScheduleToday(habits: Habit[]): number {
  const todayKey = formatDateKey(new Date());
  return habits.filter(
    (h) => !!h.time && habitAppliesToday(h) && h.completedDates.includes(todayKey)
  ).length;
}
