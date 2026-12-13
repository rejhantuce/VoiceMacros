import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { storage } from '@/lib/storage';

const COMPLETED_KEY = 'onboarding.completed.v1';

interface OnboardingContextValue {
  /** False until the saved flag has been read from disk. */
  isLoaded: boolean;
  isComplete: boolean;
  markComplete: () => Promise<void>;
  /** Dev helper: show onboarding again on next launch. */
  reset: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    let active = true;
    void storage.getFlag(COMPLETED_KEY).then((done) => {
      if (active) {
        setIsComplete(done);
        setIsLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const markComplete = useCallback(async () => {
    setIsComplete(true);
    await storage.setFlag(COMPLETED_KEY, true);
  }, []);

  const reset = useCallback(async () => {
    setIsComplete(false);
    await storage.setFlag(COMPLETED_KEY, false);
  }, []);

  const value = useMemo<OnboardingContextValue>(
    () => ({ isLoaded, isComplete, markComplete, reset }),
    [isLoaded, isComplete, markComplete, reset],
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
