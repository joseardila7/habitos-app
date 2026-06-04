import { useThemeContext } from '@/contexts/ThemeContext';

export function useAppTheme() {
  const { theme } = useThemeContext();
  return theme;
}
