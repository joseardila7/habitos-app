import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { MONTHLY_LEVEL_COLORS } from '@/utils/stats';
import { DAYS_LETTERS } from '@/types/habit';

interface MonthlyHeatmapProps {
  data: { day: number; level: number }[];
  year: number;
  month: number;
}

export function MonthlyHeatmap({ data, year, month }: MonthlyHeatmapProps) {
  const { colors } = useAppTheme();
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7;

  const cells = useMemo(() => {
    const result: React.ReactNode[] = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      result.push(<View key={`empty-${i}`} style={[styles.cell, { borderColor: colors.border }]} />);
    }

    for (const { day, level } of data) {
      const bg = MONTHLY_LEVEL_COLORS[level] || 'transparent';
      result.push(
        <View
          key={`mh-day-${day}`}
          style={[
            styles.cell,
            { backgroundColor: bg },
            level === 0 && { borderWidth: 0.5, borderColor: colors.border },
          ]}
        />
      );
    }

    return result;
  }, [data, firstDayOfWeek, colors.border]);

  return (
    <View style={styles.container}>
      <View style={styles.weekHeader}>
        {DAYS_LETTERS.map((wd, i) => (
          <Text key={`mhw-${i}`} style={[styles.weekDay, { color: colors.textMuted }]}>{wd}</Text>
        ))}
      </View>
      <View style={styles.grid}>{cells}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  weekHeader: { flexDirection: 'row' },
  weekDay: { flex: 1, textAlign: 'center', fontSize: 9, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: '14.28%',
    aspectRatio: 1,
    borderRadius: 3,
    padding: 0.5,
  },
});
