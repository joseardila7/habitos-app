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
import { ChallengeDef, DIFFICULTY_COLORS } from '@/types/challenge';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ChallengeUnlockModalProps {
  challenge: ChallengeDef | null;
  onDismiss: () => void;
}

export function ChallengeUnlockModal({ challenge, onDismiss }: ChallengeUnlockModalProps) {
  const { colors } = useAppTheme();
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (challenge) {
      scale.setValue(0);
      opacity.setValue(0);
      rotate.setValue(0);

      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.parallel([
          Animated.spring(scale, { toValue: 1, damping: 10, stiffness: 120, mass: 0.7, useNativeDriver: true }),
          Animated.timing(rotate, { toValue: 1, duration: 400, useNativeDriver: true }),
        ]),
      ]).start();
    }
  }, [challenge, scale, opacity, rotate]);

  if (!challenge) return null;

  const { name, icon, difficulty, xpReward } = challenge;
  const diffColor = DIFFICULTY_COLORS[difficulty] || '#8E8EA0';

  const rotateInterp = rotate.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '-15deg', '0deg'],
  });

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Animated.View style={[styles.backdrop, { backgroundColor: colors.overlay, opacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
      </Animated.View>
      <Animated.View
        style={[
          styles.modal,
          {
            backgroundColor: colors.surfaceElevated,
            shadowColor: colors.black,
            opacity,
            transform: [{ scale }, { rotate: rotateInterp }],
          },
        ]}
      >
        <View style={styles.confettiRow}>
          {['🎉', '✨', '🌟', '⭐'].map((emoji, i) => (
            <Animated.Text
              key={`conf-${i}`}
              style={[
                styles.confettiEmoji,
                { transform: [{ translateY: scale.interpolate({ inputRange: [0, 1], outputRange: [30 * (i + 1), -20 * (i + 1)] }) }] },
              ]}
            >
              {emoji}
            </Animated.Text>
          ))}
        </View>

        <View style={[styles.iconCircle, { backgroundColor: diffColor + '15' }]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>

        <Text style={[styles.title, { color: colors.textMuted }]}>¡Desafío completado!</Text>
        <Text style={[styles.name, { color: colors.text }]}>{name}</Text>

        <View style={[styles.xpBadge, { backgroundColor: diffColor + '18' }]}>
          <Text style={[styles.xpText, { color: diffColor }]}>+{xpReward} XP</Text>
        </View>

        <Pressable onPress={onDismiss} style={[styles.continueBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
          <Text style={styles.continueText}>Continuar</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  backdrop: { ...StyleSheet.absoluteFillObject },
  modal: {
    width: SCREEN_WIDTH - 64,
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 20,
  },
  confettiRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  confettiEmoji: { fontSize: 28 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  icon: { fontSize: 40 },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 },
  name: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 20 },
  xpBadge: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 16, marginBottom: 24 },
  xpText: { fontSize: 22, fontWeight: '800' },
  continueBtn: { paddingHorizontal: 48, paddingVertical: 14, borderRadius: 16, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  continueText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
