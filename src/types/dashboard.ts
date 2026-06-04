export const DASHBOARD_BLOCK_DEFS = [
  { id: 'today-summary', icon: '📊', label: 'Resumen del día', desc: 'Progreso de hoy, completados y XP' },
  { id: 'streak', icon: '🔥', label: 'Racha actual', desc: 'Racha actual, máxima y días activos' },
  { id: 'featured-goal', icon: '🎯', label: 'Objetivo destacado', desc: 'Objetivo con más progreso' },
  { id: 'active-challenge', icon: '⚡', label: 'Reto activo', desc: 'Desafío actual y progreso' },
  { id: 'recent-activity', icon: '📝', label: 'Actividad reciente', desc: 'Últimas acciones registradas' },
  { id: 'quick-stats', icon: '📈', label: 'Estadísticas rápidas', desc: 'Métricas generales resumidas' },
] as const;

export type DashboardBlockId = (typeof DASHBOARD_BLOCK_DEFS)[number]['id'];

export type DashboardConfig = DashboardBlockId[];

export const STORAGE_KEY = '@habitos/dashboard-config';

export const DEFAULT_DASHBOARD: DashboardConfig = [
  'today-summary',
  'active-challenge',
  'featured-goal',
  'recent-activity',
  'streak',
  'quick-stats',
];
