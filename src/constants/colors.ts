export const habitColors = {
  primary: '#7C5CFC',
  primaryLight: '#A78BFA',
  primaryDark: '#5B3DCC',
  secondary: '#FF6B6B',
  success: '#34D399',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#60A5FA',

  background: '#F5F5FA',
  card: '#FFFFFF',
  cardBorder: '#E8E8F0',

  text: '#1F1F2E',
  textSecondary: '#8E8EA0',
  textTertiary: '#B0B0C0',

  white: '#FFFFFF',
  black: '#000000',

  streak: '#FF6B6B',
  streakActive: '#FF8A8A',
} as const;

export const darkHabitColors = {
  primary: '#A78BFA',
  primaryLight: '#C4B5FD',
  primaryDark: '#7C5CFC',
  secondary: '#FF6B6B',
  success: '#34D399',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#60A5FA',

  background: '#12121A',
  card: '#1E1E2D',
  cardBorder: '#2A2A3E',

  text: '#EDEDF5',
  textSecondary: '#9E9EB0',
  textTertiary: '#6E6E80',

  white: '#FFFFFF',
  black: '#000000',

  streak: '#FF6B6B',
  streakActive: '#FF8A8A',
} as const;

export type HabitColorKey = keyof typeof habitColors;
