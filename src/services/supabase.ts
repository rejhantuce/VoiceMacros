import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { env } from '@/lib/env';
import { deviceStorage } from '@/lib/storage';

let client: SupabaseClient | null = null;

/**
 * The shared Supabase client, or null in mock mode (env vars empty).
 * Uses only the public URL and anon key; AI keys never live here.
 */
export function getSupabase(): SupabaseClient | null {
  if (env.isMockMode || env.supabaseUrl === null || env.supabaseAnonKey === null) {
    return null;
  }
  if (client === null) {
    client = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        storage: deviceStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: 'pkce',
      },
    });
    if (Platform.OS !== 'web') {
      const supabase = client;
      // Refresh tokens only while the app is in the foreground.
      AppState.addEventListener('change', (state) => {
        if (state === 'active') {
          void supabase.auth.startAutoRefresh();
        } else {
          void supabase.auth.stopAutoRefresh();
        }
      });
    }
  }
  return client;
}
