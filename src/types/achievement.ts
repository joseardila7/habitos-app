import { Habit } from './habit';

export type Rarity = 'común' | 'raro' | 'épico' | 'legendario';

export const RARITY_COLORS: Record<Rarity, string> = {
  común: '#8E8EA0',
  raro: '#60A5FA',
  épico: '#A78BFA',
  legendario: '#F59E0B',
};

export const RARITY_ORDER: Record<Rarity, number> = {
  común: 0,
  raro: 1,
  épico: 2,
  legendario: 3,
};

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: Rarity;
  xpReward: number;
  check: (ctx: AchievementContext) => boolean;
  progress?: (ctx: AchievementContext) => { current: number; target: number };
}

export interface AchievementContext {
  habits: Habit[];
  level: number;
  perfectDayCount: number;
  activeDayCount: number;
  totalCompletions: number;
}

export interface UnlockedEntry {
  achievementId: string;
  unlockedAt: string;
}
