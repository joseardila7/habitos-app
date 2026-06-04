import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from 'react';

import { useHabits } from '@/contexts/HabitsContext';
import { useGoals } from '@/contexts/GoalsContext';
import { useChallenges } from '@/contexts/ChallengesContext';
import { useAchievements } from '@/contexts/AchievementsContext';
import { WeeklyReview, MonthlyReview, Review, ReviewPeriod } from '@/types/review';
import {
  generateWeeklyReview,
  generateMonthlyReview,
  getWeekMonday,
  getISOWeekNumber,
} from '@/utils/reviews';
import { reviewsRepository } from '@/repositories/reviewsRepository';

interface ReviewsContextValue {
  currentWeeklyReview: WeeklyReview | null;
  currentMonthlyReview: MonthlyReview | null;
  savedReviews: Review[];
  selectedPeriod: ReviewPeriod;
  setSelectedPeriod: (p: ReviewPeriod) => void;
  weekOffset: number;
  monthOffset: number;
  setWeekOffset: (n: number) => void;
  setMonthOffset: (n: number) => void;
  refresh: () => Promise<void>;
}

const ReviewsContext = createContext<ReviewsContextValue | null>(null);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [savedReviews, setSavedReviews] = useState<Review[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<ReviewPeriod>('weekly');
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);

  const { habits } = useHabits();
  const { goals } = useGoals();
  const { completedChallenges } = useChallenges();
  const { unlocked } = useAchievements();

  const challengeInstances = useMemo(
    () => completedChallenges.map((c) => ({
      challengeId: c.id,
      status: 'completed' as const,
      completedAt: c.instance.completedAt || new Date().toISOString(),
      period: c.instance.period,
    })),
    [completedChallenges]
  );

  const habitsRef = useRef(habits);
  habitsRef.current = habits;
  const goalsRef = useRef(goals);
  goalsRef.current = goals;

  useEffect(() => {
    reviewsRepository.getAll().then((parsed) => {
      if (parsed.length > 0) setSavedReviews(parsed);
      setIsLoaded(true);
    });
  }, []);

  const persist = useCallback((reviews: Review[]) => {
    reviewsRepository.saveAll(reviews);
  }, []);

  const currentWeeklyReview = useMemo(() => {
    if (!isLoaded) return null;
    const today = new Date();
    today.setDate(today.getDate() + weekOffset * 7);
    const monday = getWeekMonday(today);

    const existing = savedReviews.find(
      (r) => r.type === 'weekly' && 'weekNumber' in r &&
        r.year === monday.getFullYear() &&
        r.weekNumber === getISOWeekNumber(monday)
    );
    if (existing) return existing as WeeklyReview;

    return generateWeeklyReview(monday, habits, goals, challengeInstances, unlocked);
  }, [isLoaded, weekOffset, habits, goals, challengeInstances, unlocked, savedReviews]);

  const currentMonthlyReview = useMemo(() => {
    if (!isLoaded) return null;
    const today = new Date();
    let targetMonth = today.getMonth() + 1 + monthOffset;
    let targetYear = today.getFullYear();
    while (targetMonth < 1) { targetMonth += 12; targetYear--; }
    while (targetMonth > 12) { targetMonth -= 12; targetYear++; }

    const existing = savedReviews.find(
      (r) => r.type === 'monthly' && 'month' in r &&
        r.year === targetYear && r.month === targetMonth
    );
    if (existing) return existing as MonthlyReview;

    const prevMonth = targetMonth === 1 ? 12 : targetMonth - 1;
    const prevYear = targetMonth === 1 ? targetYear - 1 : targetYear;
    const prevKeys = getMonthKeys(prevYear, prevMonth);
    const prevCompletions = prevKeys.reduce(
      (s, k) => s + habits.filter((h) => h.completedDates.includes(k)).length,
      0
    );

    return generateMonthlyReview(targetYear, targetMonth, habits, goals, challengeInstances, unlocked, prevCompletions);
  }, [isLoaded, monthOffset, habits, goals, challengeInstances, unlocked, savedReviews]);

  const refresh = useCallback(async () => {
    const today = new Date();
    const weekly = generateWeeklyReview(
      getWeekMonday(today), habits, goals, challengeInstances, unlocked
    );
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    const monthly = generateMonthlyReview(
      year, month, habits, goals, challengeInstances, unlocked
    );

    const existingIds = new Set(savedReviews.map((r) => r.id));
    const newReviews: Review[] = [...savedReviews];

    if (!existingIds.has(weekly.id)) {
      newReviews.push(weekly);
    }
    if (!existingIds.has(monthly.id)) {
      newReviews.push(monthly);
    }

    if (newReviews.length > savedReviews.length) {
      setSavedReviews(newReviews);
      persist(newReviews);
    }
  }, [habits, goals, challengeInstances, unlocked, savedReviews, persist]);

  return (
    <ReviewsContext.Provider
      value={{
        currentWeeklyReview,
        currentMonthlyReview,
        savedReviews,
        selectedPeriod,
        setSelectedPeriod,
        weekOffset,
        monthOffset,
        setWeekOffset,
        setMonthOffset,
        refresh,
      }}
    >
      {children}
    </ReviewsContext.Provider>
  );
}

export function useReviews() {
  const ctx = useContext(ReviewsContext);
  if (!ctx) throw new Error('useReviews must be used within ReviewsProvider');
  return ctx;
}

function getMonthKeys(year: number, month: number): string[] {
  const totalDays = new Date(year, month, 0).getDate();
  const keys: string[] = [];
  for (let d = 1; d <= totalDays; d++) {
    keys.push(`${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  return keys;
}
