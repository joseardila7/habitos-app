import { Habit } from '@/types/habit';
import { loadHabits, saveHabits, loadTotalXp, saveTotalXp } from '@/services/storage/storageService';
import { runMigrations } from '@/services/storage/migrations';

export const habitsRepository = {
  runMigrations: async (): Promise<void> => {
    await runMigrations();
  },

  getAll: async (): Promise<Habit[]> => {
    const saved = await loadHabits();
    return saved ?? [];
  },

  saveAll: async (habits: Habit[]): Promise<void> => {
    await saveHabits(habits);
  },

  getTotalXp: async (): Promise<number | null> => {
    return loadTotalXp();
  },

  saveTotalXp: async (xp: number): Promise<void> => {
    await saveTotalXp(xp);
  },
};
