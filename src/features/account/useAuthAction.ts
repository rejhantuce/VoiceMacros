import { useCallback, useState } from 'react';

export type AuthActionKey = 'google' | 'apple' | 'email' | 'sign-out' | 'delete';

function messageFrom(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}

/** Tracks which auth button is busy and turns failures into a message for the screen. */
export function useAuthAction() {
  const [busy, setBusy] = useState<AuthActionKey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const run = useCallback(async (key: AuthActionKey, action: () => Promise<string | void>) => {
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      const message = await action();
      if (message) {
        setNotice(message);
      }
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setBusy(null);
    }
  }, []);

  return { busy, error, notice, run };
}
