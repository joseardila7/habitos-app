# Notificaciones en Hábitos App

## ¿Por qué aparece un warning en Expo Go?

`expo-notifications` muestra un aviso al ejecutarse en Expo Go porque **Android eliminó el soporte de notificaciones push en Expo Go desde SDK 53**. En iOS algunas funciones también pueden estar limitadas.

**Esto no es un error.** La app funciona correctamente, pero las notificaciones locales no estarán disponibles hasta que uses una development build.

## ¿Qué funciona en Expo Go?

- ✅ Navegación entre todas las pantallas
- ✅ Crear, editar y completar hábitos
- ✅ Calendario, estadísticas, desafíos, logros
- ✅ AsyncStorage (persistencia de datos)
- ✅ XP, niveles, rachas
- ❌ **Notificaciones locales** (no disponibles en Expo Go Android)
- ❌ **Recordatorios programados** (dependen de notificaciones)

## ¿Qué requiere una development build?

Toda la funcionalidad de `expo-notifications`:

- Programar recordatorios semanales por hábito
- Notificaciones de prueba
- Recordatorios personalizados por día de la semana
- Canales de notificación en Android

## Cómo probar notificaciones locales

### 1. Development build (Android/iOS)

```bash
# Construir y ejecutar en dispositivo
npm run dev:android
npm run dev:ios

# O iniciar con dev-client
npm run start:dev
```

### 2. Probar notificación

Una vez en la app con development build:

1. Abre la pestaña **Perfil**
2. Toca **"Activar notificaciones"** (solicita permiso)
3. Toca **"🔔 Probar"** → notificación local en 3 segundos

### 3. Probar recordatorios

1. Crea o edita un hábito
2. Establece una **hora** (usando el selector premium)
3. Activa **Recordatorio**
4. La notificación se programará semanalmente en los días seleccionados

## Arquitectura

| Archivo | Propósito |
|---------|-----------|
| `src/services/notifications/NotificationService.ts` | Funciones de notificación con try/catch |
| `src/hooks/useNotifications.ts` | Hook React con estado de permiso |
| `src/contexts/HabitsContext.tsx` | Programa/cancela recordatorios al crear/editar hábitos |
| `src/app/(tabs)/profile.tsx` | Panel de control de notificaciones en Perfil |
| `src/components/TimePickerModal.tsx` | Selector de hora premium |

## Scripts disponibles

```bash
npm run start          # Iniciar en Expo Go
npm run start:dev      # Iniciar con development build
npm run start:clear    # Iniciar limpiando caché Metro
npm run dev:android    # Compilar y ejecutar Android
npm run dev:ios        # Compilar y ejecutar iOS
```
