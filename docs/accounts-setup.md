# Accounts setup (Supabase Auth)

Accounts are optional. Signed out, data stays on the device. Signed in, meals, staples and
settings live in the user's Supabase account, so deleting and reinstalling the app (or a new
phone) gets everything back after signing in. Anything logged before signing in is moved into
the account on first sign-in.

Until `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set, sign-in is
simulated on the device (mock mode).

## 1. Database

Run `supabase/migrations/20261213120000_accounts_and_sync.sql` (Supabase CLI `supabase db push`,
or paste it into the SQL editor). It creates `meals`, `staples` and `user_settings` with
row-level security so each user only ever sees their own rows.

## 2. Delete-account function

App Store rules require in-app account deletion. Deploy it with:

```bash
npx supabase functions deploy delete-account
```

## 3. Redirect URLs

Dashboard > Authentication > URL Configuration > Redirect URLs, add:

- `voicemacros://**` (development and store builds)
- `exp://**` (Expo Go during development)

## 4. Providers

Dashboard > Authentication > Sign In / Providers.

- **Email**: on by default. Turn off "Confirm email" for the simplest flow, or leave it on and
  users confirm from their inbox before the first sign-in.
- **Google**: create an OAuth client ID of type *Web application* in Google Cloud Console
  (APIs & Services > Credentials), add `https://<project-ref>.supabase.co/auth/v1/callback` as an
  authorized redirect URI, then paste the client ID and secret into Supabase.
- **Apple** (shown on iOS only; Apple requires it when Google sign-in is offered): in the Apple
  Developer account create a Services ID with Sign in with Apple, return URL
  `https://<project-ref>.supabase.co/auth/v1/callback`, and a Sign in with Apple key (.p8). Enter
  the Services ID, team ID, key ID and key in Supabase.

## 5. App env

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL` and
`EXPO_PUBLIC_SUPABASE_ANON_KEY`. Restart `npx expo start`.

## How it fits together

- `src/services/authService.ts`: `AuthService` interface, mock + Supabase implementations.
  Google and Apple use the browser OAuth flow (PKCE), so they work in Expo Go.
- `src/services/userDataStore.ts`: `UserDataStore` interface for meals, staples and settings,
  device and Supabase implementations.
- `src/features/account/AccountProvider.tsx`: current user + the right data store; other
  features get it with `useAccount().dataStore`.
