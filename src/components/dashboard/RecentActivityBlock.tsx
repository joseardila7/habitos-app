import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DashboardBlock } from '@/components/dashboard/DashboardBlock';
import { useActivity } from '@/contexts/ActivityContext';
import { useAppTheme } from '@/hooks/useAppTheme';

export function RecentActivityBlock({ index }: { index: number }) {
  const { colors } = useAppTheme();
  const { entries } = useActivity();

  const recent = useMemo(() => entries.slice(0, 5), [entries]);

  if (recent.length === 0) {
    return (
      <DashboardBlock
        title="Actividad reciente"
        icon="📝"
        index={index}
        empty
        emptyMessage="Tus acciones recientes aparecerán aquí. ¡Empieza a completar hábitos!"
      />
    );
  }

  return (
    <DashboardBlock title="Actividad reciente" icon="📝" index={index}>
      <View style={styles.list}>
        {recent.map((entry, i) => (
          <View
            key={entry.id}
            style={[
              styles.activityRow,
              i < recent.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
            ]}
          >
            <Text style={styles.activityIcon}>{entry.icon}</Text>
            <View style={styles.activityInfo}>
              <Text style={[styles.activityTitle, { color: colors.text }]} numberOfLines={1}>
                {entry.title}
              </Text>
              <Text style={[styles.activityDesc, { color: colors.textMuted }]} numberOfLines={1}>
                {entry.description}
              </Text>
            </View>
            {entry.xp != null && entry.xp > 0 && (
              <Text style={[styles.activityXp, { color: colors.warning }]}>+{entry.xp}</Text>
            )}
          </View>
        ))}
      </View>
    </DashboardBlock>
  );
}

const styles = StyleSheet.create({
  list: {},
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  activityIcon: { fontSize: 16, width: 24, textAlign: 'center' },
  activityInfo: {
    flex: 1,
    gap: 1,
  },
  activityTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  activityDesc: {
    fontSize: 11,
    fontWeight: '500',
  },
  activityXp: {
    fontSize: 12,
    fontWeight: '700',
  },
});
