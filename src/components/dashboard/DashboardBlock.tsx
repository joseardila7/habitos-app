import { useEffect, useRef, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  SlideInDown,
} from 'react-native-reanimated';

import { useAppTheme } from '@/hooks/useAppTheme';

interface DashboardBlockProps {
  title: string;
  icon: string;
  index: number;
  children?: ReactNode;
  action?: ReactNode;
  empty?: boolean;
  emptyMessage?: string;
}

export function DashboardBlock({ title, icon, index, children, action, empty, emptyMessage }: DashboardBlockProps) {
  const { colors } = useAppTheme();
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);

  useEffect(() => {
    opacity.value = withDelay(index * 80, withTiming(1, { duration: 400 }));
    translateY.value = withDelay(index * 80, withSpring(0, { damping: 20, stiffness: 120 }));
  }, [index, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      entering={SlideInDown.delay(index * 80).springify().damping(20).stiffness(120)}
      style={[styles.container, { backgroundColor: colors.surface, shadowColor: colors.black }]}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        </View>
        {action && <View style={styles.action}>{action}</View>}
      </View>
      {empty ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            {emptyMessage || 'Sin datos aún'}
          </Text>
        </View>
      ) : (
        children
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 20,
    padding: 18,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: { fontSize: 18 },
  title: { fontSize: 16, fontWeight: '800' },
  action: {},
  empty: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
});
