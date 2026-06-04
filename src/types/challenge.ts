import { Habit } from './habit';

export type ChallengeType = 'daily' | 'weekly' | 'monthly' | 'streak' | 'milestone';

export type ChallengeDifficulty = 'fácil' | 'medio' | 'difícil' | 'épico';

export type ChallengeStatus = 'active' | 'completed';

export const DIFFICULTY_COLORS: Record<ChallengeDifficulty, string> = {
  fácil: '#34D399',
  medio: '#F59E0B',
  difícil: '#FF6B6B',
  épico: '#A78BFA',
};

export const DIFFICULTY_ORDER: Record<ChallengeDifficulty, number> = {
  fácil: 0,
  medio: 1,
  difícil: 2,
  épico: 3,
};

export const TYPE_ICONS: Record<ChallengeType, string> = {
  daily: '🔄',
  weekly: '📅',
  monthly: '📆',
  streak: '🔥',
  milestone: '🏆',
};

export const TYPE_LABELS: Record<ChallengeType, string> = {
  daily: 'Diario',
  weekly: 'Semanal',
  monthly: 'Mensual',
  streak: 'Racha',
  milestone: 'Hito',
};

export interface ChallengeDef {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  icon: string;
  type: ChallengeType;
  difficulty: ChallengeDifficulty;
  target: number;
  targetLabel: string;
  xpReward: number;
  tips: string[];
  check: (ctx: ChallengeContext) => boolean;
  progress: (ctx: ChallengeContext) => { current: number; target: number };
  getDeadline?: () => string;
}

export interface ChallengeInstance {
  challengeId: string;
  status: ChallengeStatus;
  completedAt?: string;
  period: string;
}

export interface ChallengeContext {
  habits: Habit[];
  todayCompleted: number;
  weekCompleted: number;
  monthCompleted: number;
  currentStreak: number;
  maxStreak: number;
  perfectDays: number;
  activeDays: number;
  totalCompletions: number;
  weekActiveDays: number;
  monthActiveDays: number;
  scheduledCount: number;
  scheduleAdherence: number;
}
