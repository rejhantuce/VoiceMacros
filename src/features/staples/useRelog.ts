import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { useMealLog } from '@/features/meals/MealLogProvider';
import type { Macros } from '@/types/macros';

const CONFIRMATION_MS = 1500;

interface RelogTarget {
  /** Key used to show the "Logged" confirmation on the right row. */
  key: string;
  name: string;
  macros: Macros;
}

/** One-tap re-log of a known meal into today's log. No AI calls on this path. */
export function useRelog() {
  const { addMeal } = useMealLog();
  const [lastLoggedKey, setLastLoggedKey] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  const relog = useCallback(
    ({ key, name, macros }: RelogTarget) => {
      addMeal({ name, macros: { ...macros }, transcript: '' }, 'staple');
      if (Platform.OS !== 'web') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setLastLoggedKey(key);
      if (timer.current) {
        clearTimeout(timer.current);
      }
      timer.current = setTimeout(() => setLastLoggedKey(null), CONFIRMATION_MS);
    },
    [addMeal],
  );

  return { relog, lastLoggedKey };
}
