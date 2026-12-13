import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { env } from '@/lib/env';
import { authService } from '@/services/authService';
import { getSupabase } from '@/services/supabase';
import { createLocalDataStore, createSupabaseDataStore, type UserDataStore } from '@/services/userDataStore';
import type { AccountUser, OAuthProvider, OAuthResult, SignUpResult } from '@/types/account';

export type AccountStatus = 'loading' | 'signed-out' | 'signed-in';

interface AccountContextValue {
  status: AccountStatus;
  user: AccountUser | null;
  /** Where the current user's data is read from and written to. Changes on sign-in/out. */
  dataStore: UserDataStore;
  signUpWithEmail: (email: string, password: string) => Promise<SignUpResult>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithProvider: (provider: OAuthProvider) => Promise<OAuthResult>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

const guestStore = createLocalDataStore('guest');

function storeFor(user: AccountUser): UserDataStore {
  const supabase = getSupabase();
  return env.isMockMode || supabase === null
    ? createLocalDataStore(user.id)
    : createSupabaseDataStore(supabase, user.id);
}

/**
 * Moves whatever was logged before signing in into the account, so creating an account
 * never loses today's meals. The guest copy is cleared only after the upload succeeds.
 */
async function adoptGuestData(store: UserDataStore): Promise<void> {
  if (!guestStore.hasData()) {
    return;
  }
  try {
    await store.importAll(guestStore.snapshot());
    guestStore.clear();
  } catch (error) {
    console.warn('Could not move guest data into the account yet', error);
  }
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AccountStatus>('loading');
  const [user, setUser] = useState<AccountUser | null>(null);
  const [dataStore, setDataStore] = useState<UserDataStore>(guestStore);

  useEffect(() => {
    let cancelled = false;
    let currentId: string | null | undefined;

    const apply = async (next: AccountUser | null) => {
      const nextId = next?.id ?? null;
      if (nextId === currentId) {
        return;
      }
      currentId = nextId;
      if (!next) {
        setUser(null);
        setDataStore(guestStore);
        setStatus('signed-out');
        return;
      }
      setStatus('loading');
      const store = storeFor(next);
      await adoptGuestData(store);
      if (!cancelled && currentId === next.id) {
        setUser(next);
        setDataStore(store);
        setStatus('signed-in');
      }
    };

    const unsubscribe = authService.onUserChange((next) => void apply(next));
    void authService.getCurrentUser().then(apply);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const deleteAccount = useCallback(async () => {
    await authService.deleteAccount();
    if (env.isMockMode && user) {
      createLocalDataStore(user.id).clear();
    }
  }, [user]);

  const value = useMemo<AccountContextValue>(
    () => ({
      status,
      user,
      dataStore,
      signUpWithEmail: (email, password) => authService.signUpWithEmail(email, password),
      signInWithEmail: (email, password) => authService.signInWithEmail(email, password),
      signInWithProvider: (provider) => authService.signInWithProvider(provider),
      signOut: () => authService.signOut(),
      deleteAccount,
    }),
    [status, user, dataStore, deleteAccount],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error('useAccount must be used inside AccountProvider');
  }
  return context;
}
