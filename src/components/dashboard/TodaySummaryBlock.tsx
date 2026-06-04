import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DashboardBlock } from '@/components/dashboard/DashboardBlock';
import { useHabits } from '@/contexts/HabitsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatDateKey } from '@/utils/stats';

const TODAY_KEY = formatDateKey(new Date());

export function TodaySummaryBlock({ index }: { index: number }) {
  const { colors } = useAppTheme();
  const { todayPending, todayCompleted, habits, level } = useHabits();

  const total = todayPending.length + todayCompleted.length;
  const completed = todayCompleted.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const todayXP = useMemo(() => {
    const todayKey = TODAY_KEY;
    return habits.reduce((sum, h) => {
      if (h.completedDates.includes(todayKey)) {
        return sum + (h.xpEarned?.[todayKey] || 10);
      }
      return sum;
    }, 0);
  }, [habits]);

  const empty = total === 0;

  return (
    <DashboardBlock
      title="Resumen del día"
      icon="📊"
      index={index}
      empty={empty}
      emptyMessage="Hoy no tienes hábitos programados. ¡Añade algunos desde Planificación!"
    >
      <View style={styles.grid}>
        <View style={[styles.statBox, { backgroundColor: colors.primary + '10' }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>{completed}<Text style={[styles.statMuted, { color: colors.textMuted }]}>/{total}</Text></Text>
          <Text style={[styles.statLabel, { color: colors.primary }]}>Completados</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.success + '10' }]}>
          <Text style={[styles.statValue, { color: colors.success }]}>{pct}%</Text>
          <Text style={[styles.statLabel, { color: colors.success }]}>Progreso</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.warning + '10' }]}>
          <Text style={[styles.statValue, { color: colors.warning }]}>+{todayXP}</Text>
          <Text style={[styles.statLabel, { color: colors.warning }]}>XP hoy</Text>
        </View>
      </View>
      <View style={[styles.barTrack, { backgroundColor: colors.borderLight }]}>
        <View style={[styles.barFill, { backgroundColor: colors.primary, width: `${pct}%` }]} />
      </View>
      <View style={styles.row}>
        <Text style={[styles.pendingText, { color: colors.textSecondary }]}>
          {todayPending.length > 0
            ? `${todayPending.length} pendiente${todayPending.length !== 1 ? 's' : ''}`
            : completed > 0
              ? '🎉 ¡Todo completado!'
              : 'Sin hábitos para hoy'}
        </Text>
        <View style={[styles.levelBadge, { backgroundColor: colors.primary + '12' }]}>
          <Text style={[styles.levelText, { color: colors.primary }]}>Nv. {level}</Text>
        </View>
      </View>
    </DashboardBlock>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statBox: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  statValue: { fontSize: 20, fontWeight: '800' },
  statMuted: { fontSize: 14, fontWeight: '600' },
  statLabel: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  barTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 10,
  },
  barFill: { height: '100%', borderRadius: 3 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pendingText: { fontSize: 12, fontWeight: '600' },
  levelBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  levelText: { fontSize: 11, fontWeight: '800' },
});
