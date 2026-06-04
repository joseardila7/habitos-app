import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from 'react';

import { DashboardConfig, DashboardBlockId, DEFAULT_DASHBOARD } from '@/types/dashboard';
import { dashboardRepository } from '@/repositories/dashboardRepository';

interface DashboardContextValue {
  config: DashboardConfig;
  ready: boolean;
  setConfig: (config: DashboardConfig) => void;
  toggleBlock: (id: DashboardBlockId) => void;
  moveBlock: (fromIndex: number, toIndex: number) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [config, setConfigState] = useState<DashboardConfig>(DEFAULT_DASHBOARD);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    dashboardRepository.getConfig()
      .then((parsed) => {
        setConfigState(parsed);
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);

  const debouncedSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      dashboardRepository.saveConfig(configRef.current);
    }, 300);
  }, []);

  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    debouncedSave();
  }, [config, debouncedSave]);

  const setConfig = useCallback((next: DashboardConfig) => {
    setConfigState(next);
  }, []);

  const toggleBlock = useCallback((id: DashboardBlockId) => {
    setConfigState((prev) => {
      const exists = prev.includes(id);
      return exists ? prev.filter((b) => b !== id) : [...prev, id];
    });
  }, []);

  const moveBlock = useCallback((fromIndex: number, toIndex: number) => {
    setConfigState((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  return (
    <DashboardContext.Provider value={{ config, ready, setConfig, toggleBlock, moveBlock }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
