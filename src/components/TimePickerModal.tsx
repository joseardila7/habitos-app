import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

const { height: SCREEN_H } = Dimensions.get('window');

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

const ITEM_HEIGHT = 42;
const VISIBLE_ITEMS = 5;
const LIST_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

interface TimePickerModalProps {
  visible: boolean;
  initialHour: number;
  initialMinute: number;
  onConfirm: (hour: number, minute: number) => void;
  onCancel: () => void;
  color?: string;
}

export function TimePickerModal({
  visible,
  initialHour,
  initialMinute,
  onConfirm,
  onCancel,
  color = '#7C5CFC',
}: TimePickerModalProps) {
  const { colors } = useAppTheme();
  const [selectedHour, setSelectedHour] = useState(initialHour);
  const [selectedMinute, setSelectedMinute] = useState(initialMinute);
  const translateY = useRef(new Animated.Value(SCREEN_H)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const hourRef = useRef<ScrollView>(null);
  const minuteRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (visible) {
      setSelectedHour(initialHour);
      setSelectedMinute(initialMinute);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          damping: 28,
          stiffness: 300,
          mass: 1,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => {
        hourRef.current?.scrollTo({
          y: initialHour * ITEM_HEIGHT,
          animated: false,
        });
        minuteRef.current?.scrollTo({
          y: initialMinute * ITEM_HEIGHT,
          animated: false,
        });
      }, 300);
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SCREEN_H,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleConfirm = () => {
    onConfirm(selectedHour, selectedMinute);
  };

  const handleHourScroll = (e: { nativeEvent: { contentOffset: { y: number } } }) => {
    const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    setSelectedHour(Math.max(0, Math.min(23, idx)));
  };

  const handleMinuteScroll = (e: { nativeEvent: { contentOffset: { y: number } } }) => {
    const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    setSelectedMinute(Math.max(0, Math.min(59, idx)));
  };

  const selectedColor = color;

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={onCancel}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay, opacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
      </Animated.View>
      <Animated.View style={[styles.sheet, { backgroundColor: colors.surfaceElevated, shadowColor: colors.black, transform: [{ translateY }] }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <Text style={[styles.title, { color: colors.text }]}>Seleccionar hora</Text>

        <View style={styles.pickerRow}>
          <View style={styles.column}>
            <Text style={[styles.columnLabel, { color: colors.textMuted }]}>HORA</Text>
            <View style={styles.highlight}>
              <View style={[styles.highlightLine, { backgroundColor: colors.border }]} />
              <ScrollView
                ref={hourRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                snapToInterval={ITEM_HEIGHT}
                decelerationRate="fast"
                onMomentumScrollEnd={handleHourScroll}
                onScrollEndDrag={handleHourScroll}
                style={styles.scrollList}
              >
                {HOURS.map((h) => {
                  const sel = h === HOURS[selectedHour];
                  return (
                    <Pressable
                      key={`h-${h}`}
                      onPress={() => {
                        setSelectedHour(Number(h));
                        hourRef.current?.scrollTo({
                          y: Number(h) * ITEM_HEIGHT,
                          animated: true,
                        });
                      }}
                      style={[styles.item, sel && { backgroundColor: selectedColor + '18' }]}
                    >
                      <Text style={[styles.itemText, { color: colors.text }, sel && { color: selectedColor, fontWeight: '800' }]}>
                        {h}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View style={[styles.highlightLine, { backgroundColor: colors.border }]} />
            </View>
          </View>

          <Text style={[styles.separator, { color: colors.text }]}>:</Text>

          <View style={styles.column}>
            <Text style={[styles.columnLabel, { color: colors.textMuted }]}>MIN</Text>
            <View style={styles.highlight}>
              <View style={[styles.highlightLine, { backgroundColor: colors.border }]} />
              <ScrollView
                ref={minuteRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                snapToInterval={ITEM_HEIGHT}
                decelerationRate="fast"
                onMomentumScrollEnd={handleMinuteScroll}
                onScrollEndDrag={handleMinuteScroll}
                style={styles.scrollList}
              >
                {MINUTES.map((m) => {
                  const sel = m === MINUTES[selectedMinute];
                  return (
                    <Pressable
                      key={`m-${m}`}
                      onPress={() => {
                        setSelectedMinute(Number(m));
                        minuteRef.current?.scrollTo({
                          y: Number(m) * ITEM_HEIGHT,
                          animated: true,
                        });
                      }}
                      style={[styles.item, sel && { backgroundColor: selectedColor + '18' }]}
                    >
                      <Text style={[styles.itemText, { color: colors.text }, sel && { color: selectedColor, fontWeight: '800' }]}>
                        {m}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View style={[styles.highlightLine, { backgroundColor: colors.border }]} />
            </View>
          </View>
        </View>

        <View style={styles.selectedPreview}>
          <Text style={[styles.previewTime, { color: selectedColor }]}>
            {HOURS[selectedHour]}:{MINUTES[selectedMinute]}
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={onCancel} style={[styles.cancelBtn, { backgroundColor: colors.background }]}>
            <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancelar</Text>
          </Pressable>
          <Pressable onPress={handleConfirm} style={[styles.confirmBtn, { backgroundColor: selectedColor, shadowColor: selectedColor }]}>
            <Text style={styles.confirmText}>Confirmar</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 40,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 16,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 24,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  column: { width: 100, alignItems: 'center' },
  columnLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 8 },
  highlight: { width: '100%', alignItems: 'center' },
  highlightLine: { width: '80%', height: 1 },
  scrollList: { height: LIST_HEIGHT },
  listContent: { paddingVertical: ITEM_HEIGHT * 2 },
  item: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginHorizontal: 8,
  },
  itemText: { fontSize: 18, fontWeight: '600' },
  separator: { fontSize: 24, fontWeight: '800', marginBottom: 24 },
  selectedPreview: { alignItems: 'center', marginVertical: 16 },
  previewTime: { fontSize: 36, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 16, fontWeight: '700' },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  confirmText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
