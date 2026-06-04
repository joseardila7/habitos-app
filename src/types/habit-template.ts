import type { HabitCategory, GoalType, Frequency } from './habit';

export type { HabitCategory, GoalType, Frequency };

export interface HabitTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: HabitCategory;
  frequency: Frequency;
  daysOfWeek: number[];
  time?: string;
  goalType: GoalType;
  dailyGoal: string;
  isPredefined: boolean;
  isFavorite: boolean;
  usageCount: number;
  createdAt: string;
  lastUsedAt?: string;
}
