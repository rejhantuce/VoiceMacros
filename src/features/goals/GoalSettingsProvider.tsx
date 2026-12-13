import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { MOCK_GOAL_SETTINGS } from '@/data/mockData';
import { useAccount } from '@/features/account/AccountProvider';
import type { GoalSettings } from '@/types/goals';
import type { UserSettings } from '@/types/userData';

interface GoalSettingsContextValue {
  settings: GoalSettings;
  updateSettings: (patch: Partial<GoalSettings>) => void;
}

const GoalSettingsContext = createContext<GoalSettingsContextValue | null>(null);

function withDefaults(stored: UserSettings | null): GoalSettings {
  return {
    goal: stored?.goal ?? MOCK_GOAL_SETTINGS.goal,
    weightKg: stored?.weightKg ?? MOCK_GOAL_SETTINGS.weightKg,
    targets: stored?.targets ?? MOCK_GOAL_SETTINGS.targets,
  };
}

/**
 * Goal, weight and daily targets. Persisted through the account's data store: on this device
 * when signed out, in the user's account when signed in.
 */
export function GoalSettingsProvider({ children }: { children: ReactNode }) {
  const { dataStore } = useAccount();
  const [settings, setSettings] = useState<GoalSettings>(MOCK_GOAL_SETTINGS);
  /** The full stored document, so fields other providers own are never dropped on save. */
  const storedRef = useRef<UserSettings>({});

  useEffect(() => {
    let cancelled = false;
    dataStore
      .loadSettings()
      .then((stored) => {
        if (!cancelled) {
          storedRef.current = stored ?? {};
          setSettings(withDefaults(stored));
        }
      })
      .catch((error: unknown) => console.warn('Could not load goal settings', error));
    return () => {
      cancelled = true;
    };
  }, [dataStore]);

  const updateSettings = useCallback(
    (patch: Partial<GoalSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      storedRef.current = { ...storedRef.current, ...next };
      dataStore
        .saveSettings(storedRef.current)
        .catch((error: unknown) => console.warn('Could not save goal settings', error));
    },
    [settings, dataStore],
  );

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
