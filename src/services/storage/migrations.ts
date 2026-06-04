import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { Habit } from '@/types/habit';

const CURRENT_VERSION = 1;

export async function getStorageVersion(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.storageVersion);
    if (raw === null) return 0;
    const v = parseInt(raw, 10);
    return isNaN(v) ? 0 : v;
  } catch {
    return 0;
  }
}

export async function setStorageVersion(version: number): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.storageVersion, String(version));
  } catch { }
}

export async function runMigrations(): Promise<void> {
  const version = await getStorageVersion();

  if (version >= CURRENT_VERSION) return;

  if (version < 1) {
    await migrateToV1();
  }

  await setStorageVersion(CURRENT_VERSION);
}

async function migrateToV1(): Promise<void> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.habits);
  if (!raw) return;

  try {
    const habits = JSON.parse(raw) as unknown[];
    if (!Array.isArray(habits) || habits.length === 0) return;

    const migrated = habits.map((item: any): Habit => ({
      id: item.id ?? Date.now().toString(),
      name: item.name ?? 'Sin nombre',
      description: item.description ?? '',
      icon: item.icon ?? '📌',
      color: item.color ?? '#7C5CFC',
      category: item.category ?? 'sin-categoria',
      goalType: item.goalType ?? 'completar',
      dailyGoal: item.dailyGoal ?? '1 vez',
      streak: typeof item.streak === 'number' ? item.streak : 0,
      completedToday: false,
      completedDates: Array.isArray(item.completedDates) ? item.completedDates : [],
      xpEarned: item.xpEarned ?? {},
      status: item.status ?? 'active',
      createdAt: item.createdAt ?? new Date().toISOString().split('T')[0],
      time: item.time ?? undefined,
      daysOfWeek: Array.isArray(item.daysOfWeek) ? item.daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
      frequency: item.frequency ?? 'daily',
      reminder: {
        enabled: item.reminder?.enabled ?? false,
        time: item.reminder?.time ?? '09:00',
        notificationIds: Array.isArray(item.reminder?.notificationIds)
          ? item.reminder?.notificationIds
          : item.reminder?.notificationId
            ? [item.reminder.notificationId]
            : [],
      },
    }));

    await AsyncStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(migrated));
  } catch { }
}
