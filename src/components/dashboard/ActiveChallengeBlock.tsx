import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DashboardBlock } from '@/components/dashboard/DashboardBlock';
import { useChallenges } from '@/contexts/ChallengesContext';
import { useAppTheme } from '@/hooks/useAppTheme';

export function ActiveChallengeBlock({ index, onPress }: { index: number; onPress?: () => void }) {
  const { colors } = useAppTheme();
  const { activeChallenges } = useChallenges();

  const first = activeChallenges[0];

  return (
    <DashboardBlock
      title="Reto activo"
      icon="⚡"
      index={index}
      empty={!first}
      emptyMessage="Completa hábitos para desbloquear desafíos automáticos. ¡Cada día cuenta!"
    >
      {first && (
        <Pressable onPress={onPress} style={({ pressed }) => [styles.challengeCard, pressed && { opacity: 0.7 }]}>
          <View style={styles.topRow}>
            <View style={styles.challengeIconBox}>
              <Text style={styles.challengeIcon}>{first.icon}</Text>
            </View>
            <View style={styles.challengeInfo}>
              <Text style={[styles.challengeName, { color: colors.text }]} numberOfLines={1}>
                {first.name}
              </Text>
              <Text style={[styles.challengeDesc, { color: colors.textSecondary }]} numberOfLines={1}>
                {first.shortDescription}
              </Text>
            </View>
            <Text style={[styles.xpReward, { color: colors.warning }]}>+{first.xpReward} XP</Text>
          </View>
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, { color: colors.textMuted }]}>
                {first.progressValue.current} / {first.progressValue.target}
              </Text>
            </View>
            <View style={[styles.barTrack, { backgroundColor: colors.borderLight }]}>
              <View
                style={[
                  styles.barFill,
                  {
                    backgroundColor: colors.primary,
                    width: `${Math.min(
                      Math.round((first.progressValue.current / Math.max(first.progressValue.target, 1)) * 100),
                      100
                    )}%`,
                  },
                ]}
              />
            </View>
          </View>
        </Pressable>
      )}
    </DashboardBlock>
  );
}

const styles = StyleSheet.create({
  challengeCard: {
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  challengeIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeIcon: { fontSize: 20 },
  challengeInfo: {
    flex: 1,
    gap: 1,
  },
  challengeName: {
    fontSize: 14,
    fontWeight: '700',
  },
  challengeDesc: {
    fontSize: 11,
    fontWeight: '500',
  },
  xpReward: {
    fontSize: 12,
    fontWeight: '800',
  },
  progressSection: {
    gap: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '600',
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
