import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DashboardBlock } from '@/components/dashboard/DashboardBlock';
import { useHabits } from '@/contexts/HabitsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { countActiveDays, countPerfectDays, countTotalCompletions } from '@/utils/stats';

export function QuickStatsBlock({ index }: { index: number }) {
  const { colors } = useAppTheme();
  const { habits, totalXp } = useHabits();

  const stats = useMemo(() => {
    const totalTotal = countTotalCompletions(habits);
    const active = countActiveDays(habits);
    const perfect = countPerfectDays(habits);
    return { totalCompletions: totalTotal, activeDays: active, perfectDays: perfect };
  }, [habits]);

  const hasData = habits.length > 0;

  return (
    <DashboardBlock
      title="Estadísticas rápidas"
      icon="📈"
      index={index}
      empty={!hasData}
      emptyMessage="Completa hábitos para ver tus estadísticas generales aquí."
    >
      <View style={styles.grid}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{stats.totalCompletions}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Completados</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.borderLight }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{stats.activeDays}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Días activos</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.borderLight }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.success }]}>{stats.perfectDays}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Días perfectos</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.borderLight }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.warning }]}>+{totalXp}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>XP total</Text>
        </View>
      </View>
    </DashboardBlock>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 32,
  },
});
