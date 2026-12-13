import type { DailyTargets, Macros } from '@/types/macros';

/** A recurring meal the user can re-log with one tap (no AI calls). */
export interface Staple {
  id: string;
  name: string;
  macros: Macros;
  /** ISO timestamp of when the staple was saved. */
  createdAt: string;
}

/**
 * Per-user preferences that follow the account across devices and reinstalls.
 * Stored as one JSON document, so new optional fields need no database migration.
 */
export interface UserSettings {
  targets?: DailyTargets;
}
