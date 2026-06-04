import { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { Goal, GOAL_METRIC_LABELS } from '@/types/goal';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GoalCompletionModalProps {
  goal: Goal | null;
  onDismiss: () => void;
}

export function GoalCompletionModal({ goal, onDismiss }: GoalCompletionModalProps) {
  const { colors } = useAppTheme();
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const iconScale = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (goal) {
      scaleAnim.setValue(0.3);
      opacityAnim.setValue(0);
      glowAnim.setValue(0);
      iconScale.setValue(0);
      rotateAnim.setValue(0);

      Animated.sequence([
        Animated.delay(100),
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1, damping: 12, stiffness: 200, mass: 0.8,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1, duration: 250, useNativeDriver: true,
          }),
        ]),
        Animated.timing(glowAnim, {
          toValue: 1, duration: 400, useNativeDriver: true,
        }),
        Animated.spring(iconScale, {
          toValue: 1, damping: 10, stiffness: 150, mass: 0.6,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1, duration: 600, useNativeDriver: true,
        }),
      ]).start();
    }
  }, [goal, scaleAnim, opacityAnim, glowAnim, iconScale, rotateAnim]);

  if (!goal) return null;

  const color = goal.color;
  const completedDate = goal.completedAt
    ? new Date(goal.completedAt).toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View
        style={[
          styles.overlay,
          {
            backgroundColor: colors.black,
            opacity: opacityAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.5],
            }),
          },
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
      </Animated.View>

      <Animated.View
        style={[
          styles.centerBox,
          {
            backgroundColor: colors.surfaceElevated,
            shadowColor: color,
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.glow,
            {
              backgroundColor: color + '20',
              transform: [{ scale: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.3] }) }],
              opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.7] }),
            },
          ]}
        />

        <View style={[styles.trophyRow]}>
          {['🎉', '🏆', '⭐'].map((emoji) => (
            <Text key={emoji} style={styles.trophyEmoji}>{emoji}</Text>
          ))}
        </View>

        <Animated.View
          style={[
            styles.iconContainer,
            {
              backgroundColor: color + '15',
              transform: [{ scale: iconScale }],
            },
          ]}
        >
          <Text style={styles.icon}>{goal.icon}</Text>
        </Animated.View>

        <Text style={[styles.title, { color }]}>¡Objetivo Completado!</Text>
        <Text style={[styles.name, { color: colors.text }]}>{goal.name}</Text>

        <View style={[styles.statsRow, { backgroundColor: colors.background }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {goal.target} {goal.unit || GOAL_METRIC_LABELS[goal.metric].toLowerCase()}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Meta</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: color }]}>100%</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Completado</Text>
          </View>
        </View>

        {completedDate ? (
          <Text style={[styles.date, { color: colors.textMuted }]}>
            {completedDate}
          </Text>
        ) : null}

        <View style={[styles.xpBadge, { backgroundColor: color }]}>
          <Text style={styles.xpText}>+100 XP</Text>
        </View>

        <Pressable
          onPress={onDismiss}
          style={[styles.dismissBtn, { backgroundColor: colors.background }]}
        >
          <Text style={[styles.dismissText, { color: colors.text }]}>Continuar</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject },
  centerBox: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.22,
    left: 32,
    right: 32,
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 32,
    elevation: 16,
  },
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -50,
  },
  trophyRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  trophyEmoji: { fontSize: 36 },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  icon: { fontSize: 40 },
  title: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  name: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 20 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 16,
    width: '100%',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', marginBottom: 2 },
  statLabel: { fontSize: 11, fontWeight: '600' },
  statDivider: { width: 1, height: 32, marginHorizontal: 8 },
  date: { fontSize: 13, fontWeight: '500', marginBottom: 16 },
  xpBadge: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 20,
  },
  xpText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  dismissBtn: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 16,
  },
  dismissText: { fontSize: 15, fontWeight: '700' },
});
