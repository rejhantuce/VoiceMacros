import type { GoalSettings } from '@/types/goals';
import type { MealDraft, MealEntry } from '@/types/macros';
import type { SavedMeal } from '@/types/staples';

export const MOCK_GOAL_SETTINGS: GoalSettings = {
  goal: 'maintain',
  weightKg: 80,
  targets: { calories: 2200, protein: 160, carbs: 230, fat: 70 },
};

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

export function createSeedStaples(): SavedMeal[] {
  const createdAt = new Date().toISOString();
  return [
    {
      id: 'staple-shake',
      name: 'Whey shake with water',
      macros: { calories: 120, protein: 24, carbs: 3, fat: 2 },
      isFavourite: true,
      createdAt,
    },
    {
      id: 'staple-oats',
      name: 'Overnight oats with whey',
      macros: { calories: 450, protein: 35, carbs: 55, fat: 10 },
      isFavourite: true,
      createdAt,
    },
    {
      id: 'staple-chicken',
      name: 'Chicken breast, rice and broccoli',
      macros: { calories: 600, protein: 50, carbs: 65, fat: 12 },
      isFavourite: false,
      createdAt,
    },
    {
      id: 'staple-skyr',
      name: 'Skyr with honey',
      macros: { calories: 220, protein: 22, carbs: 28, fat: 1 },
      isFavourite: false,
      createdAt,
    },
    {
      id: 'staple-pasta',
      name: 'Pasta with tuna and tomato',
      macros: { calories: 650, protein: 38, carbs: 90, fat: 14 },
      isFavourite: false,
      createdAt,
    },
  ];
}
