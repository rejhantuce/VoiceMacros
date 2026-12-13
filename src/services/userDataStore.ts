import type { SupabaseClient } from '@supabase/supabase-js';

import { deviceStorage, readJson, writeJson } from '@/lib/storage';
import type { MealEntry, MealSource } from '@/types/macros';
import type { Staple, UserSettings } from '@/types/userData';

/**
 * Where a user's meals, staples and settings live.
 * Signed out: on this device only. Signed in: in their Supabase account, so a reinstall
 * or a new phone gets everything back after signing in.
 */
export interface UserDataStore {
  loadMeals(): Promise<MealEntry[]>;
  saveMeal(meal: MealEntry): Promise<void>;
  deleteMeal(id: string): Promise<void>;
  loadStaples(): Promise<Staple[]>;
  saveStaple(staple: Staple): Promise<void>;
  deleteStaple(id: string): Promise<void>;
  loadSettings(): Promise<UserSettings | null>;
  saveSettings(settings: UserSettings): Promise<void>;
  /** Bulk upsert, used to move a guest's data into a new account. */
  importAll(data: UserDataSnapshot): Promise<void>;
}

export interface UserDataSnapshot {
  meals: MealEntry[];
  staples: Staple[];
  settings: UserSettings | null;
}

/** Only load this much history on start-up; older meals stay in the account. */
const HISTORY_DAYS = 90;

// ---------- On-device ----------

function upsertById<T extends { id: string }>(items: T[], item: T): T[] {
  return [...items.filter((existing) => existing.id !== item.id), item];
}

function mergeById<T extends { id: string }>(items: T[], incoming: T[]): T[] {
  return incoming.reduce(upsertById, items);
}

/** Device-only storage. `owner` is "guest", or a mock account id in mock mode. */
export function createLocalDataStore(owner: string): UserDataStore & {
  hasData(): boolean;
  snapshot(): UserDataSnapshot;
  clear(): void;
} {
  const keys = {
    meals: `voicemacros.${owner}.meals`,
    staples: `voicemacros.${owner}.staples`,
    settings: `voicemacros.${owner}.settings`,
  };
  const meals = () => readJson<MealEntry[]>(keys.meals, []);
  const staples = () => readJson<Staple[]>(keys.staples, []);
  const settings = () => readJson<UserSettings | null>(keys.settings, null);

  return {
    async loadMeals() {
      return meals();
    },
    async saveMeal(meal) {
      writeJson(keys.meals, upsertById(meals(), meal));
    },
    async deleteMeal(id) {
      writeJson(keys.meals, meals().filter((meal) => meal.id !== id));
    },
    async loadStaples() {
      return staples();
    },
    async saveStaple(staple) {
      writeJson(keys.staples, upsertById(staples(), staple));
    },
    async deleteStaple(id) {
      writeJson(keys.staples, staples().filter((staple) => staple.id !== id));
    },
    async loadSettings() {
      return settings();
    },
    async saveSettings(next) {
      writeJson(keys.settings, next);
    },
    async importAll(data) {
      writeJson(keys.meals, mergeById(meals(), data.meals));
      writeJson(keys.staples, mergeById(staples(), data.staples));
      if (data.settings && settings() === null) {
        writeJson(keys.settings, data.settings);
      }
    },
    hasData() {
      return meals().length > 0 || staples().length > 0 || settings() !== null;
    },
    snapshot() {
      return { meals: meals(), staples: staples(), settings: settings() };
    },
    clear() {
      Object.values(keys).forEach((key) => deviceStorage.removeItem(key));
    },
  };
}

// ---------- Supabase ----------

interface MealRow {
  id: string;
  user_id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  source: MealSource;
  transcript: string | null;
  logged_at: string;
}

interface StapleRow {
  id: string;
  user_id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  is_favourite: boolean;
  created_at: string;
}

function mealToRow(userId: string, meal: MealEntry): MealRow {
  return {
    id: meal.id,
    user_id: userId,
    name: meal.name,
    ...meal.macros,
    source: meal.source,
    transcript: meal.transcript ?? null,
    logged_at: meal.loggedAt,
  };
}

function rowToMeal(row: MealRow): MealEntry {
  return {
    id: row.id,
    name: row.name,
    macros: { calories: row.calories, protein: row.protein, carbs: row.carbs, fat: row.fat },
    source: row.source,
    loggedAt: row.logged_at,
    ...(row.transcript ? { transcript: row.transcript } : {}),
  };
}

function stapleToRow(userId: string, staple: Staple): StapleRow {
  return {
    id: staple.id,
    user_id: userId,
    name: staple.name,
    ...staple.macros,
    is_favourite: staple.isFavourite,
    created_at: staple.createdAt,
  };
}

function rowToStaple(row: StapleRow): Staple {
  return {
    id: row.id,
    name: row.name,
    macros: { calories: row.calories, protein: row.protein, carbs: row.carbs, fat: row.fat },
    isFavourite: row.is_favourite,
    createdAt: row.created_at,
  };
}

function check<T extends { error: Error | null }>(result: T): T {
  if (result.error) {
    throw result.error;
  }
  return result;
}

/** Account storage. Row-level security limits every query to the signed-in user's rows. */
export function createSupabaseDataStore(supabase: SupabaseClient, userId: string): UserDataStore {
  const saveMeals = async (meals: MealEntry[]) => {
    if (meals.length > 0) {
      check(await supabase.from('meals').upsert(meals.map((meal) => mealToRow(userId, meal))));
    }
  };
  const saveStaples = async (staples: Staple[]) => {
    if (staples.length > 0) {
      check(await supabase.from('staples').upsert(staples.map((staple) => stapleToRow(userId, staple))));
    }
  };

  return {
    async loadMeals() {
      const since = new Date(Date.now() - HISTORY_DAYS * 24 * 60 * 60 * 1000).toISOString();
      const { data } = check(
        await supabase
          .from('meals')
          .select('id, user_id, name, calories, protein, carbs, fat, source, transcript, logged_at')
          .gte('logged_at', since)
          .order('logged_at', { ascending: true })
          .returns<MealRow[]>(),
      );
      return (data ?? []).map(rowToMeal);
    },
    saveMeal: (meal) => saveMeals([meal]),
    async deleteMeal(id) {
      check(await supabase.from('meals').delete().eq('id', id));
    },
    async loadStaples() {
      const { data } = check(
        await supabase
          .from('staples')
          .select('id, user_id, name, calories, protein, carbs, fat, is_favourite, created_at')
          .order('created_at', { ascending: true })
          .returns<StapleRow[]>(),
      );
      return (data ?? []).map(rowToStaple);
    },
    saveStaple: (staple) => saveStaples([staple]),
    async deleteStaple(id) {
      check(await supabase.from('staples').delete().eq('id', id));
    },
    async loadSettings() {
      const { data } = check(
        await supabase
          .from('user_settings')
          .select('settings')
          .maybeSingle<{ settings: UserSettings }>(),
      );
      return data?.settings ?? null;
    },
    async saveSettings(settings) {
      check(await supabase.from('user_settings').upsert({ user_id: userId, settings }));
    },
    async importAll(data) {
      await saveMeals(data.meals);
      await saveStaples(data.staples);
      if (data.settings) {
        // Keep settings already in the account; a fresh guest's defaults should not overwrite them.
        check(
          await supabase
            .from('user_settings')
            .upsert({ user_id: userId, settings: data.settings }, { onConflict: 'user_id', ignoreDuplicates: true }),
        );
      }
    },
  };
}
