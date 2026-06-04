import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { Category } from '@/types/category';

const CATEGORY_EMOJIS = [
  '💪', '📚', '🎯', '🌱', '🎨', '💰', '🤝', '🧘',
  '🏃', '💧', '✍️', '🧠', '📝', '🎵', '🌈', '⭐',
  '💼', '🏠', '🍎', '💤', '📖', '🚶', '🧭', '🎸',
];

const COLOR_OPTIONS = [
  '#7C5CFC', '#FF6B6B', '#34D399', '#60A5FA', '#F59E0B',
  '#EC4899', '#8B5CF6', '#F97316', '#14B8A6', '#E11D48',
];

interface CategoryFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: { name: string; icon: string; color: string }) => void;
  onDelete?: () => void;
  editingCategory?: Category | null;
}

export function CategoryFormModal({
  visible,
  onClose,
  onSave,
  onDelete,
  editingCategory,
}: CategoryFormModalProps) {
  const { colors } = useAppTheme();
  const [name, setName] = useState(editingCategory?.name || '');
  const [icon, setIcon] = useState(editingCategory?.icon || '📌');
  const [color, setColor] = useState(editingCategory?.color || '#7C5CFC');
  const [error, setError] = useState('');

  if (!visible) return null;

  const isEditing = !!editingCategory;

  const handleSave = () => {
    if (!name.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    onSave({ name: name.trim(), icon, color });
    onClose();
  };

  return (
    <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={[styles.sheet, { backgroundColor: colors.surfaceElevated }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <Text style={[styles.title, { color: colors.text }]}>
          {isEditing ? 'Editar categoría' : 'Nueva categoría'}
        </Text>

        {error ? (
          <View style={[styles.errorBox, { backgroundColor: colors.error + '15' }]}>
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          </View>
        ) : null}

        <Text style={[styles.label, { color: colors.textMuted }]}>NOMBRE</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
          value={name}
          onChangeText={(t) => { setName(t); setError(''); }}
          placeholder="Ej: Salud, Trabajo..."
          placeholderTextColor={colors.textMuted}
          autoFocus
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>ICONO</Text>
        <View style={styles.iconGrid}>
          {CATEGORY_EMOJIS.map((e) => (
            <Pressable
              key={e}
              onPress={() => setIcon(e)}
              style={[styles.iconCell, { backgroundColor: colors.background, borderColor: 'transparent' }, icon === e && { backgroundColor: color + '22', borderColor: color }]}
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
              onPress={() => setColor(c)}
              style={[styles.colorCircle, { backgroundColor: c }, color === c && styles.colorCircleSelected]}
            />
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable onPress={onClose} style={[styles.btn, { backgroundColor: colors.background }]}>
            <Text style={[styles.btnCancelText, { color: colors.textSecondary }]}>Cancelar</Text>
          </Pressable>
          <Pressable onPress={handleSave} style={[styles.btn, styles.btnSave, { backgroundColor: color }]}>
            <Text style={styles.btnSaveText}>{isEditing ? 'Guardar' : 'Crear'}</Text>
          </Pressable>
        </View>

        {isEditing && onDelete && (
          <Pressable onPress={onDelete} style={styles.deleteRow}>
            <Text style={[styles.deleteText, { color: colors.error }]}>Eliminar categoría</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 100,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 32,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  errorBox: { borderRadius: 10, padding: 10, marginBottom: 12 },
  errorText: { fontSize: 14, fontWeight: '600' },
  label: { fontSize: 11, fontWeight: '700', marginBottom: 6, letterSpacing: 0.6 },
  input: { borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 11, fontSize: 16, fontWeight: '600', marginBottom: 16 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 16 },
  iconCell: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  iconText: { fontSize: 18 },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  colorCircle: { width: 36, height: 36, borderRadius: 18 },
  colorCircleSelected: { borderWidth: 3, borderColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  actions: { flexDirection: 'row', gap: 12 },
  btn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnCancelText: { fontSize: 16, fontWeight: '700' },
  btnSave: { shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  btnSaveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  deleteRow: { alignItems: 'center', marginTop: 16, paddingVertical: 8 },
  deleteText: { fontSize: 14, fontWeight: '700' },
});
