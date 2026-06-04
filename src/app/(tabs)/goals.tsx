import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { EmptyState } from '@/components/EmptyState';
import { GoalCard } from '@/components/GoalCard';
import { GoalCompletionModal } from '@/components/GoalCompletionModal';
import { GoalFormModal } from '@/components/GoalFormModal';
import { useGoals } from '@/contexts/GoalsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { Goal, GoalMetric, GOAL_METRIC_LABELS } from '@/types/goal';

export default function GoalsTab() {
  const {
    goals,
    activeGoals,
    completedGoals,
    createGoal,
    removeGoal,
    getGoalProgress,
    newlyCompleted,
    dismissNewlyCompleted,
    goalAchievements,
    goalAchievementDefs,
  } = useGoals();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  const [formVisible, setFormVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [detailGoal, setDetailGoal] = useState<Goal | null>(null);

  const handleCreate = useCallback(() => {
    setEditingGoal(null);
    setFormVisible(true);
  }, []);

  const handleSave = useCallback(
    (data: {
      name: string;
      description: string;
      metric: GoalMetric;
      target: number;
      unit: string;
      color: string;
      icon: string;
      linkedHabitIds: string[];
    }) => {
      createGoal(data);
    },
    [createGoal]
  );

  const handleGoalPress = useCallback((goal: Goal) => {
    setDetailGoal(goal);
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      removeGoal(id);
      setDetailGoal(null);
    },
    [removeGoal]
  );

  const sections = useMemo(() => {
    const items: { title: string; data: Goal[] }[] = [];
    if (activeGoals.length > 0) {
      items.push({ title: 'Activos', data: activeGoals });
    }
    if (completedGoals.length > 0) {
      items.push({ title: 'Completados', data: completedGoals });
    }
    return items;
  }, [activeGoals, completedGoals]);

  if (goals.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader title="Objetivos" />
        <EmptyState
          icon="🎯"
          title="Tus grandes metas"
          message="Crea objetivos a largo plazo y vincúlalos con tus hábitos para ver tu progreso automáticamente."
          actionLabel="Crear Objetivo"
          onAction={handleCreate}
        />
        <GoalFormModal
          visible={formVisible}
          onClose={() => setFormVisible(false)}
          onSave={handleSave}
        />
        <GoalCompletionModal goal={newlyCompleted} onDismiss={dismissNewlyCompleted} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Objetivos" />

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          goalAchievements.length > 0 ? (
            <View style={[styles.achievementsBanner, { backgroundColor: colors.surface }]}>
              <Text style={[styles.achievementsBannerTitle, { color: colors.text }]}>
                Logros de Objetivos
              </Text>
              <View style={styles.achievementsRow}>
                {goalAchievementDefs.map((ach) => {
                  const unlocked = goalAchievements.includes(ach.id);
                  return (
                    <View
                      key={ach.id}
                      style={[
                        styles.achievementChip,
                        { backgroundColor: unlocked ? '#F59E0B' + '18' : colors.borderLight },
                        unlocked && { borderColor: '#F59E0B' },
                      ]}
                    >
                      <Text style={styles.achievementChipIcon}>
                        {unlocked ? ach.icon : '🔒'}
                      </Text>
                      <Text
                        style={[
                          styles.achievementChipName,
                          { color: unlocked ? '#F59E0B' : colors.textMuted },
                        ]}
                        numberOfLines={1}
                      >
                        {ach.name}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null
        }
        renderSectionHeader={({ section: { title, data } }) => (
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
            <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
              {data.length}
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <GoalCard goal={item} onPress={handleGoalPress} />
        )}
      />

      <GoalFormModal
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        onSave={handleSave}
        editingGoal={editingGoal}
      />

      <GoalCompletionModal goal={newlyCompleted} onDismiss={dismissNewlyCompleted} />

      {detailGoal && (
        <GoalDetailOverlay
          goal={detailGoal}
          progress={getGoalProgress(detailGoal)}
          onClose={() => setDetailGoal(null)}
          onDelete={handleDelete}
        />
      )}

      <Pressable
        onPress={handleCreate}
        style={[styles.fab, { backgroundColor: '#7C5CFC', shadowColor: '#7C5CFC' }]}
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>
    </View>
  );
}

function GoalDetailOverlay({
  goal,
  progress,
  onClose,
  onDelete,
}: {
  goal: Goal;
  progress: { current: number; target: number; percent: number };
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const { colors } = useAppTheme();
  const isCompleted = !!goal.completedAt;
  const color = isCompleted ? '#34D399' : goal.color;

  const weekHistory = useMemo(() => {
    const today = new Date();
    const days: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const entry = goal.history.find((h) => h.date === key);
      days.push({
        label: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][d.getDay()],
        value: entry?.value ?? 0,
      });
    }
    return days;
  }, [goal.history]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Pressable style={[styles.overlay, { backgroundColor: colors.overlay }]} onPress={onClose} />
      <View style={[styles.detailSheet, { backgroundColor: colors.surfaceElevated }]}>
        <View style={styles.detailHandle}>
          <View style={[styles.detailHandleBar, { backgroundColor: colors.border }]} />
        </View>

        <View style={styles.detailHeader}>
          <View style={[styles.detailIconBox, { backgroundColor: color + '18' }]}>
            <Text style={styles.detailIcon}>{goal.icon}</Text>
          </View>
          <Text style={[styles.detailName, { color: colors.text }]}>{goal.name}</Text>
          {goal.description ? (
            <Text style={[styles.detailDesc, { color: colors.textSecondary }]}>
              {goal.description}
            </Text>
          ) : null}
        </View>

        <View style={styles.detailProgressSection}>
          <View style={[styles.detailProgressTrack, { backgroundColor: colors.borderLight }]}>
            <View
              style={[
                styles.detailProgressFill,
                { backgroundColor: color, width: `${Math.min(progress.percent, 100)}%` },
              ]}
            />
          </View>
          <View style={styles.detailProgressMeta}>
            <Text style={[styles.detailPercent, { color }]}>
              {Math.round(progress.percent)}%
            </Text>
            <Text style={[styles.detailRatio, { color: colors.textSecondary }]}>
              {progress.current} / {progress.target}
            </Text>
          </View>
        </View>

        <View style={[styles.detailInfoRow, { backgroundColor: colors.background }]}>
          <DetailInfoItem label="Tipo" value={GOAL_METRIC_LABELS[goal.metric]} colors={colors} />
          <DetailInfoItem
            label="Vinculados"
            value={`${goal.linkedHabitIds.length} hábitos`}
            colors={colors}
          />
          <DetailInfoItem label="Creado" value={goal.createdAt} colors={colors} />
          {isCompleted && goal.completedAt ? (
            <DetailInfoItem
              label="Completado"
              value={new Date(goal.completedAt).toLocaleDateString('es-ES')}
              colors={colors}
            />
          ) : null}
        </View>

        {weekHistory.length > 0 && (
          <View style={styles.historySection}>
            <Text style={[styles.historyTitle, { color: colors.text }]}>Últimos 7 días</Text>
            <View style={styles.historyBars}>
              {weekHistory.map((day, i) => {
                const maxVal = Math.max(...weekHistory.map((d) => d.value), 1);
                const barH = maxVal > 0 ? (day.value / maxVal) * 100 : 0;
                return (
                  <View key={i} style={styles.historyBarCol}>
                    <Text style={[styles.historyBarValue, { color: colors.textMuted }]}>
                      {day.value > 0 ? day.value : ''}
                    </Text>
                    <View style={[styles.historyBarTrack, { backgroundColor: colors.borderLight }]}>
                      <View
                        style={[
                          styles.historyBarFill,
                          {
                            backgroundColor: color,
                            height: `${Math.max(barH, 4)}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.historyBarLabel, { color: colors.textMuted }]}>
                      {day.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <Pressable
          onPress={() => onDelete(goal.id)}
          style={[styles.deleteBtn, { borderColor: colors.error + '30' }]}
        >
          <Text style={[styles.deleteBtnText, { color: colors.error }]}>Eliminar Objetivo</Text>
        </Pressable>
      </View>
    </View>
  );
}

function DetailInfoItem({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View style={styles.detailInfoItem}>
      <Text style={[styles.detailInfoLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.detailInfoValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 8 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  sectionCount: { fontSize: 14, fontWeight: '600' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: { color: '#FFFFFF', fontSize: 28, fontWeight: '300', marginTop: -2 },
  overlay: { ...StyleSheet.absoluteFillObject },
  detailSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 36,
    maxHeight: '80%',
  },
  detailHandle: { alignItems: 'center', paddingTop: 10, paddingBottom: 6 },
  detailHandleBar: { width: 40, height: 5, borderRadius: 3 },
  detailHeader: { alignItems: 'center', paddingHorizontal: 24, paddingBottom: 16 },
  detailIconBox: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  detailIcon: { fontSize: 32 },
  detailName: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  detailDesc: { fontSize: 14, fontWeight: '500', textAlign: 'center', marginTop: 4 },
  detailProgressSection: { paddingHorizontal: 24, marginBottom: 20 },
  detailProgressTrack: { height: 10, borderRadius: 5, overflow: 'hidden' },
  detailProgressFill: { height: '100%', borderRadius: 5 },
  detailProgressMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  detailPercent: { fontSize: 22, fontWeight: '800' },
  detailRatio: { fontSize: 14, fontWeight: '600' },
  detailInfoRow: {
    flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 24,
    borderRadius: 16, padding: 12, marginBottom: 16,
  },
  detailInfoItem: { width: '50%', paddingVertical: 6, paddingHorizontal: 4 },
  detailInfoLabel: { fontSize: 11, fontWeight: '600' },
  detailInfoValue: { fontSize: 15, fontWeight: '700', marginTop: 2 },
  historySection: { paddingHorizontal: 24, marginBottom: 16 },
  historyTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  historyBars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 100 },
  historyBarCol: { alignItems: 'center', flex: 1 },
  historyBarValue: { fontSize: 10, fontWeight: '600', marginBottom: 4 },
  historyBarTrack: {
    width: 8,
    height: 60,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  historyBarFill: { width: '100%', borderRadius: 4 },
  historyBarLabel: { fontSize: 10, fontWeight: '600', marginTop: 4 },
  deleteBtn: {
    marginHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  deleteBtnText: { fontSize: 14, fontWeight: '700' },
  achievementsBanner: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 8,
  },
  achievementsBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  achievementsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  achievementChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
    gap: 4,
  },
  achievementChipIcon: { fontSize: 22 },
  achievementChipName: { fontSize: 9, fontWeight: '600', textAlign: 'center' },
});
