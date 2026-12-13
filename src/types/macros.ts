/** Macro values. Calories in kcal, the rest in grams. Always integers. */
export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export type MacroKey = keyof Macros;

export type MealSource = 'voice' | 'staple' | 'manual';

/** A meal saved to the daily log. */
export interface MealEntry {
  id: string;
  name: string;
  macros: Macros;
  source: MealSource;
  /** ISO timestamp of when the meal was logged. */
  loggedAt: string;
  /** What the user said, when logged by voice. */
  transcript?: string;
}

/** A meal parsed from voice, awaiting confirmation on the macro card. */
export interface MealDraft {
  name: string;
  macros: Macros;
  transcript: string;
}

/** Daily targets. Same units as Macros. */
export type DailyTargets = Macros;
