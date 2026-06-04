import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { DashboardConfig, DEFAULT_DASHBOARD } from '@/types/dashboard';

export const dashboardRepository = {
  getConfig: async (): Promise<DashboardConfig> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.dashboardConfig);
      if (!raw) return DEFAULT_DASHBOARD;
      const parsed = JSON.parse(raw) as DashboardConfig;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_DASHBOARD;
    } catch {
      return DEFAULT_DASHBOARD;
    }
  },

  saveConfig: async (config: DashboardConfig): Promise<void> => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.dashboardConfig, JSON.stringify(config));
    } catch (e) {
      console.error('Error saving dashboard config:', e);
    }
  },
};
