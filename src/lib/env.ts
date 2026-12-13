/**
 * The only place that reads environment variables.
 * Only PUBLIC values belong here. AI keys live in Supabase Edge Function secrets.
 */
function read(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

const supabaseUrl = read(process.env.EXPO_PUBLIC_SUPABASE_URL);
const supabaseAnonKey = read(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);
const revenueCatKey = read(process.env.EXPO_PUBLIC_REVENUECAT_KEY);

export const env = {
  supabaseUrl,
  supabaseAnonKey,
  revenueCatKey,
  /** True until Supabase is configured: the app runs on local mock data. */
  isMockMode: supabaseUrl === null || supabaseAnonKey === null,
} as const;
