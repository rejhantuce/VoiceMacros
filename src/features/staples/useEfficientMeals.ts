import { useMemo } from 'react';

import { useMealLog } from '@/features/meals/MealLogProvider';
import { useStaples } from '@/features/staples/StaplesProvider';
import { proteinPer100Kcal } from '@/lib/efficiency';
import type { Macros } from '@/types/macros';

export interface RankedMeal {
  key: string;
  name: string;
  macros: Macros;
  proteinPer100Kcal: number;
  isStaple: boolean;
}

const MAX_RESULTS = 15;

/**
 * Saved staples plus logged meals, de-duplicated by name and ranked by protein
 * per calorie. Uses the macros the user confirmed; nothing is recomputed.
 */
export function useEfficientMeals(): RankedMeal[] {
  const { staples } = useStaples();
  const { allMeals } = useMealLog();

  return useMemo(() => {
    const byName = new Map<string, RankedMeal>();
    const add = (name: string, macros: Macros, isStaple: boolean) => {
      const key = name.trim().toLowerCase();
      if (!key || macros.calories <= 0 || byName.has(key)) {
        return;
      }
      byName.set(key, { key, name, macros, proteinPer100Kcal: proteinPer100Kcal(macros), isStaple });
    };
    staples.forEach((staple) => add(staple.name, staple.macros, true));
    allMeals.forEach((meal) => add(meal.name, meal.macros, false));
    return [...byName.values()]
      .sort((a, b) => b.proteinPer100Kcal - a.proteinPer100Kcal)
      .slice(0, MAX_RESULTS);
  }, [staples, allMeals]);
}
