# Supabase backend

## `parse-meal` Edge Function

Turns a hold-to-speak recording into a meal: OpenAI speech-to-text (`gpt-transcribe`) gives the
transcript, then an LLM (`gpt-6-luna`, Structured Outputs) returns the meal name and integer macros.
The OpenAI key is an Edge Function secret only. The app sends the recording with the public Supabase key.

### One-time setup

1. Create a Supabase project at https://supabase.com/dashboard.
2. Create an OpenAI API key at https://platform.openai.com/api-keys (add billing; each log costs a
   fraction of a cent).
3. From the repo root:

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase secrets set OPENAI_API_KEY=sk-...
   npx supabase functions deploy parse-meal
   ```

4. Put the project URL and publishable (or legacy anon) key in `.env` as
   `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`, then restart `npx expo start`.
   The "Mock data" badge disappears and the mic uses your real voice.

Optional secrets: `TRANSCRIBE_MODEL` (default `gpt-transcribe`), `PARSE_MODEL` (default `gpt-6-luna`).

### Test without the app

```bash
curl -X POST "https://<ref>.supabase.co/functions/v1/parse-meal" \
  -H "apikey: <publishable-or-anon-key>" \
  -F "text=two eggs and a slice of toast with butter"
# or a real recording:
curl -X POST "https://<ref>.supabase.co/functions/v1/parse-meal" \
  -H "apikey: <publishable-or-anon-key>" \
  -F "audio=@meal.m4a"
```

Note: until accounts exist anyone with the public key can call this function. Once Supabase Auth is
wired, require a signed-in user here.
