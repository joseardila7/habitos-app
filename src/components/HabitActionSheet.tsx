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
import { Habit } from '@/types/habit';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ActionItem {
  icon: string;
  label: string;
  color?: string;
  destructive?: boolean;
  onPress: () => void;
}

interface HabitActionSheetProps {
  visible: boolean;
  habit: Habit | null;
  onClose: () => void;
  onEdit: (habit: Habit) => void;
  onDuplicate?: (habit: Habit) => void;
  onSaveAsTemplate?: (habit: Habit) => void;
  onTogglePause: (habit: Habit) => void;
  onToggleArchive: (habit: Habit) => void;
  onMoveToTrash: (habit: Habit) => void;
  onRestore: (habit: Habit) => void;
  onPermanentDelete: (habit: Habit) => void;
}

export function HabitActionSheet({
  visible,
  habit,
  onClose,
  onEdit,
  onDuplicate,
  onSaveAsTemplate,
  onTogglePause,
  onToggleArchive,
  onMoveToTrash,
  onRestore,
  onPermanentDelete,
}: HabitActionSheetProps) {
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

  if (!visible || !habit) return null;

  const actions: ActionItem[] = [];

  if (habit.status === 'active') {
    actions.push(
      { icon: '✏️', label: 'Editar', onPress: () => { onEdit(habit); onClose(); } },
      { icon: '⏸️', label: 'Pausar', onPress: () => { onTogglePause(habit); onClose(); } },
      { icon: '📦', label: 'Archivar', onPress: () => { onToggleArchive(habit); onClose(); } },
      { icon: '📋', label: 'Duplicar', onPress: () => { onDuplicate?.(habit); onClose(); } },
      { icon: '💾', label: 'Guardar como plantilla', onPress: () => { onSaveAsTemplate?.(habit); onClose(); } },
      { icon: '🗑️', label: 'Eliminar', destructive: true, onPress: () => { onMoveToTrash(habit); onClose(); } },
    );
  } else if (habit.status === 'paused') {
    actions.push(
      { icon: '▶️', label: 'Reanudar', onPress: () => { onTogglePause(habit); onClose(); } },
      { icon: '📦', label: 'Archivar', onPress: () => { onToggleArchive(habit); onClose(); } },
      { icon: '🗑️', label: 'Eliminar', destructive: true, onPress: () => { onMoveToTrash(habit); onClose(); } },
    );
  } else if (habit.status === 'archived') {
    actions.push(
      { icon: '↩️', label: 'Restaurar', onPress: () => { onRestore(habit); onClose(); } },
      { icon: '🗑️', label: 'Eliminar', destructive: true, onPress: () => { onMoveToTrash(habit); onClose(); } },
    );
  } else if (habit.status === 'deleted') {
    actions.push(
      { icon: '↩️', label: 'Restaurar', onPress: () => { onRestore(habit); onClose(); } },
      { icon: '⚠️', label: 'Borrar definitivamente', destructive: true, onPress: () => { onPermanentDelete(habit); onClose(); } },
    );
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.overlay, { backgroundColor: colors.overlay, opacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[styles.sheet, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black, transform: [{ translateY }] }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={styles.header}>
          <Text style={styles.headerIcon}>{habit.icon}</Text>
          <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>{habit.name}</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.borderLight }]} />
        {actions.map((action, i) => (
          <Pressable
            key={`action-${i}`}
            onPress={action.onPress}
            style={({ pressed }) => [styles.actionRow, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.actionIcon}>{action.icon}</Text>
            <Text
              style={[
                styles.actionLabel,
                { color: action.destructive ? colors.error : colors.text },
              ]}
            >
              {action.label}
            </Text>
          </Pressable>
        ))}
        <Pressable onPress={onClose} style={[styles.cancelBtn, { backgroundColor: colors.background }]}>
          <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancelar</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1, shadowRadius: 24, elevation: 16,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  headerIcon: { fontSize: 24 },
  headerTitle: { fontSize: 18, fontWeight: '800', flex: 1 },
  divider: { height: 1, marginBottom: 8 },
  actionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingVertical: 14, paddingHorizontal: 4,
  },
  actionIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  actionLabel: { fontSize: 16, fontWeight: '600' },
  cancelBtn: {
    marginTop: 12, borderRadius: 14, paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: { fontSize: 16, fontWeight: '700' },
});
