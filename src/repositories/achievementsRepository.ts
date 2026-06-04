import { UnlockedEntry } from '@/types/achievement';
import { loadAchievements, saveAchievements } from '@/services/storage/storageService';

export const achievementsRepository = {
  getAll: async (): Promise<UnlockedEntry[]> => {
    const saved = await loadAchievements();
    return saved ?? [];
  },

  saveAll: async (entries: UnlockedEntry[]): Promise<void> => {
    await saveAchievements(entries);
  },
};
