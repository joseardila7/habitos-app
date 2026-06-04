import { useCallback, useEffect, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Vibration,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useHabits } from '@/contexts/HabitsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import {
  Goal,
  GoalMetric,
  GOAL_EMOJIS,
  GOAL_METRIC_LABELS,
  GOAL_METRIC_UNITS,
} from '@/types/goal';

const { height: SCREEN_H } = Dimensions.get('window');

const SWIPE_THRESHOLD = 100;

const METRICS: GoalMetric[] = ['contador', 'tiempo', 'cantidad', 'dinero', 'personalizado'];

const COLOR_OPTIONS = [
  '#7C5CFC', '#FF6B6B', '#34D399', '#60A5FA', '#F59E0B',
  '#EC4899', '#8B5CF6', '#F97316', '#14B8A6', '#E11D48',
];

interface GoalFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    description: string;
    metric: GoalMetric;
    target: number;
    unit: string;
    color: string;
    icon: string;
    linkedHabitIds: string[];
  }) => void;
  editingGoal?: Goal | null;
}

function haptic() {
  Vibration.vibrate(8);
}

export function GoalFormModal({ visible, onClose, onSave, editingGoal }: GoalFormModalProps) {
  const { colors } = useAppTheme();
  const { habits } = useHabits();
  const translateY = useSharedValue(SCREEN_H);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [metric, setMetric] = useState<GoalMetric>('contador');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('');
  const [color, setColor] = useState('#7C5CFC');
  const [icon, setIcon] = useState('🎯');
  const [linkedHabitIds, setLinkedHabitIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { stiffness: 250, damping: 30, mass: 0.6 });
    } else {
      translateY.value = SCREEN_H;
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    Keyboard.dismiss();

    if (editingGoal) {
      setName(editingGoal.name);
      setDescription(editingGoal.description);
      setMetric(editingGoal.metric);
      setTarget(String(editingGoal.target));
      setUnit(editingGoal.unit);
      setColor(editingGoal.color);
      setIcon(editingGoal.icon);
      setLinkedHabitIds(editingGoal.linkedHabitIds);
    } else {
      setName('');
      setDescription('');
      setMetric('contador');
      setTarget('');
      setUnit('');
      setColor('#7C5CFC');
      setIcon('🎯');
      setLinkedHabitIds([]);
    }
    setError('');
  }, [editingGoal, visible]);

  useEffect(() => {
    if (metric !== 'personalizado') {
      setUnit(GOAL_METRIC_UNITS[metric]);
    }
  }, [metric]);

  const sheetAnimated = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const toggleLinkedHabit = (habitId: string) => {
    haptic();
    setLinkedHabitIds((prev) =>
      prev.includes(habitId)
        ? prev.filter((id) => id !== habitId)
        : [...prev, habitId]
    );
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    const targetNum = parseFloat(target);
    if (!target.trim() || isNaN(targetNum) || targetNum <= 0) {
      setError('El objetivo debe ser un número mayor que 0');
      return;
    }

    haptic();

    onSave({
      name: name.trim(),
      description: description.trim(),
      metric,
      target: targetNum,
      unit: unit.trim(),
      color,
      icon,
      linkedHabitIds,
    });
    onClose();
  };

  const closeSheet = useCallback(() => {
    translateY.value = withTiming(SCREEN_H, { duration: 200 });
    setTimeout(() => onClose(), 200);
  }, [onClose]);

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY > 0) translateY.value = e.translationY;
    })
    .onEnd((e) => {
      if (e.translationY > SWIPE_THRESHOLD || e.velocityY > 500) {
        translateY.value = withTiming(SCREEN_H, { duration: 200 });
        runOnJS(closeSheet)();
      } else {
        translateY.value = withSpring(0, { stiffness: 300, damping: 30 });
      }
    });

  const isEditing = !!editingGoal;

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={closeSheet}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={styles.backdropPress} onPress={closeSheet} />
          <GestureDetector gesture={panGesture}>
            <Animated.View
              style={[
                styles.sheet,
                { backgroundColor: colors.surfaceElevated, shadowColor: colors.black },
                sheetAnimated,
              ]}
            >
              <View style={styles.handleBar}>
                <View style={[styles.handle, { backgroundColor: colors.border }]} />
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
                contentContainerStyle={styles.content}
              >
                <Text style={[styles.title, { color: colors.text }]}>
                  {isEditing ? 'Editar Objetivo' : 'Nuevo Objetivo'}
                </Text>

                {error ? (
                  <View style={[styles.errorBox, { backgroundColor: colors.error + '15' }]}>
                    <Text style={[styles.errorIcon, { backgroundColor: colors.error }]}>!</Text>
                    <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                  </View>
                ) : null}

                <Text style={[styles.label, { color: colors.textMuted }]}>NOMBRE</Text>
                <Animated.View
                  style={[styles.inputBox, { backgroundColor: colors.input, borderColor: colors.border }]}
                >
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={name}
                    onChangeText={setName}
                    placeholder="Leer 20 libros, Ahorrar 5000€..."
                    placeholderTextColor={colors.textMuted}
                  />
                </Animated.View>

                <Text style={[styles.label, { color: colors.textMuted }]}>DESCRIPCIÓN</Text>
                <Animated.View
                  style={[styles.inputBox, { backgroundColor: colors.input, borderColor: colors.border }]}
                >
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Opcional: describe tu objetivo..."
                    placeholderTextColor={colors.textMuted}
                  />
                </Animated.View>

                <Text style={[styles.label, { color: colors.textMuted }]}>TIPO</Text>
                <View style={styles.metricRow}>
                  {METRICS.map((m) => {
                    const sel = metric === m;
                    return (
                      <Pressable
                        key={m}
                        onPress={() => { haptic(); setMetric(m); }}
                        style={[
                          styles.metricChip,
                          { borderColor: colors.border, backgroundColor: colors.input },
                          sel && { backgroundColor: color + '20', borderColor: color },
                        ]}
                      >
                        <Text
                          style={[
                            styles.metricChipText,
                            { color: colors.textSecondary },
                            sel && { color, fontWeight: '800' },
                          ]}
                        >
                          {GOAL_METRIC_LABELS[m]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.label, { color: colors.textMuted }]}>OBJETIVO</Text>
                <Animated.View
                  style={[styles.inputBox, { backgroundColor: colors.input, borderColor: colors.border }]}
                >
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={target}
                    onChangeText={setTarget}
                    placeholder="Ej: 20"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="decimal-pad"
                  />
                </Animated.View>

                <Text style={[styles.label, { color: colors.textMuted }]}>UNIDAD</Text>
                <Animated.View
                  style={[styles.inputBox, { backgroundColor: colors.input, borderColor: colors.border }]}
                >
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={unit}
                    onChangeText={setUnit}
                    placeholder={
                      metric === 'personalizado'
                        ? 'Ej: páginas, km, tazas...'
                        : GOAL_METRIC_UNITS[metric] || 'unidad'
                    }
                    placeholderTextColor={colors.textMuted}
                    editable={metric === 'personalizado'}
                  />
                </Animated.View>

                <Text style={[styles.label, { color: colors.textMuted }]}>ICONO</Text>
                <View style={styles.iconGrid}>
                  {GOAL_EMOJIS.map((e) => (
                    <Pressable
                      key={e}
                      onPress={() => { haptic(); setIcon(e); }}
                      style={[
                        styles.iconCell,
                        { backgroundColor: colors.background, borderColor: 'transparent' },
                        icon === e && { backgroundColor: color + '22', borderColor: color },
                      ]}
                    >
                      <Text style={styles.iconText}>{e}</Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={[styles.label, { color: colors.textMuted }]}>COLOR</Text>
                <View style={styles.colorRow}>
                  {COLOR_OPTIONS.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => { haptic(); setColor(c); }}
                      style={[
                        styles.colorOuter,
                        { borderColor: 'transparent' },
                        color === c && { borderColor: c },
                      ]}
                    >
                      <Animated.View
                        style={[
                          styles.colorInner,
                          { backgroundColor: c },
                          color === c && { width: 38, height: 38, borderRadius: 19 },
                        ]}
                      >
                        {color === c && <Text style={styles.colorCheck}>✓</Text>}
                      </Animated.View>
                    </Pressable>
                  ))}
                </View>

                <Text style={[styles.label, { color: colors.textMuted }]}>
                  HÁBITOS VINCULADOS
                </Text>
                <Text style={[styles.sublabel, { color: colors.textMuted }]}>
                  Al completarlos, sumarán progreso automáticamente
                </Text>
                <View style={styles.habitLinkList}>
                  {habits.length === 0 ? (
                    <Text style={[styles.emptyHabits, { color: colors.textMuted }]}>
                      Crea hábitos primero para vincularlos
                    </Text>
                  ) : (
                    habits.map((h) => {
                      const linked = linkedHabitIds.includes(h.id);
                      return (
                        <Pressable
                          key={h.id}
                          onPress={() => toggleLinkedHabit(h.id)}
                          style={[
                            styles.habitLinkItem,
                            { backgroundColor: colors.input, borderColor: colors.border },
                            linked && { backgroundColor: color + '15', borderColor: color },
                          ]}
                        >
                          <Text style={styles.habitLinkIcon}>{h.icon}</Text>
                          <Text
                            style={[
                              styles.habitLinkName,
                              { color: colors.text },
                              linked && { color, fontWeight: '700' },
                            ]}
                            numberOfLines={1}
                          >
                            {h.name}
                          </Text>
                          {linked && (
                            <Text style={[styles.habitLinkCheck, { color }]}>✓</Text>
                          )}
                        </Pressable>
                      );
                    })
                  )}
                </View>

                <View style={styles.actions}>
                  <Pressable
                    onPress={closeSheet}
                    style={[styles.btn, styles.btnCancel, { backgroundColor: colors.background }]}
                  >
                    <Text style={[styles.btnCancelText, { color: colors.textSecondary }]}>
                      Cancelar
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSave}
                    style={[
                      styles.btn,
                      styles.btnSave,
                      { backgroundColor: color, shadowColor: color },
                    ]}
                  >
                    <Text style={styles.btnSaveText}>
                      {isEditing ? 'Guardar' : 'Crear Objetivo'}
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>
            </Animated.View>
          </GestureDetector>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  kav: { flex: 1 },
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  backdropPress: { ...StyleSheet.absoluteFillObject },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '94%',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 16,
  },
  handleBar: { alignItems: 'center', justifyContent: 'center', paddingTop: 10, paddingBottom: 6 },
  handle: { width: 40, height: 5, borderRadius: 3 },
  content: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 2 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 16 },
  errorBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, padding: 10, marginBottom: 14, gap: 8 },
  errorIcon: {
    width: 20, height: 20, borderRadius: 10, color: '#FFFFFF', fontSize: 12, fontWeight: '800',
    textAlign: 'center', lineHeight: 20, overflow: 'hidden',
  },
  errorText: { fontSize: 14, fontWeight: '600', flex: 1 },
  label: { fontSize: 11, fontWeight: '700', marginBottom: 6, letterSpacing: 0.6 },
  sublabel: { fontSize: 11, fontWeight: '500', marginBottom: 10, marginTop: -4 },
  inputBox: { borderRadius: 12, borderWidth: 1.5, marginBottom: 16 },
  input: { paddingHorizontal: 14, paddingVertical: 11, fontSize: 16, fontWeight: '600' },
  metricRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  metricChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5 },
  metricChipText: { fontSize: 13, fontWeight: '600' },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 16 },
  iconCell: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  iconText: { fontSize: 18 },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  colorOuter: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5 },
  colorInner: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  colorCheck: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  habitLinkList: { gap: 6, marginBottom: 20 },
  habitLinkItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1.5,
  },
  habitLinkIcon: { fontSize: 18 },
  habitLinkName: { flex: 1, fontSize: 14, fontWeight: '600' },
  habitLinkCheck: { fontSize: 16, fontWeight: '800' },
  emptyHabits: { fontSize: 13, fontWeight: '500', textAlign: 'center', paddingVertical: 16 },
  actions: { flexDirection: 'row', gap: 12 },
  btn: { flex: 1, paddingVertical: 15, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnCancel: {},
  btnCancelText: { fontSize: 16, fontWeight: '700' },
  btnSave: { shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  btnSaveText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
