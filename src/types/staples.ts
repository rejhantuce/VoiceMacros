import type { Macros } from '@/types/macros';

/** A meal the user saved for one-tap re-logging (a "Saved Staple"). */
export interface SavedMeal {
  id: string;
  name: string;
  macros: Macros;
  isFavourite: boolean;
  /** ISO timestamp of when the meal was saved. */
  createdAt: string;
}
