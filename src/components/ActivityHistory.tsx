import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActivityEntry } from '@/types/activity';
import { ThemeColors } from '@/theme/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

interface ActivityHistoryProps {
  entries: ActivityEntry[];
  hasNew: boolean;
  onMarkSeen: () => void;
  onClearAll: () => void;
}

function formatRelativeTime(isoString: string): string {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 10) return 'Ahora';
  if (diffMin < 1) return `Hace ${diffSec} s`;
  if (diffMin === 1) return 'Hace 1 min';
  if (diffMin < 60) return `Hace ${diffMin} min`;
  if (diffHour === 1) return 'Hace 1 h';
  if (diffHour < 24) return `Hace ${diffHour} h`;
  if (diffDay === 1) return 'Ayer';
  if (diffDay < 7) return `Hace ${diffDay} días`;
  return new Date(isoString).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
  });
}

const TYPE_CONFIG: Record<string, { label: string; colorKey: keyof ThemeColors }> = {
  habit_complete: { label: 'Completado', colorKey: 'success' },
  habit_uncomplete: { label: 'Desmarcado', colorKey: 'warning' },
  habit_pause: { label: 'Pausado', colorKey: 'warning' },
  habit_resume: { label: 'Reanudado', colorKey: 'success' },
  habit_archive: { label: 'Archivado', colorKey: 'textMuted' },
  habit_restore: { label: 'Restaurado', colorKey: 'primary' },
  habit_trash: { label: 'Enviado a papelera', colorKey: 'error' },
  habit_delete: { label: 'Eliminado', colorKey: 'error' },
  habit_edit: { label: 'Editado', colorKey: 'primary' },
  habit_duplicate: { label: 'Duplicado', colorKey: 'primary' },
  habit_template: { label: 'Guardado como plantilla', colorKey: 'primary' },
  xp_earn: { label: 'XP ganado', colorKey: 'primary' },
  xp_spend: { label: 'XP gastado', colorKey: 'error' },
  challenge_complete: { label: 'Reto completado', colorKey: 'primary' },
  achievement_unlock: { label: 'Logro desbloqueado', colorKey: 'primary' },
  goal_complete: { label: 'Objetivo completado', colorKey: 'success' },
  perfect_day: { label: 'Día perfecto', colorKey: 'streak' },
};

export function ActivityHistory({ entries, hasNew, onMarkSeen, onClearAll }: ActivityHistoryProps) {
  const { colors } = useAppTheme();
  const [expanded, setExpanded] = useState(false);

  const grouped = useMemo(() => {
    const today: ActivityEntry[] = [];
    const yesterday: ActivityEntry[] = [];
    const older: ActivityEntry[] = [];

    const todayStr = new Date().toDateString();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = yesterdayDate.toDateString();

    for (const e of entries) {
      const entryDate = new Date(e.createdAt).toDateString();
      if (entryDate === todayStr) today.push(e);
      else if (entryDate === yesterdayStr) yesterday.push(e);
      else older.push(e);
    }
    return { today, yesterday, older };
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, shadowColor: colors.black }]}>
      <Pressable onPress={() => { setExpanded(!expanded); onMarkSeen(); }} style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerIcon}>📋</Text>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Actividad reciente</Text>
          {hasNew && <View style={[styles.newDot, { backgroundColor: colors.primary }]} />}
        </View>
        <Text style={[styles.headerCount, { color: colors.textMuted }]}>{entries.length}</Text>
      </Pressable>

      {expanded && (
        <>
          {grouped.today.length > 0 && (
            <View style={styles.group}>
              <Text style={[styles.groupLabel, { color: colors.textMuted }]}>Hoy</Text>
              {grouped.today.map((e) => (
                <ActivityRow key={e.id} entry={e} colors={colors} />
              ))}
            </View>
          )}

          {grouped.yesterday.length > 0 && (
            <View style={styles.group}>
              <Text style={[styles.groupLabel, { color: colors.textMuted }]}>Ayer</Text>
              {grouped.yesterday.map((e) => (
                <ActivityRow key={e.id} entry={e} colors={colors} />
              ))}
            </View>
          )}

          {grouped.older.length > 0 && (
            <View style={styles.group}>
              <Text style={[styles.groupLabel, { color: colors.textMuted }]}>Anteriores</Text>
              {grouped.older.map((e) => (
                <ActivityRow key={e.id} entry={e} colors={colors} />
              ))}
            </View>
          )}

          <Pressable onPress={onClearAll} style={styles.clearBtn}>
            <Text style={[styles.clearText, { color: colors.error }]}>Limpiar historial</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

function ActivityRow({ entry, colors }: { entry: ActivityEntry; colors: ThemeColors }) {
  const config = TYPE_CONFIG[entry.type] ?? { label: '', colorKey: 'textMuted' };
  const typeColor = colors[config.colorKey] ?? colors.textMuted;
  const relativeTime = formatRelativeTime(entry.createdAt);

  return (
    <View style={[styles.row, { borderBottomColor: colors.borderLight }]}>
      <Text style={styles.rowIcon}>{entry.icon}</Text>
      <View style={styles.rowContent}>
        <Text style={[styles.rowTitle, { color: colors.text }]} numberOfLines={1}>
          {entry.title}
        </Text>
        <Text style={[styles.rowDesc, { color: colors.textMuted }]} numberOfLines={1}>
          {entry.description}
        </Text>
      </View>
      <View style={styles.rowRight}>
        {entry.xp != null && (
          <Text style={[styles.rowXp, { color: entry.xp >= 0 ? colors.success : colors.warning }]}>
            {entry.xp >= 0 ? `+${entry.xp}` : `${entry.xp}`}
          </Text>
        )}
        <Text style={[styles.rowTime, { color: colors.textMuted }]}>{relativeTime}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerIcon: { fontSize: 20 },
  headerTitle: { fontSize: 16, fontWeight: '800' },
  newDot: { width: 8, height: 8, borderRadius: 4 },
  headerCount: { fontSize: 14, fontWeight: '700' },
  group: { paddingHorizontal: 16, marginBottom: 8 },
  groupLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  rowIcon: { fontSize: 18, width: 24, textAlign: 'center' },
  rowContent: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: '700' },
  rowDesc: { fontSize: 12, fontWeight: '500', marginTop: 1 },
  rowRight: { alignItems: 'flex-end', gap: 2 },
  rowXp: { fontSize: 13, fontWeight: '800' },
  rowTime: { fontSize: 11, fontWeight: '500' },
  clearBtn: { alignItems: 'center', paddingVertical: 12, marginTop: 4 },
  clearText: { fontSize: 13, fontWeight: '600' },
});
