import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { createSeedMeals } from '@/data/mockData';
import { useAccount } from '@/features/account/AccountProvider';
import { useGoalSettings } from '@/features/goals/GoalSettingsProvider';
import { env } from '@/lib/env';
import { createId } from '@/lib/id';
import { deviceStorage } from '@/lib/storage';
import type { UserDataStore } from '@/services/userDataStore';
import { isSameDay, sumMacros } from '@/lib/macros';
import type { DailyTargets, Macros, MealDraft, MealEntry, MealSource } from '@/types/macros';

interface MealLogContextValue {
  /** True while meals are loading from the device or the account. */
  isLoading: boolean;
  targets: DailyTargets;
  /** Every logged meal, newest first. */
  allMeals: MealEntry[];
  todayMeals: MealEntry[];
  todayTotals: Macros;
  /** The voice-parsed meal waiting for confirmation on the macro card. */
  pendingDraft: MealDraft | null;
  setPendingDraft: (draft: MealDraft | null) => void;
  addMeal: (draft: MealDraft, source: MealSource) => MealEntry;
  removeMeal: (id: string) => void;
}

const MealLogContext = createContext<MealLogContextValue | null>(null);

const DEMO_SEEDED_KEY = 'voicemacros.demo-seeded';

function warnSyncFailure(action: string) {
  return (error: unknown) => console.warn(`Could not ${action}`, error);
}

/**
 * The daily meal log. Reads and writes through the account's data store: on this device
 * when signed out, in the user's account when signed in (so a reinstall restores it).
 */
export function MealLogProvider({ children }: { children: ReactNode }) {
  const { dataStore } = useAccount();
  const [meals, setMeals] = useState<MealEntry[]>([]);
  /** The store whose data is currently in state; differs from `dataStore` while loading. */
  const [loadedStore, setLoadedStore] = useState<UserDataStore | null>(null);
  const isLoading = loadedStore !== dataStore;
  const [pendingDraft, setPendingDraft] = useState<MealDraft | null>(null);
  const { settings } = useGoalSettings();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      // Mock mode starts with a couple of demo meals, once, so the dashboard isn't empty.
      if (env.isMockMode && deviceStorage.getItem(DEMO_SEEDED_KEY) === null) {
        deviceStorage.setItem(DEMO_SEEDED_KEY, '1');
        await Promise.all(createSeedMeals().map((meal) => dataStore.saveMeal(meal)));
      }
      const loadedMeals = await dataStore.loadMeals();
      if (!cancelled) {
        setMeals(loadedMeals);
      }
    };
    load()
      .catch(warnSyncFailure('load meals'))
      .finally(() => {
        if (!cancelled) {
          setLoadedStore(dataStore);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [dataStore]);

  const addMeal = useCallback((draft: MealDraft, source: MealSource): MealEntry => {
    const entry: MealEntry = {
      id: createId(),
      name: draft.name,
      macros: { ...draft.macros },
      source,
      loggedAt: new Date().toISOString(),
      ...(draft.transcript ? { transcript: draft.transcript } : {}),
    };
    setMeals((current) => [...current, entry]);
    dataStore.saveMeal(entry).catch(warnSyncFailure('save meal'));
    return entry;
  }, [dataStore]);

  const removeMeal = useCallback(
    (id: string) => {
      setMeals((current) => current.filter((meal) => meal.id !== id));
      dataStore.deleteMeal(id).catch(warnSyncFailure('delete meal'));
    },
    [dataStore],
  );

  const value = useMemo<MealLogContextValue>(() => {
    const now = new Date();
    const allMeals = [...meals].sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
    const todayMeals = allMeals.filter((meal) => isSameDay(new Date(meal.loggedAt), now));
    return {
      isLoading,
      targets: settings.targets,
      allMeals,
      todayMeals,
      todayTotals: sumMacros(todayMeals),
      pendingDraft,
      setPendingDraft,
      addMeal,
      removeMeal,
    };
  }, [meals, isLoading, pendingDraft, addMeal, removeMeal, settings.targets]);

  return <MealLogContext.Provider value={value}>{children}</MealLogContext.Provider>;
}

export function useMealLog(): MealLogContextValue {
  const context = useContext(MealLogContext);
  if (!context) {
    throw new Error('useMealLog must be used inside MealLogProvider');
  }
  return context;
}
