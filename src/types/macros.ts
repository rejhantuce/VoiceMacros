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
  /** What the speech-to-text step heard. Shown on the card so the user can spot mishearings. */
  transcript: string;
  /** True when the draft is canned mock data, not derived from the user's speech. */
  isSample?: boolean;
  /** Local file of the recording, kept so mock mode can play it back as a mic check. */
  audioUri?: string | null;
}

/** Daily targets. Same units as Macros. */
export type DailyTargets = Macros;
