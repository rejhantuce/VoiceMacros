import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { deviceStorage } from '@/lib/storage';

const COMPLETED_KEY = 'onboarding.completed.v1';

interface OnboardingContextValue {
  isComplete: boolean;
  markComplete: () => Promise<void>;
  /** Dev helper: show onboarding again on next launch. */
  reset: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

function readCompleted(): boolean {
  try {
    return deviceStorage.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Whether this device has been through onboarding. Per device on purpose: a new phone
 * sees the intro again, while the user's goals and meals come back from their account.
 */
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [isComplete, setIsComplete] = useState(readCompleted);

  const markComplete = useCallback(async () => {
    deviceStorage.setItem(COMPLETED_KEY, 'true');
    setIsComplete(true);
  }, []);

  const reset = useCallback(async () => {
    deviceStorage.setItem(COMPLETED_KEY, 'false');
    setIsComplete(false);
  }, []);

  const value = useMemo<OnboardingContextValue>(
    () => ({ isComplete, markComplete, reset }),
    [isComplete, markComplete, reset],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingContextValue {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used inside OnboardingProvider');
  }
  return context;
}
