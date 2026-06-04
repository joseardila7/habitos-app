import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { ChallengeCard } from '@/components/ChallengeCard';
import { ChallengeDetailModal } from '@/components/ChallengeDetailModal';
import { ChallengeUnlockModal } from '@/components/ChallengeUnlockModal';
import { useChallenges } from '@/contexts/ChallengesContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { DIFFICULTY_COLORS, TYPE_ICONS, TYPE_LABELS } from '@/types/challenge';

export default function ChallengesTab() {
  const { colors } = useAppTheme();
  const {
    activeChallenges,
    completedChallenges,
    totalCompleted,
    totalCount,
    newlyCompleted,
    dismissNewlyCompleted,
  } = useChallenges();

  const [selectedChallenge, setSelectedChallenge] = useState<(typeof activeChallenges)[number] | null>(null);

  const upcomingChallenges = activeChallenges.filter((c) => c.progressValue.current === 0 && c.type !== 'daily');

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Desafíos"
        subtitle={`${totalCompleted}/${totalCount} completados`}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={[styles.howItWorks, { backgroundColor: colors.primary + '10', borderLeftColor: colors.primary }]}>
          <Text style={[styles.howItWorksTitle, { color: colors.text }]}>¿Cómo funciona?</Text>
          <Text style={[styles.howItWorksText, { color: colors.textSecondary }]}>
            Los desafíos son metas adicionales que te motivan a mantener constancia. Se completan
            automáticamente mientras usas la app. Hay desafíos diarios, semanales, mensuales, de racha
            y por hitos. Cada uno tiene una recompensa en XP que te ayuda a subir de nivel.
          </Text>
        </View>

        {activeChallenges.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Activos</Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>Desafíos en progreso esta semana</Text>
            {activeChallenges.map((c) => (
              <ChallengeCard
                key={`ac-${c.id}`}
                challenge={c}
                onPress={() => setSelectedChallenge(c)}
              />
            ))}
          </View>
        )}

        {upcomingChallenges.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Próximos</Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>Desafíos que aún no has comenzado</Text>
            <View style={styles.upcomingGrid}>
              {upcomingChallenges.map((c) => (
                <View key={`up-${c.id}`} style={[styles.upcomingCard, { backgroundColor: colors.surface }]}>
                  <Text style={styles.upcomingIcon}>{c.icon}</Text>
                  <Text style={[styles.upcomingName, { color: colors.text }]}>{c.name}</Text>
                  <View style={[styles.upcomingDiff, { backgroundColor: DIFFICULTY_COLORS[c.difficulty] + '18' }]}>
                    <View style={[styles.upcomingDiffDot, { backgroundColor: DIFFICULTY_COLORS[c.difficulty] }]} />
                    <Text style={[styles.upcomingDiffText, { color: DIFFICULTY_COLORS[c.difficulty] }]}>
                      {c.difficulty}
                    </Text>
                  </View>
                  <Text style={[styles.upcomingType, { color: colors.textMuted }]}>
                    {TYPE_ICONS[c.type]} {TYPE_LABELS[c.type]}
                  </Text>
                  <Text style={[styles.upcomingXp, { color: colors.primary }]}>+{c.xpReward} XP</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {completedChallenges.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Completados</Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>Desafíos que ya has superado</Text>
            {completedChallenges.map((c) => (
              <ChallengeCard
                key={`cc-${c.id}`}
                challenge={c}
                onPress={() => setSelectedChallenge(c)}
              />
            ))}
          </View>
        )}

        {activeChallenges.length === 0 && completedChallenges.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Sin desafíos</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              Crea y completa hábitos para empezar a desbloquear desafíos.
            </Text>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      <ChallengeDetailModal
        visible={!!selectedChallenge}
        challenge={selectedChallenge}
        onClose={() => setSelectedChallenge(null)}
      />

      <ChallengeUnlockModal
        challenge={newlyCompleted}
        onDismiss={dismissNewlyCompleted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },
  howItWorks: {
    marginHorizontal: 20, marginBottom: 20,
    borderRadius: 16, padding: 16, borderLeftWidth: 3,
  },
  howItWorksTitle: { fontSize: 15, fontWeight: '800', marginBottom: 8 },
  howItWorksText: { fontSize: 13, fontWeight: '500', lineHeight: 20 },
  section: { marginBottom: 12 },
  sectionTitle: { fontSize: 22, fontWeight: '800', marginHorizontal: 24, marginBottom: 2 },
  sectionSub: { fontSize: 13, fontWeight: '500', marginHorizontal: 24, marginBottom: 14 },
  upcomingGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20 },
  upcomingCard: {
    width: '47%', borderRadius: 16, padding: 14,
    alignItems: 'center', gap: 6,
  },
  upcomingIcon: { fontSize: 28 },
  upcomingName: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  upcomingDiff: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  upcomingDiffDot: { width: 5, height: 5, borderRadius: 2.5 },
  upcomingDiffText: { fontSize: 10, fontWeight: '700' },
  upcomingType: { fontSize: 11, fontWeight: '500' },
  upcomingXp: { fontSize: 12, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { fontSize: 22, fontWeight: '800' },
  emptyText: { fontSize: 14, fontWeight: '500', textAlign: 'center', paddingHorizontal: 40 },
});
