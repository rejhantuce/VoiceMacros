import type { Macros } from '@/types/macros';

/** Grams of protein per 100 kcal. 0 when there are no calories. */
export function proteinPer100Kcal(macros: Macros): number {
  if (macros.calories <= 0) {
    return 0;
  }
  return (macros.protein / macros.calories) * 100;
}

export function formatProteinDensity(macros: Macros): string {
  return `${proteinPer100Kcal(macros).toFixed(1)} g protein / 100 kcal`;
}
