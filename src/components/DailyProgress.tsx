import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useAppTheme } from '@/hooks/useAppTheme';

interface DailyProgressProps {
  completed: number;
  total: number;
}

export function DailyProgress({ completed, total }: DailyProgressProps) {
  const { colors } = useAppTheme();
  const percentage = total > 0 ? completed / total : 0;
  const percentDisplay = Math.round(percentage * 100);

  const progressWidth = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withSpring(percentage, { stiffness: 60, damping: 12, mass: 0.5 });
  }, [percentage, progressWidth]);

  const animatedBar = useAnimatedStyle(() => ({
    width: `${Math.max(progressWidth.value * 100, 2)}%`,
  }));

  const getStatusEmoji = () => {
    if (percentDisplay === 100) return '🎉';
    if (percentDisplay >= 75) return '🌟';
    if (percentDisplay >= 50) return '💪';
    if (percentDisplay >= 25) return '👏';
    return '🌱';
  };

  const getStatusText = () => {
    if (percentDisplay === 100) return '¡Completaste todo!';
    if (percentDisplay >= 75) return '¡Casi listo!';
    if (percentDisplay >= 50) return 'Vas muy bien';
    if (percentDisplay >= 25) return 'Buen comienzo';
    return '¡A darle!';
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, shadowColor: colors.primary }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Hoy</Text>
          <View style={styles.summary}>
            <Text style={styles.summaryEmoji}>{getStatusEmoji()}</Text>
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
              {getStatusText()}{' '}
              <Text style={[styles.summaryCount, { color: colors.textMuted }]}>
                ({completed}/{total})
              </Text>
            </Text>
          </View>
        </View>
        <Text style={[styles.percentage, { color: colors.primary }]}>{percentDisplay}%</Text>
      </View>

      <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
        <Animated.View
          style={[
            styles.barFill,
            animatedBar,
            { backgroundColor: percentDisplay === 100 ? colors.success : colors.primary },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  percentage: { fontSize: 32, fontWeight: '800' },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  summaryEmoji: { fontSize: 16 },
  summaryText: { fontSize: 13, fontWeight: '600' },
  summaryCount: { fontWeight: '500' },
  barTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
});
