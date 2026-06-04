import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { ChallengeInstance } from '@/types/challenge';

export const challengesRepository = {
  getAll: async (): Promise<ChallengeInstance[]> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.challenges);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as ChallengeInstance[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAll: async (instances: ChallengeInstance[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.challenges, JSON.stringify(instances));
    } catch (e) {
      console.error('Error saving challenges:', e);
    }
  },
};
