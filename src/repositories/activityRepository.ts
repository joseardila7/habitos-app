import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { ActivityEntry } from '@/types/activity';

const MAX_ENTRIES = 50;

export const activityRepository = {
  getAll: async (): Promise<ActivityEntry[]> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.activity);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as ActivityEntry[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAll: async (entries: ActivityEntry[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(entries));
    } catch (e) {
      console.error('Error saving activity:', e);
    }
  },

  addEntry: async (entry: ActivityEntry): Promise<void> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.activity);
      const existing: ActivityEntry[] = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(existing)) return;
      const next = [entry, ...existing].slice(0, MAX_ENTRIES);
      await AsyncStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(next));
    } catch (e) {
      console.error('Error adding activity entry:', e);
    }
  },

  clearAll: async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.activity);
    } catch (e) {
      console.error('Error clearing activity:', e);
    }
  },
};
