import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { Category, DEFAULT_CATEGORIES } from '@/types/category';

export const categoriesRepository = {
  getAll: async (): Promise<Category[]> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.categories);
      if (!raw) return DEFAULT_CATEGORIES;
      const parsed = JSON.parse(raw) as Category[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  },

  saveAll: async (categories: Category[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
    } catch (e) {
      console.error('Error saving categories:', e);
    }
  },
};
