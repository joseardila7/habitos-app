import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';

import { ActivityEntry, ActivityType } from '@/types/activity';
import { on } from '@/utils/eventBus';
import { activityRepository } from '@/repositories/activityRepository';

const MAX_ENTRIES = 50;

interface ActivityContextValue {
  entries: ActivityEntry[];
  hasNew: boolean;
  markSeen: () => void;
  clearAll: () => void;
}

const ActivityContext = createContext<ActivityContextValue | null>(null);

export function ActivityProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<ActivityEntry[]>([]);
  const [hasNew, setHasNew] = useState(false);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    activityRepository.getAll()
      .then((parsed) => {
        if (parsed.length > 0) setEntries(parsed);
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);

  const persist = useCallback((next: ActivityEntry[]) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      activityRepository.saveAll(next);
    }, 300);
  }, []);

  useEffect(() => {
    if (!ready) return;
    persist(entries);
  }, [entries, ready, persist]);

  useEffect(() => {
    const unsub = on('activity', (data: {
      type: ActivityType;
      title: string;
      description: string;
      icon: string;
      xp?: number;
    }) => {
      const entry: ActivityEntry = {
        id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
        type: data.type,
        title: data.title,
        description: data.description,
        icon: data.icon,
        xp: data.xp,
        createdAt: new Date().toISOString(),
      };
      setEntries((prev) => [entry, ...prev].slice(0, MAX_ENTRIES));
      setHasNew(true);
    });
    return unsub;
  }, []);

  const markSeen = useCallback(() => setHasNew(false), []);

  const clearAll = useCallback(() => {
    setEntries([]);
    activityRepository.clearAll();
  }, []);

  return (
    <ActivityContext.Provider
      value={{
        entries,
        hasNew,
        markSeen,
        clearAll,
      }}
    >
      {children}
    </ActivityContext.Provider>
  );
}

export function useActivity() {
  const ctx = useContext(ActivityContext);
  if (!ctx) throw new Error('useActivity must be used within ActivityProvider');
  return ctx;
}
