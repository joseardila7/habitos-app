import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

interface WeeklyChartProps {
  data: { day: string; completed: number }[];
  maxValue: number;
}

export function WeeklyChart({ data, maxValue }: WeeklyChartProps) {
  const todayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

  return (
    <View style={styles.chart}>
      {data.map((d, i) => (
        <Bar
          key={`week-bar-${i}`}
          day={d.day}
          completed={d.completed}
          maxValue={maxValue}
          isToday={i === todayIndex}
        />
      ))}
    </View>
  );
}

function Bar({
  day,
  completed,
  maxValue,
  isToday,
}: {
  day: string;
  completed: number;
  maxValue: number;
  isToday: boolean;
}) {
  const { colors } = useAppTheme();
  const heightAnim = useRef(new Animated.Value(0)).current;

  const barHeight = maxValue > 0 ? (completed / maxValue) * 100 : 0;

  useEffect(() => {
    Animated.spring(heightAnim, {
      toValue: barHeight,
      damping: 14,
      stiffness: 120,
      useNativeDriver: false,
    }).start();
  }, [barHeight, heightAnim]);

  return (
    <View style={styles.col}>
      <View style={styles.barWrapper}>
        <Animated.View
          style={[
            styles.bar,
            {
              height: heightAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
              backgroundColor: isToday ? colors.primary : colors.border,
              opacity: completed > 0 ? (isToday ? 1 : 0.65) : 0.25,
            },
          ]}
        />
      </View>
      <Text style={[styles.label, { color: colors.textMuted }, isToday && { color: colors.primary, fontWeight: '800' }]}>{day}</Text>
      <Text style={[styles.count, { color: colors.textMuted }, isToday && { color: colors.primary }]}>
        {completed}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', gap: 4, paddingTop: 4 },
  col: { flex: 1, alignItems: 'center' },
  barWrapper: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', height: 80, width: '100%', marginBottom: 6 },
  bar: { width: 60, maxWidth: 24, borderRadius: 20, minHeight: 4 },
  label: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  count: { fontSize: 11, fontWeight: '700' },
});
