import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

const BASE_XP = 10;

interface DailyReviewCardProps {
  pendingCount: number;
  completedCount: number;
  totalScheduled: number;
  streakCount: number;
  onPress: () => void;
}

export function DailyReviewCard({
  pendingCount,
  completedCount,
  totalScheduled,
  streakCount,
  onPress,
}: DailyReviewCardProps) {
  const { colors } = useAppTheme();
  const percentage = totalScheduled > 0 ? Math.round((completedCount / totalScheduled) * 100) : 0;
  const estimatedXp = completedCount * BASE_XP;
  const allDone = totalScheduled > 0 && completedCount >= totalScheduled;
  const nothingDone = completedCount === 0;

  return (
    <Pressable onPress={onPress} style={[styles.container, { backgroundColor: colors.surface, shadowColor: colors.black }]}>
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <Text style={styles.icon}>📋</Text>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Resumen del día</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              {allDone
                ? '¡Todos completados! 🎉'
                : nothingDone
                  ? 'Aún sin completar'
                  : `${pendingCount} pendientes`}
            </Text>
          </View>
        </View>
        <View style={[styles.percentageCircle, { borderColor: allDone ? colors.success : colors.primary }]}>
          <Text style={[styles.percentageText, { color: allDone ? colors.success : colors.primary }]}>{percentage}%</Text>
        </View>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: allDone ? colors.success : colors.primary,
              width: `${percentage}%`,
            },
          ]}
        />
      </View>

      <View style={[styles.statsRow, { borderTopColor: colors.borderLight }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{completedCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Completados</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.borderLight }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{pendingCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Pendientes</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.borderLight }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary }]}>+{estimatedXp}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>XP hoy</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.borderLight }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.streak }]}>🔥{streakCount}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Racha</Text>
        </View>
      </View>

      <View style={[styles.tapHint, { backgroundColor: colors.primary + '0A' }]}>
        <Text style={[styles.tapHintText, { color: colors.primary }]}>Toca para ver detalle →</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  icon: { fontSize: 24 },
  title: { fontSize: 16, fontWeight: '800' },
  subtitle: { fontSize: 12, fontWeight: '500', marginTop: 1 },
  percentageCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentageText: { fontSize: 15, fontWeight: '800' },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 14,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600' },
  statDivider: { width: 1, height: 28 },
  tapHint: {
    marginTop: 12,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  tapHintText: { fontSize: 12, fontWeight: '600' },
});
