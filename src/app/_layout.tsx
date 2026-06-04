import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AchievementsProvider } from '@/contexts/AchievementsContext';
import { ActivityProvider } from '@/contexts/ActivityContext';
import { CategoriesProvider } from '@/contexts/CategoriesContext';
import { ChallengesProvider } from '@/contexts/ChallengesContext';
import { DashboardProvider } from '@/contexts/DashboardContext';
import { GoalsProvider } from '@/contexts/GoalsContext';
import { HabitsProvider, useHabits } from '@/contexts/HabitsContext';
import { OnboardingProvider } from '@/contexts/OnboardingContext';
import { ReviewsProvider } from '@/contexts/ReviewsContext';
import { TemplatesProvider } from '@/contexts/TemplatesContext';
import { ThemeProvider, useThemeContext } from '@/contexts/ThemeContext';
import { configureNotifications } from '@/services/notifications/NotificationService';

function AppContent() {
  const { habits, level, earnXp, burstConfetti } = useHabits();
  const { isDark } = useThemeContext();

  useEffect(() => {
    configureNotifications();
  }, []);

  return (
    <CategoriesProvider>
      <AchievementsProvider habits={habits} level={level} onXpEarn={earnXp} onConfetti={burstConfetti}>
        <ChallengesProvider habits={habits} onXpEarn={earnXp} onConfetti={burstConfetti}>
          <TemplatesProvider>
            <DashboardProvider>
            <GoalsProvider>
              <ReviewsProvider>
                <StatusBar style={isDark ? 'light' : 'dark'} />
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="index" />
                  <Stack.Screen name="(tabs)" />
                </Stack>
              </ReviewsProvider>
            </GoalsProvider>
            </DashboardProvider>
          </TemplatesProvider>
          </ChallengesProvider>
      </AchievementsProvider>
    </CategoriesProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <ActivityProvider>
          <HabitsProvider>
            <OnboardingProvider>
              <AppContent />
            </OnboardingProvider>
          </HabitsProvider>
        </ActivityProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
