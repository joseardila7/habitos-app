import { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  SlideInRight,
  SlideOutLeft,
} from 'react-native-reanimated';

import { useCategories } from '@/contexts/CategoriesContext';
import { useHabits } from '@/contexts/HabitsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { Frequency, FREQUENCY_LABELS } from '@/types/habit';

const { width: SCREEN_W } = Dimensions.get('window');
const SUGGESTIONS = ['Leer 10 páginas', 'Meditar 5 min', 'Ejercicio 20 min', 'Escribir', 'Beber agua'];

const STEPS = [
  { title: 'Nombre del hábito', subtitle: '¿Qué hábito quieres construir?' },
  { title: 'Categoría', subtitle: '¿En qué área encaja?' },
  { title: 'Frecuencia', subtitle: '¿Cada cuánto lo harás?' },
  { title: 'Hora del día', subtitle: '¿Cuándo prefieres hacerlo?' },
  { title: '¡Todo listo!', subtitle: 'Revisa tu nuevo hábito' },
];

const FREQUENCIES: Frequency[] = ['daily', 'weekdays', 'weekends'];

interface GuidedCreationProps {
  onComplete: () => void;
}

export function GuidedCreation({ onComplete }: GuidedCreationProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { categories } = useCategories();
  const { createHabit } = useHabits();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]?.id || '');
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [habitTime, setHabitTime] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const nameRef = useRef<TextInput>(null);

  const canProceed = useCallback(() => {
    switch (step) {
      case 0: return name.trim().length > 0;
      case 1: return category.length > 0;
      case 2: return true;
      case 3: return true;
      case 4: return true;
      default: return false;
    }
  }, [step, name, category]);

  const handleNext = useCallback(() => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    }
  }, [step]);

  const handleBack = useCallback(() => {
    if (step > 0) setStep((s) => s - 1);
  }, [step]);

  const handleCreate = useCallback(async () => {
    if (isCreating) return;
    setIsCreating(true);

    const daysOfWeek = frequency === 'daily'
      ? [0, 1, 2, 3, 4, 5, 6]
      : frequency === 'weekdays'
        ? [1, 2, 3, 4, 5]
        : [0, 6];

    createHabit({
      name: name.trim(),
      description: name.trim(),
      icon: '⭐',
      color: categories.find((c) => c.id === category)?.color || '#7C5CFC',
      category,
      goalType: 'completar',
      dailyGoal: name.trim(),
      time: habitTime || undefined,
      daysOfWeek,
      frequency,
      reminder: { enabled: false, time: '09:00' },
    });

    await new Promise((r) => setTimeout(r, 400));
    onComplete();
  }, [name, category, frequency, habitTime, createHabit, onComplete, isCreating, categories]);

  const progress = ((step + 1) / STEPS.length) * 100;

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return (
          <Animated.View key="step-0" entering={SlideInRight.duration(300)} exiting={SlideOutLeft.duration(200)}>
            <TextInput
              ref={nameRef}
              style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
              value={name}
              onChangeText={setName}
              placeholder="Ej: Meditar, Leer..."
              placeholderTextColor={colors.textMuted}
              autoFocus
            />
            <View style={styles.suggestions}>
              {SUGGESTIONS.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setName(s)}
                  style={[styles.suggestionChip, { backgroundColor: colors.primary + '12', borderColor: colors.primary + '25' }]}
                >
                  <Text style={[styles.suggestionText, { color: colors.primary }]}>{s}</Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>
        );

      case 1:
        return (
          <Animated.View key="step-1" entering={SlideInRight.duration(300)} exiting={SlideOutLeft.duration(200)} style={styles.categoryGrid}>
            {categories.map((cat) => {
              const sel = category === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  style={[
                    styles.categoryCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    sel && { borderColor: cat.color, backgroundColor: cat.color + '15' },
                  ]}
                >
                  <Text style={styles.categoryIcon}>{cat.icon}</Text>
                  <Text style={[styles.categoryName, { color: sel ? cat.color : colors.text }]}>{cat.name}</Text>
                </Pressable>
              );
            })}
          </Animated.View>
        );

      case 2:
        return (
          <Animated.View key="step-2" entering={SlideInRight.duration(300)} exiting={SlideOutLeft.duration(200)} style={styles.freqList}>
            {FREQUENCIES.map((f) => {
              const sel = frequency === f;
              return (
                <Pressable
                  key={f}
                  onPress={() => setFrequency(f)}
                  style={[
                    styles.freqCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    sel && { borderColor: colors.primary, backgroundColor: colors.primary + '15' },
                  ]}
                >
                  <Text style={[styles.freqLabel, { color: sel ? colors.primary : colors.text }]}>
                    {FREQUENCY_LABELS[f]}
                  </Text>
                  <Text style={[styles.freqDays, { color: colors.textSecondary }]}>
                    {f === 'daily' ? 'Lun a Dom' : f === 'weekdays' ? 'Lun a Vie' : 'Sáb y Dom'}
                  </Text>
                </Pressable>
              );
            })}
          </Animated.View>
        );

      case 3:
        return (
          <Animated.View key="step-3" entering={SlideInRight.duration(300)} exiting={SlideOutLeft.duration(200)}>
            <View style={styles.timeGrid}>
              {[
                { label: '🌅', time: '07:00', sub: 'Mañana' },
                { label: '☀️', time: '12:00', sub: 'Mediodía' },
                { label: '🌤️', time: '15:00', sub: 'Tarde' },
                { label: '🌙', time: '20:00', sub: 'Noche' },
                { label: '🕐', time: '', sub: 'Sin hora fija' },
              ].map((opt) => {
                const sel = habitTime === opt.time;
                return (
                  <Pressable
                    key={opt.sub}
                    onPress={() => setHabitTime(opt.time)}
                    style={[
                      styles.timeCard,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                      sel && { borderColor: colors.primary, backgroundColor: colors.primary + '15' },
                    ]}
                  >
                    <Text style={styles.timeEmoji}>{opt.label}</Text>
                    <Text style={[styles.timeSub, { color: sel ? colors.primary : colors.text }]}>{opt.sub}</Text>
                    {opt.time ? (
                      <Text style={[styles.timeValue, { color: colors.textSecondary }]}>{opt.time}</Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        );

      case 4:
        return (
          <Animated.View key="step-4" entering={FadeIn.duration(400).delay(100)} style={styles.confirmContainer}>
            <View style={[styles.confirmCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.confirmIconWrap, { backgroundColor: colors.primary + '18' }]}>
                <Text style={styles.confirmIcon}>⭐</Text>
              </View>
              <Text style={[styles.confirmName, { color: colors.text }]}>{name}</Text>
              <View style={styles.confirmRow}>
                <Text style={[styles.confirmLabel, { color: colors.textSecondary }]}>Categoría</Text>
                <Text style={[styles.confirmValue, { color: colors.text }]}>
                  {categories.find((c) => c.id === category)?.name || '—'}
                </Text>
              </View>
              <View style={styles.confirmRow}>
                <Text style={[styles.confirmLabel, { color: colors.textSecondary }]}>Frecuencia</Text>
                <Text style={[styles.confirmValue, { color: colors.text }]}>{FREQUENCY_LABELS[frequency]}</Text>
              </View>
              <View style={styles.confirmRow}>
                <Text style={[styles.confirmLabel, { color: colors.textSecondary }]}>Hora</Text>
                <Text style={[styles.confirmValue, { color: colors.text }]}>{habitTime || 'Sin hora fija'}</Text>
              </View>
            </View>
          </Animated.View>
        );
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
          <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: colors.primary }]} />
        </View>
        <Text style={[styles.stepIndicator, { color: colors.textMuted }]}>
          Paso {step + 1} de {STEPS.length}
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.body}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View key={step} style={styles.stepHeader}>
          <Text style={[styles.stepTitle, { color: colors.text }]}>{STEPS[step].title}</Text>
          <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>{STEPS[step].subtitle}</Text>
        </View>

        <View style={styles.stepContent}>
          {renderStepContent()}
        </View>
      </KeyboardAvoidingView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.footerRow}>
          {step > 0 && (
            <Pressable onPress={handleBack} style={[styles.backBtn, { borderColor: colors.border }]}>
              <Text style={[styles.backText, { color: colors.text }]}>Atrás</Text>
            </Pressable>
          )}
          {step < STEPS.length - 1 ? (
            <Pressable
              onPress={handleNext}
              disabled={!canProceed()}
              style={[
                styles.nextBtn,
                { backgroundColor: colors.primary, shadowColor: colors.primary },
                !canProceed() && styles.nextBtnDisabled,
              ]}
            >
              <Text style={styles.nextText}>Continuar</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleCreate}
              disabled={isCreating}
              style={[styles.nextBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }, styles.createBtn]}
            >
              <Text style={styles.nextText}>{isCreating ? '✓ Creando...' : '✨ Crear hábito'}</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 8 },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', borderRadius: 2 },
  stepIndicator: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  body: { flex: 1, paddingHorizontal: 24 },
  stepHeader: { marginBottom: 24 },
  stepTitle: { fontSize: 26, fontWeight: '800', marginBottom: 4, letterSpacing: -0.5 },
  stepSubtitle: { fontSize: 15, fontWeight: '500' },
  stepContent: { flex: 1 },
  input: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 17, fontWeight: '600' },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  suggestionChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  suggestionText: { fontSize: 13, fontWeight: '700' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryCard: {
    width: (SCREEN_W - 48 - 20) / 3,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  categoryIcon: { fontSize: 28 },
  categoryName: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  freqList: { gap: 10 },
  freqCard: { borderRadius: 14, borderWidth: 1.5, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  freqLabel: { fontSize: 16, fontWeight: '700' },
  freqDays: { fontSize: 13, fontWeight: '500' },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  timeCard: {
    width: (SCREEN_W - 48 - 20) / 3,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  timeEmoji: { fontSize: 28 },
  timeSub: { fontSize: 13, fontWeight: '700' },
  timeValue: { fontSize: 12, fontWeight: '600' },
  confirmContainer: { alignItems: 'center', paddingTop: 8 },
  confirmCard: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
    gap: 14,
  },
  confirmIconWrap: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  confirmIcon: { fontSize: 32 },
  confirmName: { fontSize: 22, fontWeight: '800' },
  confirmRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingVertical: 4 },
  confirmLabel: { fontSize: 14, fontWeight: '500' },
  confirmValue: { fontSize: 14, fontWeight: '700' },
  footer: { paddingHorizontal: 24 },
  footerRow: { flexDirection: 'row', gap: 12 },
  backBtn: { flex: 1, paddingVertical: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  backText: { fontSize: 16, fontWeight: '700' },
  nextBtn: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  nextBtnDisabled: { opacity: 0.5 },
  nextText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  createBtn: { flex: 2 },
});
