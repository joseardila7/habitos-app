import { useCallback, useEffect, useRef, useState } from 'react';
import type { NotificationRequest } from 'expo-notifications';
import {
  NotificationPermission,
  configureNotifications,
  requestNotificationPermissions,
  getNotificationPermissionStatus,
  scheduleHabitReminder,
  cancelHabitReminders,
  cancelAllHabitReminders,
  sendTestNotification,
  rescheduleAllHabitReminders,
  getAllScheduledNotifications,
} from '@/services/notifications/NotificationService';
import { Habit } from '@/types/habit';

interface UseNotificationsReturn {
  permission: NotificationPermission;
  requestPermissionAction: () => Promise<NotificationPermission>;
  scheduleForHabit: (habit: Habit) => Promise<string[] | null>;
  cancelForHabit: (ids: string[]) => Promise<void>;
  cancelAll: () => Promise<void>;
  sendTest: () => Promise<void>;
  rescheduleAll: (habits: Habit[]) => Promise<Record<string, string[]>>;
  getScheduled: () => Promise<NotificationRequest[]>;
  isSettingUp: boolean;
}

export function useNotifications(): UseNotificationsReturn {
  const [permission, setPermission] = useState<NotificationPermission>('undetermined');
  const [isSettingUp, setIsSettingUp] = useState(true);
  const isConfigured = useRef(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        configureNotifications();
        isConfigured.current = true;
        if (!mounted) return;
        const status = await getNotificationPermissionStatus();
        if (mounted) setPermission(status);
      } catch { /* ignore */ }
      if (mounted) setIsSettingUp(false);
    })();
    return () => { mounted = false; };
  }, []);

  const requestPermissionAction = useCallback(async () => {
    const status = await requestNotificationPermissions();
    setPermission(status);
    return status;
  }, []);

  const scheduleForHabit = useCallback(async (habit: Habit) => {
    if (permission !== 'granted') return null;
    return scheduleHabitReminder(habit);
  }, [permission]);

  const cancelForHabit = useCallback(async (ids: string[]) => {
    await cancelHabitReminders(ids);
  }, []);

  const cancelAll = useCallback(async () => {
    await cancelAllHabitReminders();
  }, []);

  const sendTest = useCallback(async () => {
    await sendTestNotification();
  }, []);

  const rescheduleAll = useCallback(async (habits: Habit[]) => {
    return await rescheduleAllHabitReminders(habits);
  }, []);

  const getScheduled = useCallback(async () => {
    return await getAllScheduledNotifications();
  }, []);

  return {
    permission,
    requestPermissionAction,
    scheduleForHabit,
    cancelForHabit,
    cancelAll,
    sendTest,
    rescheduleAll,
    getScheduled,
    isSettingUp,
  };
}
