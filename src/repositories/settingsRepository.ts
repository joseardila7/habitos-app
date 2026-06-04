import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';

type ThemeMode = 'light' | 'dark' | 'system';

export const settingsRepository = {
  getThemeMode: async (): Promise<ThemeMode> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.theme);
      if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
      return 'system';
    } catch {
      return 'system';
    }
  },

  saveThemeMode: async (mode: ThemeMode): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.theme, mode);
    } catch (e) {
      console.error('Error saving theme:', e);
    }
  },

  getStorageVersion: async (): Promise<number> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.storageVersion);
      if (raw === null) return 0;
      const v = parseInt(raw, 10);
      return isNaN(v) ? 0 : v;
    } catch {
      return 0;
    }
  },

  saveStorageVersion: async (version: number): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.storageVersion, String(version));
    } catch { }
  },
};
