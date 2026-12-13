import type { DailyTargets, MealDraft, MealEntry } from '@/types/macros';

export const MOCK_TARGETS: DailyTargets = { calories: 2200, protein: 160 };

function todayAt(hour: number, minute: number): string {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function createSeedMeals(): MealEntry[] {
  return [
    {
      id: 'seed-breakfast',
      name: 'Greek yogurt with berries and granola',
      macros: { calories: 380, protein: 28, carbs: 45, fat: 9 },
      source: 'voice',
      loggedAt: todayAt(8, 15),
      transcript: 'Greek yogurt, a handful of blueberries and some granola',
    },
    {
      id: 'seed-lunch',
      name: 'Chicken rice bowl',
      macros: { calories: 620, protein: 48, carbs: 70, fat: 14 },
      source: 'voice',
      loggedAt: todayAt(13, 0),
      transcript: 'Chicken breast with rice and broccoli',
    },
  ];
}

/** Sample responses the mock parser rotates through. */
export const MOCK_PARSED_MEALS: readonly MealDraft[] = [
  {
    name: 'Three scrambled eggs and toast',
    macros: { calories: 390, protein: 24, carbs: 28, fat: 20 },
    transcript: 'Three scrambled eggs with a slice of whole wheat toast',
  },
  {
    name: 'Protein shake with banana',
    macros: { calories: 310, protein: 32, carbs: 35, fat: 4 },
    transcript: 'A protein shake with one scoop of whey and a banana',
  },
  {
    name: 'Salmon, sweet potato and salad',
    macros: { calories: 560, protein: 38, carbs: 42, fat: 24 },
    transcript: 'Grilled salmon with a sweet potato and a side salad',
  },
  {
    name: 'Turkey sandwich',
    macros: { calories: 430, protein: 30, carbs: 46, fat: 12 },
    transcript: 'A turkey sandwich on sourdough with cheese',
  },
];
