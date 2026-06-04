import { useEffect, useRef } from 'react';
import { Animated, Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { DASHBOARD_BLOCK_DEFS, DashboardBlockId } from '@/types/dashboard';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface CustomizeDashboardSheetProps {
  visible: boolean;
  config: DashboardBlockId[];
  onToggle: (id: DashboardBlockId) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onClose: () => void;
}

export function CustomizeDashboardSheet({
  visible,
  config,
  onToggle,
  onMoveUp,
  onMoveDown,
  onClose,
}: CustomizeDashboardSheetProps) {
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

  if (!visible) return null;

  const visibleSet = new Set(config);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.overlay, { backgroundColor: colors.overlay, opacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View
        style={[styles.sheet, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black, transform: [{ translateY }] }]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <Text style={[styles.sheetTitle, { color: colors.text }]}>Personalizar Dashboard</Text>
        <Text style={[styles.sheetDesc, { color: colors.textSecondary }]}>
          Activa, desactiva y reordena los bloques
        </Text>

        <View style={styles.blockList}>
          {config.map((id, idx) => {
            const def = DASHBOARD_BLOCK_DEFS.find((d) => d.id === id);
            if (!def) return null;
            return (
              <View
                key={id}
                style={[styles.blockRow, { borderBottomColor: colors.borderLight }]}
              >
                <View style={styles.blockInfo}>
                  <Text style={styles.blockIcon}>{def.icon}</Text>
                  <View style={styles.blockText}>
                    <Text style={[styles.blockName, { color: colors.text }]}>{def.label}</Text>
                    <Text style={[styles.blockDesc, { color: colors.textMuted }]}>{def.desc}</Text>
                  </View>
                </View>
                <View style={styles.blockActions}>
                  <Pressable
                    onPress={() => onMoveUp(idx)}
                    disabled={idx === 0}
                    style={({ pressed }) => [styles.moveBtn, pressed && { opacity: 0.5 }, idx === 0 && { opacity: 0.2 }]}
                  >
                    <Text style={styles.moveBtnText}>▲</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => onMoveDown(idx)}
                    disabled={idx === config.length - 1}
                    style={({ pressed }) => [styles.moveBtn, pressed && { opacity: 0.5 }, idx === config.length - 1 && { opacity: 0.2 }]}
                  >
                    <Text style={styles.moveBtnText}>▼</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}

          <View style={[styles.divider, { backgroundColor: colors.borderLight }]} />

          <Text style={[styles.availableTitle, { color: colors.textSecondary }]}>
            Bloques ocultos
          </Text>

          {DASHBOARD_BLOCK_DEFS.filter((d) => !visibleSet.has(d.id)).map((def) => (
            <Pressable
              key={def.id}
              onPress={() => onToggle(def.id)}
              style={({ pressed }) => [styles.blockRow, { borderBottomColor: colors.borderLight }, pressed && { opacity: 0.6 }]}
            >
              <View style={styles.blockInfo}>
                <Text style={styles.blockIcon}>{def.icon}</Text>
                <View style={styles.blockText}>
                  <Text style={[styles.blockName, { color: colors.textMuted }]}>{def.label}</Text>
                  <Text style={[styles.blockDesc, { color: colors.textMuted }]}>{def.desc}</Text>
                </View>
              </View>
              <Text style={[styles.addLabel, { color: colors.primary }]}>+ Mostrar</Text>
            </Pressable>
          ))}

          {DASHBOARD_BLOCK_DEFS.filter((d) => !visibleSet.has(d.id)).length === 0 && (
            <Text style={[styles.noHidden, { color: colors.textMuted }]}>
              Todos los bloques están visibles
            </Text>
          )}
        </View>

        <Pressable onPress={onClose} style={[styles.doneBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.doneBtnText}>Hecho</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 32,
    maxHeight: SCREEN_HEIGHT * 0.75,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 16,
  },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  sheetTitle: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  sheetDesc: { fontSize: 13, fontWeight: '500', marginBottom: 16 },
  blockList: { flex: 1 },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  blockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  blockIcon: { fontSize: 18, width: 24, textAlign: 'center' },
  blockText: { flex: 1, gap: 1 },
  blockName: { fontSize: 14, fontWeight: '700' },
  blockDesc: { fontSize: 11, fontWeight: '500' },
  blockActions: {
    flexDirection: 'row',
    gap: 4,
  },
  moveBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moveBtnText: { fontSize: 14, fontWeight: '700', opacity: 0.6 },
  divider: { height: 1, marginVertical: 12 },
  availableTitle: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  addLabel: { fontSize: 13, fontWeight: '700' },
  noHidden: { fontSize: 13, fontWeight: '500', textAlign: 'center', paddingVertical: 12 },
  doneBtn: {
    marginTop: 16,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  doneBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
