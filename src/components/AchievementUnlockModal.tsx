import { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { AchievementDef, RARITY_COLORS } from '@/types/achievement';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

interface AchievementUnlockModalProps {
  achievement: AchievementDef | null;
  onDismiss: () => void;
}

const PARTICLE_EMOJIS = ['✨', '⭐', '🌟', '💫', '🎉', '🏆'];

function useParticleAnim(achievementId: string | undefined) {
  const anims = useRef<Animated.Value[]>([]);
  const translateX = useRef<Animated.Value[]>([]);
  const translateY = useRef<Animated.Value[]>([]);
  const scaleAnims = useRef<Animated.Value[]>([]);

  const particles = useMemo(() => {
    if (!achievementId) return [];
    return Array.from({ length: 12 }, (_, i) => ({
      id: i,
      emoji: PARTICLE_EMOJIS[i % PARTICLE_EMOJIS.length],
      startX: Math.random() * SCREEN_WIDTH,
      startY: SCREEN_HEIGHT * 0.28 + Math.random() * 120,
      endX: (Math.random() - 0.5) * SCREEN_WIDTH * 1.2,
      endY: -(Math.random() * 200 + 100),
      delay: Math.random() * 400 + 100,
      duration: Math.random() * 800 + 1200,
      scaleAmt: Math.random() * 0.6 + 0.5,
    }));
  }, [achievementId]);

  if (particles.length > 0) {
    anims.current = particles.map((_, i) => anims.current[i] ?? new Animated.Value(0));
    translateX.current = particles.map((_, i) => translateX.current[i] ?? new Animated.Value(0));
    translateY.current = particles.map((_, i) => translateY.current[i] ?? new Animated.Value(0));
    scaleAnims.current = particles.map((_, i) => scaleAnims.current[i] ?? new Animated.Value(0));
  }

  useEffect(() => {
    if (!achievementId || particles.length === 0) return;
    const timeout = setTimeout(() => {
      particles.forEach((p, i) => {
        const anim = anims.current[i];
        const tx = translateX.current[i];
        const ty = translateY.current[i];
        const sAnim = scaleAnims.current[i];
        if (!anim || !tx || !ty || !sAnim) return;

        Animated.sequence([
          Animated.delay(p.delay),
          Animated.parallel([
            Animated.timing(anim, { toValue: 1, duration: p.duration, useNativeDriver: true }),
            Animated.timing(tx, { toValue: p.endX, duration: p.duration, useNativeDriver: true }),
            Animated.timing(ty, { toValue: p.endY, duration: p.duration, useNativeDriver: true }),
            Animated.timing(sAnim, { toValue: p.scaleAmt, duration: 200, useNativeDriver: true }),
          ]),
        ]).start();
      });
    }, 300);
    return () => clearTimeout(timeout);
  }, [achievementId, particles]);

  return { particles, anims: anims.current, translateX: translateX.current, translateY: translateY.current, scaleAnims: scaleAnims.current };
}

function ParticleEffect({ achievementId }: { achievementId: string }) {
  const { particles, anims, translateX, translateY, scaleAnims } = useParticleAnim(achievementId);

  if (particles.length === 0) return null;

  return (
    <>
      {particles.map((p, i) => {
        const opacity = anims[i]?.interpolate({
          inputRange: [0, 0.2, 1],
          outputRange: [0, 1, 0],
        }) ?? 0;

        const scale = scaleAnims[i]?.interpolate({
          inputRange: [0, 1],
          outputRange: [0, p.scaleAmt],
        }) ?? 0;

        return (
          <Animated.Text
            key={p.id}
            style={[
              styles.particle,
              {
                left: p.startX,
                top: p.startY,
                opacity,
                transform: [
                  { translateX: translateX[i] ?? 0 },
                  { translateY: translateY[i] ?? 0 },
                  { scale },
                ],
              },
            ]}
          >
            {p.emoji}
          </Animated.Text>
        );
      })}
    </>
  );
}

export function AchievementUnlockModal({ achievement, onDismiss }: AchievementUnlockModalProps) {
  const { colors } = useAppTheme();
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const iconScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (achievement) {
      scaleAnim.setValue(0.3);
      opacityAnim.setValue(0);
      glowAnim.setValue(0);
      iconScale.setValue(0);

      Animated.sequence([
        Animated.delay(100),
        Animated.parallel([
          Animated.spring(scaleAnim, { toValue: 1, damping: 12, stiffness: 200, mass: 0.8, useNativeDriver: true }),
          Animated.timing(opacityAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(glowAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.spring(iconScale, { toValue: 1, damping: 10, stiffness: 150, mass: 0.6, useNativeDriver: true }),
        ]),
      ]).start();
    }
  }, [achievement, scaleAnim, opacityAnim, glowAnim, iconScale]);

  if (!achievement) return null;

  const rarityColor = RARITY_COLORS[achievement.rarity];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View
        style={[styles.overlay, { backgroundColor: colors.black, opacity: opacityAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
      </Animated.View>

      <ParticleEffect achievementId={achievement.id} />

      <Animated.View
        style={[
          styles.centerBox,
          {
            backgroundColor: colors.surfaceElevated,
            shadowColor: rarityColor,
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.glow,
            {
              backgroundColor: rarityColor + '20',
              transform: [{ scale: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.3] }) }],
              opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }),
            },
          ]}
        />

        <View style={[styles.rarityBadge, { backgroundColor: rarityColor + '20' }]}>
          <View style={[styles.rarityDot, { backgroundColor: rarityColor }]} />
          <Text style={[styles.rarityText, { color: rarityColor }]}>
            {achievement.rarity.toUpperCase()}
          </Text>
        </View>

        <Animated.View
          style={[
            styles.iconContainer,
            { backgroundColor: rarityColor + '15', transform: [{ scale: iconScale }] },
          ]}
        >
          <Text style={styles.icon}>{achievement.icon}</Text>
        </Animated.View>

        <Text style={[styles.revealBadge, { color: rarityColor }]}>¡Nueva insignia!</Text>
        <Text style={[styles.name, { color: colors.text }]}>{achievement.name}</Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>{achievement.description}</Text>

        <View style={[styles.xpBadge, { backgroundColor: rarityColor }]}>
          <Text style={styles.xpText}>+{achievement.xpReward} XP</Text>
        </View>

        <Pressable onPress={onDismiss} style={[styles.dismissBtn, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <Text style={[styles.dismissText, { color: colors.text }]}>Continuar</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject },
  particle: { fontSize: 20, zIndex: 100 },
  centerBox: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.22,
    left: 32,
    right: 32,
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
    elevation: 20,
    zIndex: 50,
  },
  glow: { position: 'absolute', width: 220, height: 220, borderRadius: 110, top: -50 },
  rarityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 16,
  },
  rarityDot: { width: 7, height: 7, borderRadius: 4 },
  rarityText: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  iconContainer: { width: 84, height: 84, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  icon: { fontSize: 42 },
  revealBadge: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  name: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  description: { fontSize: 14, fontWeight: '500', textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  xpBadge: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginBottom: 20 },
  xpText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  dismissBtn: { paddingVertical: 12, paddingHorizontal: 32, borderRadius: 16, borderWidth: 1, width: '100%', alignItems: 'center' },
  dismissText: { fontSize: 15, fontWeight: '700' },
});
