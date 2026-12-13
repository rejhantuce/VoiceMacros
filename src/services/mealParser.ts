import { MOCK_PARSED_MEALS } from '@/data/mockData';
import { env } from '@/lib/env';
import type { MealDraft } from '@/types/macros';

/**
 * Turns a voice recording into a meal draft.
 * The real implementation calls a Supabase Edge Function (Whisper + LLM) so AI keys never touch the client.
 */
export interface MealParser {
  parseRecording(audioUri: string | null): Promise<MealDraft>;
}

const MOCK_LATENCY_MS = 900;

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
      return { ...draft, macros: { ...draft.macros } };
    },
  };
}

function createSupabaseMealParser(): MealParser {
  return {
    async parseRecording() {
      // Wired up in the Supabase step: upload audio, invoke the `parse-meal` Edge Function,
      // validate the structured JSON response into a MealDraft.
      throw new Error('Supabase meal parsing is not set up yet');
    },
  };
}

export const mealParser: MealParser = env.isMockMode
  ? createMockMealParser()
  : createSupabaseMealParser();
