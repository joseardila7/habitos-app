import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { Goal } from '@/types/goal';

export const goalsRepository = {
  getAll: async (): Promise<Goal[]> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.goals);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Goal[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAll: async (goals: Goal[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
    } catch (e) {
      console.error('Error saving goals:', e);
    }
  },

  getGoalAchievements: async (): Promise<string[]> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.goalAchievements);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as string[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveGoalAchievements: async (ids: string[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.goalAchievements, JSON.stringify(ids));
    } catch (e) {
      console.error('Error saving goal achievements:', e);
    }
  },
};
