import type { SupabaseClient, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { env } from '@/lib/env';
import { createId } from '@/lib/id';
import { readJson, deviceStorage, writeJson } from '@/lib/storage';
import { getSupabase } from '@/services/supabase';
import type { AccountUser, AuthMethod, OAuthProvider, OAuthResult, SignUpResult } from '@/types/account';

WebBrowser.maybeCompleteAuthSession();

/**
 * Account sign-in. The real implementation uses Supabase Auth; the mock keeps a fake
 * user on the device so the whole flow works offline.
 */
export interface AuthService {
  getCurrentUser(): Promise<AccountUser | null>;
  /** Calls back whenever the user signs in or out. Returns an unsubscribe function. */
  onUserChange(listener: (user: AccountUser | null) => void): () => void;
  signUpWithEmail(email: string, password: string): Promise<SignUpResult>;
  signInWithEmail(email: string, password: string): Promise<void>;
  signInWithProvider(provider: OAuthProvider): Promise<OAuthResult>;
  signOut(): Promise<void>;
  /** Permanently deletes the account and all of its synced data. */
  deleteAccount(): Promise<void>;
}

/** Deep link the browser returns to after Google or Apple sign-in. */
export const AUTH_CALLBACK_PATH = 'auth/callback';

// ---------- Mock ----------

const MOCK_USER_KEY = 'voicemacros.mock-user';

function createMockAuthService(): AuthService {
  const listeners = new Set<(user: AccountUser | null) => void>();
  let user = readJson<AccountUser | null>(MOCK_USER_KEY, null);

  const setUser = (next: AccountUser | null) => {
    user = next;
    if (next) {
      writeJson(MOCK_USER_KEY, next);
    } else {
      deviceStorage.removeItem(MOCK_USER_KEY);
    }
    listeners.forEach((listener) => listener(next));
  };

  const fakeDelay = () => new Promise((resolve) => setTimeout(resolve, 500));

  const signInAs = async (email: string | null, method: AuthMethod) => {
    await fakeDelay();
    setUser({ id: `mock-${createId()}`, email, method });
  };

  return {
    async getCurrentUser() {
      return user;
    },
    onUserChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async signUpWithEmail(email) {
      await signInAs(email.trim().toLowerCase(), 'email');
      return { kind: 'signed-in' };
    },
    async signInWithEmail(email) {
      await signInAs(email.trim().toLowerCase(), 'email');
    },
    async signInWithProvider(provider) {
      await signInAs(`demo@${provider}.example`, provider);
      return { kind: 'signed-in' };
    },
    async signOut() {
      setUser(null);
    },
    async deleteAccount() {
      setUser(null);
    },
  };
}

// ---------- Supabase ----------

function toAccountUser(user: User): AccountUser {
  const provider = user.app_metadata.provider;
  const method: AuthMethod = provider === 'google' || provider === 'apple' ? provider : 'email';
  return { id: user.id, email: user.email ?? null, method };
}

function createSupabaseAuthService(supabase: SupabaseClient): AuthService {
  return {
    async getCurrentUser() {
      const { data } = await supabase.auth.getSession();
      return data.session ? toAccountUser(data.session.user) : null;
    },
    onUserChange(listener) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        listener(session ? toAccountUser(session.user) : null);
      });
      return () => data.subscription.unsubscribe();
    },
    async signUpWithEmail(email, password) {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) {
        throw error;
      }
      return data.session ? { kind: 'signed-in' } : { kind: 'confirm-email' };
    },
    async signInWithEmail(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        throw error;
      }
    },
    async signInWithProvider(provider) {
      const redirectTo = Linking.createURL(AUTH_CALLBACK_PATH);
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) {
        throw error;
      }
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== 'success') {
        return { kind: 'cancelled' };
      }
      const params = new URL(result.url).searchParams;
      const failure = params.get('error_description') ?? params.get('error');
      if (failure) {
        throw new Error(failure);
      }
      const code = params.get('code');
      if (!code) {
        throw new Error('Sign-in did not return a code. Please try again.');
      }
      const exchange = await supabase.auth.exchangeCodeForSession(code);
      if (exchange.error) {
        throw exchange.error;
      }
      return { kind: 'signed-in' };
    },
    async signOut() {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
    },
    async deleteAccount() {
      // Deleting an auth user needs the service role, so it runs in an Edge Function.
      const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
      if (error) {
        throw error;
      }
      await supabase.auth.signOut({ scope: 'local' });
    },
  };
}

function createAuthService(): AuthService {
  const supabase = getSupabase();
  return env.isMockMode || supabase === null ? createMockAuthService() : createSupabaseAuthService(supabase);
}

export const authService: AuthService = createAuthService();
