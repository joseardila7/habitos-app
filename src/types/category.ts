export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'salud', name: 'Salud', icon: '💪', color: '#34D399' },
  { id: 'productividad', name: 'Productividad', icon: '🎯', color: '#F59E0B' },
  { id: 'bienestar', name: 'Bienestar', icon: '🌱', color: '#60A5FA' },
  { id: 'aprendizaje', name: 'Aprendizaje', icon: '📚', color: '#A78BFA' },
  { id: 'creatividad', name: 'Creatividad', icon: '🎨', color: '#FF6B6B' },
  { id: 'finanzas', name: 'Finanzas', icon: '💰', color: '#34D399' },
  { id: 'social', name: 'Social', icon: '🤝', color: '#EC4899' },
  { id: 'otro', name: 'Otro', icon: '📌', color: '#8B5CF6' },
];

export const CATEGORY_STORAGE_KEY = '@habitos/categories';
export const UNCATEGORIZED = 'sin-categoria';
