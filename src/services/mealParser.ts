import { Platform } from 'react-native';

import { MOCK_PARSED_MEALS } from '@/data/mockData';
import { env } from '@/lib/env';
import { parseMealDraftResponse, readErrorMessage } from '@/lib/mealDraftResponse';
import type { MealDraft } from '@/types/macros';

/**
 * Turns a voice recording into a meal draft.
 * The real implementation calls the `parse-meal` Supabase Edge Function (speech-to-text + LLM),
 * so AI keys never touch the client.
 */
export interface MealParser {
  parseRecording(audioUri: string | null): Promise<MealDraft>;
}

const MOCK_LATENCY_MS = 900;
const REQUEST_TIMEOUT_MS = 25_000;

function createMockMealParser(): MealParser {
  let index = 0;
  return {
    async parseRecording() {
      await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
      const draft = MOCK_PARSED_MEALS[index % MOCK_PARSED_MEALS.length];
      index += 1;
      if (!draft) {
        throw new Error('No mock meals configured');
      }
      return { ...draft, macros: { ...draft.macros }, isSample: true };
    },
  };
}

const MIME_BY_EXTENSION: Record<string, string> = {
  m4a: 'audio/m4a',
  mp4: 'audio/mp4',
  aac: 'audio/aac',
  caf: 'audio/x-caf',
  wav: 'audio/wav',
  webm: 'audio/webm',
  '3gp': 'audio/3gpp',
};

interface NativeFormDataFile {
  uri: string;
  name: string;
  type: string;
}

async function buildAudioForm(audioUri: string): Promise<FormData> {
  const form = new FormData();
  if (Platform.OS === 'web') {
    // On web the recorder hands back a blob: URL.
    const blob = await (await fetch(audioUri)).blob();
    const extension = blob.type.includes('mp4') ? 'm4a' : 'webm';
    form.append('audio', blob, `meal.${extension}`);
    return form;
  }
  const extension = audioUri.split('?')[0]?.split('.').pop()?.toLowerCase() ?? 'm4a';
  // React Native's FormData uploads a local file from { uri, name, type }. The DOM typings only
  // know Blob, so the native file descriptor is cast to it.
  const file: NativeFormDataFile = {
    uri: audioUri,
    name: `meal.${extension}`,
    type: MIME_BY_EXTENSION[extension] ?? 'audio/m4a',
  };
  form.append('audio', file as unknown as Blob);
  return form;
}

function createSupabaseMealParser(supabaseUrl: string, supabaseKey: string): MealParser {
  const endpoint = `${supabaseUrl.replace(/\/+$/, '')}/functions/v1/parse-meal`;
  const headers: Record<string, string> = { apikey: supabaseKey };
  // Legacy anon keys are JWTs and also go in Authorization; new publishable keys only use `apikey`.
  if (supabaseKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }

  return {
    async parseRecording(audioUri) {
      if (!audioUri) {
        throw new Error('No recording was captured. Hold the button and try again.');
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      let response: Response;
      try {
        response = await fetch(endpoint, {
          method: 'POST',
          headers,
          body: await buildAudioForm(audioUri),
          signal: controller.signal,
        });
      } catch {
        throw new Error('Could not reach the server. Check your connection and try again.');
      } finally {
        clearTimeout(timeout);
      }

      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(readErrorMessage(body) ?? 'Could not read that meal. Please try again.');
      }
      const draft = parseMealDraftResponse(body);
      if (!draft) {
        throw new Error('Got an unexpected answer from the server. Please try again.');
      }
      return draft;
    },
  };
}

export const mealParser: MealParser =
  env.supabaseUrl !== null && env.supabaseAnonKey !== null
    ? createSupabaseMealParser(env.supabaseUrl, env.supabaseAnonKey)
    : createMockMealParser();
