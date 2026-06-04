import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { useAchievements } from '@/contexts/AchievementsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ThemeColors } from '@/theme/theme';
import { AchievementDef, RARITY_COLORS, RARITY_ORDER } from '@/types/achievement';

const RARITY_LABELS = ['Común', 'Raro', 'Épico', 'Legendario'] as const;

export default function AchievementsTab() {
  const { colors } = useAppTheme();
  const { unlocked, achievementDefs, totalUnlocked, totalCount } = useAchievements();

  const progressPct = totalCount > 0 ? (totalUnlocked / totalCount) * 100 : 0;

  const grouped = useMemo(() => {
    const groups = new Map<number, AchievementDef[]>();
    const unlockedSet = new Set(unlocked.map((e) => e.achievementId));

    RARITY_LABELS.forEach((_, i) => groups.set(i, []));

    for (const def of achievementDefs) {
      const order = RARITY_ORDER[def.rarity];
      groups.get(order)?.push(def);
    }

    for (const [, list] of groups) {
      list.sort((a, b) => {
        const aUnlocked = unlockedSet.has(a.id) ? 0 : 1;
        const bUnlocked = unlockedSet.has(b.id) ? 0 : 1;
        return aUnlocked - bUnlocked;
      });
    }

    return groups;
  }, [achievementDefs, unlocked]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Logros" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.summaryCard, { backgroundColor: colors.surface, shadowColor: colors.primary }]}>
          <Text style={styles.summaryEmoji}>🏆</Text>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>
            {totalUnlocked}/{totalCount} logros
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
            <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progressPct}%` }]} />
          </View>
          <Text style={[styles.summarySub, { color: colors.textMuted }]}>
            {totalUnlocked === totalCount
              ? '¡Todos los logros completados!'
              : `${totalCount - totalUnlocked} logros por descubrir`}
          </Text>
        </View>

        {RARITY_LABELS.map((rarityLabel, groupIndex) => {
          const list = grouped.get(groupIndex) ?? [];
          if (list.length === 0) return null;
          const rarity = Object.keys(RARITY_ORDER).find(
            (k) => RARITY_ORDER[k as keyof typeof RARITY_ORDER] === groupIndex
          ) as keyof typeof RARITY_COLORS;
          const color = RARITY_COLORS[rarity];
          const unlockedInGroup = list.filter(
            (d) => unlocked.some((u) => u.achievementId === d.id)
          ).length;

          return (
            <View key={`rarity-${groupIndex}`} style={[styles.raritySection, { backgroundColor: colors.surface }]}>
              <View style={[styles.rarityHeader, { borderBottomColor: colors.borderLight }]}>
                <Text style={[styles.rarityTitle, { color }]}>{rarityLabel}</Text>
                <Text style={[styles.rarityCount, { color: colors.textMuted }]}>
                  {unlockedInGroup}/{list.length}
                </Text>
              </View>
              {list.map((def) => {
                const entry = unlocked.find((u) => u.achievementId === def.id);
                const isUnlocked = !!entry;
                const unlockedDate = entry
                  ? new Date(entry.unlockedAt).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : null;

                return (
                  <AchievementRow
                    key={`achievement-${def.id}`}
                    def={def}
                    isUnlocked={isUnlocked}
                    unlockedDate={unlockedDate}
                    color={color}
                    colors={colors}
                  />
                );
              })}
            </View>
          );
        })}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

function AchievementRow({
  def,
  isUnlocked,
  unlockedDate,
  color,
  colors,
}: {
  def: AchievementDef;
  isUnlocked: boolean;
  unlockedDate: string | null;
  color: string;
  colors: ThemeColors;
}) {
  return (
    <View style={[styles.achievementItem, !isUnlocked && styles.achievementLocked]}>
      <View
        style={[
          styles.achievementIconBox,
          { backgroundColor: isUnlocked ? color + '18' : colors.borderLight },
        ]}
      >
        <Text style={[styles.achievementIcon, !isUnlocked && { opacity: 0.4 }]}>
          {def.icon}
        </Text>
      </View>
      <View style={styles.achievementInfo}>
        <Text style={[{ color: colors.text }, !isUnlocked && { color: colors.textMuted }]}>
          {def.name}
        </Text>
        <Text style={[{ color: colors.textSecondary, fontSize: 12, fontWeight: '500' }]}>{def.description}</Text>
        {unlockedDate && (
          <Text style={[{ color: colors.textMuted, fontSize: 11, fontWeight: '600', marginTop: 2 }]}>
            Desbloqueado {unlockedDate}
          </Text>
        )}
      </View>
      <View style={styles.achievementRight}>
        <View style={[styles.rarityDot, { backgroundColor: color }]} />
        {isUnlocked ? (
          <Text style={[{ fontSize: 14, fontWeight: '800', color: colors.success }]}>✓</Text>
        ) : (
          <Text style={styles.lockIcon}>🔒</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },
  bottomSpacer: { height: 32 },

  summaryCard: {
    marginHorizontal: 20, marginTop: 8, marginBottom: 20,
    borderRadius: 20, padding: 24, alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  summaryEmoji: { fontSize: 40, marginBottom: 12 },
  summaryTitle: { fontSize: 24, fontWeight: '800', marginBottom: 12 },
  progressTrack: { width: '100%', height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', borderRadius: 4 },
  summarySub: { fontSize: 13, fontWeight: '600' },

  raritySection: {
    marginHorizontal: 20, marginBottom: 20,
    borderRadius: 20, padding: 16,
  },
  rarityHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 12, paddingBottom: 10, borderBottomWidth: 1,
  },
  rarityTitle: { fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
  rarityCount: { fontSize: 13, fontWeight: '700' },

  achievementItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  achievementLocked: { opacity: 0.6 },
  achievementIconBox: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  achievementIcon: { fontSize: 24 },
  achievementInfo: { flex: 1, gap: 2 },
  achievementRight: { alignItems: 'center', gap: 4 },
  rarityDot: { width: 8, height: 8, borderRadius: 4 },
  lockIcon: { fontSize: 12 },
});
