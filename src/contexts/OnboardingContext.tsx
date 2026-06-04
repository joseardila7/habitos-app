import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';

const ONBOARDING_KEY = STORAGE_KEYS.hasCompletedOnboarding;
const CHECKLIST_KEY = STORAGE_KEYS.onboardingChecklist;
const TIPS_KEY = STORAGE_KEYS.shownTips;

export interface ChecklistState {
  createdFirstHabit: boolean;
  completedFirstHabit: boolean;
  achievedFirstStreak: boolean;
  openedCalendar: boolean;
  openedStats: boolean;
}

interface OnboardingContextValue {
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  checklist: ChecklistState;
  updateChecklist: (updates: Partial<ChecklistState>) => Promise<void>;
  resetChecklist: () => Promise<void>;
  shownTips: string[];
  markTipShown: (tipId: string) => Promise<void>;
}

const defaultChecklist: ChecklistState = {
  createdFirstHabit: false,
  completedFirstHabit: false,
  achievedFirstStreak: false,
  openedCalendar: false,
  openedStats: false,
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [checklist, setChecklist] = useState<ChecklistState>(defaultChecklist);
  const [shownTips, setShownTips] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(ONBOARDING_KEY),
      AsyncStorage.getItem(CHECKLIST_KEY),
      AsyncStorage.getItem(TIPS_KEY),
    ]).then(([onboarding, checklistRaw, tipsRaw]) => {
      setHasCompletedOnboarding(onboarding === 'true');
      if (checklistRaw) {
        try {
          setChecklist({ ...defaultChecklist, ...JSON.parse(checklistRaw) });
        } catch {}
      }
      if (tipsRaw) {
        try {
          setShownTips(JSON.parse(tipsRaw));
        } catch {}
      }
      setIsLoading(false);
    });
  }, []);

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    setHasCompletedOnboarding(true);
  }, []);

  const resetOnboarding = useCallback(async () => {
    await AsyncStorage.multiRemove([ONBOARDING_KEY, CHECKLIST_KEY, TIPS_KEY]);
    setHasCompletedOnboarding(false);
    setChecklist(defaultChecklist);
    setShownTips([]);
  }, []);

  const updateChecklist = useCallback(async (updates: Partial<ChecklistState>) => {
    const next = { ...checklist, ...updates };
    setChecklist(next);
    await AsyncStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
  }, [checklist]);

  const resetChecklist = useCallback(async () => {
    setChecklist(defaultChecklist);
    await AsyncStorage.setItem(CHECKLIST_KEY, JSON.stringify(defaultChecklist));
  }, []);

  const markTipShown = useCallback(async (tipId: string) => {
    setShownTips((prev) => {
      const next = prev.includes(tipId) ? prev : [...prev, tipId];
      AsyncStorage.setItem(TIPS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        isLoading,
        hasCompletedOnboarding,
        completeOnboarding,
        resetOnboarding,
        checklist,
        updateChecklist,
        resetChecklist,
        shownTips,
        markTipShown,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider');
  return ctx;
}
