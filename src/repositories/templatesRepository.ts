import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { HabitTemplate } from '@/types/habit-template';
import { loadString, saveString } from '@/utils/storage';

export const templatesRepository = {
  getAll: async (): Promise<HabitTemplate[]> => {
    const raw = await loadString(STORAGE_KEYS.templates);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as HabitTemplate[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAll: async (templates: HabitTemplate[]): Promise<void> => {
    await saveString(STORAGE_KEYS.templates, JSON.stringify(templates));
  },

  getFavoriteIds: async (): Promise<string[]> => {
    const raw = await loadString(STORAGE_KEYS.templatesFavorites);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as string[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveFavoriteIds: async (ids: string[]): Promise<void> => {
    await saveString(STORAGE_KEYS.templatesFavorites, JSON.stringify(ids));
  },
};
