// Supabase Edge Function (Deno): voice recording -> transcript -> structured meal macros.
// AI keys live ONLY here, as Edge Function secrets. The app never sees them.
//
// Secrets (set with `npx supabase secrets set NAME=value`):
//   OPENAI_API_KEY    required
//   TRANSCRIBE_MODEL  optional, default "gpt-transcribe"
//   PARSE_MODEL       optional, default "gpt-6-luna"
//
// Request: multipart/form-data with `audio` (the recording). For testing without a phone you can
// send a `text` field instead and transcription is skipped.
// Response 200: { transcript, name, macros: { calories, protein, carbs, fat } }  (integers)
// Response 4xx/5xx: { error, transcript? }  (`error` is safe to show to the user)

const OPENAI_URL = 'https://api.openai.com/v1';
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface ParsedMeal {
  understood: boolean;
  name: string;
  items: { food: string; amount: string; calories: number; protein: number; carbs: number; fat: number }[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

class UserFacingError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly transcript?: string,
  ) {
    super(message);
  }
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function requireSecret(name: string): string {
  const value = Deno.env.get(name)?.trim();
  if (!value) {
    throw new Error(`Missing Edge Function secret ${name}`);
  }
  return value;
}

async function transcribe(audio: File, apiKey: string): Promise<string> {
  const form = new FormData();
  form.append('file', audio, audio.name || 'meal.m4a');
  form.append('model', Deno.env.get('TRANSCRIBE_MODEL')?.trim() || 'gpt-transcribe');
  form.append('response_format', 'json');
  // Context, not instructions: helps the model spell foods, brands and portions correctly.
  form.append(
    'prompt',
    'Someone describing a meal they just ate for a nutrition log: foods, brands, portion sizes, grams, cups, scoops, slices, eggs, chicken breast, Greek yogurt, oats, whey protein.',
  );

  const res = await fetch(`${OPENAI_URL}/audio/transcriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });
  if (!res.ok) {
    console.error('transcription failed', res.status, await res.text());
    throw new Error('Transcription failed');
  }
  const body = (await res.json()) as { text?: unknown };
  return typeof body.text === 'string' ? body.text.trim() : '';
}

const MEAL_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['understood', 'name', 'items', 'calories', 'protein', 'carbs', 'fat'],
  properties: {
    understood: {
      type: 'boolean',
      description: 'false if the text does not describe food or drink that was eaten',
    },
    name: { type: 'string', description: 'Short meal name, max 6 words, same language as the text' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['food', 'amount', 'calories', 'protein', 'carbs', 'fat'],
        properties: {
          food: { type: 'string' },
          amount: { type: 'string', description: 'Portion as said, or your typical-portion assumption' },
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
        },
      },
    },
    calories: { type: 'number', description: 'Total kcal, the sum of items' },
    protein: { type: 'number', description: 'Total grams, the sum of items' },
    carbs: { type: 'number', description: 'Total grams, the sum of items' },
    fat: { type: 'number', description: 'Total grams, the sum of items' },
  },
} as const;

const SYSTEM_PROMPT = `You estimate nutrition for a macro tracking app.
The user text is a speech transcript of what someone ate. Split it into food items, use the quantities they said,
and assume a typical single portion when no quantity is given. Use standard nutrition database values
(USDA style) for cooked/prepared food as described. Then give totals that equal the sum of the items.
If the text is not about food or drink that was eaten, set understood to false and use empty items and zeros.`;

async function estimateMacros(transcript: string, apiKey: string): Promise<ParsedMeal> {
  const res = await fetch(`${OPENAI_URL}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: Deno.env.get('PARSE_MODEL')?.trim() || 'gpt-6-luna',
      reasoning_effort: 'low',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: transcript },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'meal', strict: true, schema: MEAL_SCHEMA },
      },
    }),
  });
  if (!res.ok) {
    console.error('macro estimate failed', res.status, await res.text());
    throw new Error('Macro estimate failed');
  }
  const body = (await res.json()) as { choices?: { message?: { content?: string | null } }[] };
  const content = body.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Macro estimate returned no content');
  }
  return JSON.parse(content) as ParsedMeal;
}

function toGrams(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const apiKey = requireSecret('OPENAI_API_KEY');
    const form = await req.formData();
    const audio = form.get('audio');
    const text = form.get('text');

    let transcript: string;
    if (typeof text === 'string' && text.trim()) {
      transcript = text.trim();
    } else if (audio instanceof File) {
      if (audio.size === 0) {
        throw new UserFacingError("The recording was empty. Hold the button while you talk.", 400);
      }
      if (audio.size > MAX_AUDIO_BYTES) {
        throw new UserFacingError('That recording is too long. Keep it under 15 seconds.', 413);
      }
      transcript = await transcribe(audio, apiKey);
    } else {
      throw new UserFacingError('No recording received.', 400);
    }

    if (!transcript) {
      throw new UserFacingError("I didn't catch anything. Try again a bit closer to the mic.", 422);
    }

    const meal = await estimateMacros(transcript, apiKey);
    if (!meal.understood) {
      throw new UserFacingError(`That didn't sound like a meal. I heard: "${transcript}"`, 422, transcript);
    }

    return json({
      transcript,
      name: meal.name.trim() || transcript.slice(0, 40),
      macros: {
        calories: toGrams(meal.calories),
        protein: toGrams(meal.protein),
        carbs: toGrams(meal.carbs),
        fat: toGrams(meal.fat),
      },
    });
  } catch (error) {
    if (error instanceof UserFacingError) {
      return json({ error: error.message, transcript: error.transcript }, error.status);
    }
    console.error(error);
    return json({ error: 'Something went wrong reading that meal. Please try again.' }, 500);
  }
});
