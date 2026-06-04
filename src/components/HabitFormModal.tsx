import { useCallback, useEffect, useRef, useState } from 'react';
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

import { useCategories } from '@/contexts/CategoriesContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { TimePickerModal } from '@/components/TimePickerModal';
import { TemplatePickerModal } from '@/components/TemplatePickerModal';
import {
  FREQUENCY_LABELS,
  Frequency,
  GoalType,
  Habit,
  HabitCategory,
  ReminderConfig,
  WEEKDAYS_SHORT,
} from '@/types/habit';

const { height: SCREEN_H } = Dimensions.get('window');

const HABIT_EMOJIS = [
  '💪', '🧘', '📚', '💧', '✍️', '🏃', '🎯', '🍎',
  '🧠', '🌅', '🎨', '🧹', '📝', '🎵', '🌱', '💤',
  '📖', '🚶', '🎸', '🧭', '🍃', '🌈', '⭐', '🖋️',
];

const GOAL_TYPES: { value: GoalType; label: string }[] = [
  { value: 'completar', label: 'Completar' },
  { value: 'contador', label: 'Contador' },
  { value: 'minutos', label: 'Minutos' },
  { value: 'reps', label: 'Reps' },
];

const COLOR_OPTIONS = [
  '#7C5CFC', '#FF6B6B', '#34D399', '#60A5FA', '#F59E0B',
  '#EC4899', '#8B5CF6', '#F97316', '#14B8A6', '#E11D48',
];

const GOAL_PLACEHOLDERS: Record<GoalType, string> = {
  completar: 'Ej: Meditar 10 minutos',
  contador: 'Ej: 8',
  minutos: 'Ej: 30',
  reps: 'Ej: 10',
};

const QUICK_TIMES = [
  { label: 'Mañana', time: '07:00' },
  { label: 'Mediodía', time: '12:00' },
  { label: 'Tarde', time: '15:00' },
  { label: 'Noche', time: '20:00' },
];

const FREQUENCY_OPTIONS: Frequency[] = ['daily', 'weekdays', 'weekends', 'custom'];

const SWIPE_THRESHOLD = 100;

type HabitFormData = {
  id?: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: HabitCategory;
  goalType: GoalType;
  dailyGoal: string;
  time?: string;
  daysOfWeek: number[];
  frequency: Frequency;
  reminder: ReminderConfig;
};

interface HabitFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: HabitFormData) => void;
  editingHabit?: Habit | null;
}

function constructDailyGoal(value: string, type: GoalType): string {
  if (!value.trim()) return '';
  switch (type) {
    case 'completar': return value.trim();
    case 'contador': return `${value.trim()} veces`;
    case 'minutos': return `${value.trim()} min`;
    case 'reps': return `${value.trim()} reps`;
  }
}

function parseDailyGoal(dailyGoal: string, type: GoalType): string {
  switch (type) {
    case 'completar': return dailyGoal;
    case 'contador': return dailyGoal.replace(/ veces$/, '');
    case 'minutos': return dailyGoal.replace(/ min$/, '');
    case 'reps': return dailyGoal.replace(/ reps$/, '');
  }
}

function haptic() {
  Vibration.vibrate(8);
}

function isValidTime(t: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(t);
}

export function HabitFormModal({
  visible,
  onClose,
  onSave,
  editingHabit,
}: HabitFormModalProps) {
  const { colors } = useAppTheme();
  const { categories, getCategoryColor } = useCategories();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('💪');
  const [category, setCategory] = useState<HabitCategory>(categories[0]?.id || '');
  const [goalType, setGoalType] = useState<GoalType>('completar');
  const [goalValue, setGoalValue] = useState('');
  const [color, setColor] = useState('#7C5CFC');
  const [error, setError] = useState('');

  const [habitTime, setHabitTime] = useState('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [reminderEnabled, setReminderEnabled] = useState(false);

  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'habit' | 'reminder'>('habit');
  const [pickerHour, setPickerHour] = useState(7);
  const [pickerMinute, setPickerMinute] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);

  const nameInputRef = useRef<TextInput>(null);

  const translateY = useSharedValue(SCREEN_H);
  const inputBorderColor = useSharedValue(colors.border);
  const inputScaleVal = useSharedValue(1);

  const selectedIndex = GOAL_TYPES.findIndex((g) => g.value === goalType);
  const indicatorPosition = useSharedValue((selectedIndex / 4) * 100);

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

    if (editingHabit) {
      setName(editingHabit.name);
      setIcon(editingHabit.icon);
      setCategory(editingHabit.category);
      setGoalType(editingHabit.goalType);
      setGoalValue(parseDailyGoal(editingHabit.dailyGoal, editingHabit.goalType));
      setColor(editingHabit.color);
      setHabitTime(editingHabit.time ?? '');
      setDaysOfWeek(editingHabit.daysOfWeek);
      setFrequency(editingHabit.frequency);
      setReminderEnabled(editingHabit.reminder?.enabled ?? false);
    } else {
      setName('');
      setIcon('💪');
      setCategory(categories[0]?.id || '');
      setGoalType('completar');
      setGoalValue('');
      setColor('#7C5CFC');
      setHabitTime('');
      setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
      setFrequency('daily');
      setReminderEnabled(false);
    }
    setError('');
    setIsSaving(false);
    inputBorderColor.value = colors.border;
    inputScaleVal.value = 1;
  }, [editingHabit, visible, categories]);

  useEffect(() => {
    indicatorPosition.value = withSpring((selectedIndex / 4) * 100, {
      stiffness: 250,
      damping: 28,
      mass: 0.6,
    });
  }, [selectedIndex]);

  const sheetAnimated = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const inputAnimated = useAnimatedStyle(() => ({
    borderColor: inputBorderColor.value,
    transform: [{ scale: inputScaleVal.value }],
  }));

  const indicatorAnimated = useAnimatedStyle(() => ({
    left: `${indicatorPosition.value}%`,
    width: '25%',
  }));

  const handleFocus = () => {
    inputBorderColor.value = withTiming(color, { duration: 250 });
    inputScaleVal.value = withSpring(1.02, { stiffness: 200, damping: 15 });
  };

  const handleBlur = () => {
    inputBorderColor.value = withTiming(colors.border, { duration: 250 });
    inputScaleVal.value = withSpring(1, { stiffness: 200, damping: 15 });
  };

  const handleSelectFrequency = (f: Frequency) => {
    haptic();
    setFrequency(f);
    switch (f) {
      case 'daily':
        setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
        break;
      case 'weekdays':
        setDaysOfWeek([1, 2, 3, 4, 5]);
        break;
      case 'weekends':
        setDaysOfWeek([0, 6]);
        break;
      case 'custom':
        setDaysOfWeek([1, 2, 3, 4, 5]);
        break;
    }
  };

  const toggleDay = (day: number) => {
    haptic();
    setDaysOfWeek((prev) => {
      const next = prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b);
      if (next.length === 7) setFrequency('daily');
      else if (next.length === 5 && next.every((d) => [1, 2, 3, 4, 5].includes(d))) setFrequency('weekdays');
      else if (next.length === 2 && next.every((d) => [0, 6].includes(d))) setFrequency('weekends');
      else setFrequency('custom');
      return next;
    });
  };

  const selectQuickTime = (t: string) => {
    haptic();
    setHabitTime(t);
  };

  const openTimePicker = (target: 'habit' | 'reminder' = 'habit') => {
    haptic();
    setPickerTarget(target);
    if (isValidTime(habitTime)) {
      const [h, m] = habitTime.split(':').map(Number);
      setPickerHour(h);
      setPickerMinute(m);
    } else {
      setPickerHour(7);
      setPickerMinute(0);
    }
    setTimePickerVisible(true);
  };

  const handleTimeConfirm = (hour: number, minute: number) => {
    setHabitTime(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
    if (pickerTarget === 'reminder' && !reminderEnabled) {
      setReminderEnabled(true);
    }
    setTimePickerVisible(false);
  };

  const handleSelectTemplate = useCallback((template: any) => {
    setName(template.name);
    setIcon(template.icon);
    setColor(template.color);
    setCategory(template.category);
    setFrequency(template.frequency);
    if (template.time) setHabitTime(template.time);
    setGoalType(template.goalType);
    setGoalValue(template.dailyGoal.replace(/ veces| min| reps$/, ''));
    setDaysOfWeek(template.daysOfWeek);
    Keyboard.dismiss();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('El nombre es obligatorio');
      nameInputRef.current?.focus();
      return;
    }
    if (reminderEnabled && !habitTime) {
      setError('Selecciona una hora para activar el recordatorio');
      return;
    }

    setIsSaving(true);
    haptic();
    await new Promise((r) => setTimeout(r, 320));

    onSave({
      ...(editingHabit?.id ? { id: editingHabit.id } : {}),
      name: name.trim(),
      description: goalValue.trim(),
      icon,
      color,
      category,
      goalType,
      dailyGoal: constructDailyGoal(goalValue, goalType),
      time: habitTime || undefined,
      daysOfWeek,
      frequency,
      reminder: {
        enabled: reminderEnabled,
        time: habitTime || '09:00',
      },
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

  const selectIcon = (e: string) => { haptic(); setIcon(e); };
  const selectCategory = (c: HabitCategory) => { haptic(); setCategory(c); setColor(getCategoryColor(c)); };
  const selectGoalType = (g: GoalType) => { haptic(); setGoalType(g); };
  const selectColor = (c: string) => { haptic(); setColor(c); };
  const isEditing = !!editingHabit;

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={closeSheet}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={styles.backdropPress} onPress={closeSheet} />
          <GestureDetector gesture={panGesture}>
            <Animated.View style={[styles.sheet, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black }, sheetAnimated]}>
              <View style={styles.handleBar}>
                <View style={[styles.handle, { backgroundColor: colors.border }]} />
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
                contentContainerStyle={styles.content}
              >
                <Text style={[styles.title, { color: colors.text }]}>
                  {isEditing ? 'Editar Hábito' : 'Nuevo Hábito'}
                </Text>

                {!isEditing && (
                  <Pressable
                    onPress={() => setShowTemplatePicker(true)}
                    style={[styles.templateBtn, { backgroundColor: colors.primary + '12', borderColor: colors.primary + '30' }]}
                  >
                    <Text style={{ fontSize: 14 }}>📋</Text>
                    <Text style={[styles.templateBtnText, { color: colors.primary }]}>Usar plantilla</Text>
                  </Pressable>
                )}

                {error ? (
                  <View style={[styles.errorBox, { backgroundColor: colors.error + '15' }]}>
                    <Text style={[styles.errorIcon, { backgroundColor: colors.error }]}>!</Text>
                    <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
                  </View>
                ) : null}

                <Text style={[styles.label, { color: colors.textMuted }]}>NOMBRE</Text>
                <Animated.View style={[styles.inputBox, { backgroundColor: colors.input, borderColor: colors.border }, inputAnimated]}>
                  <TextInput
                    ref={nameInputRef}
                    style={[styles.input, { color: colors.text }]}
                    value={name}
                    onChangeText={setName}
                    placeholder="Meditar, Leer, Ejercicio..."
                    placeholderTextColor={colors.textMuted}
                    autoFocus={false}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                  />
                </Animated.View>

                <Text style={[styles.label, { color: colors.textMuted }]}>ICONO</Text>
                <View style={styles.iconGrid}>
                  {HABIT_EMOJIS.map((e) => (
                    <Pressable
                      key={e}
                      onPress={() => selectIcon(e)}
                      style={[styles.iconCell, { backgroundColor: colors.background, borderColor: 'transparent' }, icon === e && { backgroundColor: color + '22', borderColor: color }]}
                    >
                      <Text style={styles.iconText}>{e}</Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={[styles.label, { color: colors.textMuted }]}>CATEGORÍA</Text>
                <View style={styles.categoryRow}>
                  {categories.map((cat) => {
                    const cc = cat.color;
                    const sel = category === cat.id;
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => selectCategory(cat.id)}
                        style={[styles.categoryChip, sel ? { backgroundColor: cc } : { backgroundColor: cc + '0D' }]}
                      >
                        <Text style={styles.catChipIcon}>{cat.icon}</Text>
                        <Text style={[styles.categoryLabel, sel ? { color: '#FFFFFF' } : { color: cc }]}>
                          {cat.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.label, { color: colors.textMuted }]}>TIPO DE OBJETIVO</Text>
                <View style={[styles.segTrack, { backgroundColor: colors.borderLight }]}>
                  <Animated.View style={[styles.segIndicator, { backgroundColor: color + '18' }, indicatorAnimated]} />
                  {GOAL_TYPES.map((g) => {
                    const sel = goalType === g.value;
                    return (
                      <Pressable key={g.value} onPress={() => selectGoalType(g.value)} style={styles.segItem}>
                        <Text style={[styles.segText, sel ? { color, fontWeight: '700' } : { color: colors.textMuted }]}>
                          {g.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.label, { color: colors.textMuted }]}>OBJETIVO DIARIO</Text>
                <Animated.View style={[styles.inputBox, { backgroundColor: colors.input, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={goalValue}
                    onChangeText={setGoalValue}
                    placeholder={GOAL_PLACEHOLDERS[goalType]}
                    placeholderTextColor={colors.textMuted}
                    keyboardType={goalType === 'completar' ? 'default' : 'number-pad'}
                  />
                </Animated.View>

                <Text style={[styles.sectionTitle, { color: colors.text }]}>PROGRAMACIÓN</Text>

                <Text style={[styles.label, { color: colors.textMuted }]}>FRECUENCIA</Text>
                <View style={styles.freqRow}>
                  {FREQUENCY_OPTIONS.map((f) => (
                    <Pressable
                      key={f}
                      onPress={() => handleSelectFrequency(f)}
                      style={[styles.freqChip, { borderColor: colors.border, backgroundColor: colors.input }, frequency === f && { backgroundColor: color + '20', borderColor: color }]}
                    >
                      <Text style={[styles.freqChipText, { color: colors.textSecondary }, frequency === f && { color, fontWeight: '800' }]}>
                        {FREQUENCY_LABELS[f]}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {(frequency === 'custom' || frequency === 'daily') && (
                  <>
                    <Text style={[styles.label, { color: colors.textMuted }]}>DÍAS DE LA SEMANA</Text>
                    <View style={styles.daysRow}>
                      {[1, 2, 3, 4, 5, 6, 0].map((dayIndex) => {
                        const sel = daysOfWeek.includes(dayIndex);
                        return (
                          <Pressable
                            key={`day-${dayIndex}`}
                            onPress={() => toggleDay(dayIndex)}
                            style={[styles.dayBtn, { backgroundColor: colors.borderLight }, sel && { backgroundColor: color }]}
                          >
                            <Text style={[styles.dayBtnText, { color: colors.textSecondary }, sel && { color: '#FFFFFF' }]}>
                              {WEEKDAYS_SHORT[dayIndex]}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </>
                )}

                <Text style={[styles.label, { color: colors.textMuted }]}>HORA (OPCIONAL)</Text>
                <View style={styles.quickTimeRow}>
                  {QUICK_TIMES.map((q) => {
                    const active = habitTime === q.time;
                    return (
                      <Pressable
                        key={q.time}
                        onPress={() => selectQuickTime(q.time)}
                        style={[styles.quickTimeBtn, { borderColor: colors.border, backgroundColor: colors.input }, active && { backgroundColor: color, borderColor: color }]}
                      >
                        <Text style={[styles.quickTimeLabel, { color: colors.textSecondary }, active && { color: '#FFFFFF' }]}>
                          {q.label}
                        </Text>
                        <Text style={[styles.quickTimeValue, { color: colors.text }, active && { color: '#FFFFFF' }]}>
                          {q.time}
                        </Text>
                      </Pressable>
                    );
                  })}
                  <Pressable
                    onPress={() => openTimePicker('habit')}
                    style={[
                      styles.quickTimeBtn,
                      { borderColor: colors.border, backgroundColor: colors.input },
                      habitTime !== '' && !QUICK_TIMES.some((q) => q.time === habitTime) && { backgroundColor: color, borderColor: color },
                    ]}
                  >
                    <Text style={[
                      styles.quickTimeLabel,
                      { color: colors.textSecondary },
                      habitTime !== '' && !QUICK_TIMES.some((q) => q.time === habitTime) && { color: '#FFFFFF' },
                    ]}>Personalizar</Text>
                    <Text style={[
                      styles.quickTimeValue,
                      { color: colors.text },
                      habitTime !== '' && !QUICK_TIMES.some((q) => q.time === habitTime) && { color: '#FFFFFF' },
                    ]}>
                      {habitTime !== '' && !QUICK_TIMES.some((q) => q.time === habitTime) ? habitTime : 'HH:MM'}
                    </Text>
                  </Pressable>
                </View>

                <Text style={[styles.label, { color: colors.textMuted }]}>RECORDATORIO</Text>
                <View style={styles.reminderRow}>
                  <Pressable
                    onPress={() => { haptic(); setReminderEnabled(!reminderEnabled); }}
                    style={[styles.toggle, { backgroundColor: colors.border }, reminderEnabled && { backgroundColor: color }]}
                  >
                    <View style={[styles.toggleKnob, { backgroundColor: colors.white }, reminderEnabled && { marginLeft: 22 }]} />
                  </Pressable>
                  <Text style={[styles.reminderLabel, { color: colors.text }]}>
                    {reminderEnabled ? 'Recordatorio activo' : 'Sin recordatorio'}
                  </Text>
                </View>

                {reminderEnabled && (
                  <View style={styles.reminderTimeRow}>
                    <Text style={[styles.reminderTimeDesc, { color: colors.textSecondary }]}>
                      Recordatorio a las
                    </Text>
                    <Pressable
                      onPress={() => openTimePicker('reminder')}
                      style={[styles.reminderTimeBtn, { backgroundColor: color + '18', borderColor: color }]}
                    >
                      <Text style={[styles.reminderTimeBtnText, { color }]}>
                        {habitTime || '09:00'}
                      </Text>
                    </Pressable>
                    <Text style={[styles.reminderTimeDesc, { color: colors.textSecondary }]}>⏰</Text>
                  </View>
                )}

                <Text style={[styles.label, { color: colors.textMuted }]}>COLOR</Text>
                <View style={styles.colorRow}>
                  {COLOR_OPTIONS.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => selectColor(c)}
                      style={[styles.colorOuter, { borderColor: 'transparent' }, color === c && { borderColor: c }]}
                    >
                      <Animated.View style={[styles.colorInner, { backgroundColor: c }, color === c && { width: 38, height: 38, borderRadius: 19 }]}>
                        {color === c && <Text style={styles.colorCheck}>✓</Text>}
                      </Animated.View>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.actions}>
                  <Pressable onPress={closeSheet} style={[styles.btn, styles.btnCancel, { backgroundColor: colors.background }]}>
                    <Text style={[styles.btnCancelText, { color: colors.textSecondary }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSave}
                    disabled={isSaving}
                    style={[styles.btn, styles.btnSave, { backgroundColor: isSaving ? colors.success : color, shadowColor: color }]}
                  >
                    <Text style={styles.btnSaveText}>
                      {isSaving ? '✓ Guardado' : isEditing ? 'Guardar' : 'Crear'}
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>

              <TimePickerModal
                visible={timePickerVisible}
                initialHour={pickerHour}
                initialMinute={pickerMinute}
                onConfirm={handleTimeConfirm}
                onCancel={() => setTimePickerVisible(false)}
                color={color}
              />
              <TemplatePickerModal
                visible={showTemplatePicker}
                onClose={() => setShowTemplatePicker(false)}
                onSelect={(t) => {
                  handleSelectTemplate(t);
                  setShowTemplatePicker(false);
                }}
              />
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
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  templateBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 16 },
  templateBtnText: { fontSize: 13, fontWeight: '700' },
  errorBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, padding: 10, marginBottom: 14, gap: 8 },
  errorIcon: {
    width: 20, height: 20, borderRadius: 10, color: '#FFFFFF', fontSize: 12, fontWeight: '800', textAlign: 'center',
    lineHeight: 20, overflow: 'hidden',
  },
  errorText: { fontSize: 14, fontWeight: '600', flex: 1 },
  label: { fontSize: 11, fontWeight: '700', marginBottom: 6, letterSpacing: 0.6 },
  sectionTitle: { fontSize: 13, fontWeight: '800', marginBottom: 14, marginTop: 8, letterSpacing: 0.5 },
  inputBox: { borderRadius: 12, borderWidth: 1.5, marginBottom: 16 },
  input: { paddingHorizontal: 14, paddingVertical: 11, fontSize: 16, fontWeight: '600' },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 16 },
  iconCell: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  iconText: { fontSize: 18 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  catChipIcon: { fontSize: 14 },
  categoryLabel: { fontSize: 13, fontWeight: '700' },
  segTrack: { flexDirection: 'row', borderRadius: 12, padding: 3, position: 'relative', marginBottom: 16 },
  segIndicator: { position: 'absolute', top: 3, bottom: 3, borderRadius: 10 },
  segItem: { flex: 1, paddingVertical: 10, alignItems: 'center', zIndex: 1 },
  segText: { fontSize: 13, fontWeight: '600' },
  freqRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  freqChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1.5 },
  freqChipText: { fontSize: 12, fontWeight: '600' },
  daysRow: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  dayBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  dayBtnText: { fontSize: 12, fontWeight: '700' },
  quickTimeRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  quickTimeBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', minWidth: 70 },
  quickTimeLabel: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  quickTimeValue: { fontSize: 14, fontWeight: '800' },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  toggle: { width: 48, height: 28, borderRadius: 14, justifyContent: 'center', paddingHorizontal: 3 },
  toggleKnob: { width: 22, height: 22, borderRadius: 11, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.15, shadowRadius: 2, elevation: 3 },
  reminderLabel: { fontSize: 14, fontWeight: '600' },
  reminderTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, marginTop: -4 },
  reminderTimeDesc: { fontSize: 13, fontWeight: '600' },
  reminderTimeBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  reminderTimeBtnText: { fontSize: 15, fontWeight: '800' },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  colorOuter: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5 },
  colorInner: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  colorCheck: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: 12 },
  btn: { flex: 1, paddingVertical: 15, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnCancel: {},
  btnCancelText: { fontSize: 16, fontWeight: '700' },
  btnSave: { shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  btnSaveText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
