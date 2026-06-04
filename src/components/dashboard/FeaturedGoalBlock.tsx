import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DashboardBlock } from '@/components/dashboard/DashboardBlock';
import { useGoals } from '@/contexts/GoalsContext';
import { useAppTheme } from '@/hooks/useAppTheme';

export function FeaturedGoalBlock({ index, onPress }: { index: number; onPress?: () => void }) {
  const { colors } = useAppTheme();
  const { activeGoals, getGoalProgress } = useGoals();

  const featured = useMemo(() => {
    if (activeGoals.length === 0) return null;
    return activeGoals
      .map((g) => ({ goal: g, progress: getGoalProgress(g) }))
      .sort((a, b) => b.progress.percent - a.progress.percent)[0];
  }, [activeGoals, getGoalProgress]);

  return (
    <DashboardBlock
      title="Objetivo destacado"
      icon="🎯"
      index={index}
      empty={!featured}
      emptyMessage="Crea un objetivo en la sección Objetivos para verlo destacado aquí."
    >
      {featured && (
        <Pressable onPress={onPress} style={({ pressed }) => [styles.goalCard, pressed && { opacity: 0.7 }]}>
          <View style={styles.goalRow}>
            <View style={[styles.goalIconBox, { backgroundColor: featured.goal.color + '15' }]}>
              <Text style={styles.goalIcon}>{featured.goal.icon}</Text>
            </View>
            <View style={styles.goalInfo}>
              <Text style={[styles.goalName, { color: colors.text }]} numberOfLines={1}>
                {featured.goal.name}
              </Text>
              <Text style={[styles.goalProgress, { color: colors.textSecondary }]}>
                {featured.progress.current} / {featured.progress.target}
              </Text>
            </View>
            <Text style={[styles.goalPct, { color: colors.primary }]}>
              {Math.round(featured.progress.percent)}%
            </Text>
          </View>
          <View style={[styles.barTrack, { backgroundColor: colors.borderLight }]}>
            <View
              style={[
                styles.barFill,
                {
                  backgroundColor: featured.goal.color,
                  width: `${Math.min(featured.progress.percent, 100)}%`,
                },
              ]}
            />
          </View>
        </Pressable>
      )}
    </DashboardBlock>
  );
}

const styles = StyleSheet.create({
  goalCard: {
    gap: 10,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  goalIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalIcon: { fontSize: 20 },
  goalInfo: {
    flex: 1,
    gap: 2,
  },
  goalName: {
    fontSize: 15,
    fontWeight: '700',
  },
  goalProgress: {
    fontSize: 12,
    fontWeight: '600',
  },
  goalPct: {
    fontSize: 16,
    fontWeight: '800',
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
});
