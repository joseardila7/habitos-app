import { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import {
  ChallengeDef,
  ChallengeInstance,
  DIFFICULTY_COLORS,
  TYPE_ICONS,
  TYPE_LABELS,
} from '@/types/challenge';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ChallengeWithProgress extends ChallengeDef {
  instance: ChallengeInstance;
  progressValue: { current: number; target: number };
}

interface ChallengeDetailModalProps {
  visible: boolean;
  challenge: ChallengeWithProgress | null;
  onClose: () => void;
}

export function ChallengeDetailModal({ visible, challenge, onClose }: ChallengeDetailModalProps) {
  const { colors } = useAppTheme();
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, { toValue: 0, damping: 28, stiffness: 300, mass: 1, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, { toValue: SCREEN_HEIGHT, duration: 250, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, translateY, opacity]);

  if (!visible || !challenge) return null;

  const { name, icon, description, difficulty, type, xpReward, targetLabel, progressValue, tips, instance, getDeadline } = challenge;
  const isCompleted = instance.status === 'completed';
  const diffColor = DIFFICULTY_COLORS[difficulty] || '#8E8EA0';
  const pct = progressValue.target > 0
    ? Math.min(Math.round((progressValue.current / progressValue.target) * 100), 100)
    : 0;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.overlay, { backgroundColor: colors.overlay, opacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[styles.sheet, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black, transform: [{ translateY }] }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
          <View style={styles.iconSection}>
            <View style={[styles.iconCircle, { backgroundColor: diffColor + '15' }]}>
              <Text style={styles.icon}>{icon}</Text>
            </View>
          </View>

          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
          <View style={styles.badges}>
            <View style={[styles.badge, { backgroundColor: diffColor + '18' }]}>
              <View style={[styles.badgeDot, { backgroundColor: diffColor }]} />
              <Text style={[styles.badgeText, { color: diffColor }]}>{difficulty}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.background }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{TYPE_ICONS[type]} {TYPE_LABELS[type]}</Text>
            </View>
          </View>

          <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>

          <View style={[styles.goalBox, { backgroundColor: colors.background }]}>
            <Text style={[styles.goalTitle, { color: colors.textMuted }]}>Objetivo</Text>
            <Text style={[styles.goalText, { color: colors.text }]}>
              {progressValue.current} / {progressValue.target} {targetLabel}
            </Text>
            <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${pct}%`, backgroundColor: isCompleted ? colors.success : diffColor },
                ]}
              />
            </View>
            <Text style={[styles.goalPct, { color: colors.primary }]}>{pct}% completado</Text>
          </View>

          <View style={[styles.xpBox, { backgroundColor: colors.primary + '10' }]}>
            <Text style={styles.xpIcon}>⭐</Text>
            <View>
              <Text style={[styles.xpLabel, { color: colors.textMuted }]}>Recompensa</Text>
              <Text style={[styles.xpValue, { color: colors.primary }]}>+{xpReward} XP</Text>
            </View>
          </View>

          {getDeadline && !isCompleted && (
            <View style={[styles.deadlineBox, { backgroundColor: colors.streak + '10' }]}>
              <Text style={styles.deadlineIcon}>⏰</Text>
              <Text style={[styles.deadlineText, { color: colors.streak }]}>Fecha límite: {getDeadline()}</Text>
            </View>
          )}

          {isCompleted && instance.completedAt && (
            <View style={[styles.completedBox, { backgroundColor: colors.success + '15' }]}>
              <Text style={[styles.completedIcon, { color: colors.success }]}>✓</Text>
              <Text style={[styles.completedText, { color: colors.success }]}>
                Completado el {new Date(instance.completedAt).toLocaleDateString('es-ES', {
                  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                })}
              </Text>
            </View>
          )}

          {tips.length > 0 && (
            <View style={styles.tipsSection}>
              <Text style={[styles.tipsTitle, { color: colors.text }]}>💡 Consejos</Text>
              {tips.map((tip, i) => (
                <View key={`tip-${i}`} style={styles.tipRow}>
                  <Text style={[styles.tipBullet, { color: colors.primary }]}>•</Text>
                  <Text style={[styles.tipText, { color: colors.textSecondary }]}>{tip}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    maxHeight: SCREEN_HEIGHT * 0.8,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 8,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1, shadowRadius: 24, elevation: 16,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  scroll: { flexGrow: 0 },
  iconSection: { alignItems: 'center', marginBottom: 16 },
  iconCircle: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 36 },
  name: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  badges: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  description: { fontSize: 14, fontWeight: '500', lineHeight: 20, textAlign: 'center', marginBottom: 20, paddingHorizontal: 8 },
  goalBox: { borderRadius: 16, padding: 16, marginBottom: 14 },
  goalTitle: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  goalText: { fontSize: 18, fontWeight: '800', marginBottom: 10 },
  barTrack: { height: 10, borderRadius: 5, overflow: 'hidden', marginBottom: 8 },
  barFill: { height: '100%', borderRadius: 5 },
  goalPct: { fontSize: 13, fontWeight: '600', textAlign: 'right' },
  xpBox: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 14, marginBottom: 14 },
  xpIcon: { fontSize: 24 },
  xpLabel: { fontSize: 12, fontWeight: '600' },
  xpValue: { fontSize: 18, fontWeight: '800' },
  deadlineBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, padding: 12, marginBottom: 14 },
  deadlineIcon: { fontSize: 16 },
  deadlineText: { fontSize: 13, fontWeight: '600', flex: 1 },
  completedBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, padding: 12, marginBottom: 14 },
  completedIcon: { fontSize: 16, fontWeight: '800' },
  completedText: { fontSize: 13, fontWeight: '600', flex: 1 },
  tipsSection: { marginBottom: 16 },
  tipsTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  tipRow: { flexDirection: 'row', gap: 8, paddingVertical: 6, paddingHorizontal: 4 },
  tipBullet: { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  tipText: { flex: 1, fontSize: 13, fontWeight: '500', lineHeight: 20 },
  bottomSpacer: { height: 32 },
});
