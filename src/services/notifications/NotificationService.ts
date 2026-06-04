import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Habit, WEEKDAYS_SHORT } from '@/types/habit';

export type NotificationPermission = 'granted' | 'denied' | 'undetermined';

const CHANNEL_ID = 'habit-reminders';
const NOTIFICATION_COUNT = 14;

function getNextDates(
  daysOfWeek: number[],
  hour: number,
  minute: number,
  count: number,
): Date[] {
  const now = new Date();
  const dates: Date[] = [];
  let cursor = new Date(now);
  cursor.setSeconds(0, 0);

  if (cursor.getHours() > hour || (cursor.getHours() === hour && cursor.getMinutes() >= minute)) {
    cursor.setDate(cursor.getDate() + 1);
  }
  cursor.setHours(hour, minute, 0, 0);

  let safety = 0;
  while (dates.length < count && safety < 365) {
    safety++;
    if (daysOfWeek.includes(cursor.getDay())) {
      dates.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  if (__DEV__) console.log(`[Notifications] Próximas ${dates.length} fechas:`, dates.map(d => d.toISOString()));
  return dates;
}

async function ensureChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Recordatorios',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 100, 200],
      });
      if (__DEV__) console.log('[Notifications] Canal Android creado');
    } catch { /* ignore */ }
  }
}

export function configureNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  ensureChannel().catch(() => {});
}

export async function requestNotificationPermissions(): Promise<NotificationPermission> {
  if (__DEV__) console.log('[Notifications] Solicitando permiso...');
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (__DEV__) console.log('[Notifications] Permiso resultado:', status);
    return status as NotificationPermission;
  } catch {
    if (__DEV__) console.log('[Notifications] Error al pedir permiso');
    return 'denied';
  }
}

export async function getNotificationPermissionStatus(): Promise<NotificationPermission> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (__DEV__) console.log('[Notifications] Estado permiso:', status);
    return status as NotificationPermission;
  } catch {
    return 'undetermined';
  }
}

export async function getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    if (__DEV__) console.log(`[Notifications] ${scheduled.length} notificaciones programadas`);
    scheduled.forEach(n => {
      const trigger = n.trigger;
      if (trigger && typeof trigger === 'object' && 'date' in trigger) {
        if (__DEV__) console.log(`  - ID: ${n.identifier}, fecha: ${new Date((trigger as { date: number | Date }).date).toISOString()}, contenido: ${n.content.title}`);
      } else {
        if (__DEV__) console.log(`  - ID: ${n.identifier}, trigger: ${JSON.stringify(trigger)}, contenido: ${n.content.title}`);
      }
    });
    return scheduled;
  } catch {
    if (__DEV__) console.log('[Notifications] Error al obtener programadas');
    return [];
  }
}

export async function scheduleHabitReminder(habit: Habit): Promise<string[] | null> {
  if (__DEV__) console.log('[Notifications] Programando hábito:', habit.name);
  if (__DEV__) console.log('[Notifications] Habit completa:', JSON.stringify({
    id: habit.id,
    name: habit.name,
    time: habit.time,
    daysOfWeek: habit.daysOfWeek,
    reminder: habit.reminder,
  }));

  try {
    if (!habit.reminder?.enabled) {
      if (__DEV__) console.log('[Notifications] Recordatorio NO activado');
      return null;
    }
    if (!habit.reminder.time) {
      if (__DEV__) console.log('[Notifications] SIN hora en recordatorio');
      return null;
    }
    if (!habit.daysOfWeek || habit.daysOfWeek.length === 0) {
      if (__DEV__) console.log('[Notifications] SIN días seleccionados');
      return null;
    }

    const [h, m] = habit.reminder.time.split(':').map(Number);
    if (isNaN(h) || isNaN(m)) {
      if (__DEV__) console.log('[Notifications] Hora inválida:', habit.time);
      return null;
    }

    if (__DEV__) {
      console.log('[Notifications] Hora seleccionada:', h, ':', m);
      console.log('[Notifications] Días seleccionados:', habit.daysOfWeek.map(d =>
        WEEKDAYS_SHORT[d]
      ));
    }

    await ensureChannel();

    const dates = getNextDates(habit.daysOfWeek, h, m, NOTIFICATION_COUNT);
    if (dates.length === 0) {
      if (__DEV__) console.log('[Notifications] No hay fechas futuras válidas');
      return null;
    }

    const ids: string[] = [];

    for (const date of dates) {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Recordatorio de hábito',
          body: `¡Es hora de "${habit.name}"!`,
          data: { habitId: habit.id },
          sound: true,
          ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date,
        },
      });
      if (__DEV__) console.log('[Notifications] Programada fecha:', date.toISOString(), 'ID:', id);
      ids.push(id);
    }

    if (__DEV__) console.log('[Notifications] IDs generados:', ids);
    return ids;
  } catch (e) {
    if (__DEV__) console.log('[Notifications] Error al programar:', e);
    return null;
  }
}

export async function cancelHabitReminders(ids: string[]): Promise<void> {
  if (__DEV__) console.log('[Notifications] Cancelando', ids.length, 'notificaciones:', ids);
  try {
    for (const id of ids) {
      try {
        await Notifications.cancelScheduledNotificationAsync(id);
      } catch { /* ignore single failure */ }
    }
  } catch { /* silently handled */ }
}

export async function cancelAllHabitReminders(): Promise<void> {
  if (__DEV__) console.log('[Notifications] Cancelando TODAS las notificaciones');
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch { /* silently handled */ }
}

export async function sendTestNotification(): Promise<void> {
  if (__DEV__) console.log('[Notifications] Enviando prueba...');
  try {
    await ensureChannel();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔔 Notificación de prueba',
        body: '¡Los recordatorios funcionan correctamente!',
        sound: true,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
      },
    });
  } catch { /* silently handled */ }
}

export async function rescheduleAllHabitReminders(habits: Habit[]): Promise<Record<string, string[]>> {
  if (__DEV__) console.log('[Notifications] Reprogramando todos los hábitos...');
  const results: Record<string, string[]> = {};
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    for (const habit of habits) {
      if (habit.reminder?.enabled && habit.time) {
        const ids = await scheduleHabitReminder(habit);
        if (ids) {
          results[habit.id] = ids;
        }
      }
    }
  } catch { /* silently handled */ }
  return results;
}
