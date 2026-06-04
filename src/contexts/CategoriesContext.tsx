import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from 'react';

import { Category, DEFAULT_CATEGORIES, UNCATEGORIZED } from '@/types/category';
import { useHabits } from '@/contexts/HabitsContext';
import { categoriesRepository } from '@/repositories/categoriesRepository';

interface CategoriesContextValue {
  categories: Category[];
  ready: boolean;
  createCategory: (data: { name: string; icon: string; color: string }) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  getCategoryName: (id: string) => string;
  getCategoryIcon: (id: string) => string;
  getCategoryColor: (id: string) => string;
}

const CategoriesContext = createContext<CategoriesContextValue | null>(null);

export function CategoriesProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);
  const { updateCategoryOnHabits } = useHabits();

  useEffect(() => {
    categoriesRepository.getAll()
      .then((saved) => {
        setCategories(saved);
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);

  const debouncedSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      categoriesRepository.saveAll(categoriesRef.current);
    }, 300);
  }, []);

  const categoriesRef = useRef(categories);
  categoriesRef.current = categories;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    debouncedSave();
  }, [categories, debouncedSave]);

  const createCategory = useCallback((data: { name: string; icon: string; color: string }) => {
    const newCat: Category = {
      id: data.name.toLowerCase().replace(/\s+/g, '-'),
      name: data.name,
      icon: data.icon,
      color: data.color,
    };
    setCategories((prev) => {
      if (prev.some((c) => c.id === newCat.id)) return prev;
      return [...prev, newCat];
    });
  }, []);

  const updateCategory = useCallback((id: string, data: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...data } : c))
    );
  }, []);

  const deleteCategory = useCallback((id: string) => {
    updateCategoryOnHabits(id, UNCATEGORIZED);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, [updateCategoryOnHabits]);

  const getCategoryName = useCallback(
    (id: string) => categories.find((c) => c.id === id)?.name || id,
    [categories]
  );

  const getCategoryIcon = useCallback(
    (id: string) => categories.find((c) => c.id === id)?.icon || '📌',
    [categories]
  );

  const getCategoryColor = useCallback(
    (id: string) => categories.find((c) => c.id === id)?.color || '#8B5CF6',
    [categories]
  );

  return (
    <CategoriesContext.Provider
      value={{
        categories,
        ready,
        createCategory,
        updateCategory,
        deleteCategory,
        getCategoryName,
        getCategoryIcon,
        getCategoryColor,
      }}
    >
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories() {
  const ctx = useContext(CategoriesContext);
  if (!ctx) throw new Error('useCategories must be used within CategoriesProvider');
  return ctx;
}
