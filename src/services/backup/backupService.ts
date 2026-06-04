import AsyncStorage from '@react-native-async-storage/async-storage';
import { cacheDirectory, writeAsStringAsync, readAsStringAsync, EncodingType } from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { cancelAllHabitReminders } from '@/services/notifications/NotificationService';
import { STORAGE_KEYS } from '@/services/storage/storageKeys';
import { getStorageVersion } from '@/services/storage/migrations';
import { habitsRepository } from '@/repositories/habitsRepository';
import { goalsRepository } from '@/repositories/goalsRepository';
import { achievementsRepository } from '@/repositories/achievementsRepository';
import { categoriesRepository } from '@/repositories/categoriesRepository';
import { activityRepository } from '@/repositories/activityRepository';
import { dashboardRepository } from '@/repositories/dashboardRepository';
import { templatesRepository } from '@/repositories/templatesRepository';
import { settingsRepository } from '@/repositories/settingsRepository';
import { reviewsRepository } from '@/repositories/reviewsRepository';
import { challengesRepository } from '@/repositories/challengesRepository';
import { Habit } from '@/types/habit';
import { Goal } from '@/types/goal';
import { UnlockedEntry } from '@/types/achievement';
import { Category } from '@/types/category';
import { ActivityEntry } from '@/types/activity';
import { DashboardConfig } from '@/types/dashboard';
import { HabitTemplate } from '@/types/habit-template';
import { Review } from '@/types/review';
import { ChallengeInstance } from '@/types/challenge';
import Constants from 'expo-constants';

type ThemeMode = 'light' | 'dark' | 'system';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';
const BACKUP_VERSION = 1;

export interface BackupData {
  backupVersion: number;
  appVersion: string;
  storageVersion: number;
  exportedAt: string;
  habits: Habit[];
  totalXp: number;
  achievements: UnlockedEntry[];
  goals: Goal[];
  goalAchievements: string[];
  activity: ActivityEntry[];
  reviews: Review[];
  categories: Category[];
  dashboardConfig: DashboardConfig;
  templates: HabitTemplate[];
  templateFavoriteIds: string[];
  themeMode: ThemeMode;
  challenges: ChallengeInstance[];
}

export type MergeStrategy = 'replace' | 'merge';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface BackupError {
  message: string;
}

async function collectAllData(): Promise<BackupData> {
  const storageVersion = await getStorageVersion();
  const themeMode = await settingsRepository.getThemeMode();

  return {
    backupVersion: BACKUP_VERSION,
    appVersion: APP_VERSION,
    storageVersion,
    exportedAt: new Date().toISOString(),
    habits: await habitsRepository.getAll(),
    totalXp: (await habitsRepository.getTotalXp()) ?? 0,
    achievements: await achievementsRepository.getAll(),
    goals: await goalsRepository.getAll(),
    goalAchievements: await goalsRepository.getGoalAchievements(),
    activity: await activityRepository.getAll(),
    reviews: await reviewsRepository.getAll(),
    categories: await categoriesRepository.getAll(),
    dashboardConfig: await dashboardRepository.getConfig(),
    templates: await templatesRepository.getAll(),
    templateFavoriteIds: await templatesRepository.getFavoriteIds(),
    themeMode,
    challenges: await challengesRepository.getAll(),
  };
}

export async function exportBackup(): Promise<string> {
  const data = await collectAllData();
  const json = JSON.stringify(data, null, 2);
  const fileUri = cacheDirectory + 'habitos-backup.json';
  await writeAsStringAsync(fileUri, json, {
    encoding: EncodingType.UTF8,
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, {
      mimeType: 'application/json',
      dialogTitle: 'Guardar copia de seguridad',
      UTI: 'public.json',
    });
  }

  return fileUri;
}

function validateBackupData(json: string): ValidationResult {
  try {
    const data = JSON.parse(json);

    if (!data || typeof data !== 'object') {
      return { valid: false, error: 'El archivo no contiene datos válidos.' };
    }
    if (!data.backupVersion || typeof data.backupVersion !== 'number') {
      return { valid: false, error: 'Versión de copia no reconocida.' };
    }
    if (!data.exportedAt || typeof data.exportedAt !== 'string') {
      return { valid: false, error: 'Fecha de exportación no encontrada.' };
    }
    if (!Array.isArray(data.habits)) {
      return { valid: false, error: 'El campo "habits" debe ser un array.' };
    }
    if (!Array.isArray(data.goals)) {
      return { valid: false, error: 'El campo "goals" debe ser un array.' };
    }
    if (typeof data.totalXp !== 'number') {
      return { valid: false, error: 'El campo "totalXp" debe ser un número.' };
    }
    if (!Array.isArray(data.categories)) {
      return { valid: false, error: 'El campo "categories" debe ser un array.' };
    }
    if (!Array.isArray(data.challenges)) {
      return { valid: false, error: 'El campo "challenges" debe ser un array.' };
    }

    const seenIds = new Set<string>();
    for (const habit of data.habits) {
      if (!habit.id || !habit.name) {
        return { valid: false, error: 'Cada hábito debe tener "id" y "name".' };
      }
      if (seenIds.has(habit.id)) {
        return { valid: false, error: `ID duplicado en hábitos: "${habit.id}".` };
      }
      seenIds.add(habit.id);
    }

    seenIds.clear();
    for (const goal of data.goals) {
      if (!goal.id || !goal.name) {
        return { valid: false, error: 'Cada objetivo debe tener "id" y "name".' };
      }
      if (seenIds.has(goal.id)) {
        return { valid: false, error: `ID duplicado en objetivos: "${goal.id}".` };
      }
      seenIds.add(goal.id);
    }

    return { valid: true };
  } catch {
    return { valid: false, error: 'El archivo está corrupto o no es un JSON válido.' };
  }
}

export async function pickAndValidateBackup(): Promise<{
  data: BackupData | null;
  error: string | null;
}> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });

    if (result.canceled) {
      return { data: null, error: null };
    }

    const asset = result.assets?.[0];
    if (!asset?.uri) {
      return { data: null, error: 'No se pudo leer el archivo seleccionado.' };
    }

    const content = await readAsStringAsync(asset.uri, {
      encoding: EncodingType.UTF8,
    });

    const validation = validateBackupData(content);
    if (!validation.valid) {
      return { data: null, error: validation.error ?? 'Error de validación.' };
    }

    const data = JSON.parse(content) as BackupData;
    return { data, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Error al leer el archivo.';
    return { data: null, error: msg };
  }
}

export async function importBackup(
  data: BackupData,
  strategy: MergeStrategy
): Promise<void> {
  const currentHabits = strategy === 'merge' ? await habitsRepository.getAll() : [];
  const currentGoals = strategy === 'merge' ? await goalsRepository.getAll() : [];
  const currentAchievements = strategy === 'merge' ? await achievementsRepository.getAll() : [];
  const currentActivity = strategy === 'merge' ? await activityRepository.getAll() : [];
  const currentReviews = strategy === 'merge' ? await reviewsRepository.getAll() : [];
  const currentCategories = strategy === 'merge' ? await categoriesRepository.getAll() : [];
  const currentTemplates = strategy === 'merge' ? await templatesRepository.getAll() : [];
  const currentFavIds = strategy === 'merge' ? await templatesRepository.getFavoriteIds() : [];
  const currentChallenges = strategy === 'merge' ? await challengesRepository.getAll() : [];
  const currentGoalAchievements = strategy === 'merge' ? await goalsRepository.getGoalAchievements() : [];

  const existingHabitIds = new Set(currentHabits.map((h) => h.id));
  const existingGoalIds = new Set(currentGoals.map((g) => g.id));

  if (strategy === 'replace') {
    await habitsRepository.saveAll(data.habits);
    await goalsRepository.saveAll(data.goals);
    await achievementsRepository.saveAll(data.achievements);
    await activityRepository.saveAll(data.activity.slice(0, 50));
    await reviewsRepository.saveAll(data.reviews);
    await categoriesRepository.saveAll(data.categories);
    await dashboardRepository.saveConfig(data.dashboardConfig);
    await templatesRepository.saveAll(data.templates);
    await templatesRepository.saveFavoriteIds(data.templateFavoriteIds);
    await settingsRepository.saveThemeMode(data.themeMode);
    await challengesRepository.saveAll(data.challenges);
    await goalsRepository.saveGoalAchievements(data.goalAchievements);
    await habitsRepository.saveTotalXp(data.totalXp);
  } else {
    const mergedHabits = [...currentHabits];
    for (const habit of data.habits) {
      if (existingHabitIds.has(habit.id)) {
        const idx = mergedHabits.findIndex((h) => h.id === habit.id);
        if (idx >= 0) mergedHabits[idx] = habit;
      } else {
        mergedHabits.push(habit);
      }
    }
    await habitsRepository.saveAll(mergedHabits);

    const mergedGoals = [...currentGoals];
    for (const goal of data.goals) {
      if (existingGoalIds.has(goal.id)) {
        const idx = mergedGoals.findIndex((g) => g.id === goal.id);
        if (idx >= 0) mergedGoals[idx] = goal;
      } else {
        mergedGoals.push(goal);
      }
    }
    await goalsRepository.saveAll(mergedGoals);

    const mergedAch = [...currentAchievements];
    const existingAchIds = new Set(currentAchievements.map((a) => a.achievementId));
    for (const entry of data.achievements) {
      if (!existingAchIds.has(entry.achievementId)) {
        mergedAch.push(entry);
      }
    }
    await achievementsRepository.saveAll(mergedAch);

    const mergedActivity = [...currentActivity];
    const existingActIds = new Set(currentActivity.map((a) => a.id));
    for (const entry of data.activity) {
      if (!existingActIds.has(entry.id)) {
        mergedActivity.push(entry);
      }
    }
    await activityRepository.saveAll(mergedActivity.slice(0, 50));

    const mergedReviews = [...currentReviews];
    const existingReviewIds = new Set(currentReviews.map((r) => r.id));
    for (const review of data.reviews) {
      if (!existingReviewIds.has(review.id)) {
        mergedReviews.push(review);
      }
    }
    await reviewsRepository.saveAll(mergedReviews);

    const mergedCats = [...currentCategories];
    const existingCatIds = new Set(currentCategories.map((c) => c.id));
    for (const cat of data.categories) {
      if (!existingCatIds.has(cat.id)) {
        mergedCats.push(cat);
      }
    }
    await categoriesRepository.saveAll(mergedCats);
    await dashboardRepository.saveConfig(data.dashboardConfig);

    const mergedTemplates = [...currentTemplates];
    const existingTplIds = new Set(currentTemplates.map((t) => t.id));
    for (const tpl of data.templates) {
      if (!existingTplIds.has(tpl.id)) {
        mergedTemplates.push(tpl);
      }
    }
    await templatesRepository.saveAll(mergedTemplates);

    const mergedFavIds = [...new Set([...currentFavIds, ...data.templateFavoriteIds])];
    await templatesRepository.saveFavoriteIds(mergedFavIds);

    await settingsRepository.saveThemeMode(data.themeMode);

    const mergedChallenges = [...currentChallenges];
    const existingChIds = new Set(currentChallenges.map((c) => c.challengeId + c.period));
    for (const ch of data.challenges) {
      const key = ch.challengeId + ch.period;
      if (!existingChIds.has(key)) {
        mergedChallenges.push(ch);
      }
    }
    await challengesRepository.saveAll(mergedChallenges);

    const mergedGoalAch = [...new Set([...currentGoalAchievements, ...data.goalAchievements])];
    await goalsRepository.saveGoalAchievements(mergedGoalAch);

    const currentXp = (await habitsRepository.getTotalXp()) ?? 0;
    await habitsRepository.saveTotalXp(currentXp + data.totalXp);
  }
}

export async function deleteAllData(): Promise<void> {
  const keys = Object.values(STORAGE_KEYS);
  await AsyncStorage.multiRemove(keys);
  await cancelAllHabitReminders();
}
