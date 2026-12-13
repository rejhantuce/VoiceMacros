import type { GoalType } from '@/types/goals';
import type { DailyTargets } from '@/types/macros';

export interface GoalOption {
  goal: GoalType;
  title: string;
  description: string;
}

export const GOAL_OPTIONS: readonly GoalOption[] = [
  { goal: 'cut', title: 'Cutting', description: 'Lose fat while keeping muscle' },
  { goal: 'maintain', title: 'Maintaining', description: 'Hold your weight steady' },
  { goal: 'recomp', title: 'Recomposition', description: 'Lose fat and build muscle slowly' },
  { goal: 'bulk', title: 'Bulking', description: 'Gain muscle with a calorie surplus' },
];

interface GoalProfile {
  /** Multiplier on estimated maintenance calories. */
  calorieFactor: number;
  proteinPerKg: number;
  fatPerKg: number;
}

const GOAL_PROFILES: Record<GoalType, GoalProfile> = {
  cut: { calorieFactor: 0.8, proteinPerKg: 2.2, fatPerKg: 0.7 },
  maintain: { calorieFactor: 1, proteinPerKg: 1.8, fatPerKg: 0.9 },
  recomp: { calorieFactor: 0.95, proteinPerKg: 2.2, fatPerKg: 0.8 },
  bulk: { calorieFactor: 1.1, proteinPerKg: 2, fatPerKg: 1 },
};

/** Rough maintenance estimate for a moderately active adult. */
const MAINTENANCE_KCAL_PER_KG = 33;

export const MIN_WEIGHT_KG = 30;
export const MAX_WEIGHT_KG = 300;

/**
 * Suggested daily targets for a goal and body weight. A starting point the user
 * sees and can edit, not a prescription. Carbs fill the calories left after
 * protein and fat.
 */
export function suggestTargets(goal: GoalType, weightKg: number): DailyTargets {
  const weight = Math.min(Math.max(weightKg, MIN_WEIGHT_KG), MAX_WEIGHT_KG);
  const profile = GOAL_PROFILES[goal];
  const calories = Math.round((weight * MAINTENANCE_KCAL_PER_KG * profile.calorieFactor) / 10) * 10;
  const protein = Math.round(weight * profile.proteinPerKg);
  const fat = Math.round(weight * profile.fatPerKg);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { calories, protein, carbs, fat };
}

/** Calories implied by the macro grams (4/4/9 kcal per gram). */
export function caloriesFromMacros(targets: DailyTargets): number {
  return targets.protein * 4 + targets.carbs * 4 + targets.fat * 9;
}
