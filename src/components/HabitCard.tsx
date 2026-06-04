import { memo, useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';

import { useTemplates } from '@/contexts/TemplatesContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { Habit } from '@/types/habit';
import { ThemeColors } from '@/theme/theme';
import { habitAppliesToday } from '@/utils/schedule';

interface HabitCardProps {
  habit: Habit;
  onToggle?: (habitId: string) => void;
  onEdit?: (habitId: string) => void;
  onOptions?: (habit: Habit) => void;
  onToggleFavorite?: (habitId: string) => void;
  showSchedule?: boolean;
  compact?: boolean;
  completedDateKey?: string;
  categoryName?: string;
}

const STATUS_CONFIG: Record<string, { label: string; colorKey: keyof ThemeColors; bgKey: keyof ThemeColors }> = {
  paused: { label: 'Pausado', colorKey: 'warning', bgKey: 'warning' },
  archived: { label: 'Archivado', colorKey: 'textMuted', bgKey: 'borderLight' },
};

export const HabitCard = memo(function HabitCard({
  habit,
  onToggle,
  onEdit,
  onOptions,
  onToggleFavorite,
  showSchedule = false,
  compact = false,
  completedDateKey,
  categoryName,
}: HabitCardProps) {
  const { colors, dark } = useAppTheme();
  const { addTemplate } = useTemplates();
  const [savedFeedback, setSavedFeedback] = useState(false);

  const isCompleted = completedDateKey
    ? habit.completedDates.includes(completedDateKey)
    : habit.completedToday;

  const scale = useSharedValue(1);
  const checkScale = useSharedValue(isCompleted ? 1 : 0);
  const cardElevation = useSharedValue(isCompleted ? 1 : 0);
  const glowOpacity = useSharedValue(isCompleted ? 0.15 : 0);
  const streakScale = useSharedValue(1);

  useEffect(() => {
    checkScale.value = withSpring(isCompleted ? 1 : 0, { stiffness: 180, damping: 16, mass: 0.6 });
    cardElevation.value = withSpring(isCompleted ? 1 : 0, { stiffness: 100, damping: 18 });
    glowOpacity.value = withTiming(isCompleted ? 0.15 : 0, { duration: 300 });
  }, [isCompleted, checkScale, cardElevation, glowOpacity]);

  useEffect(() => {
    streakScale.value = withSpring(habit.streak > 0 ? 1 : 0.85, { damping: 10, stiffness: 100 });
  }, [habit.streak, streakScale]);

  const isStreakActive = habit.streak >= 5;
  const appliesToday = habitAppliesToday(habit);
  const isInactive = habit.status !== 'active';

  const animatedCard = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    shadowOpacity: cardElevation.value * 0.12 + 0.08,
    shadowRadius: cardElevation.value * 8 + 14,
    elevation: cardElevation.value * 3 + 4,
  }));

  const animatedGlow = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const animatedStreak = useAnimatedStyle(() => ({
    transform: [{ scale: streakScale.value }],
  }));

  const animatedCheck = useAnimatedStyle(() => ({
    opacity: checkScale.value,
    transform: [{ scale: checkScale.value }],
  }));

  const handlePress = () => {
    if (onToggle) {
      scale.value = withSequence(
        withSpring(0.96, { stiffness: 300, damping: 12 }),
        withSpring(1, { stiffness: 300, damping: 12 })
      );
      onToggle(habit.id);
    }
  };

  const handleSaveTemplate = useCallback(() => {
    addTemplate({
      name: habit.name,
      description: habit.description || habit.dailyGoal,
      icon: habit.icon,
      color: habit.color,
      category: habit.category,
      frequency: habit.frequency,
      daysOfWeek: habit.daysOfWeek,
      time: habit.time,
      goalType: habit.goalType,
      dailyGoal: habit.dailyGoal,
      isFavorite: false,
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1500);
  }, [habit, addTemplate]);

  const statusCfg = habit.status !== 'active' ? STATUS_CONFIG[habit.status] : null;

  return (
    <Animated.View
      style={[
        styles.cardOuter,
        {
          backgroundColor: dark ? colors.surface : colors.surface,
          shadowColor: isCompleted ? colors.success : colors.black,
          borderColor: isCompleted ? colors.success + '25' : (dark ? colors.border : 'transparent'),
        },
        animatedCard,
        isInactive && styles.inactive,
      ]}
    >
      <Animated.View
        style={[
          styles.glowOverlay,
          { backgroundColor: habit.color + '10' },
          animatedGlow,
        ]}
      />
      <Pressable
        onLongPress={() => onEdit?.(habit.id)}
        delayLongPress={400}
        style={styles.cardPressable}
      >
        <View style={[styles.accent, { backgroundColor: isCompleted ? colors.success : habit.color }]} />

        <View style={styles.cardInner}>
          <View style={styles.leftSection}>
            <View style={[
              styles.iconContainer,
              {
                backgroundColor: isCompleted
                  ? colors.success + '12'
                  : (isInactive ? colors.borderLight : habit.color + '15'),
              },
            ]}>
              <Text style={[
                styles.icon,
                isCompleted && { opacity: 0.9 },
              ]}>
                {habit.icon}
              </Text>
            </View>

            <View style={styles.textSection}>
              <View style={styles.nameRow}>
                <Text
                  style={[styles.name, { color: isInactive ? colors.textMuted : colors.text }]}
                  numberOfLines={1}
                >
                  {isCompleted ? '✓ ' : ''}{habit.name}
                </Text>
                {!appliesToday && habit.status === 'active' && (
                  <View style={[styles.futureBadge, { backgroundColor: colors.warning + '18' }]}>
                    <Text style={[styles.futureBadgeText, { color: colors.warning }]}>Próximo</Text>
                  </View>
                )}
                {statusCfg && (
                  <View style={[styles.statusBadge, { backgroundColor: colors[statusCfg.colorKey] + '18' }]}>
                    <Text style={[styles.statusBadgeText, { color: colors[statusCfg.colorKey] }]}>{statusCfg.label}</Text>
                  </View>
                )}
              </View>

              <View style={styles.metaRow}>
                <View style={[styles.categoryDot, { backgroundColor: isInactive ? colors.textMuted : habit.color }]} />
                <Text style={[styles.categoryText, { color: colors.textSecondary }]} numberOfLines={1}>
                  {categoryName || habit.category}
                </Text>
                <Text style={[styles.metaDivider, { color: colors.textMuted }]}>·</Text>
                <Text style={[styles.goalText, { color: isCompleted ? colors.textSecondary : colors.text }]} numberOfLines={1}>
                  {habit.dailyGoal}
                </Text>
              </View>

              {showSchedule && habit.time && appliesToday && (
                <View style={styles.timeRow}>
                  <Text style={[styles.timeIcon, { color: colors.textMuted }]}>🕘</Text>
                  <Text style={[styles.timeText, { color: colors.textSecondary }]}>{habit.time}</Text>
                  {habit.reminder?.enabled && (
                    <Text style={[styles.reminderIcon, { color: colors.textMuted }]}>🔔</Text>
                  )}
                </View>
              )}
            </View>
          </View>

          <View style={styles.rightSection}>
            {onToggleFavorite && (
              <Pressable onPress={() => onToggleFavorite(habit.id)} hitSlop={8} style={styles.favBtn}>
                <Text style={{ fontSize: 14, color: habit.favorite ? '#F59E0B' : colors.textMuted }}>
                  {habit.favorite ? '⭐' : '☆'}
                </Text>
              </Pressable>
            )}

            <Animated.View style={animatedStreak}>
              <View style={[
                styles.streakContainer,
                {
                  backgroundColor: isCompleted
                    ? habit.color + '08'
                    : (isInactive ? colors.borderLight : habit.color + '12'),
                },
                isStreakActive && !isCompleted && {
                  shadowColor: colors.streak,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.3,
                  shadowRadius: 6,
                  elevation: 4,
                },
              ]}>
                <Text style={styles.streakIcon}>{isStreakActive ? '🔥' : '⚡'}</Text>
                <Text style={[styles.streakCount, { color: isCompleted ? habit.color + '99' : (isInactive ? colors.textMuted : habit.color) }]}>
                  {habit.streak}
                </Text>
              </View>
            </Animated.View>

            {appliesToday && habit.status === 'active' && (
              <Pressable onPress={handlePress} style={styles.checkBtnWrap}>
                <View style={[
                  styles.checkButton,
                  {
                    borderColor: isCompleted ? colors.success : colors.borderLight,
                    backgroundColor: isCompleted ? colors.success : 'transparent',
                  },
                ]}>
                  {isCompleted ? (
                    <Animated.Text style={[styles.checkIconActive, animatedCheck]}>✓</Animated.Text>
                  ) : (
                    <Animated.View style={[
                      styles.checkEmpty,
                      { backgroundColor: colors.textMuted, opacity: 0.5 },
                    ]} />
                  )}
                </View>
              </Pressable>
            )}

            {onOptions && (
              <Pressable onPress={() => onOptions(habit)} hitSlop={10} style={styles.optionsBtn}>
                <Text style={[styles.optionsIcon, { color: colors.textMuted }]}>···</Text>
              </Pressable>
            )}
          </View>

          {!compact && (
            <Pressable onPress={handleSaveTemplate} hitSlop={8} style={styles.saveBtn}>
              <Text style={{ fontSize: 12, opacity: savedFeedback ? 1 : 0.4 }}>
                {savedFeedback ? '✅' : '📋'}
              </Text>
            </Pressable>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  cardOuter: {
    flexDirection: 'row',
    borderRadius: 18,
    marginHorizontal: 16,
    marginBottom: 10,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
    overflow: 'hidden',
    borderWidth: 1,
  },
  glowOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
  },
  inactive: { opacity: 0.65 },
  cardPressable: { flex: 1, flexDirection: 'row' },
  accent: { width: 5, borderTopLeftRadius: 18, borderBottomLeftRadius: 18 },
  cardInner: { flex: 1, flexDirection: 'row', padding: 14, alignItems: 'center', justifyContent: 'space-between' },
  leftSection: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 13 },
  iconContainer: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 22 },
  textSection: { flex: 1, gap: 3 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 16, fontWeight: '700', flexShrink: 1, letterSpacing: -0.2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusBadgeText: { fontSize: 10, fontWeight: '700' },
  futureBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  futureBadgeText: { fontSize: 10, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  categoryDot: { width: 6, height: 6, borderRadius: 3 },
  categoryText: { fontSize: 12, fontWeight: '500', flexShrink: 1 },
  metaDivider: { fontSize: 12, fontWeight: '600' },
  goalText: { fontSize: 12, fontWeight: '600', flexShrink: 1 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  timeIcon: { fontSize: 11 },
  timeText: { fontSize: 12, fontWeight: '600' },
  reminderIcon: { fontSize: 11 },
  rightSection: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 8 },
  optionsBtn: { padding: 6, marginLeft: 2 },
  optionsIcon: { fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  saveBtn: { padding: 4, marginLeft: 2, position: 'absolute', bottom: 8, right: 8 },
  favBtn: { padding: 4 },
  streakContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 8, paddingVertical: 5, borderRadius: 16,
  },
  streakIcon: { fontSize: 12 },
  streakCount: { fontSize: 14, fontWeight: '800' },
  checkBtnWrap: { padding: 4 },
  checkButton: {
    width: 32, height: 32, borderRadius: 16, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  checkIconActive: { fontSize: 16, color: '#FFFFFF', fontWeight: '800' },
  checkEmpty: { width: 7, height: 7, borderRadius: 4 },
});
