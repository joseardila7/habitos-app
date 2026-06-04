import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/hooks/useAppTheme';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  level?: number;
  xpProgress?: number;
  action?: ReactNode;
}

export function AppHeader({ title, subtitle, level, xpProgress = 0, action }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12, backgroundColor: colors.background }]}>
      <View style={styles.titleRow}>
        <View style={styles.titleSection}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {subtitle && <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>}
        </View>
        <View style={styles.actions}>
          {action}
          {level !== undefined && (
            <View style={[styles.levelBadge, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
              <Text style={styles.levelNumber}>{level}</Text>
            </View>
          )}
        </View>
      </View>
      {level !== undefined && (
        <View style={styles.xpRow}>
          <View style={[styles.xpTrack, { backgroundColor: colors.borderLight }]}>
            <View style={[styles.xpFill, { backgroundColor: colors.primary, width: `${Math.min(xpProgress * 100, 100)}%` }]} />
          </View>
          <Text style={[styles.xpLabel, { color: colors.textMuted }]}>NIVEL {level}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  titleSection: { flex: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 1,
    fontWeight: '500',
  },
  levelBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  levelNumber: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  xpTrack: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 3,
  },
  xpLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
