export type HabitCategory = string;

export type GoalType = 'completar' | 'contador' | 'minutos' | 'reps';

export type Frequency = 'daily' | 'weekdays' | 'weekends' | 'custom';

export type HabitStatus = 'active' | 'paused' | 'archived' | 'deleted';

export interface ReminderConfig {
  enabled: boolean;
  time: string;
  notificationId?: string;
  notificationIds?: string[];
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: HabitCategory;
  goalType: GoalType;
  dailyGoal: string;
  streak: number;
  completedToday: boolean;
  completedDates: string[];
  xpEarned?: Record<string, number>;
  createdAt: string;
  time?: string;
  daysOfWeek: number[];
  frequency: Frequency;
  reminder: ReminderConfig;
  status: HabitStatus;
  pausedAt?: string;
  archivedAt?: string;
  deletedAt?: string;
  favorite?: boolean;
  tags?: string[];
}

export const CATEGORIES: string[] = [];

export const CATEGORY_COLORS: Record<string, string> = {};

export const CATEGORY_ICONS: Record<string, string> = {};

// JS .getDay() order (0=Dom, 1=Lun, ..., 6=Sáb) — for daysOfWeek storage
export const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const WEEKDAYS_FULL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// Monday-first display order (0=Lun, ..., 6=Dom) — for UI
export const WEEKDAYS_SHORT_DISPLAY = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export const WEEKDAYS_FULL_DISPLAY = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const DAYS_SHORT_DISPLAY = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
export const DAYS_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
export const DISPLAY_ORDER: readonly number[] = [1, 2, 3, 4, 5, 6, 0];

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  daily: 'Todos los días',
  weekdays: 'Entre semana',
  weekends: 'Fin de semana',
  custom: 'Personalizado',
};
