export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  success: string;
  warning: string;
  error: string;
  info: string;

  background: string;
  surface: string;
  surfaceElevated: string;
  input: string;

  text: string;
  textSecondary: string;
  textMuted: string;

  border: string;
  borderLight: string;

  overlay: string;
  white: string;
  black: string;

  streak: string;
  streakActive: string;
}

export interface Theme {
  dark: boolean;
  colors: ThemeColors;
  spacing: {
    xs: number; sm: number; md: number; lg: number; xl: number;
  };
  radius: {
    sm: number; md: number; lg: number; xl: number; full: number;
  };
}

export const lightColors: ThemeColors = {
  primary: '#7C5CFC',
  primaryLight: '#A78BFA',
  primaryDark: '#5B3DCC',
  success: '#34D399',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#60A5FA',

  background: '#F5F5FA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  input: '#F7F7FC',

  text: '#1F1F2E',
  textSecondary: '#8E8EA0',
  textMuted: '#B0B0C0',

  border: '#E8E8F0',
  borderLight: '#F0F0F5',

  overlay: 'rgba(0,0,0,0.45)',
  white: '#FFFFFF',
  black: '#000000',

  streak: '#FF6B6B',
  streakActive: '#FF8A8A',
};

export const darkColors: ThemeColors = {
  primary: '#A78BFA',
  primaryLight: '#C4B5FD',
  primaryDark: '#7C5CFC',
  success: '#4ADE80',
  warning: '#FBBF24',
  error: '#F87171',
  info: '#60A5FA',

  background: '#13131F',
  surface: '#1E1E2E',
  surfaceElevated: '#282838',
  input: '#282838',

  text: '#F0F0F8',
  textSecondary: '#A0A0B8',
  textMuted: '#6B6B82',

  border: '#2E2E42',
  borderLight: '#252538',

  overlay: 'rgba(0,0,0,0.65)',
  white: '#FFFFFF',
  black: '#000000',

  streak: '#FF6B6B',
  streakActive: '#FF8A8A',
};

export const spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32,
};

export const radius = {
  sm: 6, md: 10, lg: 14, xl: 20, full: 999,
};

export function createTheme(dark: boolean): Theme {
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    spacing,
    radius,
  };
}

export type AppTheme = ReturnType<typeof createTheme>;
