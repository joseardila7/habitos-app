import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useAppTheme } from '@/hooks/useAppTheme';
import {
  ChallengeDef,
  ChallengeInstance,
  DIFFICULTY_COLORS,
  TYPE_ICONS,
  TYPE_LABELS,
} from '@/types/challenge';

interface ChallengeWithProgress extends ChallengeDef {
  instance: ChallengeInstance;
  progressValue: { current: number; target: number };
}

interface ChallengeCardProps {
  challenge: ChallengeWithProgress;
  onPress?: () => void;
  compact?: boolean;
}

function getDifficultyColor(difficulty: string): string {
  return DIFFICULTY_COLORS[difficulty as keyof typeof DIFFICULTY_COLORS] || '#8E8EA0';
}

export function ChallengeCard({ challenge, onPress, compact }: ChallengeCardProps) {
  const { colors } = useAppTheme();
  const { instance, progressValue, difficulty, type, name, icon, description, xpReward, targetLabel, getDeadline } = challenge;
  const isCompleted = instance.status === 'completed';
  const pct = progressValue.target > 0
    ? Math.min(Math.round((progressValue.current / progressValue.target) * 100), 100)
    : 0;
  const diffColor = getDifficultyColor(difficulty);

  const barWidth = useSharedValue(0);

  useEffect(() => {
    barWidth.value = withSpring(pct / 100, {
      stiffness: 50,
      damping: 16,
      mass: 0.6,
    });
  }, [pct, barWidth]);

  const animatedBar = useAnimatedStyle(() => ({
    width: `${Math.max(barWidth.value * 100, 2)}%`,
  }));

  if (compact) {
    return (
      <Pressable onPress={onPress} style={styles.compactContainer}>
        <Text style={styles.compactIcon}>{icon}</Text>
        <View style={styles.compactInfo}>
          <Text style={[styles.compactName, { color: colors.text }, isCompleted && { color: colors.success }]}>
            {name}
          </Text>
          {!isCompleted && (
            <Text style={[styles.compactType, { color: colors.textMuted }]}>
              {TYPE_ICONS[type]} {TYPE_LABELS[type]}
            </Text>
          )}
        </View>
        <View style={[styles.compactDiffDot, { backgroundColor: diffColor }]} />
        {isCompleted && <Text style={{ color: colors.success, fontSize: 16, fontWeight: '800' }}>✓</Text>}
      </Pressable>
    );
  }

  return (
    <Pressable onPress={onPress} style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.black }]}>
      <View style={styles.topRow}>
        <View style={[styles.diffBadge, { backgroundColor: diffColor + '18' }]}>
          <View style={[styles.diffDot, { backgroundColor: diffColor }]} />
          <Text style={[styles.diffText, { color: diffColor }]}>{difficulty}</Text>
        </View>
        <Text style={[styles.typeLabel, { color: colors.textMuted }]}>{TYPE_ICONS[type]} {TYPE_LABELS[type]}</Text>
      </View>

      <View style={styles.iconRow}>
        <View style={[styles.iconBox, { backgroundColor: diffColor + '12' }]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
        </View>
        {isCompleted && (
          <View style={[styles.completedBadge, { backgroundColor: colors.success }]}>
            <Text style={styles.completedBadgeText}>✓</Text>
          </View>
        )}
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { color: colors.text }]}>
            {progressValue.current} / {progressValue.target} {targetLabel}
          </Text>
          <Text style={[styles.progressPct, { color: colors.primary }]}>{pct}%</Text>
        </View>
        <View style={[styles.barTrack, { backgroundColor: colors.borderLight }]}>
          <Animated.View
            style={[
              styles.barFill,
              animatedBar,
              { backgroundColor: isCompleted ? colors.success : diffColor },
            ]}
          />
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={[styles.xpBadge, { backgroundColor: colors.primary + '15' }]}>
          <Text style={[styles.xpText, { color: colors.primary }]}>+{xpReward} XP</Text>
        </View>
        {getDeadline && !isCompleted && (
          <Text style={[styles.deadline, { color: colors.streak }]}>⏰ {getDeadline()}</Text>
        )}
        {isCompleted && instance.completedAt && (
          <Text style={[styles.completedDate, { color: colors.success }]}>
            ✓ {new Date(instance.completedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    marginHorizontal: 20,
    marginBottom: 14,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  diffBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  diffDot: { width: 6, height: 6, borderRadius: 3 },
  diffText: { fontSize: 11, fontWeight: '700' },
  typeLabel: { fontSize: 11, fontWeight: '600' },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: 14,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 24 },
  headerInfo: { flex: 1 },
  name: { fontSize: 17, fontWeight: '800', marginBottom: 4 },
  description: { fontSize: 13, fontWeight: '500', lineHeight: 18 },
  completedBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedBadgeText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  progressSection: { marginBottom: 14 },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: { fontSize: 13, fontWeight: '600' },
  progressPct: { fontSize: 15, fontWeight: '800' },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 4 },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  xpBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  xpText: { fontSize: 13, fontWeight: '700' },
  deadline: { fontSize: 11, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  completedDate: { fontSize: 12, fontWeight: '600' },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  compactIcon: { fontSize: 18 },
  compactInfo: { flex: 1 },
  compactName: { fontSize: 14, fontWeight: '600' },
  compactType: { fontSize: 11, fontWeight: '500', marginTop: 1 },
  compactDiffDot: { width: 8, height: 8, borderRadius: 4 },
});
