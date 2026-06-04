import { useCallback, useRef } from 'react';
import { Tabs, usePathname } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Animated, Platform } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

const TAB_ICONS: Record<string, string> = {
  index: 'house.fill',
  planning: 'list.bullet.clipboard.fill',
  goals: 'target',
  stats: 'chart.bar.fill',
  calendar: 'calendar',
  challenges: 'flag.fill',
  achievements: 'trophy.fill',
  profile: 'person.circle.fill',
};

export default function TabLayout() {
  const { colors } = useAppTheme();
  const pathname = usePathname();
  const currentTab = pathname.split('/').pop() || 'index';
  const scaleAnims = useRef<Record<string, Animated.Value>>({
    index: new Animated.Value(1),
    planning: new Animated.Value(1),
    goals: new Animated.Value(1),
    stats: new Animated.Value(1),
    calendar: new Animated.Value(1),
    challenges: new Animated.Value(1),
    achievements: new Animated.Value(1),
    profile: new Animated.Value(1),
  }).current;

  const iconScale = useCallback(
    (name: string) => ({
      transform: [
        {
          scale: scaleAnims[name].interpolate({
            inputRange: [0, 1],
            outputRange: [0.85, 1],
          }),
        },
      ],
    }),
    [scaleAnims]
  );

  const getTitle = (name: string) => {
    const titles: Record<string, string> = {
      index: 'Inicio',
      planning: 'Plan',
      goals: 'Objetivos',
      stats: 'Stats',
      calendar: 'Calendar',
      challenges: 'Challenges',
      achievements: 'Logros',
      profile: 'Perfil',
    };
    return titles[name] || name.charAt(0).toUpperCase() + name.slice(1);
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          paddingTop: 6,
          height: Platform.OS === 'ios' ? 85 : 65,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 12,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarItemStyle: {
          paddingTop: 2,
        },
      }}
    >
      {Object.entries(TAB_ICONS).map(([name, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: getTitle(name),
            tabBarIcon: ({ color, size }) => (
              <Animated.View style={currentTab === name ? iconScale(name) : undefined}>
                <SymbolView
                  name={icon as any}
                  size={currentTab === name ? size : size - 2}
                  tintColor={color}
                  weight={currentTab === name ? 'bold' : 'regular'}
                />
              </Animated.View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
