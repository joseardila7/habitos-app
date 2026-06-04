import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { HabitCard } from '@/components/HabitCard';
import { useHabits } from '@/contexts/HabitsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { WEEKDAYS_FULL, WEEKDAYS_SHORT, WEEKDAYS_SHORT_DISPLAY, DAYS_SHORT_DISPLAY, DISPLAY_ORDER } from '@/types/habit';
import { formatDateKey } from '@/utils/stats';
import {
  getHabitsForDay,
  getTodayDayIndex,
  getTomorrowDayIndex,
  getTomorrowHabits,
} from '@/utils/schedule';

export default function PlanningTab() {
  const { colors } = useAppTheme();
  const { activeHabits: habits, toggleHabit } = useHabits();
  const [selectedDay, setSelectedDay] = useState(getTodayDayIndex());

  const tomorrowHabits = useMemo(() => getTomorrowHabits(habits), [habits]);

  const weekHabits = useMemo(() => {
    return DISPLAY_ORDER.map((dayIndex) => ({
      dayIndex,
      label: WEEKDAYS_FULL[dayIndex],
      shortLabel: WEEKDAYS_SHORT[dayIndex],
      habits: getHabitsForDay(habits, dayIndex),
    }));
  }, [habits]);

  const selectedDayHabits = useMemo(
    () => getHabitsForDay(habits, selectedDay),
    [habits, selectedDay]
  );

  const today = getTodayDayIndex();
  const tomorrow = getTomorrowDayIndex();

  const selectedDateKey = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + (selectedDay - d.getDay()));
    return formatDateKey(d);
  }, [selectedDay]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Planificación" subtitle="Tus hábitos programados" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {tomorrowHabits.length > 0 && (
          <View style={[styles.tomorrowCard, { backgroundColor: colors.primary + '10', borderLeftColor: colors.primary }]}>
            <View style={styles.tomorrowHeader}>
              <Text style={styles.tomorrowIcon}>🌅</Text>
              <View>
                <Text style={[styles.tomorrowTitle, { color: colors.text }]}>Mañana {WEEKDAYS_FULL[tomorrow]}</Text>
                <Text style={[styles.tomorrowCount, { color: colors.textSecondary }]}>{tomorrowHabits.length} hábitos</Text>
              </View>
            </View>
            {tomorrowHabits.slice(0, 4).map((h) => (
              <View key={`tm-${h.id}`} style={styles.tomorrowHabitRow}>
                <Text style={styles.tomorrowHabitIcon}>{h.icon}</Text>
                <Text style={[styles.tomorrowHabitName, { color: colors.text }]}>{h.name}</Text>
                {h.time && <Text style={[styles.tomorrowHabitTime, { color: colors.primary }]}>{h.time}</Text>}
              </View>
            ))}
            {tomorrowHabits.length > 4 && (
              <Text style={[styles.tomorrowMore, { color: colors.textSecondary }]}>+{tomorrowHabits.length - 4} más</Text>
            )}
          </View>
        )}

        <View style={styles.daySelector}>
          {DISPLAY_ORDER.map((jsIdx, displayIdx) => {
            const isToday = today === jsIdx;
            const isSelected = selectedDay === jsIdx;
            const hasHabits = weekHabits[displayIdx].habits.length > 0;
            return (
              <Pressable
                key={`day-${jsIdx}`}
                onPress={() => setSelectedDay(jsIdx)}
                style={[styles.dayBtn, { backgroundColor: colors.surface }, isSelected && { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.dayBtnLabel, { color: colors.textMuted }, isSelected && { color: colors.white }]}>
                  {WEEKDAYS_SHORT_DISPLAY[displayIdx]}
                </Text>
                <Text style={[styles.dayBtnNum, { color: colors.text }, isSelected && { color: colors.white }]}>
                  {DAYS_SHORT_DISPLAY[displayIdx]}
                </Text>
                {hasHabits && (
                  <View style={[styles.dayDot, { backgroundColor: colors.primary }, isSelected && { backgroundColor: colors.white }]} />
                )}
                {isToday && (
                  <View style={[styles.todayIndicator, { backgroundColor: colors.primary }]}>
                    <Text style={[styles.todayIndicatorText, { color: colors.white }]}>Hoy</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.daySection}>
          <Text style={[styles.daySectionTitle, { color: colors.text }]}>
            {selectedDay === today ? 'Hoy' : WEEKDAYS_FULL[selectedDay]}
          </Text>
          <Text style={[styles.daySectionCount, { color: colors.textMuted }]}>
            {selectedDayHabits.length} hábitos programados
          </Text>

          {selectedDayHabits.length > 0 ? (
            selectedDayHabits.map((h) => (
              <HabitCard key={`plan-${h.id}`} habit={h} onToggle={toggleHabit} showSchedule completedDateKey={selectedDateKey} />
            ))
          ) : (
            <View style={styles.emptyDay}>
              <Text style={styles.emptyDayIcon}>📅</Text>
              <Text style={[styles.emptyDayText, { color: colors.textMuted }]}>Sin hábitos este día</Text>
            </View>
          )}
        </View>

        <View style={[styles.weekOverview, { backgroundColor: colors.surface }]}>
          <Text style={[styles.weekOverviewTitle, { color: colors.text }]}>Vista semanal</Text>
          {weekHabits.map(({ dayIndex, label, shortLabel, habits: dayHabits }) => {
            const isToday = dayIndex === today;
            const pct = habits.length > 0 ? Math.round((dayHabits.length / habits.length) * 100) : 0;
            return (
              <Pressable
                key={`wo-${dayIndex}`}
                onPress={() => setSelectedDay(dayIndex)}
                style={[styles.weekRow, { borderBottomColor: colors.borderLight }, isToday && { backgroundColor: colors.primary + '08', borderRadius: 8, paddingHorizontal: 4 }]}
              >
                <View style={styles.weekDayCol}>
                  <Text style={[styles.weekDayLabel, { color: colors.text }, isToday && { color: colors.primary }]}>
                    {shortLabel}
                  </Text>
                  {isToday && <View style={[styles.weekTodayDot, { backgroundColor: colors.primary }]} />}
                </View>
                <View style={styles.weekBarCol}>
                  <View style={[styles.weekBarTrack, { backgroundColor: colors.borderLight }]}>
                    <View style={[styles.weekBarFill, { backgroundColor: colors.primary, width: `${pct}%` }]} />
                  </View>
                </View>
                <Text style={[styles.weekCount, { color: colors.textSecondary }]}>{dayHabits.length}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },

  tomorrowCard: {
    marginHorizontal: 20, marginBottom: 16,
    borderRadius: 16, padding: 16, borderLeftWidth: 3,
  },
  tomorrowHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  tomorrowIcon: { fontSize: 28 },
  tomorrowTitle: { fontSize: 16, fontWeight: '800' },
  tomorrowCount: { fontSize: 12, fontWeight: '600' },
  tomorrowHabitRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, paddingLeft: 4 },
  tomorrowHabitIcon: { fontSize: 16 },
  tomorrowHabitName: { flex: 1, fontSize: 14, fontWeight: '600' },
  tomorrowHabitTime: { fontSize: 12, fontWeight: '700' },
  tomorrowMore: { textAlign: 'center', paddingTop: 6, fontSize: 12, fontWeight: '600' },

  daySelector: { flexDirection: 'row', gap: 6, marginHorizontal: 20, marginBottom: 16 },
  dayBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 10, gap: 2,
    borderRadius: 14,
  },
  dayBtnLabel: { fontSize: 11, fontWeight: '600' },
  dayBtnNum: { fontSize: 16, fontWeight: '800' },
  dayDot: { width: 5, height: 5, borderRadius: 2.5, marginTop: 2 },
  todayIndicator: {
    position: 'absolute', top: -4, right: -4,
    borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1,
  },
  todayIndicatorText: { fontSize: 8, fontWeight: '800' },

  daySection: { marginBottom: 16 },
  daySectionTitle: { fontSize: 20, fontWeight: '800', marginHorizontal: 24, marginBottom: 2 },
  daySectionCount: { fontSize: 13, fontWeight: '500', marginHorizontal: 24, marginBottom: 12 },
  emptyDay: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  emptyDayIcon: { fontSize: 32 },
  emptyDayText: { fontSize: 14, fontWeight: '500' },

  weekOverview: {
    marginHorizontal: 20, borderRadius: 16, padding: 16,
  },
  weekOverviewTitle: { fontSize: 16, fontWeight: '800', marginBottom: 14 },
  weekRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1 },
  weekDayCol: { width: 32, alignItems: 'center', gap: 2 },
  weekDayLabel: { fontSize: 13, fontWeight: '700' },
  weekTodayDot: { width: 4, height: 4, borderRadius: 2 },
  weekBarCol: { flex: 1 },
  weekBarTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  weekBarFill: { height: '100%', borderRadius: 3 },
  weekCount: { fontSize: 13, fontWeight: '700', minWidth: 20, textAlign: 'right' },
});
