import type { Macros, MealDraft } from '@/types/macros';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toMacro(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.round(value)) : null;
}

/** Validates the `parse-meal` Edge Function's JSON into a MealDraft, or returns null. */
export function parseMealDraftResponse(body: unknown): MealDraft | null {
  if (!isRecord(body) || typeof body.transcript !== 'string' || typeof body.name !== 'string') {
    return null;
  }
  const raw = body.macros;
  if (!isRecord(raw)) {
    return null;
  }
  const calories = toMacro(raw.calories);
  const protein = toMacro(raw.protein);
  const carbs = toMacro(raw.carbs);
  const fat = toMacro(raw.fat);
  if (calories === null || protein === null || carbs === null || fat === null) {
    return null;
  }
  const macros: Macros = { calories, protein, carbs, fat };
  return { name: body.name, transcript: body.transcript, macros };
}

/** The user-facing `error` string from an Edge Function error body, if there is one. */
export function readErrorMessage(body: unknown): string | null {
  return isRecord(body) && typeof body.error === 'string' && body.error.trim() ? body.error : null;
}
