import { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { ConfettiItem, FloatingXPItem } from '@/hooks/useGamification';
import { useAppTheme } from '@/hooks/useAppTheme';

const { width: SCREEN_W } = Dimensions.get('window');
const COLORS = ['#FF6B6B', '#FFD700', '#34D399', '#60A5FA', '#A78BFA'];

interface Props {
  floatingItems: FloatingXPItem[];
  confettiItems: ConfettiItem[];
}

export function GamificationOverlay({ floatingItems, confettiItems }: Props) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container} pointerEvents="none">
      {floatingItems.map((item) => (
        <FloatingXP key={item.id} amount={item.amount} colors={colors} />
      ))}
      {confettiItems.map((item) => (
        <ConfettiBurst key={item.id} color={item.color} />
      ))}
    </View>
  );
}

function FloatingXP({ amount, colors }: { amount: number; colors: { primary: string } }) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0.4);

  useEffect(() => {
    translateY.value = withTiming(-80, { duration: 900, easing: Easing.out(Easing.ease) });
    opacity.value = withDelay(300, withTiming(0, { duration: 600 }));
    scale.value = withSpring(1, { stiffness: 200, damping: 12 });
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.xpBox, { backgroundColor: colors.primary, shadowColor: colors.primary }, style]}>
      <Animated.Text style={styles.xpText}>+{amount} XP</Animated.Text>
    </Animated.View>
  );
}

function ConfettiBurst({ color }: { color: string }) {
  return (
    <View style={styles.confettiCenter}>
      {Array.from({ length: 14 }).map((_, i) => (
        <Particle key={i} index={i} color={color} />
      ))}
    </View>
  );
}

function Particle({ index, color }: { index: number; color: string }) {
  const angle = (Math.PI * 2 * index) / 14;
  const dist = 50 + Math.random() * 70;
  const dx = Math.cos(angle) * dist;
  const dy = Math.sin(angle) * dist - 20;

  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const op = useSharedValue(1);
  const sc = useSharedValue(0);

  useEffect(() => {
    tx.value = withTiming(dx, { duration: 500, easing: Easing.out(Easing.ease) });
    ty.value = withTiming(dy, { duration: 500, easing: Easing.out(Easing.ease) });
    op.value = withTiming(0, { duration: 500 });
    sc.value = withSpring(1, { stiffness: 300, damping: 10 });
  }, []);

  const s = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: sc.value }],
    opacity: op.value,
  }));

  const fill = COLORS[index % COLORS.length];

  return (
    <Animated.View
      style={[
        s,
        {
          width: 5,
          height: 5,
          borderRadius: 3,
          backgroundColor: fill,
          position: 'absolute',
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  xpBox: {
    position: 'absolute',
    top: 120,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  xpText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  confettiCenter: {
    position: 'absolute',
    top: 136,
    alignSelf: 'center',
    width: 1,
    height: 1,
  },
});
