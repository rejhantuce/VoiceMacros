import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { createSeedStaples } from '@/data/mockData';
import { useAccount } from '@/features/account/AccountProvider';
import { env } from '@/lib/env';
import { createId } from '@/lib/id';
import { deviceStorage } from '@/lib/storage';
import type { Macros } from '@/types/macros';
import type { SavedMeal } from '@/types/staples';

interface StaplesContextValue {
  staples: SavedMeal[];
  favourites: SavedMeal[];
  /** Saves a meal as a staple. Returns the existing staple if one with the same name exists. */
  saveStaple: (name: string, macros: Macros) => SavedMeal;
  removeStaple: (id: string) => void;
  toggleFavourite: (id: string) => void;
  isSaved: (name: string) => boolean;
}

const StaplesContext = createContext<StaplesContextValue | null>(null);

const DEMO_STAPLES_SEEDED_KEY = 'voicemacros.demo-staples-seeded';

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function warnSyncFailure(action: string) {
  return (error: unknown) => console.warn(`Could not ${action}`, error);
}

/** Newest first, matching how new staples are added. */
function sortStaples(staples: SavedMeal[]): SavedMeal[] {
  return [...staples].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Saved Staples. Re-logging a staple never calls an AI API. Persisted through the account's
 * data store: on this device when signed out, in the user's account when signed in.
 */
export function StaplesProvider({ children }: { children: ReactNode }) {
  const { dataStore } = useAccount();
  const [staples, setStaples] = useState<SavedMeal[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      // Mock mode starts with a few demo staples, once, so the Saved Meals screen isn't empty.
      if (env.isMockMode && deviceStorage.getItem(DEMO_STAPLES_SEEDED_KEY) === null) {
        deviceStorage.setItem(DEMO_STAPLES_SEEDED_KEY, '1');
        await Promise.all(createSeedStaples().map((staple) => dataStore.saveStaple(staple)));
      }
      const loaded = await dataStore.loadStaples();
      if (!cancelled) {
        setStaples(sortStaples(loaded));
      }
    };
    load().catch(warnSyncFailure('load staples'));
    return () => {
      cancelled = true;
    };
  }, [dataStore]);

  const isSaved = useCallback(
    (name: string) => staples.some((staple) => normalizeName(staple.name) === normalizeName(name)),
    [staples],
  );

  const saveStaple = useCallback(
    (name: string, macros: Macros): SavedMeal => {
      const existing = staples.find((staple) => normalizeName(staple.name) === normalizeName(name));
      if (existing) {
        return existing;
      }
      const staple: SavedMeal = {
        id: createId(),
        name: name.trim(),
        macros: { ...macros },
        isFavourite: false,
        createdAt: new Date().toISOString(),
      };
      setStaples((current) => [staple, ...current]);
      dataStore.saveStaple(staple).catch(warnSyncFailure('save staple'));
      return staple;
    },
    [staples, dataStore],
  );

  const removeStaple = useCallback(
    (id: string) => {
      setStaples((current) => current.filter((staple) => staple.id !== id));
      dataStore.deleteStaple(id).catch(warnSyncFailure('remove staple'));
    },
    [dataStore],
  );

  const toggleFavourite = useCallback(
    (id: string) => {
      const target = staples.find((staple) => staple.id === id);
      if (!target) {
        return;
      }
      const updated: SavedMeal = { ...target, isFavourite: !target.isFavourite };
      setStaples((current) => current.map((staple) => (staple.id === id ? updated : staple)));
      dataStore.saveStaple(updated).catch(warnSyncFailure('update favourite'));
    },
    [staples, dataStore],
  );

  const value = useMemo<StaplesContextValue>(
    () => ({
      staples,
      favourites: staples.filter((staple) => staple.isFavourite),
      saveStaple,
      removeStaple,
      toggleFavourite,
      isSaved,
    }),
    [staples, saveStaple, removeStaple, toggleFavourite, isSaved],
  );

  return <StaplesContext.Provider value={value}>{children}</StaplesContext.Provider>;
}

export function useStaples(): StaplesContextValue {
  const context = useContext(StaplesContext);
  if (!context) {
    throw new Error('useStaples must be used inside StaplesProvider');
  }
  return context;
}
