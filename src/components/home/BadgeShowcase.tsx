import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { useAchievements } from '@/contexts/AchievementsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { RARITY_COLORS } from '@/types/achievement';

interface BadgeShowcaseProps {
  onBadgePress?: (achievementId: string) => void;
  maxDisplay?: number;
}

export function BadgeShowcase({ onBadgePress, maxDisplay = 8 }: BadgeShowcaseProps) {
  const { colors } = useAppTheme();
  const { unlocked, achievementDefs, totalUnlocked, totalCount } = useAchievements();

  const unlockedSet = useMemo(() => new Set(unlocked.map((e) => e.achievementId)), [unlocked]);

  const sorted = useMemo(() => {
    const list = [...achievementDefs].sort((a, b) => {
      const rarityOrder: Record<string, number> = { legendario: 0, épico: 1, raro: 2, común: 3 };
      const aR = rarityOrder[a.rarity] ?? 4;
      const bR = rarityOrder[b.rarity] ?? 4;
      if (aR !== bR) return aR - bR;
      const aUnlocked = unlockedSet.has(a.id) ? 0 : 1;
      const bUnlocked = unlockedSet.has(b.id) ? 0 : 1;
      if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked;
      return a.name.localeCompare(b.name);
    });
    return list.slice(0, maxDisplay);
  }, [achievementDefs, unlockedSet, maxDisplay]);

  const hasMore = achievementDefs.length > maxDisplay;
  const pct = totalCount > 0 ? Math.round((totalUnlocked / totalCount) * 100) : 0;

  return (
    <Animated.View
      entering={FadeInUp.duration(400).springify()}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Mis insignias</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {totalUnlocked} de {totalCount} desbloqueadas
          </Text>
        </View>
        <Pressable
          onPress={() => onBadgePress?.('all')}
          style={[styles.viewAllBtn, { backgroundColor: colors.primary + '12' }]}
        >
          <Text style={[styles.viewAllText, { color: colors.primary }]}>Ver todas</Text>
        </Pressable>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${pct}%`,
              backgroundColor: pct === 100 ? colors.success : colors.primary,
            },
          ]}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {sorted.length === 0 && (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            No hay insignias disponibles
          </Text>
        )}
        {sorted.map((def, index) => {
          const unlocked = unlockedSet.has(def.id);
          const rarityColor = RARITY_COLORS[def.rarity];

          return (
            <Pressable
              key={def.id}
              onPress={() => onBadgePress?.(def.id)}
              style={[
                styles.badgeItem,
                {
                  backgroundColor: unlocked ? rarityColor + '12' : colors.borderLight,
                  borderColor: unlocked ? rarityColor + '30' : 'transparent',
                },
              ]}
            >
              <View style={[
                styles.badgeIconWrap,
                {
                  backgroundColor: unlocked ? rarityColor + '18' : colors.background,
                },
              ]}>
                <Text style={[styles.badgeIcon, !unlocked && styles.badgeIconLocked]}>
                  {unlocked ? def.icon : '🔒'}
                </Text>
              </View>
              <Text
                style={[styles.badgeName, { color: unlocked ? colors.text : colors.textMuted }]}
                numberOfLines={1}
              >
                {unlocked ? def.name : '???'}
              </Text>
              <View style={[styles.rarityDot, { backgroundColor: unlocked ? rarityColor : colors.border }]} />
            </Pressable>
          );
        })}
        {hasMore && (
          <Pressable
            onPress={() => onBadgePress?.('all')}
            style={[styles.moreBtn, { backgroundColor: colors.borderLight }]}
          >
            <Text style={[styles.moreText, { color: colors.textSecondary }]}>+{achievementDefs.length - maxDisplay}</Text>
          </Pressable>
        )}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginHorizontal: 16,
    marginBottom: 14,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  title: { fontSize: 17, fontWeight: '800' },
  subtitle: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  viewAllBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
  viewAllText: { fontSize: 12, fontWeight: '700' },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 14 },
  progressFill: { height: '100%', borderRadius: 2 },
  scrollContent: { gap: 10, paddingRight: 4 },
  badgeItem: {
    width: 80,
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    gap: 6,
  },
  badgeIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIcon: { fontSize: 20 },
  badgeIconLocked: { opacity: 0.5 },
  badgeName: { fontSize: 10, fontWeight: '700', textAlign: 'center' },
  rarityDot: { width: 6, height: 6, borderRadius: 3 },
  moreBtn: {
    width: 60,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: { fontSize: 14, fontWeight: '700' },
  emptyText: { fontSize: 13, fontWeight: '500', paddingVertical: 20, paddingHorizontal: 10 },
});
