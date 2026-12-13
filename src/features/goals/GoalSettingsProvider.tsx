import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { MOCK_GOAL_SETTINGS } from '@/data/mockData';
import type { GoalSettings } from '@/types/goals';

interface GoalSettingsContextValue {
  settings: GoalSettings;
  updateSettings: (patch: Partial<GoalSettings>) => void;
}

const GoalSettingsContext = createContext<GoalSettingsContextValue | null>(null);

/** In-memory goal settings for mock mode. Swapped for persisted, account-backed storage later. */
export function GoalSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<GoalSettings>(MOCK_GOAL_SETTINGS);

  const updateSettings = useCallback((patch: Partial<GoalSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const value = useMemo(() => ({ settings, updateSettings }), [settings, updateSettings]);

  return <GoalSettingsContext.Provider value={value}>{children}</GoalSettingsContext.Provider>;
}

export function useGoalSettings(): GoalSettingsContextValue {
  const context = useContext(GoalSettingsContext);
  if (!context) {
    throw new Error('useGoalSettings must be used inside GoalSettingsProvider');
  }
  return context;
}
