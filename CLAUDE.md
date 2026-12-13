# VoiceMacros: rules for every session

VoiceMacros is a voice-first macro and protein tracker. Users hold a mic button, say what they ate,
confirm an editable macro card, and it lands in today's log. Monetized at $9.99/mo and $59.99/yr
with a 7-day free trial (RevenueCat).

Also follow @AGENTS.md (Expo SDK conventions: `npx expo install`, versioned docs, Expo Router).

## v1 scope (the ONLY things we build in v1)

1. **Hold-to-speak logging**: hold mic (<5s typical) -> Supabase Edge Function runs Whisper + LLM
   structured JSON -> editable macro confirmation card (calories, protein, carbs, fat) -> save to daily log.
2. **Saved Staples**: one-tap re-log of recurring meals. Zero AI API calls on this path.
3. **Today dashboard**: daily protein and calorie rings + today's meal history.
4. **Onboarding (3 steps: goal, weight, macro targets) + RevenueCat paywall** with 7-day free trial.

## Hard "NO" list for v1

Do not add, scaffold, stub, or leave TODOs for any of these, even if asked casually. Push back and point here:

- Barcode scanner
- Social feed, sharing, friends, leaderboards
- Water tracking
- Wearable / HealthKit / Google Fit sync

## Security rules (non-negotiable)

- **Never put AI API keys (OpenAI, Whisper, any LLM) in the client**, in `EXPO_PUBLIC_*` vars, in
  `app.json`, or anywhere in `src/`. They live only in Supabase Edge Function secrets.
- The client only ever knows: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`,
  `EXPO_PUBLIC_REVENUECAT_KEY` (all public by design). Read them only via `src/lib/env.ts`.
- `.env` is gitignored. `.env.example` documents the vars with empty values.

## Mock-first development

Supabase and RevenueCat accounts are not set up yet. When the env vars are empty, `env.isMockMode`
is true and the app must run fully offline with local mock data:

- Voice parsing goes through the `MealParser` interface (`src/services/mealParser.ts`). The mock
  parser returns realistic fake macros; the Supabase parser is swapped in only when env is set.
- Accounts go through `AuthService` (`src/services/authService.ts`). User data (meals, staples, settings)
  goes through `UserDataStore` via `useAccount().dataStore`, never straight to Supabase from features,
  so it syncs to the account when signed in. Setup steps: `docs/accounts-setup.md`.
- Never block UI work on external accounts. New services get an interface + mock implementation first.

## Build order

1. Today dashboard + hold-to-speak flow with mock editable macro card (current)
2. Saved Staples
3. Supabase wiring (auth, `meals` table, `parse-meal` Edge Function)
4. 3-step onboarding
5. RevenueCat paywall + trial

## Code standards

- TypeScript `strict`. No `any`, no `@ts-ignore`. Shared domain types live in `src/types/`.
- Styling with NativeWind `className` only. Design tokens live in `src/theme/palette.js` (read by
  `tailwind.config.js`; import `colors` from `@/theme/palette` when a raw hex is needed, e.g. SVG).
  Never hardcode hex values or use stock Tailwind colors (`slate-*`, `amber-*`).
  - Colors: green brand scale `brand-50..900` (buttons/CTAs use `bg-brand-600`), ONE contrast accent
    `accent-*` (coral; calories, recording state, highlights only), plus `ink`, `muted`, `line`,
    `track`, `canvas`, `surface`, and macros `protein`, `calories`, `carbs`, `fat`.
  - Font: Plus Jakarta Sans, loaded in `src/app/_layout.tsx`. Every `Text`/`TextInput` needs a font
    class: `font-sans`, `font-sans-medium`, `font-sans-semibold`, `font-sans-bold`, `font-sans-extrabold`.
    Do not use `font-medium`/`font-bold` etc. (custom weights are separate families on native).
- Modular: one component per file in `src/components/`, feature logic and hooks in `src/features/<feature>/`,
  side-effecting services in `src/services/`, routes only in `src/app/` (screens stay thin).
- Macro numbers are integers in grams (calories in kcal). Calories shown to users are whatever the
  user confirmed on the card; never silently recompute them.
- Before declaring done: `npm run typecheck` and `npx expo lint` must pass.

## Running

```bash
npm install
npx expo start          # scan QR with Expo Go (Android) or Camera app (iOS)
npx expo start --tunnel # if phone and PC are on different networks
```
