import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { createSeedStaples } from '@/data/mockData';
import { createId } from '@/lib/id';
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

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

/** In-memory Saved Staples for mock mode. Re-logging a staple never calls an AI API. */
export function StaplesProvider({ children }: { children: ReactNode }) {
  const [staples, setStaples] = useState<SavedMeal[]>(createSeedStaples);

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
      return staple;
    },
    [staples],
  );

  const removeStaple = useCallback((id: string) => {
    setStaples((current) => current.filter((staple) => staple.id !== id));
  }, []);

  const toggleFavourite = useCallback((id: string) => {
    setStaples((current) =>
      current.map((staple) => (staple.id === id ? { ...staple, isFavourite: !staple.isFavourite } : staple)),
    );
  }, []);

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
