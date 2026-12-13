import type { DailyTargets } from '@/types/macros';

/** What the user is training for. Drives the suggested daily targets. */
export type GoalType = 'cut' | 'maintain' | 'recomp' | 'bulk';

export interface GoalSettings {
  goal: GoalType;
  /** Body weight in whole kilograms. */
  weightKg: number;
  /** Daily targets the user confirmed. Never recomputed without the user seeing it. */
  targets: DailyTargets;
}
