import AsyncStorage from '@react-native-async-storage/async-storage';

import { Habit } from '@/types/habit';
import { UnlockedEntry } from '@/types/achievement';

const KEYS = {
  habits: '@habitos/habits',
  totalXp: '@habitos/totalXp',
  achievements: '@habitos/achievements',
  goals: '@habitos/goals',
  goalAchievements: '@habitos/goal-achievements',
} as const;

export interface ExportData {
  version: 3;
  habits: Habit[];
  totalXp: number;
  exportedAt: string;
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.habits, JSON.stringify(habits));
  } catch (e) {
    console.error('Error saving habits:', e);
  }
}

export async function loadHabits(): Promise<Habit[] | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.habits);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as Habit[];
    return Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    console.error('Error loading habits:', e);
    return null;
  }
}

export async function saveTotalXp(xp: number): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.totalXp, JSON.stringify(xp));
  } catch (e) {
    console.error('Error saving XP:', e);
  }
}

export async function loadTotalXp(): Promise<number | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.totalXp);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'number' ? parsed : null;
  } catch (e) {
    console.error('Error loading XP:', e);
    return null;
  }
}

export async function saveAchievements(entries: UnlockedEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.achievements, JSON.stringify(entries));
  } catch (e) {
    console.error('Error saving achievements:', e);
  }
}

export async function loadAchievements(): Promise<UnlockedEntry[] | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.achievements);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    console.error('Error loading achievements:', e);
    return null;
  }
}

export async function clearAll(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS.habits);
    await AsyncStorage.removeItem(KEYS.totalXp);
    await AsyncStorage.removeItem(KEYS.achievements);
  } catch (e) {
    console.error('Error clearing data:', e);
  }
}

export async function exportData(): Promise<string> {
  const habits = await loadHabits();
  const totalXp = await loadTotalXp();

  const data: ExportData = {
    version: 3,
    habits: habits ?? [],
    totalXp: totalXp ?? 0,
    exportedAt: new Date().toISOString(),
  };

  return JSON.stringify(data, null, 2);
}

export async function importData(json: string): Promise<boolean> {
  try {
    const data = JSON.parse(json) as ExportData;

    if (data.version < 1 || data.version > 3) {
      console.error('Unsupported export version:', data.version);
      return false;
    }
    if (!Array.isArray(data.habits)) {
      console.error('Invalid export data: habits must be an array');
      return false;
    }

    await saveHabits(data.habits);
    await saveTotalXp(data.totalXp);
    return true;
  } catch (e) {
    console.error('Error importing data:', e);
    return false;
  }
}
