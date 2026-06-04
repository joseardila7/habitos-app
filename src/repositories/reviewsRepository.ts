import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { Review } from '@/types/review';

export const reviewsRepository = {
  getAll: async (): Promise<Review[]> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.reviews);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Review[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAll: async (reviews: Review[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
    } catch (e) {
      console.error('Error saving reviews:', e);
    }
  },
};
