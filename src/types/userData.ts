import type { GoalSettings } from '@/types/goals';
import type { SavedMeal } from '@/types/staples';

/** A recurring meal the user can re-log with one tap (no AI calls). Same shape as a Saved Staple. */
export type Staple = SavedMeal;

/**
 * Per-user preferences that follow the account across devices and reinstalls.
 * Stored as one JSON document, so new optional fields need no database migration.
 */
export type UserSettings = Partial<GoalSettings>;
