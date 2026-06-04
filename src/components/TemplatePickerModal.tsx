import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useTemplates } from '@/contexts/TemplatesContext';
import { HabitTemplate } from '@/types/habit-template';
import { CATEGORY_COLORS } from '@/types/habit';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface TemplatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (template: HabitTemplate) => void;
}

export function TemplatePickerModal({ visible, onClose, onSelect }: TemplatePickerModalProps) {
  const { colors } = useAppTheme();
  const { all, favorites, categoryOrder, toggleFavorite } = useTemplates();
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [preview, setPreview] = useState<HabitTemplate | null>(null);

  useEffect(() => {
    if (visible) {
      setSearch('');
      setSelectedCategory(null);
      setPreview(null);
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

  const filtered = useMemo(() => {
    let result = selectedCategory ? all.filter((t) => t.category === selectedCategory) : all;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [all, selectedCategory, search]);

  const handleSelect = useCallback(
    (t: HabitTemplate) => {
      onSelect(t);
      onClose();
    },
    [onSelect, onClose]
  );

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.overlay, { backgroundColor: colors.overlay, opacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[styles.sheet, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black, transform: [{ translateY }] }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Plantillas</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={[styles.closeBtn, { color: colors.textMuted }]}>✕</Text>
          </Pressable>
        </View>

        <View style={[styles.searchContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
          <Text style={{ fontSize: 16 }}>🔍</Text>
          <TextInput
            placeholder="Buscar plantillas..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Text style={[styles.clearBtn, { color: colors.textMuted }]}>✕</Text>
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={styles.catContent}>
          <Pressable
            onPress={() => setSelectedCategory(null)}
            style={[styles.catChip, { backgroundColor: selectedCategory === null ? colors.primary : colors.background }]}
          >
            <Text style={[styles.catChipText, { color: selectedCategory === null ? '#FFFFFF' : colors.text }]}>Todas</Text>
          </Pressable>
          {categoryOrder.map((cat) => (
            <Pressable
              key={`cat-filter-${cat}`}
              onPress={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
              style={[styles.catChip, { backgroundColor: selectedCategory === cat ? colors.primary : colors.background }]}
            >
              <Text style={[styles.catChipText, { color: selectedCategory === cat ? '#FFFFFF' : colors.text }]}>{cat}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {favorites.length > 0 && !selectedCategory && !search && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>⭐ Favoritas</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.favScroll}>
              {favorites.map((t) => (
                <TemplateCard
                  key={`fav-${t.id}`}
                  template={t}
                  onPress={handleSelect}
                  onPreview={setPreview}
                  onToggleFav={() => toggleFavorite(t.id)}
                  colors={colors}
                />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          {selectedCategory && <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{selectedCategory}</Text>}
          <ScrollView showsVerticalScrollIndicator={false} style={styles.listScroll}>
            <View style={styles.grid}>
              {filtered.map((t) => (
                <TemplateCard
                  key={`tpl-${t.id}`}
                  template={t}
                  onPress={handleSelect}
                  onPreview={setPreview}
                  onToggleFav={() => toggleFavorite(t.id)}
                  colors={colors}
                />
              ))}
              {filtered.length === 0 && (
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>Sin resultados</Text>
              )}
            </View>
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>

        {preview && <TemplatePreviewOverlay template={preview} onClose={() => setPreview(null)} onSelect={handleSelect} colors={colors} />}
      </Animated.View>
    </View>
  );
}

function TemplateCard({
  template,
  onPress,
  onPreview,
  onToggleFav,
  colors,
}: {
  template: HabitTemplate;
  onPress: (t: HabitTemplate) => void;
  onPreview: (t: HabitTemplate | null) => void;
  onToggleFav: () => void;
  colors: any;
}) {
  const catColor = CATEGORY_COLORS[template.category as keyof typeof CATEGORY_COLORS] || colors.primary;

  return (
    <Pressable
      onPress={() => onPreview(template)}
      style={[styles.tplCard, { backgroundColor: colors.background, borderColor: colors.borderLight }]}
    >
      <View style={styles.tplCardTop}>
        <View style={[styles.tplIconBox, { backgroundColor: catColor + '15' }]}>
          <Text style={styles.tplIcon}>{template.icon}</Text>
        </View>
        <Pressable onPress={onToggleFav} hitSlop={8} style={styles.favBtn}>
          <Text style={{ fontSize: 14 }}>{template.isFavorite ? '⭐' : '☆'}</Text>
        </Pressable>
      </View>
      <Text style={[styles.tplName, { color: colors.text }]} numberOfLines={1}>
        {template.name}
      </Text>
      <Text style={[styles.tplCat, { color: colors.textMuted }]}>{template.category}</Text>
      <Pressable
        onPress={() => onPress(template)}
        style={[styles.tplUseBtn, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.tplUseBtnText}>Usar</Text>
      </Pressable>
    </Pressable>
  );
}

function TemplatePreviewOverlay({
  template,
  onClose,
  onSelect,
  colors,
}: {
  template: HabitTemplate;
  onClose: () => void;
  onSelect: (t: HabitTemplate) => void;
  colors: any;
}) {
  const catColor = CATEGORY_COLORS[template.category as keyof typeof CATEGORY_COLORS] || colors.primary;
  const freqLabel =
    template.frequency === 'daily'
      ? 'Todos los días'
      : template.frequency === 'weekdays'
        ? 'Lun - Vie'
        : template.frequency === 'weekends'
          ? 'Sáb - Dom'
          : 'Personalizado';

  const goalLabel =
    template.goalType === 'completar'
      ? template.dailyGoal
      : template.goalType === 'minutos'
        ? `${template.dailyGoal} min`
        : template.goalType === 'contador'
          ? `${template.dailyGoal}x`
          : `${template.dailyGoal} reps`;

  return (
    <View style={styles.previewOverlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={[styles.previewCard, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black }]}>
        <View style={[styles.previewIcon, { backgroundColor: catColor + '15' }]}>
          <Text style={{ fontSize: 40 }}>{template.icon}</Text>
        </View>
        <Text style={[styles.previewName, { color: colors.text }]}>{template.name}</Text>
        <Text style={[styles.previewDesc, { color: colors.textSecondary }]}>{template.description}</Text>

        <View style={styles.previewDetails}>
          <DetailChip icon="📁" label={template.category} color={catColor} colors={colors} />
          <DetailChip icon="📅" label={freqLabel} color={catColor} colors={colors} />
          <DetailChip icon="🎯" label={goalLabel} color={catColor} colors={colors} />
          {template.time && <DetailChip icon="🕐" label={template.time} color={catColor} colors={colors} />}
        </View>

        <View style={styles.previewActions}>
          <Pressable onPress={onClose} style={[styles.previewCancel, { borderColor: colors.border }]}>
            <Text style={[styles.previewCancelText, { color: colors.textMuted }]}>Cancelar</Text>
          </Pressable>
          <Pressable onPress={() => onSelect(template)} style={[styles.previewCreate, { backgroundColor: colors.primary }]}>
            <Text style={styles.previewCreateText}>Crear hábito</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function DetailChip({
  icon,
  label,
  color,
  colors,
}: {
  icon: string;
  label: string;
  color: string;
  colors: any;
}) {
  return (
    <View style={[styles.detailChip, { backgroundColor: colors.background }]}>
      <Text style={{ fontSize: 13 }}>{icon}</Text>
      <Text style={[styles.detailChipText, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    maxHeight: SCREEN_HEIGHT * 0.85,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 20, paddingTop: 8,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1, shadowRadius: 24, elevation: 16,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '800' },
  closeBtn: { fontSize: 18, fontWeight: '700', padding: 4 },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 15, fontWeight: '500', padding: 0 },
  clearBtn: { fontSize: 14, fontWeight: '600', padding: 2 },
  catScroll: { marginBottom: 12 },
  catContent: { gap: 8, paddingRight: 20 },
  catChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  catChipText: { fontSize: 13, fontWeight: '700' },
  section: { marginBottom: 12 },
  sectionLabel: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  favScroll: { gap: 10, paddingRight: 20 },
  listScroll: { maxHeight: SCREEN_HEIGHT * 0.45 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  emptyText: { fontSize: 14, fontWeight: '500', textAlign: 'center', paddingVertical: 40, width: '100%' },
  tplCard: {
    width: '47%', borderRadius: 16, borderWidth: 1, padding: 12, gap: 4,
  },
  tplCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  tplIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tplIcon: { fontSize: 20 },
  favBtn: { padding: 2 },
  tplName: { fontSize: 14, fontWeight: '700' },
  tplCat: { fontSize: 11, fontWeight: '600' },
  tplUseBtn: { marginTop: 6, borderRadius: 10, paddingVertical: 6, alignItems: 'center', justifyContent: 'center' },
  tplUseBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  previewOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  previewCard: {
    width: '85%', borderRadius: 24, padding: 24,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15, shadowRadius: 24, elevation: 20,
    alignItems: 'center', gap: 8,
  },
  previewIcon: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  previewName: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  previewDesc: { fontSize: 14, fontWeight: '500', textAlign: 'center', lineHeight: 20 },
  previewDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, justifyContent: 'center' },
  detailChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  detailChipText: { fontSize: 12, fontWeight: '600' },
  previewActions: { flexDirection: 'row', gap: 10, marginTop: 16, width: '100%' },
  previewCancel: { flex: 1, borderRadius: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  previewCancelText: { fontSize: 14, fontWeight: '700' },
  previewCreate: { flex: 1.5, borderRadius: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  previewCreateText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
