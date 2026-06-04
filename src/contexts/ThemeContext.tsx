import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { createTheme, AppTheme, ThemeColors } from '@/theme/theme';
import { settingsRepository } from '@/repositories/settingsRepository';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: AppTheme;
  colors: ThemeColors;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    settingsRepository.getThemeMode().then((mode) => {
      if (mode !== 'system') setThemeModeState(mode);
      setLoaded(true);
    });
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    settingsRepository.saveThemeMode(mode);
  }, []);

  const resolvedDark =
    themeMode === 'system'
      ? systemScheme === 'dark'
      : themeMode === 'dark';

  const theme = createTheme(resolvedDark);

  if (!loaded) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ theme, colors: theme.colors, themeMode, setThemeMode, isDark: resolvedDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeContext must be used within ThemeProvider');
  return ctx;
}
