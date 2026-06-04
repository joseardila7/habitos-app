import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { PREDEFINED_TEMPLATES, TEMPLATE_CATEGORY_ORDER } from '@/data/habit-templates';
import { HabitTemplate } from '@/types/habit-template';
import { templatesRepository } from '@/repositories/templatesRepository';

function generateId(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

interface TemplatesContextValue {
  predefined: HabitTemplate[];
  custom: HabitTemplate[];
  all: HabitTemplate[];
  favorites: HabitTemplate[];
  categoryOrder: readonly string[];
  addTemplate: (template: Omit<HabitTemplate, 'id' | 'isPredefined' | 'usageCount' | 'createdAt' | 'lastUsedAt'>) => void;
  editTemplate: (id: string, updates: Partial<HabitTemplate>) => void;
  deleteTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => void;
  toggleFavorite: (id: string) => void;
  markUsed: (id: string) => void;
  getMostUsed: () => HabitTemplate | null;
  getMostUsedCategory: () => string | null;
  getUsageCountByCategory: () => Record<string, number>;
}

const TemplatesContext = createContext<TemplatesContextValue | null>(null);

export function TemplatesProvider({ children }: { children: React.ReactNode }) {
  const [customTemplates, setCustomTemplates] = useState<HabitTemplate[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      templatesRepository.getAll(),
      templatesRepository.getFavoriteIds(),
    ]).then(([templates, favIds]) => {
      if (templates.length > 0) setCustomTemplates(templates);
      if (favIds.length > 0) setFavoriteIds(new Set(favIds));
      setLoaded(true);
    });
  }, []);

  const persistTemplates = useCallback(async (templates: HabitTemplate[]) => {
    setCustomTemplates(templates);
    await templatesRepository.saveAll(templates);
  }, []);

  const persistFavorites = useCallback(async (ids: Set<string>) => {
    setFavoriteIds(ids);
    await templatesRepository.saveFavoriteIds([...ids]);
  }, []);

  const predefined = useMemo(
    () => PREDEFINED_TEMPLATES.map((t) => ({ ...t, isFavorite: favoriteIds.has(t.id) })),
    [favoriteIds]
  );

  const custom = useMemo(
    () => customTemplates.map((t) => ({ ...t, isFavorite: favoriteIds.has(t.id) })),
    [customTemplates, favoriteIds]
  );

  const all = useMemo(() => [...predefined, ...custom], [predefined, custom]);

  const favorites = useMemo(() => all.filter((t) => t.isFavorite), [all]);

  const categoryOrder = TEMPLATE_CATEGORY_ORDER as unknown as string[];

  const addTemplate = useCallback(
    (data: Omit<HabitTemplate, 'id' | 'isPredefined' | 'usageCount' | 'createdAt' | 'lastUsedAt'>) => {
      const newTemplate: HabitTemplate = {
        ...data,
        id: generateId(),
        isPredefined: false,
        usageCount: 0,
        createdAt: new Date().toISOString(),
      };
      persistTemplates([...customTemplates, newTemplate]);
    },
    [customTemplates, persistTemplates]
  );

  const editTemplate = useCallback(
    (id: string, updates: Partial<HabitTemplate>) => {
      const updated = customTemplates.map((t) => (t.id === id ? { ...t, ...updates } : t));
      persistTemplates(updated);
    },
    [customTemplates, persistTemplates]
  );

  const deleteTemplate = useCallback(
    (id: string) => {
      persistTemplates(customTemplates.filter((t) => t.id !== id));
      if (favoriteIds.has(id)) {
        const next = new Set(favoriteIds);
        next.delete(id);
        persistFavorites(next);
      }
    },
    [customTemplates, favoriteIds, persistTemplates, persistFavorites]
  );

  const duplicateTemplate = useCallback(
    (id: string) => {
      const source = [...predefined, ...customTemplates].find((t) => t.id === id);
      if (!source) return;
      const copy: HabitTemplate = {
        ...source,
        id: generateId(),
        name: `${source.name} (copia)`,
        isPredefined: false,
        isFavorite: false,
        usageCount: 0,
        createdAt: new Date().toISOString(),
        lastUsedAt: undefined,
      };
      persistTemplates([...customTemplates, copy]);
    },
    [customTemplates, predefined, persistTemplates]
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      const next = new Set(favoriteIds);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      persistFavorites(next);
    },
    [favoriteIds, persistFavorites]
  );

  const markUsed = useCallback(
    (id: string) => {
      const template = [...customTemplates].find((t) => t.id === id);
      if (template) {
        const updated = customTemplates.map((t) =>
          t.id === id
            ? { ...t, usageCount: t.usageCount + 1, lastUsedAt: new Date().toISOString() }
            : t
        );
        persistTemplates(updated);
      }
    },
    [customTemplates, persistTemplates]
  );

  const getMostUsed = useCallback((): HabitTemplate | null => {
    const sorted = [...all].sort((a, b) => b.usageCount - a.usageCount);
    return sorted[0]?.usageCount > 0 ? sorted[0] : null;
  }, [all]);

  const getMostUsedCategory = useCallback((): string | null => {
    const catCounts = new Map<string, number>();
    all.forEach((t) => {
      if (t.usageCount > 0) {
        catCounts.set(t.category, (catCounts.get(t.category) ?? 0) + t.usageCount);
      }
    });
    if (catCounts.size === 0) return null;
    return [...catCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  }, [all]);

  const getUsageCountByCategory = useCallback((): Record<string, number> => {
    const catCounts = new Map<string, number>();
    all.forEach((t) => {
      catCounts.set(t.category, (catCounts.get(t.category) ?? 0) + t.usageCount);
    });
    return Object.fromEntries(catCounts);
  }, [all]);

  if (!loaded) return null;

  return (
    <TemplatesContext.Provider
      value={{
        predefined,
        custom,
        all,
        favorites,
        categoryOrder,
        addTemplate,
        editTemplate,
        deleteTemplate,
        duplicateTemplate,
        toggleFavorite,
        markUsed,
        getMostUsed,
        getMostUsedCategory,
        getUsageCountByCategory,
      }}
    >
      {children}
    </TemplatesContext.Provider>
  );
}

export function useTemplates() {
  const ctx = useContext(TemplatesContext);
  if (!ctx) throw new Error('useTemplates must be used within TemplatesProvider');
  return ctx;
}
