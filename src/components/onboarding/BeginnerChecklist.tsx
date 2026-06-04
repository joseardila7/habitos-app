import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { useHabits } from '@/contexts/HabitsContext';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useAppTheme } from '@/hooks/useAppTheme';

interface ChecklistItem {
  id: keyof import('@/contexts/OnboardingContext').ChecklistState;
  label: string;
  icon: string;
  xp: number;
}

const ITEMS: ChecklistItem[] = [
  { id: 'createdFirstHabit', label: 'Crear primer hábito', icon: '🌱', xp: 50 },
  { id: 'completedFirstHabit', label: 'Completar primer hábito', icon: '✅', xp: 30 },
  { id: 'achievedFirstStreak', label: 'Conseguir primera racha (3 días)', icon: '🔥', xp: 100 },
  { id: 'openedCalendar', label: 'Abrir el calendario', icon: '📅', xp: 20 },
  { id: 'openedStats', label: 'Ver estadísticas', icon: '📊', xp: 20 },
];

const TOTAL_XP = ITEMS.reduce((sum, i) => sum + i.xp, 0);

interface BeginnerChecklistProps {
  onDismiss?: () => void;
}

export function BeginnerChecklist({ onDismiss }: BeginnerChecklistProps) {
  const { colors } = useAppTheme();
  const { checklist, updateChecklist } = useOnboarding();
  const { earnXp, burstConfetti } = useHabits();

  const completedCount = useMemo(
    () => ITEMS.filter((item) => checklist[item.id]).length,
    [checklist]
  );

  const progress = completedCount / ITEMS.length;
  const allDone = completedCount === ITEMS.length;

  const handleItemPress = (itemId: keyof typeof checklist) => {
    if (!checklist[itemId]) {
      const item = ITEMS.find((i) => i.id === itemId);
      if (item) {
        earnXp(item.xp);
        burstConfetti(colors.primary);
      }
      updateChecklist({ [itemId]: true });
    }
  };

  return (
    <Animated.View
      entering={FadeInUp.duration(400).springify()}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.primary + '25' }]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Primeros pasos</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {completedCount} de {ITEMS.length} completados
          </Text>
        </View>
        <Text style={[styles.xpBadge, { color: colors.primary }]}>+{TOTAL_XP} XP</Text>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progress * 100}%`,
              backgroundColor: allDone ? colors.success : colors.primary,
            },
          ]}
        />
      </View>

      <View style={styles.list}>
        {ITEMS.map((item) => {
          const done = checklist[item.id];
          return (
            <Pressable
              key={item.id}
              onPress={() => handleItemPress(item.id)}
              style={[styles.item, { borderBottomColor: colors.borderLight }]}
            >
              <View style={[styles.checkCircle, done ? { backgroundColor: colors.success } : { backgroundColor: colors.borderLight, borderColor: colors.border }]}>
                <Text style={styles.checkText}>{done ? '✓' : item.icon}</Text>
              </View>
              <Text style={[styles.itemLabel, { color: done ? colors.textSecondary : colors.text }, done && styles.itemDone]}>
                {item.label}
              </Text>
              <Text style={[styles.itemXp, { color: colors.primary }]}>+{item.xp}</Text>
            </Pressable>
          );
        })}
      </View>

      {allDone ? (
        <View style={[styles.doneBanner, { backgroundColor: colors.success + '15' }]}>
          <Text style={[styles.doneText, { color: colors.success }]}>
            🎉 ¡Todos los pasos completados!
          </Text>
        </View>
      ) : (
        <Text style={[styles.hint, { color: colors.textMuted }]}>
          Toca cada paso para marcarlo como completado
        </Text>
      )}

      {onDismiss && (
        <Pressable onPress={onDismiss} style={styles.dismissBtn}>
          <Text style={[styles.dismissText, { color: colors.textMuted }]}>Cerrar</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: '800' },
  subtitle: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  xpBadge: { fontSize: 16, fontWeight: '800' },
  progressTrack: { height: 5, borderRadius: 3, overflow: 'hidden', marginBottom: 16 },
  progressFill: { height: '100%', borderRadius: 3 },
  list: { gap: 2 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  checkCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  checkText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  itemLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
  itemDone: { textDecorationLine: 'line-through' },
  itemXp: { fontSize: 13, fontWeight: '700' },
  doneBanner: { borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 12 },
  doneText: { fontSize: 15, fontWeight: '700' },
  hint: { fontSize: 12, fontWeight: '500', textAlign: 'center', marginTop: 12 },
  dismissBtn: { alignItems: 'center', paddingTop: 8, paddingBottom: 4 },
  dismissText: { fontSize: 13, fontWeight: '600' },
});
