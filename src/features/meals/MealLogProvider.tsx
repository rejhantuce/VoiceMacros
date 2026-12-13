import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { createSeedMeals } from '@/data/mockData';
import { useGoalSettings } from '@/features/goals/GoalSettingsProvider';
import { createId } from '@/lib/id';
import { isSameDay, sumMacros } from '@/lib/macros';
import type { DailyTargets, Macros, MealDraft, MealEntry, MealSource } from '@/types/macros';

interface MealLogContextValue {
  targets: DailyTargets;
  /** Every logged meal, newest first. */
  allMeals: MealEntry[];
  todayMeals: MealEntry[];
  todayTotals: Macros;
  /** The voice-parsed meal waiting for confirmation on the macro card. */
  pendingDraft: MealDraft | null;
  setPendingDraft: (draft: MealDraft | null) => void;
  addMeal: (draft: MealDraft, source: MealSource) => MealEntry;
  removeMeal: (id: string) => void;
}

const MealLogContext = createContext<MealLogContextValue | null>(null);

/** In-memory meal log for mock mode. Swapped for Supabase-backed storage later. */
export function MealLogProvider({ children }: { children: ReactNode }) {
  const [meals, setMeals] = useState<MealEntry[]>(createSeedMeals);
  const [pendingDraft, setPendingDraft] = useState<MealDraft | null>(null);
  const { settings } = useGoalSettings();

  const addMeal = useCallback((draft: MealDraft, source: MealSource): MealEntry => {
    const entry: MealEntry = {
      id: createId(),
      name: draft.name,
      macros: { ...draft.macros },
      source,
      loggedAt: new Date().toISOString(),
      ...(draft.transcript ? { transcript: draft.transcript } : {}),
    };
    setMeals((current) => [...current, entry]);
    return entry;
  }, []);

  const removeMeal = useCallback((id: string) => {
    setMeals((current) => current.filter((meal) => meal.id !== id));
  }, []);

  const value = useMemo<MealLogContextValue>(() => {
    const now = new Date();
    const allMeals = [...meals].sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
    const todayMeals = allMeals.filter((meal) => isSameDay(new Date(meal.loggedAt), now));
    return {
      targets: settings.targets,
      allMeals,
      todayMeals,
      todayTotals: sumMacros(todayMeals),
      pendingDraft,
      setPendingDraft,
      addMeal,
      removeMeal,
    };
  }, [meals, pendingDraft, addMeal, removeMeal, settings.targets]);

  return <MealLogContext.Provider value={value}>{children}</MealLogContext.Provider>;
}

export function useMealLog(): MealLogContextValue {
  const context = useContext(MealLogContext);
  if (!context) {
    throw new Error('useMealLog must be used inside MealLogProvider');
  }
  return context;
}
