import { ChallengeDef } from '@/types/challenge';

export const CHALLENGES: ChallengeDef[] = [
  // ── DAILY ──────────────────────────────────────────
  {
    id: 'ch-daily-3',
    name: 'Buen comienzo',
    description: 'El primer paso hacia un gran día. Completar 3 hábitos te activa y te da impulso para el resto de la jornada.',
    shortDescription: 'Completa 3 hábitos hoy',
    icon: '🌅',
    type: 'daily',
    difficulty: 'fácil',
    target: 3,
    targetLabel: 'hábitos',
    xpReward: 15,
    tips: [
      'Empieza con los hábitos más rápidos primero',
      'Completar 3 hábitos por la mañana marca el ritmo del día',
    ],
    check: (ctx) => ctx.todayCompleted >= 3,
    progress: (ctx) => ({ current: Math.min(ctx.todayCompleted, 3), target: 3 }),
    getDeadline: () => 'Hoy a las 23:59',
  },
  {
    id: 'ch-daily-all',
    name: 'Día perfecto',
    description: 'Completar todos tus hábitos en un solo día requiere organización y determinación. ¡Demuestra que puedes con todo!',
    shortDescription: 'Completa todos los hábitos de hoy',
    icon: '💎',
    type: 'daily',
    difficulty: 'medio',
    target: 1,
    targetLabel: 'día perfecto',
    xpReward: 30,
    tips: [
      'Distribuye tus hábitos a lo largo del día',
      'No dejes todos para última hora',
    ],
    check: (ctx) => ctx.habits.length > 0 && ctx.todayCompleted >= ctx.habits.length,
    progress: (ctx) => ({
      current: Math.min(ctx.todayCompleted, ctx.habits.length),
      target: ctx.habits.length,
    }),
    getDeadline: () => 'Hoy a las 23:59',
  },
  // ── WEEKLY ─────────────────────────────────────────
  {
    id: 'ch-weekly-5days',
    name: 'Constancia semanal',
    description: 'La constancia es la clave del éxito. Mantenerte activo 5 días de la semana demuestra que estás construyendo un hábito real.',
    shortDescription: 'Completa hábitos durante 5 días esta semana',
    icon: '📅',
    type: 'weekly',
    difficulty: 'fácil',
    target: 5,
    targetLabel: 'días activos',
    xpReward: 50,
    tips: [
      'Distribuye tus hábitos entre todos los días',
      'Cada día cuenta, no importa cuántos hábitos completes',
    ],
    check: (ctx) => ctx.weekActiveDays >= 5,
    progress: (ctx) => ({ current: Math.min(ctx.weekActiveDays, 5), target: 5 }),
    getDeadline: () => {
      const now = new Date();
      const endOfWeek = new Date(now);
      endOfWeek.setDate(now.getDate() + ((7 - now.getDay()) % 7));
      return endOfWeek.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    },
  },
  {
    id: 'ch-weekly-20habits',
    name: 'Semana productiva',
    description: 'Completar 20 hábitos en una semana significa que estás aprovechando tu tiempo al máximo. Sigue así.',
    shortDescription: 'Completa 20 hábitos esta semana',
    icon: '⚡',
    type: 'weekly',
    difficulty: 'medio',
    target: 20,
    targetLabel: 'hábitos',
    xpReward: 60,
    tips: [
      'Intenta completar al menos 3 hábitos cada día',
      'Los fines de semana también cuentan',
    ],
    check: (ctx) => ctx.weekCompleted >= 20,
    progress: (ctx) => ({ current: Math.min(ctx.weekCompleted, 20), target: 20 }),
    getDeadline: () => {
      const now = new Date();
      const endOfWeek = new Date(now);
      endOfWeek.setDate(now.getDate() + ((7 - now.getDay()) % 7));
      return endOfWeek.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    },
  },
  {
    id: 'ch-weekly-perfect',
    name: 'Semana perfecta',
    description: 'Completar todos los hábitos cada día de la semana. El máximo nivel de constancia y dedicación.',
    shortDescription: 'Completa todos tus hábitos cada día de la semana',
    icon: '🌟',
    type: 'weekly',
    difficulty: 'difícil',
    target: 7,
    targetLabel: 'días perfectos',
    xpReward: 120,
    tips: [
      'Planifica tu semana con anticipación',
      'Cada hábito completado te acerca a la semana perfecta',
    ],
    check: (ctx) => ctx.habits.length > 0 && ctx.weekActiveDays >= 7 && ctx.weekCompleted >= ctx.habits.length * 7,
    progress: (ctx) => ({ current: Math.min(ctx.weekActiveDays, 7), target: 7 }),
    getDeadline: () => {
      const now = new Date();
      const endOfWeek = new Date(now);
      endOfWeek.setDate(now.getDate() + ((7 - now.getDay()) % 7));
      return endOfWeek.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    },
  },
  // ── MONTHLY ────────────────────────────────────────
  {
    id: 'ch-monthly-20days',
    name: 'Guerrero mensual',
    description: 'Mantenerse activo 20 días al mes es un logro impresionante. Estás construyendo disciplina de hierro.',
    shortDescription: 'Completa hábitos durante 20 días este mes',
    icon: '🏆',
    type: 'monthly',
    difficulty: 'medio',
    target: 20,
    targetLabel: 'días activos',
    xpReward: 100,
    tips: [
      'Mantén un ritmo constante desde el inicio del mes',
      'Si fallas un día, retoma al siguiente sin culpa',
    ],
    check: (ctx) => ctx.monthActiveDays >= 20,
    progress: (ctx) => ({ current: Math.min(ctx.monthActiveDays, 20), target: 20 }),
    getDeadline: () => {
      const now = new Date();
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return lastDay.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
    },
  },
  {
    id: 'ch-monthly-100habits',
    name: 'Máquina mensual',
    description: '100 hábitos completados en un mes. Esto requiere consistencia diaria y un compromiso real con tus objetivos.',
    shortDescription: 'Completa 100 hábitos este mes',
    icon: '🤖',
    type: 'monthly',
    difficulty: 'difícil',
    target: 100,
    targetLabel: 'hábitos',
    xpReward: 150,
    tips: [
      'Completa al menos 4 hábitos cada día para alcanzar la meta',
      'Usa recordatorios para no olvidar ningún hábito',
    ],
    check: (ctx) => ctx.monthCompleted >= 100,
    progress: (ctx) => ({ current: Math.min(ctx.monthCompleted, 100), target: 100 }),
    getDeadline: () => {
      const now = new Date();
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return lastDay.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
    },
  },
  {
    id: 'ch-monthly-10streak',
    name: 'Racha imparable',
    description: 'Mantener una racha de 10 días seguidos completando hábitos. La consistencia genera resultados extraordinarios.',
    shortDescription: 'Consigue una racha de 10 días este mes',
    icon: '🔥',
    type: 'monthly',
    difficulty: 'medio',
    target: 10,
    targetLabel: 'días de racha',
    xpReward: 80,
    tips: [
      'Concéntrate en no romper la cadena',
      'Cada día que completas, la racha crece y se vuelve más fácil mantenerla',
    ],
    check: (ctx) => ctx.currentStreak >= 10,
    progress: (ctx) => ({ current: Math.min(ctx.currentStreak, 10), target: 10 }),
    getDeadline: () => {
      const now = new Date();
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return lastDay.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
    },
  },
  // ── STREAK ─────────────────────────────────────────
  {
    id: 'ch-streak-7',
    name: 'En llamas',
    description: 'Una semana completa de constancia. 7 días seguidos demuestran que estás formando un hábito sólido.',
    shortDescription: 'Mantén una racha activa de 7 días',
    icon: '🔥',
    type: 'streak',
    difficulty: 'fácil',
    target: 7,
    targetLabel: 'días seguidos',
    xpReward: 80,
    tips: [
      'Los primeros 7 días son los más difíciles, pero también los más importantes',
      'Cada día que completas refuerza el hábito',
    ],
    check: (ctx) => ctx.currentStreak >= 7,
    progress: (ctx) => ({ current: Math.min(ctx.currentStreak, 7), target: 7 }),
  },
  {
    id: 'ch-streak-30',
    name: 'Imparable',
    description: '30 días de racha. La ciencia dice que 21 días forman un hábito. Tú vas más allá y demuestras que eres imparable.',
    shortDescription: 'Mantén una racha activa de 30 días',
    icon: '💪',
    type: 'streak',
    difficulty: 'difícil',
    target: 30,
    targetLabel: 'días seguidos',
    xpReward: 200,
    tips: [
      'Después de 21 días, el hábito se vuelve automático',
      'No te saltes dos días seguidos',
    ],
    check: (ctx) => ctx.currentStreak >= 30,
    progress: (ctx) => ({ current: Math.min(ctx.currentStreak, 30), target: 30 }),
  },
  {
    id: 'ch-streak-100',
    name: 'Leyenda',
    description: '100 días de racha. Eres parte del 1% de personas que logran mantener un hábito por tanto tiempo. Eres una leyenda.',
    shortDescription: 'Mantén una racha activa de 100 días',
    icon: '👑',
    type: 'streak',
    difficulty: 'épico',
    target: 100,
    targetLabel: 'días seguidos',
    xpReward: 500,
    tips: [
      'A estas alturas, ya es parte de tu identidad',
      'Comparte tu logro para inspirar a otros',
    ],
    check: (ctx) => ctx.currentStreak >= 100,
    progress: (ctx) => ({ current: Math.min(ctx.currentStreak, 100), target: 100 }),
  },
  // ── MILESTONE ──────────────────────────────────────
  {
    id: 'ch-milestone-100',
    name: 'Centenario',
    description: '100 hábitos completados en total. Cada hábito es un paso hacia la mejor versión de ti mismo.',
    shortDescription: 'Completa 100 hábitos en total',
    icon: '🎯',
    type: 'milestone',
    difficulty: 'fácil',
    target: 100,
    targetLabel: 'hábitos totales',
    xpReward: 50,
    tips: [
      'Cada pequeño paso cuenta',
      'Revisa tu progreso en la pantalla de Estadísticas',
    ],
    check: (ctx) => ctx.totalCompletions >= 100,
    progress: (ctx) => ({ current: Math.min(ctx.totalCompletions, 100), target: 100 }),
  },
  {
    id: 'ch-milestone-500',
    name: 'Dedicación',
    description: '500 hábitos completados. Esto requiere semanas o meses de dedicación constante. Estás construyendo un estilo de vida.',
    shortDescription: 'Completa 500 hábitos en total',
    icon: '🎯',
    type: 'milestone',
    difficulty: 'medio',
    target: 500,
    targetLabel: 'hábitos totales',
    xpReward: 200,
    tips: [
      'Celebra cada pequeño hito en el camino',
      'Visualiza cómo has mejorado desde el día 1',
    ],
    check: (ctx) => ctx.totalCompletions >= 500,
    progress: (ctx) => ({ current: Math.min(ctx.totalCompletions, 500), target: 500 }),
  },
  {
    id: 'ch-milestone-1000',
    name: 'Maestro de hábitos',
    description: '1000 hábitos completados. Eres un maestro en el arte de construir hábitos. Tu disciplina es inspiradora.',
    shortDescription: 'Completa 1000 hábitos en total',
    icon: '🌟',
    type: 'milestone',
    difficulty: 'difícil',
    target: 1000,
    targetLabel: 'hábitos totales',
    xpReward: 500,
    tips: [
      'Mira hacia atrás y ve todo lo que has logrado',
      'Usa este impulso para establecer metas más grandes',
    ],
    check: (ctx) => ctx.totalCompletions >= 1000,
    progress: (ctx) => ({ current: Math.min(ctx.totalCompletions, 1000), target: 1000 }),
  },
  {
    id: 'ch-schedule-7days',
    name: 'Rutina programada',
    description: 'Completa todos tus hábitos programados durante 7 días seguidos. La clave del éxito es la consistencia.',
    shortDescription: 'Completa todos tus hábitos con horario por 7 días',
    icon: '📋',
    type: 'streak',
    difficulty: 'medio',
    target: 7,
    targetLabel: 'días seguidos',
    xpReward: 150,
    tips: [
      'Revisa tu planificación cada mañana',
      'Usa los recordatorios para no olvidar ningún hábito',
    ],
    check: (ctx) => ctx.scheduledCount > 0 && ctx.scheduleAdherence >= 100 && ctx.currentStreak >= 7,
    progress: (ctx) => ({ current: Math.min(ctx.currentStreak, 7), target: 7 }),
  },
  {
    id: 'ch-milestone-10perfect',
    name: 'Excelencia',
    description: '10 días perfectos donde completaste todos tus hábitos. La excelencia no es un acto, es un hábito.',
    shortDescription: 'Consigue 10 días perfectos',
    icon: '💎',
    type: 'milestone',
    difficulty: 'medio',
    target: 10,
    targetLabel: 'días perfectos',
    xpReward: 100,
    tips: [
      'Un día perfecto no significa hacer todo a la perfección, sino completar todo',
      'Planifica con anticipación para maximizar tu productividad',
    ],
    check: (ctx) => ctx.perfectDays >= 10,
    progress: (ctx) => ({ current: Math.min(ctx.perfectDays, 10), target: 10 }),
  },
];
