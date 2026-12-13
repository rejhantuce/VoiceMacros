import { router } from 'expo-router';
import { useCallback } from 'react';

/** Back if there is history (e.g. opened from the menu), otherwise to Today. */
export function useGoBack(): () => void {
  return useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }, []);
}
