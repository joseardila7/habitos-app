import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { DayDetailModal } from '@/components/DayDetailModal';
import { useHabits } from '@/contexts/HabitsContext';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { WEEKDAYS_SHORT_DISPLAY } from '@/types/habit';
import { MONTHS } from '@/constants/days';
import { getCurrentStreak, getMaxStreak, MONTHLY_LEVEL_COLORS } from '@/utils/stats';

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getLevel(completed: number, total: number): number {
  if (total === 0 || completed === 0) return 0;
  const ratio = completed / total;
  if (ratio >= 1) return 4;
  if (ratio >= 0.67) return 3;
  if (ratio >= 0.34) return 2;
  return 1;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getCompletedOnDate(habits: { completedDates: string[] }[], dateKey: string): number {
  return habits.filter((h) => h.completedDates.includes(dateKey)).length;
}

export default function CalendarTab() {
  const { colors } = useAppTheme();
  const { habits } = useHabits();
  const { checklist, updateChecklist } = useOnboarding();
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  useEffect(() => {
    if (!checklist.openedCalendar) {
      updateChecklist({ openedCalendar: true });
    }
  }, [checklist.openedCalendar, updateChecklist]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const today = new Date();
  const todayStr = formatDateKey(today);

  const daysArray = useMemo(() => {
    const total = daysInMonth(year, month);
    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
    const result: { day: number; dateKey: string; date: Date }[] = [];

    for (let d = 1; d <= total; d++) {
      const date = new Date(year, month, d);
      result.push({ day: d, dateKey: formatDateKey(date), date });
    }
    return { firstDay, days: result };
  }, [year, month]);

  const handleDayPress = useCallback((date: Date) => {
    setSelectedDay(date);
  }, []);

  const closeModal = useCallback(() => setSelectedDay(null), []);

  const streaks = useMemo(() => ({
    current: getCurrentStreak(habits),
    max: getMaxStreak(habits),
  }), [habits]);

  const stats = useMemo(() => {
    const total = habits.length;
    let activeDays = 0;
    let perfectDays = 0;

    const dayBuckets = new Map<string, number>();
    habits.forEach((h) => {
      h.completedDates.forEach((d) => {
        dayBuckets.set(d, (dayBuckets.get(d) ?? 0) + 1);
      });
    });

    for (const count of dayBuckets.values()) {
      if (count > 0) activeDays++;
      if (total > 0 && count >= total) perfectDays++;
    }

    return { activeDays, perfectDays };
  }, [habits]);

  const dayCells = useMemo(() => {
    const cells: React.ReactNode[] = [];

    for (let i = 0; i < daysArray.firstDay; i++) {
      cells.push(<View key={`empty-${i}`} style={styles.dayCell} />);
    }

    for (const { day, dateKey, date } of daysArray.days) {
      const completed = getCompletedOnDate(habits, dateKey);
      const level = getLevel(completed, habits.length);
      const isToday = dateKey === todayStr;

      cells.push(
        <DayCell
          key={`calendar-day-${dateKey}`}
          day={day}
          level={level}
          isToday={isToday}
          onPress={() => handleDayPress(date)}
        />
      );
    }

    return cells;
  }, [daysArray, habits, todayStr, handleDayPress]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Calendario" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <StatsRow stats={stats} streaks={streaks} />

        <View style={[styles.calendarCard, { backgroundColor: colors.surface }]}>
          <View style={styles.monthNav}>
            <Pressable onPress={prevMonth} style={[styles.navBtn, { backgroundColor: colors.background }]} hitSlop={8}>
              <Text style={[styles.navArrow, { color: colors.text }]}>‹</Text>
            </Pressable>
            <Text style={[styles.monthTitle, { color: colors.text }]}>
              {MONTHS[month]} {year}
            </Text>
            <Pressable onPress={nextMonth} style={[styles.navBtn, { backgroundColor: colors.background }]} hitSlop={8}>
              <Text style={[styles.navArrow, { color: colors.text }]}>›</Text>
            </Pressable>
          </View>

          <View style={styles.weekHeader}>
            {WEEKDAYS_SHORT_DISPLAY.map((wd, index) => (
              <Text key={`weekday-${index}`} style={[styles.weekDayText, { color: colors.textMuted }]}>{wd}</Text>
            ))}
          </View>

          <View style={styles.daysGrid}>{dayCells}</View>

          <View style={[styles.legend, { borderTopColor: colors.borderLight }]}>
            <Text style={[styles.legendLabel, { color: colors.textMuted }]}>Menos</Text>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <View
                key={`legend-level-${lvl}`}
                style={[
                  styles.legendBox,
                  { backgroundColor: MONTHLY_LEVEL_COLORS[lvl] || colors.borderLight },
                  lvl === 0 && { borderWidth: 1, borderColor: colors.border },
                ]}
              />
            ))}
            <Text style={[styles.legendLabel, { color: colors.textMuted }]}>Más</Text>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <DayDetailModal
        visible={selectedDay !== null}
        date={selectedDay ?? new Date()}
        habits={habits}
        onClose={closeModal}
      />
    </View>
  );
}

function DayCell({
  day,
  level,
  isToday,
  onPress,
}: {
  day: number;
  level: number;
  isToday: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.85,
      damping: 12,
      stiffness: 200,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      damping: 12,
      stiffness: 200,
      useNativeDriver: true,
    }).start();
  };

  const bgColor = level === 0 ? 'transparent' : MONTHLY_LEVEL_COLORS[level] || colors.primary + '20';

  return (
    <View style={styles.dayCell}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [
          styles.dayTouchable,
          pressed && styles.dayPressed,
        ]}
      >
        <Animated.View
          style={[
            styles.dayInner,
            { backgroundColor: bgColor, transform: [{ scale: scaleAnim }] },
            level === 0 && { borderWidth: 1, borderColor: colors.borderLight },
            isToday && { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primary + '12' },
            level >= 4 && { backgroundColor: colors.primary, borderWidth: 1, borderColor: colors.primary },
          ]}
        >
          {level >= 4 && (
            <Text style={[styles.dayPerfectIcon, { color: colors.white }]}>✓</Text>
          )}
          <Text
            style={[
              styles.dayNumber,
              { color: colors.text },
              level === 0 && { color: colors.textMuted },
              level >= 3 && level < 4 && { color: colors.white },
              level >= 4 && { color: colors.white, fontWeight: '900' },
              isToday && { color: colors.primary, fontWeight: '900' },
            ]}
          >
            {day}
          </Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

function StatsRow({
  stats,
  streaks,
}: {
  stats: { activeDays: number; perfectDays: number };
  streaks: { current: number; max: number };
}) {
  const { colors } = useAppTheme();
  const items = [
    { icon: '🔥', label: 'Racha actual', value: `${streaks.current} días` },
    { icon: '⚡', label: 'Mejor racha', value: `${streaks.max} días` },
    { icon: '📅', label: 'Días activos', value: `${stats.activeDays}` },
    { icon: '💎', label: 'Días perfectos', value: `${stats.perfectDays}` },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.statsScroll}
      style={styles.statsContainer}
    >
      {items.map((item, i) => (
        <View key={`stat-${i}`} style={[styles.statCard, { backgroundColor: colors.surface, shadowColor: colors.black }, i === items.length - 1 && { marginRight: 20 }]}>
          <Text style={styles.statIcon}>{item.icon}</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>{item.value}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>{item.label}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },
  bottomSpacer: { height: 32 },

  statsContainer: { marginTop: 4, marginBottom: 8 },
  statsScroll: { paddingLeft: 20, gap: 10 },
  statCard: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minWidth: 110,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    alignItems: 'center',
    gap: 2,
  },
  statIcon: { fontSize: 20 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', textAlign: 'center' },

  calendarCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 16,
    paddingBottom: 12,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrow: { fontSize: 20, fontWeight: '700' },
  monthTitle: { fontSize: 17, fontWeight: '800' },

  weekHeader: { flexDirection: 'row', marginBottom: 6 },
  weekDayText: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700' },

  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', aspectRatio: 1, padding: 1.5 },
  dayTouchable: { flex: 1, borderRadius: 8 },
  dayPressed: { opacity: 0.7 },
  dayInner: { flex: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dayNumber: { fontSize: 12, fontWeight: '700' },
  dayPerfectIcon: { fontSize: 10, fontWeight: '800', position: 'absolute', top: 1, right: 4 },

  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  legendLabel: { fontSize: 10, fontWeight: '600', marginHorizontal: 4 },
  legendBox: { width: 14, height: 14, borderRadius: 3 },
});
