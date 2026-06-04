import { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useAppTheme } from '@/hooks/useAppTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Slide {
  icon: string;
  title: string;
  subtitle: string;
  description: string;
  gradient: [string, string];
}

const SLIDES: Slide[] = [
  {
    icon: '🎯',
    title: 'Bienvenido a Hábitos',
    subtitle: 'Tu nuevo comienzo',
    description: 'Construye hábitos duraderos con seguimiento diario, rachas motivadoras y estadísticas que muestran tu progreso real.',
    gradient: ['#7C5CFC', '#A78BFA'],
  },
  {
    icon: '✅',
    title: 'Seguimiento diario',
    subtitle: 'Constancia que suma',
    description: 'Marca tus hábitos cada día. La constancia convierte pequeñas acciones en grandes logros. Cada racha cuenta.',
    gradient: ['#34D399', '#6EE7B7'],
  },
  {
    icon: '📊',
    title: 'Estadísticas y rachas',
    subtitle: 'Visualiza tu evolución',
    description: 'Gráficas semanales, calor mensual y estadísticas detalladas. Celebra tus días perfectos y supera tus marcas.',
    gradient: ['#F59E0B', '#FBBF24'],
  },
  {
    icon: '🏆',
    title: 'Retos y logros',
    subtitle: 'Motivación constante',
    description: 'Completa desafíos, desbloquea logros y gana experiencia. Cada hábito completado te acerca a tu mejor versión.',
    gradient: ['#EC4899', '#F472B6'],
  },
  {
    icon: '🚀',
    title: '¿Listo para empezar?',
    subtitle: 'Tu viaje comienza ahora',
    description: 'Te guiaremos paso a paso para crear tu primer hábito. En menos de un minuto estarás en camino.',
    gradient: ['#7C5CFC', '#34D399'],
  },
];

interface OnboardingCarouselProps {
  onComplete: () => void;
}

export function OnboardingCarousel({ onComplete }: OnboardingCarouselProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useSharedValue(0);

  const isLastSlide = currentIndex === SLIDES.length - 1;

  const handleScroll = useCallback((e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    scrollX.value = e.nativeEvent.contentOffset.x;
    setCurrentIndex(index);
  }, [scrollX]);

  const handleNext = useCallback(() => {
    if (isLastSlide) {
      onComplete();
    } else {
      scrollRef.current?.scrollTo({ x: (currentIndex + 1) * SCREEN_WIDTH, animated: true });
    }
  }, [currentIndex, isLastSlide, onComplete]);

  const handleSkip = useCallback(() => {
    onComplete();
  }, [onComplete]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {!isLastSlide && (
        <Pressable onPress={handleSkip} style={[styles.skipBtn, { top: insets.top + 8 }]}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>Saltar</Text>
        </Pressable>
      )}

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        bounces={false}
      >
        {SLIDES.map((slide, i) => (
          <SlideContent key={i} slide={slide} index={i} isActive={currentIndex === i} />
        ))}
      </ScrollView>

      <View style={[styles.bottomSection, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <Dot
              key={i}
              index={i}
              currentIndex={currentIndex}
              gradient={SLIDES[currentIndex].gradient[0]}
            />
          ))}
        </View>

        <Pressable
          onPress={handleNext}
          style={[styles.ctaBtn, { backgroundColor: SLIDES[currentIndex].gradient[0], shadowColor: SLIDES[currentIndex].gradient[0] }]}
        >
          <Text style={styles.ctaText}>
            {isLastSlide ? 'Crear mi primer hábito' : 'Siguiente'}
          </Text>
        </Pressable>

        {!isLastSlide && (
          <Text style={[styles.hint, { color: colors.textMuted }]}>
            {currentIndex + 1} de {SLIDES.length}
          </Text>
        )}
      </View>
    </View>
  );
}

function Dot({
  index,
  currentIndex,
  gradient,
}: {
  index: number;
  currentIndex: number;
  gradient: string;
}) {
  const isActive = index === currentIndex;
  const rStyle = useAnimatedStyle(() => ({
    width: withSpring(isActive ? 28 : 8, { stiffness: 200, damping: 20 }),
    height: 8,
    borderRadius: 4,
    backgroundColor: isActive ? gradient : undefined,
    opacity: isActive ? 1 : 0.3,
  }), [isActive, gradient]);

  return <Animated.View style={[styles.dot, rStyle]} />;
}

function SlideContent({
  slide,
  index,
  isActive,
}: {
  slide: Slide;
  index: number;
  isActive: boolean;
}) {
  const { dark } = useAppTheme();

  return (
    <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
      <View style={styles.illustrationArea}>
        <Animated.View
          entering={isActive ? FadeInUp.delay(100).duration(600).springify() : undefined}
          style={[
            styles.iconCircle,
            {
              backgroundColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(124,92,252,0.08)',
              borderColor: slide.gradient[0] + '30',
            },
          ]}
        >
          <Animated.Text
            entering={isActive ? FadeInDown.delay(200).duration(500).springify() : undefined}
            style={styles.slideIcon}
          >
            {slide.icon}
          </Animated.Text>
        </Animated.View>
      </View>

      <View style={styles.textArea}>
        {isActive && (
          <>
            <Animated.Text
              entering={FadeInDown.delay(150).duration(500).springify().damping(15)}
              style={[styles.subtitle, { color: slide.gradient[0] }]}
            >
              {slide.subtitle}
            </Animated.Text>
            <Animated.Text
              entering={FadeInDown.delay(250).duration(500).springify().damping(15)}
              style={[styles.title, { color: dark ? '#FFFFFF' : '#1F1F2E' }]}
            >
              {slide.title}
            </Animated.Text>
            <Animated.Text
              entering={FadeInDown.delay(350).duration(500).springify().damping(15)}
              style={[styles.description, { color: dark ? '#A0A0B8' : '#8E8EA0' }]}
            >
              {slide.description}
            </Animated.Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  skipBtn: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  slideIcon: {
    fontSize: 72,
  },
  textArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 40,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 8,
  },
  bottomSection: {
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 24,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 8,
  },
  dot: {
    backgroundColor: '#D1D5DB',
  },
  ctaBtn: {
    width: '100%',
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  hint: {
    fontSize: 13,
    fontWeight: '500',
  },
});
