import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CategoryFormModal } from '@/components/CategoryFormModal';
import { ChallengeCard } from '@/components/ChallengeCard';
import { ConfirmModal } from '@/components/ConfirmModal';
import { useAchievements } from '@/contexts/AchievementsContext';
import { useCategories } from '@/contexts/CategoriesContext';
import { useChallenges } from '@/contexts/ChallengesContext';
import { useHabits } from '@/contexts/HabitsContext';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useTemplates } from '@/contexts/TemplatesContext';
import { useThemeContext } from '@/contexts/ThemeContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useNotifications } from '@/hooks/useNotifications';
import * as backupService from '@/services/backup/backupService';
import { BackupData, MergeStrategy } from '@/services/backup/backupService';
import { Habit } from '@/types/habit';
import Constants from 'expo-constants';
import { RARITY_COLORS } from '@/types/achievement';
import {
  countActiveDays,
  countPerfectDays,
  countTotalCompletions,
  getCurrentStreak,
  getMaxStreak,
  getDailyAverage,
  getConsistencyPercentage,
} from '@/utils/stats';

export default function ProfileTab() {
  const { habits, activeHabits, trashHabits, level, totalXp, nextLevelXp, currentLevelXp, restoreHabit, permanentDelete } = useHabits();
  const [showTrash, setShowTrash] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);
  const { activeChallenges, completedChallenges, totalCompleted, totalCount } = useChallenges();
  const { custom, favorites, deleteTemplate, duplicateTemplate, toggleFavorite } = useTemplates();
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importData, setImportData] = useState<BackupData | null>(null);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { resetOnboarding } = useOnboarding();
  const notifications = useNotifications();
  const { rescheduleAll } = notifications;
  const { themeMode, setThemeMode, theme } = useThemeContext();
  const colors = theme.colors;

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      await backupService.exportBackup();
      showToast('success', 'Copia creada correctamente');
    } catch {
      showToast('error', 'Error al exportar los datos');
    }
    setExporting(false);
  }, [showToast]);

  const handlePickImport = useCallback(async () => {
    setImporting(true);
    try {
      const { data, error } = await backupService.pickAndValidateBackup();
      if (error) {
        showToast('error', error);
      } else if (data) {
        setImportData(data);
        setShowImportModal(true);
      }
    } catch {
      showToast('error', 'Error al leer el archivo');
    }
    setImporting(false);
  }, [showToast]);

  const handleImport = useCallback(async (strategy: MergeStrategy) => {
    if (!importData) return;
    setImporting(true);
    setShowImportModal(false);
    try {
      await backupService.importBackup(importData, strategy);
      showToast('success', strategy === 'replace'
        ? 'Datos reemplazados correctamente'
        : 'Datos fusionados correctamente');
    } catch {
      showToast('error', 'Error al importar los datos');
    }
    setImportData(null);
    setImporting(false);
  }, [importData, showToast]);

  const handleDeleteAll = useCallback(async () => {
    setShowDeleteModal(false);
    try {
      await backupService.deleteAllData();
      showToast('success', 'Todos los datos han sido eliminados');
    } catch {
      showToast('error', 'Error al borrar los datos');
    }
  }, [showToast]);

  const stats = useMemo(
    () => ({
      currentStreak: getCurrentStreak(habits),
      maxStreak: getMaxStreak(habits),
      activeDays: countActiveDays(habits),
      perfectDays: countPerfectDays(habits),
      totalCompletions: countTotalCompletions(habits),
      dailyAvg: getDailyAverage(habits),
      consistency: getConsistencyPercentage(habits),
    }),
    [habits]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Perfil" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.avatarCard, { backgroundColor: colors.surface }]}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.background }]}>
            <Text style={styles.avatarText}>
              {habits.length > 0 ? '🎯' : '🌱'}
            </Text>
          </View>
          <Text style={[styles.username, { color: colors.text }]}>Hábitos App</Text>
          <View style={[styles.levelBadge, { backgroundColor: colors.primary + '15' }]}>
            <Text style={[styles.levelBadgeText, { color: colors.primary }]}>Nivel {level}</Text>
          </View>
          <Text style={[styles.xpTotal, { color: colors.textSecondary }]}>{totalXp} XP totales</Text>
          {nextLevelXp > currentLevelXp && (
            <>
              <View style={[styles.xpBarContainer, { backgroundColor: colors.borderLight }]}>
                <View
                  style={[
                    styles.xpBarFill,
                    {
                      width: `${Math.min(((totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100, 100)}%`,
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.xpNext, { color: colors.textMuted }]}>
                {nextLevelXp - totalXp} XP para nivel {level + 1}
              </Text>
            </>
          )}
        </View>

        <View style={styles.statsGrid}>
          <ProfileStat icon="📋" label="Activos" value={activeHabits.length.toString()} colors={colors} />
          <ProfileStat icon="🔥" label="Racha máx" value={`${stats.maxStreak} días`} colors={colors} />
          <ProfileStat icon="📅" label="Días activos" value={`${stats.activeDays}`} colors={colors} />
          <ProfileStat icon="💎" label="Días perfectos" value={`${stats.perfectDays}`} colors={colors} />
          <ProfileStat icon="🏆" label="Total" value={`${stats.totalCompletions}`} colors={colors} />
          <ProfileStat icon="📊" label="Promedio" value={`${stats.dailyAvg}`} colors={colors} />
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Logros</Text>
          <RecentAchievements />
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Desafíos</Text>
          <View style={styles.achievementMiniRow}>
            <Text style={[styles.achievementMiniPct, { color: colors.primary }]}>
              {totalCompleted}/{totalCount}
            </Text>
            <View style={[styles.achievementMiniTrack, { backgroundColor: colors.borderLight }]}>
              <View
                style={[
                  styles.achievementMiniFill,
                  { backgroundColor: colors.primary, width: `${totalCount > 0 ? (totalCompleted / totalCount) * 100 : 0}%` },
                ]}
              />
            </View>
          </View>
          {activeChallenges.length > 0 ? (
            activeChallenges.slice(0, 3).map((c) => (
              <ChallengeCard key={`prof-ch-${c.id}`} challenge={c} compact />
            ))
          ) : (
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No hay desafíos activos</Text>
          )}
          {completedChallenges.length > 0 && (
            <Text style={[styles.viewAllText, { color: colors.primary }]}>
              {completedChallenges.length} completados
            </Text>
          )}
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <CategoriesManager colors={colors} habits={habits} />
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Plantillas</Text>
          <View style={[styles.templateStats, { backgroundColor: colors.background }]}>
            <Text style={[styles.templateStatsText, { color: colors.textSecondary }]}>
              {custom.length} personalizadas · {favorites.length} favoritas
            </Text>
          </View>
          {custom.length > 0 ? (
            <View style={styles.templateList}>
              {custom.map((t) => (
                <View key={`prof-tpl-${t.id}`} style={[styles.templateItem, { borderBottomColor: colors.borderLight }]}>
                  <View style={[styles.templateIconBox, { backgroundColor: colors.primary + '12' }]}>
                    <Text style={{ fontSize: 18 }}>{t.icon}</Text>
                  </View>
                  <Text style={[styles.templateItemName, { color: colors.text }]} numberOfLines={1}>{t.name}</Text>
                  <Pressable onPress={() => toggleFavorite(t.id)} hitSlop={8} style={styles.tempAction}>
                    <Text style={{ fontSize: 14 }}>{t.isFavorite ? '⭐' : '☆'}</Text>
                  </Pressable>
                  <Pressable onPress={() => duplicateTemplate(t.id)} hitSlop={8} style={styles.tempAction}>
                    <Text style={{ fontSize: 14, color: colors.textMuted }}>📋</Text>
                  </Pressable>
                  <Pressable onPress={() => deleteTemplate(t.id)} hitSlop={8} style={styles.tempAction}>
                    <Text style={{ fontSize: 14, color: colors.error }}>🗑️</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              Guarda hábitos como plantilla desde la pantalla principal
            </Text>
          )}
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Notificaciones</Text>
          <NotificationSection
            permission={notifications.permission}
            isSettingUp={notifications.isSettingUp}
            onRequestPermission={notifications.requestPermissionAction}
            onSendTest={notifications.sendTest}
            onCancelAll={notifications.cancelAll}
            onRescheduleAll={() => rescheduleAll(habits)}
            onGetScheduled={async () => {
              const list = await notifications.getScheduled();
              return list.map((n) => {
                const trigger = n.trigger;
                let dateStr = '';
                if (trigger && typeof trigger === 'object' && 'date' in trigger) {
                  const d = new Date((trigger as { date: number | Date }).date);
                  dateStr = d.toLocaleDateString('es-ES', {
                    weekday: 'short', day: 'numeric', month: 'short',
                    hour: '2-digit', minute: '2-digit',
                  });
                } else if (trigger && typeof trigger === 'object' && 'seconds' in trigger) {
                  dateStr = `en ${(trigger as { seconds: number }).seconds}s`;
                } else {
                  dateStr = 'programada';
                }
                return { identifier: n.identifier, date: dateStr, title: n.content.title || n.content.body || '' };
              });
            }}
          />
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Apariencia</Text>
          <View style={styles.themeRow}>
            {(['system', 'light', 'dark'] as const).map((mode) => (
              <Pressable
                key={mode}
                onPress={() => setThemeMode(mode)}
                style={[
                  styles.themeOption,
                  { backgroundColor: colors.background },
                  themeMode === mode && { backgroundColor: colors.primary + '20', borderColor: colors.primary },
                ]}
              >
                <Text style={[styles.themeIcon, { color: themeMode === mode ? colors.primary : colors.textSecondary }]}>
                  {mode === 'system' ? '📱' : mode === 'light' ? '☀️' : '🌙'}
                </Text>
                <Text style={[styles.themeLabel, { color: themeMode === mode ? colors.primary : colors.textSecondary }]}>
                  {mode === 'system' ? 'Sistema' : mode === 'light' ? 'Claro' : 'Oscuro'}
                </Text>
                {themeMode === mode && <Text style={[styles.themeCheck, { color: colors.primary }]}>✓</Text>}
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Onboarding</Text>
          <Text style={[styles.syncDescription, { color: colors.textMuted, marginBottom: 12 }]}>
            Si necesitas volver a ver la introducción, puedes reiniciar el onboarding desde aquí.
          </Text>
          <Pressable
            onPress={() => resetOnboarding()}
            style={[styles.dangerBtn, { backgroundColor: colors.primary + '12' }]}
          >
            <Text style={{ fontSize: 16 }}>🔄</Text>
            <Text style={[styles.dangerBtnLabel, { color: colors.primary }]}>Reiniciar onboarding</Text>
          </Pressable>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Sincronización en la nube</Text>
          <View style={[styles.syncStatusRow, { backgroundColor: colors.background }]}>
            <Text style={styles.syncIcon}>☁️</Text>
            <View style={styles.syncInfo}>
              <Text style={[styles.syncStatusLabel, { color: colors.textMuted }]}>Estado</Text>
              <Text style={[styles.syncStatusValue, { color: colors.textSecondary }]}>Próximamente</Text>
            </View>
          </View>
          <Text style={[styles.syncDescription, { color: colors.textMuted }]}>
            La sincronización con cuenta estará disponible más adelante. Tus datos se guardan ahora mismo en este dispositivo.
          </Text>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Datos y copia de seguridad</Text>
          <View style={styles.backupRow}>
            <Pressable
              onPress={handleExport}
              disabled={exporting}
              style={[styles.backupBtn, { backgroundColor: colors.background }, exporting && { opacity: 0.6 }]}
            >
              <Text style={styles.backupBtnIcon}>📤</Text>
              <Text style={[styles.backupBtnLabel, { color: colors.text }]}>Exportar datos</Text>
            </Pressable>
            <Pressable
              onPress={handlePickImport}
              disabled={importing}
              style={[styles.backupBtn, { backgroundColor: colors.background }, importing && { opacity: 0.6 }]}
            >
              <Text style={styles.backupBtnIcon}>📥</Text>
              <Text style={[styles.backupBtnLabel, { color: colors.text }]}>Importar datos</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => setShowDeleteModal(true)}
            style={[styles.dangerBtn, { backgroundColor: colors.error + '12' }]}
          >
            <Text style={{ fontSize: 16 }}>🗑️</Text>
            <Text style={[styles.dangerBtnLabel, { color: colors.error }]}>Borrar todos los datos</Text>
          </Pressable>
        </View>

        {trashHabits.length > 0 && (
          <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
            <Pressable onPress={() => setShowTrash(!showTrash)} style={styles.trashHeader}>
              <View style={styles.trashHeaderLeft}>
                <Text style={styles.trashIcon}>🗑️</Text>
                <View>
                  <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Papelera</Text>
                  <Text style={[styles.trashSubtitle, { color: colors.textMuted }]}>
                    {trashHabits.length} hábito{trashHabits.length !== 1 ? 's' : ''} · Restaura antes de 30 días
                  </Text>
                </View>
              </View>
              <Text style={[styles.trashArrow, { color: colors.textMuted }]}>{showTrash ? '▲' : '▼'}</Text>
            </Pressable>

            {showTrash && (
              <View style={styles.trashList}>
                {trashHabits.map((h) => (
                  <View key={`trash-${h.id}`} style={[styles.trashItem, { borderBottomColor: colors.borderLight }]}>
                    <Text style={styles.trashItemIcon}>{h.icon}</Text>
                    <Text style={[styles.trashItemName, { color: colors.text }]} numberOfLines={1}>{h.name}</Text>
                    <Pressable onPress={() => restoreHabit(h.id)} hitSlop={8} style={styles.trashAction}>
                      <Text style={[styles.trashActionText, { color: colors.primary }]}>↩️</Text>
                    </Pressable>
                    <Pressable onPress={() => setDeleteTarget(h)} hitSlop={8} style={styles.trashAction}>
                      <Text style={[styles.trashActionText, { color: colors.error }]}>✕</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        <View style={[styles.footerCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.footerTitle, { color: colors.text }]}>Hábitos App</Text>
          <Text style={[styles.footerVersion, { color: colors.textMuted }]}>Versión 1.0.0</Text>
          <Text style={[styles.footerBuild, { color: colors.textMuted }]}>Construye mejores hábitos, un día a la vez</Text>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={deleteTarget !== null}
        title="¿Eliminar hábito definitivamente?"
        message={`"${deleteTarget?.name ?? ''}" se eliminará permanentemente. Esta acción no se puede deshacer.`}
        icon="⚠️"
        confirmLabel="Eliminar definitivamente"
        destructive
        onConfirm={() => {
          if (deleteTarget) permanentDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        visible={showDeleteModal}
        title="Borrar todos los datos"
        message="Esto eliminará todos tus datos de este dispositivo. También se cancelarán todas las notificaciones programadas. Esta acción no se puede deshacer."
        icon="⚠️"
        confirmLabel="Borrar definitivamente"
        destructive
        onConfirm={handleDeleteAll}
        onCancel={() => setShowDeleteModal(false)}
      />

      {showImportModal && importData && (
        <ImportModal
          data={importData}
          onImport={handleImport}
          onCancel={() => { setShowImportModal(false); setImportData(null); }}
          colors={colors}
        />
      )}

      {toast && <ToastMessage type={toast.type} text={toast.text} onDone={() => setToast(null)} />}
    </View>
  );
}

function ProfileStat({ icon, label, value, colors }: { icon: string; label: string; value: string; colors: any }) {
  return (
    <View style={[styles.statItem, { backgroundColor: colors.surface }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

function RecentAchievements() {
  const theme = useAppTheme();
  const { unlocked, achievementDefs, totalUnlocked, totalCount } = useAchievements();
  const unlockedSet = new Set(unlocked.map((e) => e.achievementId));

  if (totalCount === 0) {
    return (
      <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>Aún no hay logros. ¡Empieza a crear hábitos!</Text>
    );
  }

  const recent = achievementDefs
    .filter((d) => unlockedSet.has(d.id))
    .slice(0, 4);

  return (
    <View>
      <View style={styles.achievementMiniRow}>
        <Text style={[styles.achievementMiniPct, { color: theme.colors.primary }]}>
          {totalUnlocked}/{totalCount}
        </Text>
        <View style={[styles.achievementMiniTrack, { backgroundColor: theme.colors.borderLight }]}>
          <View
            style={[
              styles.achievementMiniFill,
              { backgroundColor: theme.colors.primary, width: `${totalCount > 0 ? (totalUnlocked / totalCount) * 100 : 0}%` },
            ]}
          />
        </View>
      </View>
      {recent.length > 0 ? (
        <View style={styles.achievementList}>
          {recent.map((d) => (
            <View key={`prof-ach-${d.id}`} style={[styles.achievementItem, { borderBottomColor: theme.colors.borderLight }]}>
              <View
                style={[
                  styles.achievementIconBox,
                  { backgroundColor: RARITY_COLORS[d.rarity] + '18' },
                ]}
              >
                <Text style={styles.achievementIcon}>{d.icon}</Text>
              </View>
              <Text style={[styles.achievementLabel, { color: theme.colors.text }]}>{d.name}</Text>
              <View style={[styles.rarityDot, { backgroundColor: RARITY_COLORS[d.rarity] }]} />
            </View>
          ))}
        </View>
      ) : (
        <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>Aún no hay logros. ¡Sigue así!</Text>
      )}
    </View>
  );
}

function SettingRow({ icon, label, value, colors }: { icon: string; label: string; value: string; colors: any }) {
  return (
    <View style={[styles.settingRow, { borderBottomColor: colors.borderLight }]}>
      <Text style={styles.settingIcon}>{icon}</Text>
      <Text style={[styles.settingLabel, { color: colors.text }]}>{label}</Text>
      <Text style={[styles.settingValue, { color: colors.textMuted }]}>{value}</Text>
    </View>
  );
}

const isExpoGo = !!Constants.expoVersion;

function NotificationSection({
  permission,
  isSettingUp,
  onRequestPermission,
  onSendTest,
  onCancelAll,
  onRescheduleAll,
  onGetScheduled,
}: {
  permission: string;
  isSettingUp: boolean;
  onRequestPermission: () => Promise<string>;
  onSendTest: () => Promise<void>;
  onCancelAll: () => Promise<void>;
  onRescheduleAll: () => Promise<Record<string, string[]>>;
  onGetScheduled: () => Promise<{ identifier: string; date: string; title: string }[]>;
}) {
  const [sending, setSending] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [scheduled, setScheduled] = useState<{ identifier: string; date: string; title: string }[] | null>(null);
  const [showScheduled, setShowScheduled] = useState(false);
  const theme = useAppTheme();
  const STATUS_MAP: Record<string, { label: string; color: string; icon: string }> = {
    granted: { label: 'Activadas', color: theme.colors.success || '#34D399', icon: '✅' },
    denied: { label: 'Denegadas', color: theme.colors.error || '#FF6B6B', icon: '🚫' },
    undetermined: { label: 'Sin solicitar', color: theme.colors.warning || '#F59E0B', icon: '❓' },
  };
  const status = STATUS_MAP[permission] || STATUS_MAP.undetermined;

  const handleRequest = async () => { await onRequestPermission(); };
  const handleTest = async () => { setSending(true); await onSendTest(); setTimeout(() => setSending(false), 2000); };
  const handleCancelAll = async () => { setCancelling(true); await onCancelAll(); setScheduled(null); setTimeout(() => setCancelling(false), 1500); };
  const handleRescheduleAll = async () => { setRescheduling(true); await onRescheduleAll(); setScheduled(null); setTimeout(() => setRescheduling(false), 2000); };
  const handleViewScheduled = async () => {
    if (showScheduled) { setShowScheduled(false); return; }
    const list = await onGetScheduled();
    setScheduled(list);
    setShowScheduled(true);
  };

  return (
    <View>
      <View style={[styles.notifStatusRow, { backgroundColor: theme.colors.background }]}>
        <Text style={styles.notifStatusIcon}>{status.icon}</Text>
        <View style={styles.notifStatusInfo}>
          <Text style={[styles.notifStatusLabel, { color: theme.colors.textMuted }]}>Estado</Text>
          <Text style={[styles.notifStatusValue, { color: status.color }]}>
            {isSettingUp ? 'Cargando...' : status.label}
          </Text>
        </View>
      </View>

      {isExpoGo && !isSettingUp && (
        <View style={[styles.expoGoBanner, { backgroundColor: theme.colors.warning + '20' }]}>
          <Text style={styles.expoGoIcon}>⚠️</Text>
          <Text style={[styles.expoGoText, { color: theme.colors.textSecondary }]}>
            Las notificaciones pueden estar limitadas en Expo Go. Para probarlas correctamente usa una development build.
          </Text>
        </View>
      )}

      {permission !== 'granted' && !isSettingUp && (
        <Pressable onPress={handleRequest} style={[styles.notifActionBtn, { backgroundColor: theme.colors.primary, shadowColor: theme.colors.primary }]}>
          <Text style={{ color: theme.colors.white, fontSize: 15, fontWeight: '700' }}>Activar notificaciones</Text>
        </Pressable>
      )}

      {permission === 'granted' && !isSettingUp && (
        <View style={styles.notifActions}>
          <Pressable onPress={handleTest} disabled={sending} style={[styles.notifMiniBtn, { backgroundColor: theme.colors.background }, sending && { opacity: 0.6 }]}>
            <Text style={[styles.notifMiniBtnText, { color: theme.colors.text }]}>{sending ? '✓ Enviada' : '🔔 Probar'}</Text>
          </Pressable>
          <Pressable onPress={handleCancelAll} disabled={cancelling} style={[styles.notifMiniBtn, { backgroundColor: theme.colors.background }, { borderWidth: 1, borderColor: theme.colors.error + '30' }, cancelling && { opacity: 0.6 }]}>
            <Text style={[styles.notifMiniBtnText, { color: theme.colors.error }]}>{cancelling ? '✓ Canceladas' : '✕ Cancelar todas'}</Text>
          </Pressable>
          <Pressable onPress={handleRescheduleAll} disabled={rescheduling} style={[styles.notifMiniBtn, { backgroundColor: theme.colors.background }, rescheduling && { opacity: 0.6 }]}>
            <Text style={[styles.notifMiniBtnText, { color: theme.colors.text }]}>{rescheduling ? '✓ Reprogramadas' : '🔄 Reprogramar'}</Text>
          </Pressable>
        </View>
      )}

      {permission === 'granted' && !isSettingUp && (
        <Pressable onPress={handleViewScheduled} style={[styles.notifActionBtn, { marginTop: 12, backgroundColor: theme.colors.background, shadowColor: theme.colors.primary }]}>
          <Text style={{ color: theme.colors.text, fontSize: 15, fontWeight: '700' }}>
            {showScheduled ? 'Ocultar programadas' : '📋 Ver programadas'}
          </Text>
        </Pressable>
      )}

      {showScheduled && scheduled && (
        <View style={styles.scheduledList}>
          {scheduled.length === 0 ? (
            <Text style={[styles.scheduledEmpty, { color: theme.colors.textMuted }]}>No hay notificaciones programadas</Text>
          ) : (
            scheduled.map((n) => (
              <View key={n.identifier} style={[styles.scheduledItem, { backgroundColor: theme.colors.background }]}>
                <Text style={[styles.scheduledItemText, { color: theme.colors.text }]}>{n.title}</Text>
                <Text style={[styles.scheduledItemDate, { color: theme.colors.textSecondary }]}>{n.date}</Text>
              </View>
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },
  avatarCard: {
    alignItems: 'center', paddingVertical: 32,
    marginHorizontal: 20, marginTop: 8, marginBottom: 20,
    borderRadius: 24,
  },
  avatarCircle: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  avatarText: { fontSize: 40 },
  username: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  levelBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, marginBottom: 8 },
  levelBadgeText: { fontSize: 14, fontWeight: '800' },
  xpTotal: { fontSize: 14, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginHorizontal: 20, marginBottom: 20 },
  statItem: {
    width: '31%', borderRadius: 16, padding: 12, alignItems: 'center', gap: 2,
  },
  statIcon: { fontSize: 20 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600' },
  sectionCard: {
    marginHorizontal: 20, marginBottom: 20,
    borderRadius: 20, padding: 16,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 14 },
  emptyText: { fontSize: 14, fontWeight: '500', textAlign: 'center', paddingVertical: 20 },
  achievementMiniRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  achievementMiniPct: { fontSize: 14, fontWeight: '800', minWidth: 40 },
  achievementMiniTrack: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  achievementMiniFill: { height: '100%', borderRadius: 3 },
  achievementList: { gap: 4 },
  achievementItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 1 },
  achievementIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  achievementIcon: { fontSize: 18 },
  achievementLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
  rarityDot: { width: 8, height: 8, borderRadius: 4 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1 },
  settingIcon: { fontSize: 18 },
  settingLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  settingValue: { fontSize: 13, fontWeight: '600' },
  xpBarContainer: { height: 6, borderRadius: 3, overflow: 'hidden', width: '80%', marginTop: 8, marginBottom: 4 },
  xpBarFill: { height: '100%', borderRadius: 3 },
  xpNext: { fontSize: 11, fontWeight: '600' },
  viewAllText: { fontSize: 13, fontWeight: '600', textAlign: 'center', paddingTop: 8 },
  footerCard: { alignItems: 'center', paddingVertical: 24, marginHorizontal: 20, gap: 6 },
  footerTitle: { fontSize: 16, fontWeight: '800' },
  footerVersion: { fontSize: 13, fontWeight: '600' },
  footerBuild: { fontSize: 12, fontWeight: '500', textAlign: 'center' },

  expoGoBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, paddingHorizontal: 12,
    borderRadius: 12, marginBottom: 12,
  },
  expoGoIcon: { fontSize: 16 },
  expoGoText: { flex: 1, fontSize: 12, fontWeight: '600', lineHeight: 16 },
  notifStatusRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 4,
    borderRadius: 14, marginBottom: 14,
  },
  notifStatusIcon: { fontSize: 24 },
  notifStatusInfo: { flex: 1 },
  notifStatusLabel: { fontSize: 11, fontWeight: '600' },
  notifStatusValue: { fontSize: 16, fontWeight: '800' },
  notifActionBtn: {
    borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  notifActions: { flexDirection: 'row', gap: 10 },
  notifMiniBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  notifMiniBtnText: { fontSize: 13, fontWeight: '700' },
  scheduledList: { marginTop: 10, gap: 4 },
  scheduledEmpty: { fontSize: 13, fontWeight: '600', textAlign: 'center', paddingVertical: 12 },
  scheduledItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 8, borderRadius: 10 },
  scheduledItemText: { fontSize: 12, fontWeight: '600', flex: 1 },
  scheduledItemDate: { fontSize: 11, fontWeight: '600', marginLeft: 8 },
  themeRow: { flexDirection: 'row', gap: 10 },
  themeOption: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  themeIcon: { fontSize: 18 },
  themeLabel: { fontSize: 13, fontWeight: '700' },
  themeCheck: { fontSize: 14, fontWeight: '800', marginLeft: 2 },
  templateStats: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, marginBottom: 12 },
  templateStatsText: { fontSize: 12, fontWeight: '600' },
  templateList: { gap: 2 },
  templateItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 4, borderBottomWidth: 1 },
  templateIconBox: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  templateItemName: { flex: 1, fontSize: 14, fontWeight: '600' },
  tempAction: { padding: 4 },
  trashHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  trashHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  trashIcon: { fontSize: 20 },
  trashSubtitle: { fontSize: 12, fontWeight: '500', marginTop: 1 },
  trashArrow: { fontSize: 14, fontWeight: '700' },
  trashList: { marginTop: 12, gap: 2 },
  trashItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 1 },
  trashItemIcon: { fontSize: 18 },
  trashItemName: { flex: 1, fontSize: 14, fontWeight: '600' },
  trashAction: { padding: 6 },
  trashActionText: { fontSize: 16, fontWeight: '700' },
  catItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 1 },
  catItemIcon: { fontSize: 16 },
  catItemName: { flex: 1, fontSize: 14, fontWeight: '600' },
  catItemCount: { fontSize: 11, fontWeight: '500', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  catAddBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, marginTop: 4 },
  catAddBtnText: { fontSize: 13, fontWeight: '700' },
  catColorDot: { width: 10, height: 10, borderRadius: 5 },
  syncStatusRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 4,
    borderRadius: 14, marginBottom: 12,
  },
  syncIcon: { fontSize: 24 },
  syncInfo: { flex: 1 },
  syncStatusLabel: { fontSize: 11, fontWeight: '600' },
  syncStatusValue: { fontSize: 16, fontWeight: '800' },
  syncDescription: { fontSize: 13, fontWeight: '500', lineHeight: 18, paddingHorizontal: 4 },
  backupRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  backupBtn: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 14, gap: 6,
  },
  backupBtnIcon: { fontSize: 24 },
  backupBtnLabel: { fontSize: 13, fontWeight: '700' },
  dangerBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, borderRadius: 14, gap: 8,
  },
  dangerBtnLabel: { fontSize: 14, fontWeight: '700' },
  toast: {
    position: 'absolute', bottom: 32, left: 20, right: 20,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 14, paddingHorizontal: 16,
    borderRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  toastIcon: { fontSize: 18 },
  toastText: { flex: 1, fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  importOverlay: { ...StyleSheet.absoluteFillObject },
  importSheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32,
    alignItems: 'center',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1, shadowRadius: 24, elevation: 16,
  },
  importHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  importIcon: { fontSize: 40, marginBottom: 8 },
  importTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center', marginBottom: 16 },
  importInfo: { width: '100%', padding: 14, borderRadius: 14, marginBottom: 16 },
  importInfoLabel: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  importInfoValue: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  importDivider: { height: 1, backgroundColor: 'rgba(0,0,0,0.06)', marginVertical: 8 },
  importStats: { flexDirection: 'row', gap: 8 },
  importStatItem: { flex: 1, alignItems: 'center', gap: 2 },
  importStatValue: { fontSize: 20, fontWeight: '800' },
  importStatLabel: { fontSize: 11, fontWeight: '600' },
  importChoiceText: { fontSize: 14, fontWeight: '600', textAlign: 'center', marginBottom: 14 },
  importButtons: { width: '100%', gap: 10 },
  importBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  importBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  importBtnSecondary: { borderWidth: 1.5 },
  importBtnTextSecondary: { fontSize: 15, fontWeight: '700' },
  activeCat: { backgroundColor: '#7C5CFC' },
  activeCatText: { color: '#FFFFFF' },
});

function CategoriesManager({ colors, habits }: { colors: any; habits: Habit[] }) {
  const { categories, createCategory, updateCategory, deleteCategory } = useCategories();
  const [showForm, setShowForm] = useState(false);
  const [editingCat, setEditingCat] = useState<{ id: string; name: string; icon: string; color: string } | null>(null);

  const handleSave = (data: { name: string; icon: string; color: string }) => {
    if (editingCat) {
      updateCategory(editingCat.id, data);
    } else {
      createCategory(data);
    }
    setShowForm(false);
    setEditingCat(null);
  };

  const handleEdit = (cat: (typeof categories)[0]) => {
    setEditingCat(cat);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteCategory(id);
    setShowForm(false);
    setEditingCat(null);
  };

  return (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Categorías</Text>
        <Text style={{ color: colors.textMuted, fontSize: 12 }}>{categories.length} categorías</Text>
      </View>
      <View style={{ gap: 0 }}>
        {categories.slice(0, 8).map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => handleEdit(cat)}
            style={[styles.catItem, { borderBottomColor: colors.borderLight }]}
          >
            <Text style={styles.catItemIcon}>{cat.icon}</Text>
            <Text style={[styles.catItemName, { color: colors.text }]}>{cat.name}</Text>
            <View style={[styles.catColorDot, { backgroundColor: cat.color }]} />
            <Text style={[styles.catItemCount, { color: cat.color }]}>{habits.filter((h) => h.category === cat.id).length}</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>Editar</Text>
          </Pressable>
        ))}
      </View>
      <Pressable onPress={() => { setEditingCat(null); setShowForm(true); }} style={styles.catAddBtn}>
        <Text style={{ fontSize: 16 }}>➕</Text>
        <Text style={[styles.catAddBtnText, { color: colors.primary }]}>Añadir categoría</Text>
      </Pressable>

      <CategoryFormModal
        visible={showForm}
        onClose={() => { setShowForm(false); setEditingCat(null); }}
        onSave={handleSave}
        onDelete={editingCat ? () => handleDelete(editingCat.id) : undefined}
        editingCategory={editingCat}
      />
    </>
  );
}

function ToastMessage({ type, text, onDone }: { type: 'success' | 'error'; text: string; onDone: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const theme = useAppTheme();
  useEffect(() => {
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(2200),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => onDone());
  }, [opacity, onDone]);
  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: type === 'success' ? '#065F46' : '#991B1B',
          opacity,
        },
      ]}
      pointerEvents="none"
    >
      <Text style={styles.toastIcon}>{type === 'success' ? '✅' : '❌'}</Text>
      <Text style={styles.toastText}>{text}</Text>
    </Animated.View>
  );
}

function ImportModal({
  data,
  onImport,
  onCancel,
  colors,
}: {
  data: BackupData;
  onImport: (strategy: MergeStrategy) => void;
  onCancel: () => void;
  colors: any;
}) {
  const dateStr = useMemo(() => {
    try {
      return new Date(data.exportedAt).toLocaleDateString('es-ES', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return 'fecha desconocida';
    }
  }, [data.exportedAt]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View style={[styles.importOverlay, { backgroundColor: colors.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
      </View>
      <View style={[styles.importSheet, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black }]}>
        <View style={[styles.importHandle, { backgroundColor: colors.border }]} />
        <Text style={styles.importIcon}>📥</Text>
        <Text style={[styles.importTitle, { color: colors.text }]}>Importar copia de seguridad</Text>
        <View style={[styles.importInfo, { backgroundColor: colors.background }]}>
          <Text style={[styles.importInfoLabel, { color: colors.textMuted }]}>Creada el</Text>
          <Text style={[styles.importInfoValue, { color: colors.text }]}>{dateStr}</Text>
          <Text style={[styles.importInfoLabel, { color: colors.textMuted, marginTop: 6 }]}>Versión de la app</Text>
          <Text style={[styles.importInfoValue, { color: colors.text }]}>{data.appVersion}</Text>
          <View style={styles.importDivider} />
          <View style={styles.importStats}>
            <ImportStat label="Hábitos" value={data.habits.length} />
            <ImportStat label="Objetivos" value={data.goals.length} />
            <ImportStat label="Categorías" value={data.categories.length} />
            <ImportStat label="Desafíos" value={data.challenges.length} />
          </View>
        </View>
        <Text style={[styles.importChoiceText, { color: colors.textSecondary }]}>
          ¿Cómo deseas importar los datos?
        </Text>
        <View style={styles.importButtons}>
          <Pressable onPress={() => onImport('replace')} style={[styles.importBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.importBtnText}>Reemplazar datos actuales</Text>
          </Pressable>
          <Pressable onPress={() => onImport('merge')} style={[styles.importBtn, styles.importBtnSecondary, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Text style={[styles.importBtnTextSecondary, { color: colors.text }]}>Fusionar con datos actuales</Text>
          </Pressable>
          <Pressable onPress={onCancel} style={[styles.importBtn, styles.importBtnSecondary, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Text style={[styles.importBtnTextSecondary, { color: colors.textMuted }]}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function ImportStat({ label, value }: { label: string; value: number }) {
  const theme = useAppTheme();
  return (
    <View style={styles.importStatItem}>
      <Text style={[styles.importStatValue, { color: theme.colors.primary }]}>{value}</Text>
      <Text style={[styles.importStatLabel, { color: theme.colors.textMuted }]}>{label}</Text>
    </View>
  );
}
