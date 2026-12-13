/** Social sign-in providers offered on the account screen. */
export type OAuthProvider = 'google' | 'apple';

export type AuthMethod = OAuthProvider | 'email' | 'mock';

/** The signed-in user, as the app needs to know them. */
export interface AccountUser {
  id: string;
  email: string | null;
  method: AuthMethod;
}

export type SignUpResult =
  /** Signed in straight away. */
  | { kind: 'signed-in' }
  /** The project requires email confirmation before the first sign-in. */
  | { kind: 'confirm-email' };

export type OAuthResult = { kind: 'signed-in' } | { kind: 'cancelled' };
