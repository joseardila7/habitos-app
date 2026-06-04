import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActiveChallengeBlock } from '@/components/dashboard/ActiveChallengeBlock';
import { CustomizeDashboardSheet } from '@/components/dashboard/CustomizeDashboardSheet';
import { FeaturedGoalBlock } from '@/components/dashboard/FeaturedGoalBlock';
import { QuickStatsBlock } from '@/components/dashboard/QuickStatsBlock';
import { RecentActivityBlock } from '@/components/dashboard/RecentActivityBlock';
import { StreakBlock } from '@/components/dashboard/StreakBlock';
import { TodaySummaryBlock } from '@/components/dashboard/TodaySummaryBlock';
import { AppHeader } from '@/components/AppHeader';
import { BadgeShowcase } from '@/components/home/BadgeShowcase';
import { ConfirmModal } from '@/components/ConfirmModal';
import { DayDetailModal } from '@/components/DayDetailModal';
import { EmptyState } from '@/components/EmptyState';
import { GamificationOverlay } from '@/components/GamificationOverlay';
import { HabitActionSheet } from '@/components/HabitActionSheet';
import { HabitCard } from '@/components/HabitCard';
import { HabitFormModal } from '@/components/HabitFormModal';
import { BeginnerChecklist } from '@/components/onboarding/BeginnerChecklist';
import { ContextualTip } from '@/components/onboarding/ContextualTip';
import { useCategories } from '@/contexts/CategoriesContext';
import { useChallenges } from '@/contexts/ChallengesContext';
import { useDashboard } from '@/contexts/DashboardContext';
import { useHabits } from '@/contexts/HabitsContext';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useTemplates } from '@/contexts/TemplatesContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { Habit } from '@/types/habit';
import { DashboardBlockId } from '@/types/dashboard';

type HabitFormData = {
  id?: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: Habit['category'];
  goalType: Habit['goalType'];
  dailyGoal: string;
  time?: string;
  daysOfWeek: number[];
  frequency: Habit['frequency'];
  reminder: Habit['reminder'];
};

type SortMode = 'default' | 'name' | 'category' | 'time' | 'streak' | 'progress' | 'newest' | 'oldest';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'default', label: 'Por defecto' },
  { value: 'name', label: 'Nombre' },
  { value: 'category', label: 'Categoría' },
  { value: 'time', label: 'Hora' },
  { value: 'streak', label: 'Racha' },
  { value: 'newest', label: 'Más recientes' },
  { value: 'oldest', label: 'Más antiguos' },
];

export default function InicioTab() {
  const {
    habits,
    todayPending,
    todayCompleted,
    toggleHabit,
    createHabit,
    updateHabit,
    duplicateHabit,
    pauseHabit,
    resumeHabit,
    archiveHabit,
    restoreHabit,
    moveToTrash,
    permanentDelete,
    toggleFavorite,
    level,
    levelProgress,
    floatingItems,
    confettiItems,
  } = useHabits();

  const { config, toggleBlock, moveBlock } = useDashboard();
  const { activeChallenges } = useChallenges();
  const { categories, getCategoryName, getCategoryColor, getCategoryIcon } = useCategories();
  const { addTemplate } = useTemplates();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { checklist, shownTips, markTipShown, updateChecklist } = useOnboarding();

  const [showChecklist, setShowChecklist] = useState(true);
  const [activeTip, setActiveTip] = useState<string | null>(null);
  const [tipMessage, setTipMessage] = useState('');

  const checklistCompleted = checklist.createdFirstHabit && checklist.completedFirstHabit && checklist.achievedFirstStreak && checklist.openedCalendar && checklist.openedStats;
  const isNewUser = !checklistCompleted && Object.values(checklist).some((v) => !v);

  useEffect(() => {
    if (habits.length > 0 && !checklist.createdFirstHabit) {
      updateChecklist({ createdFirstHabit: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habits.length, checklist.createdFirstHabit]);

  useEffect(() => {
    if (todayCompleted.length > 0 && !checklist.completedFirstHabit) {
      updateChecklist({ completedFirstHabit: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayCompleted.length, checklist.completedFirstHabit]);

  useEffect(() => {
    if (!checklist.achievedFirstStreak && habits.some((h) => h.streak >= 3)) {
      updateChecklist({ achievedFirstStreak: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habits, checklist.achievedFirstStreak]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [actionSheetHabit, setActionSheetHabit] = useState<Habit | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ habit: Habit; type: 'trash' | 'delete' } | null>(null);
  const [customizeVisible, setCustomizeVisible] = useState(false);
  const [detailChallenge, setDetailChallenge] = useState<typeof activeChallenges[0] | null>(null);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [showSortPicker, setShowSortPicker] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const hasContent = habits.length > 0;

  const toggleCategoryCollapse = useCallback((catId: string) => {
    setCollapsedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  }, []);

  const handleCreate = useCallback(() => {
    setEditingHabit(null);
    setModalVisible(true);
  }, []);

  const handleEdit = useCallback(
    (idOrHabit: string | Habit) => {
      const id = typeof idOrHabit === 'string' ? idOrHabit : idOrHabit.id;
      const habit = habits.find((h) => h.id === id);
      if (habit) {
        setEditingHabit(habit);
        setModalVisible(true);
      }
    },
    [habits]
  );

  const handleOptions = useCallback((habit: Habit) => {
    setActionSheetHabit(habit);
  }, []);

  const handleSave = useCallback(
    (data: HabitFormData) => {
      if (data.id) {
        updateHabit(data as HabitFormData & { id: string });
      } else {
        createHabit(data);
      }
      setModalVisible(false);
      setEditingHabit(null);
    },
    [createHabit, updateHabit]
  );

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setEditingHabit(null);
  }, []);

  const confirmTrash = useCallback((habit: Habit) => {
    setActionSheetHabit(null);
    setConfirmAction({ habit, type: 'trash' });
  }, []);

  const confirmDelete = useCallback((habit: Habit) => {
    setActionSheetHabit(null);
    setConfirmAction({ habit, type: 'delete' });
  }, []);

  const handleConfirmAction = useCallback(() => {
    if (!confirmAction) return;
    if (confirmAction.type === 'trash') {
      moveToTrash(confirmAction.habit.id);
    } else {
      permanentDelete(confirmAction.habit.id);
    }
    setConfirmAction(null);
  }, [confirmAction, moveToTrash, permanentDelete]);

  const handleTogglePause = useCallback((habit: Habit) => {
    if (habit.status === 'paused') {
      resumeHabit(habit.id);
    } else {
      pauseHabit(habit.id);
    }
  }, [pauseHabit, resumeHabit]);

  const handleToggleArchive = useCallback((habit: Habit) => {
    archiveHabit(habit.id);
  }, [archiveHabit]);

  const handleRestore = useCallback((habit: Habit) => {
    restoreHabit(habit.id);
  }, [restoreHabit]);

  const handleDuplicate = useCallback((habit: Habit) => {
    duplicateHabit(habit.id);
  }, [duplicateHabit]);

  const handleSaveAsTemplate = useCallback((habit: Habit) => {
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
  }, [addTemplate]);

  const handleMoveUp = useCallback((idx: number) => { if (idx > 0) moveBlock(idx, idx - 1); }, [moveBlock]);
  const handleMoveDown = useCallback((idx: number) => { if (idx < config.length - 1) moveBlock(idx, idx + 1); }, [moveBlock, config.length]);

  const activeOnly = useMemo(() => habits.filter((h) => h.status === 'active'), [habits]);

  const sortedHabits = useMemo(() => {
    let list = [...activeOnly];
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          getCategoryName(h.category).toLowerCase().includes(q) ||
          (h.tags && h.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }
    switch (sortMode) {
      case 'name': list.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'category': list.sort((a, b) => a.category.localeCompare(b.category)); break;
      case 'time': list.sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99')); break;
      case 'streak': list.sort((a, b) => b.streak - a.streak); break;
      case 'newest': list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
      case 'oldest': list.sort((a, b) => a.createdAt.localeCompare(b.createdAt)); break;
    }
    return list;
  }, [activeOnly, searchQuery, sortMode, getCategoryName]);

  const groupedByCategory = useMemo(() => {
    const groups = new Map<string, Habit[]>();
    for (const h of sortedHabits) {
      const cat = h.category || 'sin-categoria';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat)!.push(h);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => {
      const aIdx = categories.findIndex((c) => c.id === a);
      const bIdx = categories.findIndex((c) => c.id === b);
      return aIdx - bIdx;
    });
  }, [sortedHabits, categories]);

    const TIPS_CONFIG = useMemo(() => {
    if (hasContent && todayPending.length > 0 && !shownTips.includes('tap-complete')) {
      return { id: 'tap-complete', message: 'Pulsa aquí para completar un hábito', icon: '👆' };
    }
    if (hasContent && !shownTips.includes('check-progress-stats')) {
      return { id: 'check-progress-stats', message: 'Consulta tu progreso en Estadísticas', icon: '📊' };
    }
    if (activeChallenges.length > 0 && !shownTips.includes('challenges-motivation')) {
      return { id: 'challenges-motivation', message: 'Los retos te ayudan a mantener la motivación', icon: '🏆' };
    }
    return null;
  }, [hasContent, todayPending.length, activeChallenges.length, shownTips]);

  useEffect(() => {
    if (TIPS_CONFIG && isNewUser) {
      const timer = setTimeout(() => setActiveTip(TIPS_CONFIG.id), 1500);
      setTipMessage(TIPS_CONFIG.message);
      return () => clearTimeout(timer);
    }
  }, [TIPS_CONFIG, isNewUser]);

  const BLOCK_RENDERERS: Record<DashboardBlockId, (index: number) => React.ReactNode> = useMemo(
    () => ({
      'today-summary': (i) => <TodaySummaryBlock key="today-summary" index={i} />,
      streak: (i) => <StreakBlock key="streak" index={i} />,
      'featured-goal': (i) => <FeaturedGoalBlock key="featured-goal" index={i} onPress={() => {}} />,
      'active-challenge': (i) => (
        <ActiveChallengeBlock key="active-challenge" index={i} onPress={() => setDetailChallenge(activeChallenges[0] || null)} />
      ),
      'recent-activity': (i) => <RecentActivityBlock key="recent-activity" index={i} />,
      'quick-stats': (i) => <QuickStatsBlock key="quick-stats" index={i} />,
    }),
    [activeChallenges]
  );

  if (!hasContent) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader title="Inicio" level={level} xpProgress={levelProgress} />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingBottom: 90 + insets.bottom }]}>
          {showChecklist && !checklistCompleted && (
            <BeginnerChecklist onDismiss={() => setShowChecklist(false)} />
          )}
          <EmptyState
            icon="🌱"
            title="Tu primer hábito empieza aquí"
            message="Crea tu primer hábito y comienza a construir la rutina que siempre has querido."
            actionLabel="Crear hábito"
            onAction={handleCreate}
          />
        </ScrollView>
        <HabitFormModal visible={modalVisible} onClose={handleCloseModal} onSave={handleSave} editingHabit={editingHabit} />
      </View>
    );
  }

  const blockCount = config.length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Inicio"
        subtitle="Tu panel de control"
        level={level}
        xpProgress={levelProgress}
        action={
          <Pressable onPress={() => setCustomizeVisible(true)} style={({ pressed }) => [styles.smallBtn, pressed && { opacity: 0.6 }]}>
            <Text style={{ fontSize: 18 }}>⚙️</Text>
          </Pressable>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingBottom: 90 + insets.bottom }]}>
        <View style={styles.dashboardGrid}>
          {config.map((blockId, idx) => {
            const renderer = BLOCK_RENDERERS[blockId];
            return renderer ? renderer(idx) : null;
          })}
        </View>

        {blockCount === 0 && (
          <View style={styles.emptyBlocks}>
            <Text style={{ fontSize: 40 }}>📋</Text>
            <Text style={[styles.emptyBlocksText, { color: colors.textMuted }]}>Todos los bloques están ocultos</Text>
            <Pressable onPress={() => setCustomizeVisible(true)} style={[styles.restoreBtn, { backgroundColor: colors.primary }]}>
              <Text style={styles.restoreBtnText}>Personalizar dashboard</Text>
            </Pressable>
          </View>
        )}

        {showChecklist && isNewUser && (
          <BeginnerChecklist onDismiss={() => setShowChecklist(false)} />
        )}

        <BadgeShowcase />

        {todayPending.length > 0 && (
          <View style={styles.listSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionLabel, { color: colors.text }]}>
                Pendientes
              </Text>
              <View style={[styles.sectionCount, { backgroundColor: colors.warning + '18' }]}>
                <Text style={[styles.sectionCountText, { color: colors.warning }]}>{todayPending.length}</Text>
              </View>
            </View>
            {todayPending.map((h) => (
              <HabitCard key={`pend-${h.id}`} habit={h} onToggle={toggleHabit} onEdit={handleEdit} onOptions={handleOptions} onToggleFavorite={toggleFavorite} showSchedule categoryName={getCategoryName(h.category)} />
            ))}
          </View>
        )}

        {todayCompleted.length > 0 && (
          <View style={styles.listSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                Completados hoy
              </Text>
              <View style={[styles.sectionCount, { backgroundColor: colors.success + '15' }]}>
                <Text style={[styles.sectionCountText, { color: colors.success }]}>{todayCompleted.length}</Text>
              </View>
            </View>
            {todayCompleted.map((h) => (
              <HabitCard key={`done-${h.id}`} habit={h} onToggle={toggleHabit} onEdit={handleEdit} onOptions={handleOptions} onToggleFavorite={toggleFavorite} showSchedule categoryName={getCategoryName(h.category)} />
            ))}
          </View>
        )}

        {todayPending.length === 0 && todayCompleted.length === 0 && (
          <View style={styles.emptySection}>
            <Text style={[styles.emptySectionText, { color: colors.textMuted }]}>
              No hay hábitos programados para hoy. Crea uno nuevo para empezar.
            </Text>
          </View>
        )}

        <View style={styles.searchSortRow}>
          <TextInput
            style={[styles.searchInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            placeholder="Buscar por nombre, categoría o etiqueta..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Pressable
            onPress={() => setShowSortPicker((s) => !s)}
            style={[styles.sortBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={{ fontSize: 16 }}>↕️</Text>
          </Pressable>
        </View>

        {showSortPicker && (
          <View style={[styles.sortPicker, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {SORT_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => { setSortMode(opt.value); setShowSortPicker(false); }}
                style={[styles.sortOption, sortMode === opt.value && { backgroundColor: colors.primary + '15' }]}
              >
                <Text style={[styles.sortOptionText, { color: sortMode === opt.value ? colors.primary : colors.text }]}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {groupedByCategory.map(([catId, catHabits]) => {
          const catName = getCategoryName(catId);
          const catColor = getCategoryColor(catId);
          const catIcon = getCategoryIcon(catId);
          const collapsed = collapsedCategories[catId];
          return (
            <View key={`group-${catId}`} style={styles.categoryGroup}>
              <Pressable
                onPress={() => toggleCategoryCollapse(catId)}
                style={[styles.categoryHeader, { borderLeftColor: catColor }]}
              >
                <Text style={styles.catIcon}>{catIcon}</Text>
                <Text style={[styles.catName, { color: colors.text }]}>{catName}</Text>
                <View style={[styles.catCount, { backgroundColor: catColor + '15' }]}>
                  <Text style={[styles.catCountText, { color: catColor }]}>{catHabits.length}</Text>
                </View>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>{collapsed ? '▶' : '▼'}</Text>
              </Pressable>
              {!collapsed && (
                <View style={styles.listSection}>
                  {catHabits.map((h) => (
                    <HabitCard key={`cat-${h.id}`} habit={h} onToggle={toggleHabit} onEdit={handleEdit} onOptions={handleOptions} onToggleFavorite={toggleFavorite} categoryName={getCategoryName(h.category)} />
                  ))}
                </View>
              )}
            </View>
          );
        })}

        <View style={{ height: 16 }} />
      </ScrollView>

      <Pressable
        onPress={handleCreate}
        style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary, bottom: 24 + insets.bottom }]}
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>

      <CustomizeDashboardSheet visible={customizeVisible} config={config} onToggle={toggleBlock} onMoveUp={handleMoveUp} onMoveDown={handleMoveDown} onClose={() => setCustomizeVisible(false)} />
      <HabitFormModal visible={modalVisible} onClose={handleCloseModal} onSave={handleSave} editingHabit={editingHabit} />
      <HabitActionSheet
        visible={actionSheetHabit !== null} habit={actionSheetHabit} onClose={() => setActionSheetHabit(null)}
        onEdit={handleEdit} onDuplicate={handleDuplicate} onSaveAsTemplate={handleSaveAsTemplate}
        onTogglePause={handleTogglePause} onToggleArchive={handleToggleArchive}
        onMoveToTrash={confirmTrash} onRestore={handleRestore} onPermanentDelete={confirmDelete}
      />
      <ConfirmModal
        visible={confirmAction !== null}
        title={confirmAction?.type === 'trash' ? '¿Mover hábito a la papelera?' : '¿Eliminar hábito definitivamente?'}
        message={confirmAction?.type === 'trash' ? `"${confirmAction?.habit.name}" se moverá a la papelera.` : 'Esta acción no se puede deshacer.'}
        icon={confirmAction?.type === 'trash' ? '🗑️' : '⚠️'}
        confirmLabel={confirmAction?.type === 'trash' ? 'Mover a papelera' : 'Eliminar definitivamente'}
        destructive={confirmAction?.type === 'delete'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
      <GamificationOverlay floatingItems={floatingItems} confettiItems={confettiItems} />
      <DayDetailModal visible={reviewModalVisible} date={new Date()} habits={habits} onClose={() => setReviewModalVisible(false)} />
      {activeTip && isNewUser && (
        <ContextualTip tipId={activeTip} message={tipMessage} onDismiss={(id) => { setActiveTip(null); markTipShown(id); }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingTop: 4 },
  dashboardGrid: { paddingTop: 4 },
  smallBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  emptyBlocks: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyBlocksText: { fontSize: 15, fontWeight: '600' },
  restoreBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, marginTop: 4 },
  restoreBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  listSection: { marginBottom: 4 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, marginBottom: 10 },
  sectionLabel: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  sectionCount: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  sectionCountText: { fontSize: 12, fontWeight: '700' },
  emptySection: { alignItems: 'center', paddingVertical: 32, marginHorizontal: 32 },
  emptySectionText: { fontSize: 14, fontWeight: '500', textAlign: 'center', lineHeight: 20 },
  searchSortRow: { flexDirection: 'row', gap: 8, marginHorizontal: 16, marginBottom: 8 },
  searchInput: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontWeight: '500' },
  sortBtn: { width: 42, height: 42, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  sortPicker: { marginHorizontal: 16, marginBottom: 8, borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  sortOption: { paddingVertical: 10, paddingHorizontal: 16 },
  sortOptionText: { fontSize: 14, fontWeight: '600' },
  categoryGroup: { marginBottom: 4 },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, paddingVertical: 10, paddingHorizontal: 12, borderLeftWidth: 3, borderLeftColor: '#7C5CFC', marginBottom: 4 },
  catIcon: { fontSize: 16 },
  catName: { flex: 1, fontSize: 15, fontWeight: '700' },
  catCount: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  catCountText: { fontSize: 12, fontWeight: '700' },
  fab: { position: 'absolute', right: 24, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  fabIcon: { fontSize: 28, color: '#FFFFFF', fontWeight: '300', marginTop: -2 },
});
