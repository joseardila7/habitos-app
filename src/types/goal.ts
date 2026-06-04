export type GoalMetric = 'contador' | 'tiempo' | 'cantidad' | 'dinero' | 'personalizado';

export const GOAL_METRIC_LABELS: Record<GoalMetric, string> = {
  contador: 'Contador',
  tiempo: 'Tiempo',
  cantidad: 'Cantidad',
  dinero: 'Dinero',
  personalizado: 'Personalizado',
};

export const GOAL_METRIC_UNITS: Record<GoalMetric, string> = {
  contador: 'veces',
  tiempo: 'minutos',
  cantidad: 'unidades',
  dinero: '€',
  personalizado: '',
};

export const GOAL_EMOJIS = [
  '🎯', '🏆', '⭐', '💎', '👑', '🚀', '🔥', '💪',
  '📚', '🧘', '💧', '💰', '🎨', '🌱', '🏃', '✍️',
  '🎵', '🧠', '🌈', '🍎', '💤', '📝', '🧭', '🎸',
];

export interface GoalHistoryEntry {
  date: string;
  value: number;
}

export interface Goal {
  id: string;
  name: string;
  description: string;
  metric: GoalMetric;
  target: number;
  unit: string;
  progress: number;
  color: string;
  icon: string;
  linkedHabitIds: string[];
  createdAt: string;
  completedAt: string | null;
  history: GoalHistoryEntry[];
}
