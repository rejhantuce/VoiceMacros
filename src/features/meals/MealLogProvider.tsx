import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { createSeedMeals, MOCK_TARGETS } from '@/data/mockData';
import { createId } from '@/lib/id';
import { isSameDay, sumMacros } from '@/lib/macros';
import type { DailyTargets, Macros, MealDraft, MealEntry, MealSource } from '@/types/macros';

interface MealLogContextValue {
  targets: DailyTargets;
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

  const addMeal = useCallback((draft: MealDraft, source: MealSource): MealEntry => {
    const entry: MealEntry = {
      id: createId(),
      name: draft.name,
      macros: { ...draft.macros },
      source,
      loggedAt: new Date().toISOString(),
      transcript: draft.transcript,
    };
    setMeals((current) => [...current, entry]);
    return entry;
  }, []);

  const removeMeal = useCallback((id: string) => {
    setMeals((current) => current.filter((meal) => meal.id !== id));
  }, []);

  const value = useMemo<MealLogContextValue>(() => {
    const now = new Date();
    const todayMeals = meals
      .filter((meal) => isSameDay(new Date(meal.loggedAt), now))
      .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
    return {
      targets: MOCK_TARGETS,
      todayMeals,
      todayTotals: sumMacros(todayMeals),
      pendingDraft,
      setPendingDraft,
      addMeal,
      removeMeal,
    };
  }, [meals, pendingDraft, addMeal, removeMeal]);

  return <MealLogContext.Provider value={value}>{children}</MealLogContext.Provider>;
}

export function useMealLog(): MealLogContextValue {
  const context = useContext(MealLogContext);
  if (!context) {
    throw new Error('useMealLog must be used inside MealLogProvider');
  }
  return context;
}
