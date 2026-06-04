import { useCallback, useRef, useState } from 'react';

const BASE_XP = 10;
const STREAK_BONUS = 2;

export type FloatingXPItem = {
  id: string;
  amount: number;
};

export type ConfettiItem = {
  id: string;
  color: string;
};

function calcLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / 50)) + 1;
}

function calcLevelXp(level: number): number {
  return level * level * 50;
}

export function useGamification() {
  const [totalXp, setTotalXp] = useState(120);
  const [floatingItems, setFloatingItems] = useState<FloatingXPItem[]>([]);
  const [confettiItems, setConfettiItems] = useState<ConfettiItem[]>([]);
  const counter = useRef(0);

  const xpForHabit = useCallback((streak: number): number => {
    return BASE_XP + streak * STREAK_BONUS;
  }, []);

  const earnXp = useCallback((amount: number) => {
    setTotalXp((p) => p + amount);

    const id = ++counter.current + '';
    setFloatingItems((p) => [...p, { id, amount }]);
    setTimeout(() => setFloatingItems((p) => p.filter((f) => f.id !== id)), 1100);
  }, []);

  const spendXp = useCallback((amount: number) => {
    setTotalXp((p) => Math.max(0, p - amount));

    const id = ++counter.current + '';
    setFloatingItems((p) => [...p, { id, amount: -amount }]);
    setTimeout(() => setFloatingItems((p) => p.filter((f) => f.id !== id)), 1100);
  }, []);

  const burstConfetti = useCallback((color: string) => {
    const id = ++counter.current + '';
    setConfettiItems((p) => [...p, { id, color }]);
    setTimeout(() => setConfettiItems((p) => p.filter((c) => c.id !== id)), 1200);
  }, []);

  const level = calcLevel(totalXp);
  const currentLevelXp = calcLevelXp(level - 1);
  const nextLevelXp = calcLevelXp(level);
  const levelProgress =
    nextLevelXp > currentLevelXp
      ? (totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp)
      : 1;

  return {
    totalXp,
    level,
    levelProgress,
    currentLevelXp,
    nextLevelXp,
    floatingItems,
    confettiItems,
    xpForHabit,
    earnXp,
    spendXp,
    burstConfetti,
    setTotalXp,
  };
}
