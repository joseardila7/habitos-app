import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { Goal, GOAL_METRIC_LABELS } from '@/types/goal';

interface GoalCardProps {
  goal: Goal;
  onPress: (goal: Goal) => void;
  compact?: boolean;
}

export function GoalCard({ goal, onPress, compact }: GoalCardProps) {
  const { colors } = useAppTheme();
  const target = goal.target;
  const current = Math.min(goal.progress, target);
  const percent = target > 0 ? (current / target) * 100 : 0;
  const isCompleted = !!goal.completedAt;

  const progressColor = isCompleted ? colors.success : goal.color;

  return (
    <Pressable
      onPress={() => onPress(goal)}
      style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.black }]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: goal.color + '18' }]}>
          <Text style={styles.icon}>{goal.icon}</Text>
        </View>
        <View style={styles.nameArea}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {goal.name}
          </Text>
          {!compact && goal.description && (
            <Text style={[styles.desc, { color: colors.textSecondary }]} numberOfLines={1}>
              {goal.description}
            </Text>
          )}
        </View>
        {isCompleted && (
          <View style={[styles.completedBadge, { backgroundColor: colors.success + '20' }]}>
            <Text style={styles.completedIcon}>✓</Text>
          </View>
        )}
      </View>

      <View style={styles.progressArea}>
        <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
          <View
            style={[
              styles.progressFill,
              { backgroundColor: progressColor, width: `${Math.min(percent, 100)}%` },
            ]}
          />
        </View>
        <View style={styles.progressMeta}>
          <Text style={[styles.percent, { color: progressColor }]}>
            {Math.round(percent)}%
          </Text>
          {!compact && (
            <Text style={[styles.ratio, { color: colors.textSecondary }]}>
              {current} / {target} {goal.unit || GOAL_METRIC_LABELS[goal.metric].toLowerCase()}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={[styles.typeBadge, { backgroundColor: goal.color + '12' }]}>
          <Text style={[styles.typeText, { color: goal.color }]}>
            {GOAL_METRIC_LABELS[goal.metric]}
          </Text>
        </View>
        {goal.linkedHabitIds.length > 0 && !compact && (
          <Text style={[styles.linkCount, { color: colors.textMuted }]}>
            {goal.linkedHabitIds.length} hábito{goal.linkedHabitIds.length !== 1 ? 's' : ''}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 22 },
  nameArea: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700' },
  desc: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  completedBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedIcon: { color: '#34D399', fontSize: 14, fontWeight: '800' },
  progressArea: { marginTop: 12 },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  percent: { fontSize: 16, fontWeight: '800' },
  ratio: { fontSize: 12, fontWeight: '600' },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  typeText: { fontSize: 11, fontWeight: '700' },
  linkCount: { fontSize: 11, fontWeight: '600' },
});
