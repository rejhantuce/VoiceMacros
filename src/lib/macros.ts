import type { Macros, MealEntry } from '@/types/macros';

export const EMPTY_MACROS: Macros = { calories: 0, protein: 0, carbs: 0, fat: 0 };

export function sumMacros(meals: readonly MealEntry[]): Macros {
  return meals.reduce<Macros>(
    (total, meal) => ({
      calories: total.calories + meal.macros.calories,
      protein: total.protein + meal.macros.protein,
      carbs: total.carbs + meal.macros.carbs,
      fat: total.fat + meal.macros.fat,
    }),
    EMPTY_MACROS,
  );
}

/** Parses user input into a non-negative integer, or 0. */
export function toMacroValue(input: string): number {
  const parsed = Number.parseInt(input.replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
