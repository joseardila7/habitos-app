import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { InsightCard, ProgressBar, ReviewCard } from '@/components/ReviewCard';
import { MonthlyHeatmap } from '@/components/MonthlyHeatmap';
import { StatCard } from '@/components/StatCard';
import { WeeklyChart } from '@/components/WeeklyChart';
import { useHabits } from '@/contexts/HabitsContext';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useReviews } from '@/contexts/ReviewsContext';
import { useAppTheme } from '@/hooks/useAppTheme';
import { CATEGORY_COLORS, WEEKDAYS_FULL, WEEKDAYS_SHORT } from '@/types/habit';
import { habitAppliesToday } from '@/utils/schedule';
import { getMonthLabel } from '@/utils/reviews';
import {
  countCompletedToday,
  countCompletedThisWeek,
  countCompletedThisMonth,
  countTotalCompletions,
  countActiveDays,
  countPerfectDays,
  getCurrentStreak,
  getMaxStreak,
  getBestDay,
  getDailyAverage,
  getConsistencyPercentage,
  getCategoryStats,
  getDailyStatsForWeek,
  getDailyStatsForMonth,
  formatDateKey,
  MONTHLY_LEVEL_COLORS,
} from '@/utils/stats';

function getMotivationalMessage(pct: number): string {
  if (pct >= 100) return '🎯 ¡Día perfecto!';
  if (pct >= 75) return '🌟 ¡Casi perfecto!';
  if (pct >= 50) return '💪 Buen ritmo';
  if (pct >= 25) return '👏 Sigue así';
  return '🌱 Cada paso cuenta';
}

function formatDayName(dateStr: string): string {
  if (!dateStr) return '--';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '--';
  return WEEKDAYS_SHORT[d.getDay()];
}

export default function StatsTab() {
  const { checklist, updateChecklist } = useOnboarding();
  const [showReviews, setShowReviews] = useState(false);

  useEffect(() => {
    if (!checklist.openedStats) {
      updateChecklist({ openedStats: true });
    }
  }, [checklist.openedStats, updateChecklist]);
  const { colors } = useAppTheme();
  const { habits, level, totalXp, nextLevelXp, currentLevelXp } = useHabits();

  const todayCompleted = countCompletedToday(habits);
  const todayTotal = habits.length;
  const todayPct = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;
  const xpRange = nextLevelXp - currentLevelXp;
  const xpProgress = xpRange > 0 ? Math.min((totalXp - currentLevelXp) / xpRange, 1) : 1;
  const xpProgressPct = Math.round(xpProgress * 100);

  const weekData = useMemo(() => getDailyStatsForWeek(habits), [habits]);
  const maxWeekly = Math.max(...weekData.map((d) => d.completed), 1);

  const now = new Date();

  const monthData = useMemo(
    () => getDailyStatsForMonth(habits),
    [habits]
  );

  const stats = useMemo(
    () => ({
      currentStreak: getCurrentStreak(habits),
      maxStreak: getMaxStreak(habits),
      activeDays: countActiveDays(habits),
      perfectDays: countPerfectDays(habits),
      totalCompletions: countTotalCompletions(habits),
      weekCompletions: countCompletedThisWeek(habits),
      monthCompletions: countCompletedThisMonth(habits),
      bestDay: getBestDay(habits),
      dailyAvg: getDailyAverage(habits),
      consistency: getConsistencyPercentage(habits),
      categoryStats: getCategoryStats(habits),
      bestDayOfWeek: (() => {
        const dayCounts = [0, 0, 0, 0, 0, 0, 0];
        habits.forEach((h) =>
          h.completedDates.forEach((d) => {
            const day = new Date(d).getDay();
            dayCounts[day]++;
          })
        );
        const max = Math.max(...dayCounts);
        if (max === 0) return null;
        return { day: WEEKDAYS_FULL[dayCounts.indexOf(max)], count: max };
      })(),
      scheduledCount: habits.filter((h) => !!h.time).length,
      scheduleAdherence: (() => {
        const scheduled = habits.filter((h) => !!h.time);
        if (scheduled.length === 0) return 0;
        const todayKey = formatDateKey(new Date());
        const completed = scheduled.filter((h) => habitAppliesToday(h) && h.completedDates.includes(todayKey));
        const applies = scheduled.filter(habitAppliesToday);
        return applies.length > 0 ? Math.round((completed.length / applies.length) * 100) : 0;
      })(),
    }),
    [habits]
  );

  const topCategory = stats.categoryStats.length > 0 ? stats.categoryStats[0] : null;

  const message = getMotivationalMessage(todayPct);
  const submessage =
    todayCompleted === 0
      ? 'Ningún hábito completado hoy'
      : `${todayCompleted}/${todayTotal} hábitos hoy`;

  if (habits.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <AppHeader title="Estadísticas" subtitle="Crea hábitos para ver tus estadísticas" />
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📊</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Sin datos aún</Text>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Completa hábitos para ver tu progreso y estadísticas detalladas.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Estadísticas" />
      <View style={[styles.viewToggle, { backgroundColor: colors.borderLight }]}>
        <Pressable
          onPress={() => setShowReviews(false)}
          style={[
            styles.viewToggleOption,
            !showReviews && { backgroundColor: colors.surface, shadowColor: colors.black },
          ]}
        >
          <Text style={[styles.viewToggleText, { color: !showReviews ? colors.text : colors.textMuted }, !showReviews && { fontWeight: '700' }]}>
            Estadísticas
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setShowReviews(true)}
          style={[
            styles.viewToggleOption,
            showReviews && { backgroundColor: colors.surface, shadowColor: colors.black },
          ]}
        >
          <Text style={[styles.viewToggleText, { color: showReviews ? colors.text : colors.textMuted }, showReviews && { fontWeight: '700' }]}>
            Revisiones
          </Text>
        </Pressable>
      </View>

      {showReviews ? (
        <ReviewsView colors={colors} />
      ) : (
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.messageCard, { backgroundColor: colors.primary + '10', borderLeftColor: colors.primary }]}>
          <Text style={[styles.messageText, { color: colors.primary }]}>{message}</Text>
          <Text style={[styles.messageSub, { color: colors.textMuted }]}>{submessage}</Text>
        </View>

        <View style={[styles.xpCard, { backgroundColor: colors.surface, shadowColor: colors.primary }]}>
          <View style={styles.xpTop}>
            <View>
              <Text style={[styles.xpLevel, { color: colors.text }]}>Nivel {level}</Text>
              <Text style={[styles.xpTotal, { color: colors.textMuted }]}>{totalXp} XP totales</Text>
            </View>
            <View style={[styles.xpPctBadge, { backgroundColor: colors.primary + '15' }]}>
              <Text style={[styles.xpPctText, { color: colors.primary }]}>{xpProgressPct}%</Text>
            </View>
          </View>
          <View style={[styles.xpBarTrack, { backgroundColor: colors.borderLight }]}>
            <View style={[styles.xpBarFill, { backgroundColor: colors.primary, width: `${xpProgressPct}%` }]} />
          </View>
          <Text style={[styles.xpNext, { color: colors.textMuted }]}>
            {xpRange > 0
              ? `${totalXp - currentLevelXp} / ${xpRange} XP para nivel ${level + 1}`
              : '¡Nivel máximo!'}
          </Text>
        </View>

        <View style={styles.grid2Col}>
          <StatCard
            icon="🔥"
            label="Racha actual"
            value={`${stats.currentStreak}${stats.currentStreak === 1 ? ' día' : ' días'}`}
            color={stats.currentStreak > 0 ? colors.streak : undefined}
          />
          <StatCard
            icon="⚡"
            label="Mejor racha"
            value={`${stats.maxStreak} días`}
          />
        </View>
        <View style={styles.grid2Col}>
          <StatCard icon="📅" label="Días activos" value={`${stats.activeDays}`} />
          <StatCard icon="💎" label="Días perfectos" value={`${stats.perfectDays}`} />
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Semana</Text>
            <Text style={[styles.sectionValue, { color: colors.primary }]}>{stats.weekCompletions} completados</Text>
          </View>
          <WeeklyChart data={weekData} maxValue={maxWeekly} />
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Mes</Text>
            <Text style={[styles.sectionValue, { color: colors.primary }]}>{stats.monthCompletions} completados</Text>
          </View>
          <MonthlyHeatmap
            data={monthData}
            year={now.getFullYear()}
            month={now.getMonth()}
          />
          <View style={[styles.heatmapLegend, { borderTopColor: colors.borderLight }]}>
            <Text style={[styles.legendLabel, { color: colors.textMuted }]}>Menos</Text>
            <View style={styles.legendRow}>
              {[0, 1, 2, 3, 4].map((lvl) => (
                <View
                  key={`hl-${lvl}`}
                  style={[
                    styles.legendBox,
                    { backgroundColor: MONTHLY_LEVEL_COLORS[lvl] },
                    lvl === 0 && { borderWidth: 1, borderColor: colors.border },
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.legendLabel, { color: colors.textMuted }]}>Más</Text>
          </View>
        </View>

        {topCategory && (
          <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Categorías</Text>
            <View style={[styles.topCategoryRow, { backgroundColor: colors.background }]}>
              <Text style={styles.topCategoryEmoji}>
                {topCategory.category === 'Salud'
                  ? '💪'
                  : topCategory.category === 'Mente'
                    ? '🧠'
                    : topCategory.category === 'Productividad'
                      ? '🎯'
                      : topCategory.category === 'Bienestar'
                        ? '🌱'
                        : '🎨'}
              </Text>
              <View>
                <Text style={[styles.topCategoryLabel, { color: colors.textMuted }]}>Más activa</Text>
                <Text style={[styles.topCategoryName, { color: colors.text }]}>{topCategory.category}</Text>
              </View>
              <Text style={[styles.topCategoryPct, { color: colors.primary }]}>
                {topCategory.percentage}%
              </Text>
            </View>
            {stats.categoryStats.map((cat) => {
              const color = CATEGORY_COLORS[cat.category as keyof typeof CATEGORY_COLORS] || colors.primary;
              return (
                <View key={`cat-stat-${cat.category}`} style={styles.catRow}>
                  <View style={styles.catLeft}>
                    <Text style={[styles.catName, { color: colors.text }]}>{cat.category}</Text>
                    <Text style={[styles.catPct, { color: colors.textSecondary }]}>{cat.percentage}%</Text>
                  </View>
                  <View style={[styles.catBarTrack, { backgroundColor: colors.borderLight }]}>
                    <View style={[styles.catBarFill, { width: `${cat.percentage}%`, backgroundColor: color }]} />
                  </View>
                  <Text style={[styles.catCount, { color: colors.textMuted }]}>
                    {cat.completed}/{cat.total}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {stats.scheduledCount > 0 && (
          <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Programación</Text>
            <View style={styles.summaryGrid}>
              <SummaryRow
                icon="🕘"
                label="Hábitos con horario"
                value={`${stats.scheduledCount} hábitos`}
              />
              <SummaryRow
                icon="📊"
                label="Cumplimiento hoy"
                value={`${stats.scheduleAdherence}%`}
              />
              {stats.bestDayOfWeek && (
                <SummaryRow
                  icon="📆"
                  label="Mejor día"
                  value={`${stats.bestDayOfWeek.day} (${stats.bestDayOfWeek.count})`}
                />
              )}
            </View>
          </View>
        )}

        <View style={[styles.sectionCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Resumen</Text>
          <View style={styles.summaryGrid}>
            <SummaryRow
              icon="🏆"
              label="Mejor día"
              value={stats.bestDay ? `${formatDayName(stats.bestDay.date)} (${stats.bestDay.count})` : '--'}
            />
            <SummaryRow
              icon="📊"
              label="Promedio diario"
              value={`${stats.dailyAvg} hábitos`}
            />
            <SummaryRow
              icon="🔄"
              label="Total histórico"
              value={`${stats.totalCompletions} completados`}
            />
            <SummaryRow
              icon="📈"
              label="Constancia"
              value={`${stats.consistency}%`}
            />
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
      )}
    </View>
  );
}

function ReviewsView({ colors }: { colors: any }) {
  const {
    currentWeeklyReview,
    currentMonthlyReview,
    selectedPeriod,
    setSelectedPeriod,
    weekOffset,
    monthOffset,
    setWeekOffset,
    setMonthOffset,
  } = useReviews();

  const isWeekly = selectedPeriod === 'weekly';
  const review = isWeekly ? currentWeeklyReview : currentMonthlyReview;

  const periodLabel = useMemo(() => {
    if (!review) return '';
    if (isWeekly && 'weekNumber' in review) {
      const start = new Date(review.startDate);
      const end = new Date(review.endDate);
      const fmt = (d: Date) =>
        `${d.getDate()} ${getMonthLabel(d.getMonth() + 1).slice(0, 3)}`;
      return `${fmt(start)} - ${fmt(end)}`;
    }
    if (!isWeekly && 'month' in review) {
      return `${getMonthLabel(review.month)} ${review.year}`;
    }
    return '';
  }, [review, isWeekly]);

  const canGoNext = isWeekly ? weekOffset < 0 : monthOffset < 0;

  if (!review) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyEmoji}>📊</Text>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>Sin datos todavía</Text>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          Completa hábitos para ver tus revisiones.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={[styles.periodToggle, { backgroundColor: colors.borderLight }]}>
        <Pressable
          onPress={() => setSelectedPeriod('weekly')}
          style={[
            styles.periodToggleOption,
            isWeekly && { backgroundColor: colors.surface },
          ]}
        >
          <Text style={[styles.periodToggleText, { color: isWeekly ? colors.text : colors.textMuted }, isWeekly && { fontWeight: '700' }]}>
            Semanal
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSelectedPeriod('monthly')}
          style={[
            styles.periodToggleOption,
            !isWeekly && { backgroundColor: colors.surface },
          ]}
        >
          <Text style={[styles.periodToggleText, { color: !isWeekly ? colors.text : colors.textMuted }, !isWeekly && { fontWeight: '700' }]}>
            Mensual
          </Text>
        </Pressable>
      </View>

      <View style={styles.periodNav}>
        <Pressable
          onPress={() => isWeekly ? setWeekOffset(weekOffset - 1) : setMonthOffset(monthOffset - 1)}
          style={[styles.navBtn, { borderColor: colors.border }]}
        >
          <Text style={[styles.navArrow, { color: colors.text }]}>←</Text>
          <Text style={[styles.navLabel, { color: colors.textSecondary }]}>Anterior</Text>
        </Pressable>
        <Text style={[styles.periodLabel, { color: colors.text }]}>{periodLabel}</Text>
        <Pressable
          onPress={() => isWeekly ? setWeekOffset(Math.min(weekOffset + 1, 0)) : setMonthOffset(Math.min(monthOffset + 1, 0))}
          style={[styles.navBtn, { borderColor: colors.border }]}
        >
          <Text style={[styles.navLabel, { color: colors.textSecondary }]}>Siguiente</Text>
          <Text style={[styles.navArrow, { color: canGoNext ? colors.text : colors.textMuted }]}>→</Text>
        </Pressable>
      </View>

      {isWeekly ? (
        <WeeklyReviewView stats={review!.stats} colors={colors} />
      ) : (
        <MonthlyReviewView stats={review!.stats} colors={colors} />
      )}

      {'insights' in review && review.insights.length > 0 && (
        <View style={styles.reviewSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Insights</Text>
          {review.insights.map((insight, i) => (
            <InsightCard key={i} icon={insight.icon} message={insight.message} type={insight.type} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function WeeklyReviewView({ stats, colors }: { stats: any; colors: any }) {
  return (
    <>
      <View style={[styles.reviewSummaryCard, { backgroundColor: colors.surface }]}>
        <Text style={[styles.reviewSummaryTitle, { color: colors.text }]}>Resumen Semanal</Text>
        <ProgressBar percent={stats.successRate} color={colors.primary} height={10} />
        <Text style={[styles.reviewPercentLabel, { color: colors.primary }]}>
          {stats.successRate}% de éxito
        </Text>
      </View>

      <View style={styles.reviewStatsGrid}>
        <ReviewCard icon="📋" label="Completados" value={String(stats.totalCompletions)} />
        <ReviewCard icon="📅" label="Días activos" value={`${stats.activeDays}/7`} />
        <ReviewCard icon="💯" label="Perfectos" value={String(stats.perfectDays)} />
        <ReviewCard icon="🔥" label="Racha" value={`${stats.currentStreak}d`} />
        <ReviewCard icon="⚡" label="Máx" value={`${stats.maxStreak}d`} />
        <ReviewCard icon="⭐" label="XP" value={`+${stats.xpEarned}`} color="#F59E0B" accent />
        {stats.goalsCompleted > 0 && (
          <ReviewCard icon="🏆" label="Objetivos" value={String(stats.goalsCompleted)} color="#34D399" accent />
        )}
        {stats.challengesCompleted > 0 && (
          <ReviewCard icon="⚡" label="Retos" value={String(stats.challengesCompleted)} />
        )}
      </View>

      <View style={styles.reviewSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Análisis Semanal</Text>
        <View style={styles.reviewHighlightRow}>
          <View style={styles.reviewHighlightItem}>
            <Text style={styles.reviewHighlightIcon}>💪</Text>
            <Text style={[styles.reviewHighlightLabel, { color: colors.textSecondary }]}>Más constante</Text>
            {stats.mostConsistentHabit && (
              <>
                <Text style={[styles.reviewHighlightValue, { color: colors.text }]}>
                  {stats.mostConsistentHabit.icon} {stats.mostConsistentHabit.name}
                </Text>
                <Text style={[styles.reviewHighlightSub, { color: colors.textMuted }]}>
                  {stats.mostConsistentHabit.count} veces
                </Text>
              </>
            )}
          </View>
          {stats.bestDay && (
            <View style={styles.reviewHighlightItem}>
              <Text style={styles.reviewHighlightIcon}>⭐</Text>
              <Text style={[styles.reviewHighlightLabel, { color: colors.textSecondary }]}>Mejor día</Text>
              <Text style={[styles.reviewHighlightValue, { color: colors.text }]}>
                {stats.bestDay.day}
              </Text>
              <Text style={[styles.reviewHighlightSub, { color: colors.textMuted }]}>
                {stats.bestDay.count} completados
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.reviewSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Progreso Diario</Text>
        <View style={styles.reviewDailyBars}>
          {stats.dailyBreakdown?.map((day: any, i: number) => {
            const maxVal = Math.max(...stats.dailyBreakdown.map((d: any) => d.count), 1);
            const barH = maxVal > 0 ? (day.count / maxVal) * 100 : 0;
            return (
              <View key={i} style={styles.reviewBarCol}>
                <Text style={[styles.reviewBarValue, { color: colors.textMuted }]}>
                  {day.count > 0 ? day.count : ''}
                </Text>
                <View style={[styles.reviewBarTrack, { backgroundColor: colors.borderLight }]}>
                  <View style={[styles.reviewBarFill, { backgroundColor: colors.primary, height: `${Math.max(barH, 4)}%` }]} />
                </View>
                <Text style={[styles.reviewBarLabel, { color: colors.textMuted }]}>{day.label}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </>
  );
}

function MonthlyReviewView({ stats, colors }: { stats: any; colors: any }) {
  return (
    <>
      <View style={[styles.reviewSummaryCard, { backgroundColor: colors.surface }]}>
        <Text style={[styles.reviewSummaryTitle, { color: colors.text }]}>Resumen Mensual</Text>
        <View style={styles.reviewTrendRow}>
          <View style={[styles.reviewTrendBadge, {
            backgroundColor: stats.completionTrend === 'up' ? colors.success + '20' :
              stats.completionTrend === 'down' ? colors.error + '20' : colors.primary + '15',
          }]}>
            <Text style={[styles.reviewTrendBadgeText, {
              color: stats.completionTrend === 'up' ? colors.success :
                stats.completionTrend === 'down' ? colors.error : colors.textSecondary,
            }]}>
              {stats.completionTrend === 'up' ? '📈 Mejorando' :
               stats.completionTrend === 'down' ? '📉 Bajando' : '➡️ Estable'}
            </Text>
          </View>
          {stats.trendPercentage !== 0 && (
            <Text style={[styles.reviewTrendValue, {
              color: stats.trendPercentage > 0 ? colors.success : colors.error,
            }]}>
              {stats.trendPercentage > 0 ? '+' : ''}{stats.trendPercentage}%
            </Text>
          )}
        </View>
      </View>

      <View style={styles.reviewStatsGrid}>
        <ReviewCard icon="📋" label="Completados" value={String(stats.totalCompletions)} />
        <ReviewCard icon="📅" label="Días activos" value={String(stats.activeDays)} />
        <ReviewCard icon="💯" label="Perfectos" value={String(stats.perfectDays)} />
        <ReviewCard icon="📊" label="Promedio" value={String(stats.dailyAverage)} />
        <ReviewCard icon="🎯" label="Constancia" value={`${stats.consistencyPercentage}%`} />
        <ReviewCard icon="⭐" label="XP" value={`+${stats.xpEarned}`} color="#F59E0B" accent />
        {stats.goalsCompleted > 0 && (
          <ReviewCard icon="🏆" label="Objetivos" value={String(stats.goalsCompleted)} color="#34D399" accent />
        )}
        {stats.achievementsUnlocked > 0 && (
          <ReviewCard icon="⭐" label="Logros" value={String(stats.achievementsUnlocked)} />
        )}
        {stats.challengesCompleted > 0 && (
          <ReviewCard icon="⚡" label="Retos" value={String(stats.challengesCompleted)} />
        )}
      </View>

      {stats.weeklyBreakdown && stats.weeklyBreakdown.length > 0 && (
        <View style={styles.reviewSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Progreso Semanal</Text>
          <View style={styles.reviewDailyBars}>
            {stats.weeklyBreakdown.map((w: any, i: number) => {
              const maxVal = Math.max(...stats.weeklyBreakdown.map((x: any) => x.count), 1);
              const barH = maxVal > 0 ? (w.count / maxVal) * 100 : 0;
              return (
                <View key={i} style={styles.reviewBarCol}>
                  <Text style={[styles.reviewBarValue, { color: colors.textMuted }]}>{w.count}</Text>
                  <View style={[styles.reviewBarTrack, { backgroundColor: colors.borderLight }]}>
                    <View style={[styles.reviewBarFill, { backgroundColor: colors.primary, height: `${Math.max(barH, 4)}%` }]} />
                  </View>
                  <Text style={[styles.reviewBarLabel, { color: colors.textMuted }]}>{w.week}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      <View style={[styles.reviewHighlightCard, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Análisis Mensual</Text>
        <View style={styles.reviewHighlightRow}>
          <View style={styles.reviewHighlightItem}>
            <Text style={styles.reviewHighlightIcon}>💪</Text>
            <Text style={[styles.reviewHighlightLabel, { color: colors.textSecondary }]}>Más practicado</Text>
            {stats.mostConsistentHabit && (
              <>
                <Text style={[styles.reviewHighlightValue, { color: colors.text }]}>
                  {stats.mostConsistentHabit.icon} {stats.mostConsistentHabit.name}
                </Text>
                <Text style={[styles.reviewHighlightSub, { color: colors.textMuted }]}>
                  {stats.mostConsistentHabit.count} veces
                </Text>
              </>
            )}
          </View>
          {stats.bestDayOfWeek && (
            <View style={styles.reviewHighlightItem}>
              <Text style={styles.reviewHighlightIcon}>📊</Text>
              <Text style={[styles.reviewHighlightLabel, { color: colors.textSecondary }]}>Mejor día</Text>
              <Text style={[styles.reviewHighlightValue, { color: colors.text }]}>
                {stats.bestDayOfWeek.day}
              </Text>
              <Text style={[styles.reviewHighlightSub, { color: colors.textMuted }]}>
                {stats.bestDayOfWeek.count} promedio
              </Text>
            </View>
          )}
        </View>
      </View>
    </>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryIcon}>{icon}</Text>
      <Text style={[styles.summaryLabel, { color: colors.text }]}>{label}</Text>
      <Text style={[styles.summaryValue, { color: colors.primary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  viewToggle: {
    flexDirection: 'row', marginHorizontal: 20, marginTop: 8,
    borderRadius: 14, padding: 3,
  },
  viewToggleOption: {
    flex: 1, paddingVertical: 10, alignItems: 'center',
    borderRadius: 12, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  viewToggleText: { fontSize: 14, fontWeight: '600' },
  periodToggle: {
    flexDirection: 'row', marginHorizontal: 20, marginTop: 8,
    borderRadius: 14, padding: 3,
  },
  periodToggleOption: {
    flex: 1, paddingVertical: 10, alignItems: 'center',
    borderRadius: 12,
  },
  periodToggleText: { fontSize: 14, fontWeight: '600' },
  periodNav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: 20, marginTop: 14, marginBottom: 8,
  },
  navBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1,
  },
  navArrow: { fontSize: 14, fontWeight: '700' },
  navLabel: { fontSize: 11, fontWeight: '600' },
  periodLabel: { fontSize: 14, fontWeight: '700', flex: 1, textAlign: 'center' },
  reviewSummaryCard: {
    marginHorizontal: 20, marginTop: 12, marginBottom: 8,
    borderRadius: 18, padding: 20,
  },
  reviewSummaryTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  reviewPercentLabel: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  reviewStatsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    marginHorizontal: 20, marginBottom: 16,
  },
  reviewSection: { marginHorizontal: 20, marginBottom: 16 },
  reviewHighlightCard: {
    marginHorizontal: 20, marginBottom: 16,
    borderRadius: 18, padding: 16,
  },
  reviewHighlightRow: { flexDirection: 'row', gap: 12 },
  reviewHighlightItem: { flex: 1, alignItems: 'center' },
  reviewHighlightIcon: { fontSize: 24, marginBottom: 4 },
  reviewHighlightLabel: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  reviewHighlightValue: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
  reviewHighlightSub: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  reviewDailyBars: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-end', height: 100,
  },
  reviewBarCol: { alignItems: 'center', flex: 1 },
  reviewBarValue: { fontSize: 10, fontWeight: '600', marginBottom: 4 },
  reviewBarTrack: { width: 10, height: 60, borderRadius: 5, justifyContent: 'flex-end', overflow: 'hidden' },
  reviewBarFill: { width: '100%', borderRadius: 5 },
  reviewBarLabel: { fontSize: 10, fontWeight: '600', marginTop: 4 },
  reviewTrendRow: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center' },
  reviewTrendBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  reviewTrendBadgeText: { fontSize: 13, fontWeight: '700' },
  reviewTrendValue: { fontSize: 18, fontWeight: '800' },
  container: { flex: 1 },
  scroll: { paddingBottom: 32 },
  bottomSpacer: { height: 32 },

  messageCard: {
    marginHorizontal: 20, marginTop: 8, marginBottom: 12,
    borderRadius: 16, padding: 16, borderLeftWidth: 3,
  },
  messageText: { fontSize: 18, fontWeight: '700', marginBottom: 2 },
  messageSub: { fontSize: 14, fontWeight: '500' },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, gap: 12 },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { fontSize: 22, fontWeight: '800' },
  emptyText: { fontSize: 14, fontWeight: '500', textAlign: 'center' },

  xpCard: {
    marginHorizontal: 20, marginBottom: 12,
    borderRadius: 20, padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  xpTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  xpLevel: { fontSize: 24, fontWeight: '800', marginBottom: 2 },
  xpTotal: { fontSize: 13, fontWeight: '500' },
  xpPctBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  xpPctText: { fontSize: 14, fontWeight: '800' },
  xpBarTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  xpBarFill: { height: '100%', borderRadius: 4 },
  xpNext: { fontSize: 12, fontWeight: '500' },

  grid2Col: { flexDirection: 'row', gap: 10, marginHorizontal: 20, marginBottom: 10 },

  sectionCard: {
    marginHorizontal: 20, marginBottom: 16,
    borderRadius: 20, padding: 16,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  sectionValue: { fontSize: 13, fontWeight: '600' },

  heatmapLegend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 10, paddingTop: 8, borderTopWidth: 1 },
  legendLabel: { fontSize: 10, fontWeight: '600' },
  legendRow: { flexDirection: 'row', gap: 3 },
  legendBox: { width: 12, height: 12, borderRadius: 2 },

  topCategoryRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 12,
    borderRadius: 14, marginBottom: 14,
  },
  topCategoryEmoji: { fontSize: 28 },
  topCategoryLabel: { fontSize: 11, fontWeight: '600' },
  topCategoryName: { fontSize: 15, fontWeight: '800' },
  topCategoryPct: { marginLeft: 'auto', fontSize: 20, fontWeight: '800' },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  catLeft: { width: 110, flexDirection: 'row', alignItems: 'center', gap: 6 },
  catName: { fontSize: 13, fontWeight: '600', flex: 1 },
  catPct: { fontSize: 11, fontWeight: '700', minWidth: 32, textAlign: 'right' },
  catBarTrack: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  catBarFill: { height: '100%', borderRadius: 3 },
  catCount: { fontSize: 11, fontWeight: '700', minWidth: 28, textAlign: 'right' },

  summaryGrid: { gap: 2 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4, gap: 10 },
  summaryIcon: { fontSize: 18 },
  summaryLabel: { flex: 1, fontSize: 14, fontWeight: '600' },
  summaryValue: { fontSize: 14, fontWeight: '700', textAlign: 'right' },
});
