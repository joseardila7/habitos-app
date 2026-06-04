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
import { CATEGORY_COLORS, Habit, WEEKDAYS_FULL } from '@/types/habit';
import { MONTHS } from '@/constants/days';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const BASE_XP = 10;

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface DayDetailModalProps {
  visible: boolean;
  date: Date;
  habits: Habit[];
  onClose: () => void;
}

export function DayDetailModal({ visible, date, habits, onClose }: DayDetailModalProps) {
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

  if (!visible) return null;

  const dateKey = formatDateKey(date);
  const completedHabits = habits.filter((h) => h.completedDates.includes(dateKey));
  const pendingHabits = habits.filter((h) => !h.completedDates.includes(dateKey));
  const dayOfWeek = date.getDay();
  const dateStr = `${date.getDate()} de ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  const dayName = WEEKDAYS_FULL[dayOfWeek];
  const isToday = formatDateKey(new Date()) === dateKey;
  const completedCount = completedHabits.length;
  const totalCount = habits.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const estimatedXp = completedCount * BASE_XP;
  const hasActivity = completedCount > 0;
  const isPerfect = totalCount > 0 && completedCount >= totalCount;
  const isPartial = completedCount > 0 && completedCount < totalCount;
  const dayType = isPerfect ? 'perfect' : isPartial ? 'partial' : 'inactive';
  const dayTypeConfig = {
    perfect: { icon: '💎', label: 'Día perfecto', color: colors.success },
    partial: { icon: '🌟', label: `${percentage}% completado`, color: colors.primary },
    inactive: { icon: '😴', label: 'Sin actividad', color: colors.textMuted },
  }[dayType];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.overlay, { backgroundColor: colors.overlay, opacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[styles.sheet, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black, transform: [{ translateY }] }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={[styles.dayName, { color: colors.primary }]}>{dayName}</Text>
            <Text style={[styles.dateText, { color: colors.text }]}>{dateStr}</Text>
            <View style={[styles.dayTypeBadge, { backgroundColor: dayTypeConfig.color + '18' }]}>
              <Text style={styles.dayTypeIcon}>{dayTypeConfig.icon}</Text>
              <Text style={[styles.dayTypeLabel, { color: dayTypeConfig.color }]}>
                {dayTypeConfig.label}
              </Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            {isToday && (
              <View style={[styles.todayBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.todayBadgeText}>Hoy</Text>
              </View>
            )}
            {hasActivity && (
              <Text style={[styles.headerPercentage, { color: colors.primary }]}>{percentage}%</Text>
            )}
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
          {hasActivity ? (
            <>
              <View style={[styles.statsRow, { backgroundColor: colors.background }]}>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: colors.text }]}>{percentage}%</Text>
                  <Text style={[styles.statLabel, { color: colors.textMuted }]}>Completado</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: colors.text }]}>+{estimatedXp}</Text>
                  <Text style={[styles.statLabel, { color: colors.textMuted }]}>XP ganado</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: colors.text }]}>{completedCount}/{totalCount}</Text>
                  <Text style={[styles.statLabel, { color: colors.textMuted }]}>Hábitos</Text>
                </View>
              </View>

              <View style={styles.categoryBreakdown}>
                {Array.from(new Set(habits.map((h) => h.category))).map((cat) => {
                  const catHabits = habits.filter((h) => h.category === cat);
                  const catCompleted = catHabits.filter((h) => h.completedDates.includes(dateKey)).length;
                  const catColor = CATEGORY_COLORS[cat] || colors.primary;
                  return (
                    <View key={`cat-${dateKey}-${cat}`} style={[styles.catPill, { backgroundColor: colors.background }]}>
                      <View style={[styles.catDot, { backgroundColor: catColor }]} />
                      <Text style={[styles.catName, { color: colors.text }]}>{cat}</Text>
                      <Text style={[styles.catCount, { color: colors.textSecondary }]}>{catCompleted}/{catHabits.length}</Text>
                    </View>
                  );
                })}
              </View>

              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                  Completados ({completedCount})
                </Text>
                {completedHabits.map((h) => (
                  <View key={h.id} style={[styles.habitRow, { borderBottomColor: colors.borderLight }]}>
                    <View style={[styles.habitIndicator, { backgroundColor: h.color }]}>
                      <Text style={styles.habitIcon}>{h.icon}</Text>
                    </View>
                    <Text style={[styles.habitName, { color: colors.text }]}>{h.name}</Text>
                    <View style={[styles.checkCircle, { backgroundColor: colors.success }]}>
                      <Text style={styles.checkMark}>✓</Text>
                    </View>
                  </View>
                ))}
              </View>

              {pendingHabits.length > 0 && (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                    Pendientes ({pendingHabits.length})
                  </Text>
                  {pendingHabits.map((h) => (
                    <View key={h.id} style={[styles.habitRow, { borderBottomColor: colors.borderLight }]}>
                      <View style={[styles.habitIndicator, { backgroundColor: h.color + '30' }]}>
                        <Text style={[styles.habitIcon, { opacity: 0.5 }]}>{h.icon}</Text>
                      </View>
                      <Text style={[styles.habitName, { color: colors.textMuted }]}>{h.name}</Text>
                      <View style={[styles.pendingCircle, { backgroundColor: colors.border }]}>
                        <Text style={[styles.pendingDot, { color: colors.textMuted }]}>·</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.emptySection}>
              <Text style={styles.emptyEmoji}>😴</Text>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Sin actividad</Text>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>No se registraron hábitos este día</Text>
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
    maxHeight: SCREEN_HEIGHT * 0.7,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 8,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1, shadowRadius: 24, elevation: 16,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  headerLeft: { flex: 1, gap: 8 },
  headerRight: { alignItems: 'flex-end', gap: 8 },
  headerPercentage: { fontSize: 28, fontWeight: '800' },
  dayName: { fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 },
  dateText: { fontSize: 22, fontWeight: '800' },
  dayTypeBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  dayTypeIcon: { fontSize: 14 },
  dayTypeLabel: { fontSize: 13, fontWeight: '700' },
  todayBadge: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5 },
  todayBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  scroll: { flexGrow: 0 },
  statsRow: { flexDirection: 'row', borderRadius: 16, padding: 16, marginBottom: 20, alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', marginBottom: 2 },
  statLabel: { fontSize: 11, fontWeight: '600' },
  statDivider: { width: 1, height: 32 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  habitRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 12 },
  habitIndicator: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  habitIcon: { fontSize: 16 },
  habitName: { flex: 1, fontSize: 15, fontWeight: '600' },
  categoryBreakdown: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  catDot: { width: 8, height: 8, borderRadius: 4 },
  catName: { fontSize: 12, fontWeight: '600' },
  catCount: { fontSize: 11, fontWeight: '700' },
  checkCircle: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  pendingCircle: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pendingDot: { fontSize: 20, lineHeight: 22 },
  emptySection: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 18, fontWeight: '800' },
  emptyText: { fontSize: 14, fontWeight: '500' },
  bottomSpacer: { height: 32 },
});
