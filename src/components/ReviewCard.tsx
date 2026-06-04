import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

interface ReviewCardProps {
  icon: string;
  label: string;
  value: string;
  color?: string;
  accent?: boolean;
}

export function ReviewCard({ icon, label, value, color, accent }: ReviewCardProps) {
  const { colors } = useAppTheme();
  const c = color || colors.primary;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: accent ? c + '12' : colors.surface,
          borderColor: accent ? c + '30' : colors.borderLight,
        },
      ]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.value, { color: accent ? c : colors.text }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

export function InsightCard({ icon, message, type }: { icon: string; message: string; type: string }) {
  const { colors } = useAppTheme();
  const bgColor =
    type === 'positive' ? colors.success + '12' :
    type === 'achievement' ? '#F59E0B' + '15' :
    type === 'tip' ? colors.info + '12' :
    colors.background;

  const borderColor =
    type === 'positive' ? colors.success + '25' :
    type === 'achievement' ? '#F59E0B' + '30' :
    type === 'tip' ? colors.info + '25' :
    colors.border;

  const accentColor =
    type === 'positive' ? colors.success :
    type === 'achievement' ? '#F59E0B' :
    type === 'tip' ? colors.info :
    colors.textSecondary;

  return (
    <View style={[styles.insightCard, { backgroundColor: bgColor, borderColor }]}>
      <Text style={styles.insightIcon}>{icon}</Text>
      <View style={styles.insightContent}>
        <Text style={[styles.insightType, { color: accentColor }]}>
          {type === 'positive' ? 'Logro' : type === 'achievement' ? 'Hito' : type === 'tip' ? 'Consejo' : 'Insight'}
        </Text>
        <Text style={[styles.insightMessage, { color: colors.text }]}>{message}</Text>
      </View>
    </View>
  );
}

export function ProgressBar({ percent, color, height = 8 }: { percent: number; color: string; height?: number }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.progressTrack, { height, backgroundColor: colors.borderLight }]}>
      <View
        style={[
          styles.progressFill,
          { height, backgroundColor: color, width: `${Math.min(percent, 100)}%` },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    gap: 2,
    flex: 1,
    minWidth: '30%',
  },
  icon: { fontSize: 22, marginBottom: 2 },
  value: { fontSize: 18, fontWeight: '800' },
  label: { fontSize: 10, fontWeight: '600', textAlign: 'center' },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  insightIcon: { fontSize: 28 },
  insightContent: { flex: 1 },
  insightType: { fontSize: 11, fontWeight: '700', marginBottom: 2, letterSpacing: 0.5, textTransform: 'uppercase' },
  insightMessage: { fontSize: 14, fontWeight: '500', lineHeight: 20 },
  progressTrack: { borderRadius: 4, overflow: 'hidden', width: '100%' },
  progressFill: { borderRadius: 4 },
});
