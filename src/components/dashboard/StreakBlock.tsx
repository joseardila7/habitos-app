import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DashboardBlock } from '@/components/dashboard/DashboardBlock';
import { useHabits } from '@/contexts/HabitsContext';
import { useAppTheme } from '@/hooks/useAppTheme';

export function StreakBlock({ index }: { index: number }) {
  const { colors } = useAppTheme();
  const { habits } = useHabits();

  const maxStreak = useMemo(
    () => habits.reduce((max, h) => Math.max(max, h.streak), 0),
    [habits]
  );

  const hasData = habits.length > 0;

  return (
    <DashboardBlock
      title="Racha"
      icon="🔥"
      index={index}
      empty={!hasData}
      emptyMessage="Crea hábitos y completa varios días seguidos para ver tu racha aquí."
    >
      <View style={styles.streakRow}>
        <View style={styles.streakMain}>
          <Text style={[styles.streakNumber, { color: colors.streak }]}>{maxStreak}</Text>
          <Text style={[styles.streakUnit, { color: colors.textSecondary }]}>días</Text>
          <View style={[styles.streakBadge, { backgroundColor: colors.streak + '15' }]}>
            <Text style={[styles.streakBadgeText, { color: colors.streak }]}>Racha actual</Text>
          </View>
        </View>
        <View style={styles.streakSub}>
          <View style={styles.subItem}>
            <Text style={[styles.subValue, { color: colors.text }]}>
              {habits.length}
            </Text>
            <Text style={[styles.subLabel, { color: colors.textMuted }]}>
              Hábitos activos
            </Text>
          </View>
          <View style={[styles.subDivider, { backgroundColor: colors.borderLight }]} />
          <View style={styles.subItem}>
            <Text style={[styles.subValue, { color: colors.text }]}>
              {maxStreak}
            </Text>
            <Text style={[styles.subLabel, { color: colors.textMuted }]}>
              Mejor racha
            </Text>
          </View>
        </View>
      </View>
    </DashboardBlock>
  );
}

const styles = StyleSheet.create({
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  streakMain: {
    alignItems: 'center',
    gap: 2,
  },
  streakNumber: {
    fontSize: 48,
    fontWeight: '900',
    lineHeight: 52,
  },
  streakUnit: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  streakBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  streakBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  streakSub: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  subItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  subValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  subLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  subDivider: {
    width: 1,
    alignSelf: 'stretch',
  },
});
