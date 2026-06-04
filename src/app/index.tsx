import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { OnboardingCarousel } from '@/components/onboarding/OnboardingCarousel';
import { GuidedCreation } from '@/components/onboarding/GuidedCreation';
import { useOnboarding } from '@/contexts/OnboardingContext';
import { useAppTheme } from '@/hooks/useAppTheme';

export default function IndexScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isLoading, hasCompletedOnboarding, completeOnboarding } = useOnboarding();

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showGuidedCreation, setShowGuidedCreation] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (hasCompletedOnboarding) {
      router.replace('/(tabs)/' as any);
    } else {
      setShowOnboarding(true);
    }
  }, [isLoading, hasCompletedOnboarding, router]);

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    setShowGuidedCreation(true);
  };

  const handleGuidedCreationComplete = async () => {
    setShowGuidedCreation(false);
    await completeOnboarding();
    router.replace('/(tabs)/' as any);
  };

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (showGuidedCreation) {
    return <GuidedCreation onComplete={handleGuidedCreationComplete} />;
  }

  if (showOnboarding) {
    return <OnboardingCarousel onComplete={handleOnboardingComplete} />;
  }

  return (
    <View style={[styles.loading, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
