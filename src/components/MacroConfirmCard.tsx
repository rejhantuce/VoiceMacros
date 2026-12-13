import { Pressable, Text, TextInput, View } from 'react-native';

import { RecordingPlayback } from '@/components/RecordingPlayback';
import { MacroField } from '@/components/MacroField';
import type { MacroKey, MealDraft } from '@/types/macros';

interface MacroConfirmCardProps {
  draft: MealDraft;
  onChange: (draft: MealDraft) => void;
  onSave: () => void;
  onDiscard: () => void;
}

export function MacroConfirmCard({ draft, onChange, onSave, onDiscard }: MacroConfirmCardProps) {
  const setMacro = (key: MacroKey) => (value: number) =>
    onChange({ ...draft, macros: { ...draft.macros, [key]: value } });

  const canSave = draft.name.trim().length > 0;

  return (
    <View className="rounded-3xl border border-line bg-surface p-5">
      {draft.isSample ? (
        <View className="mb-4 rounded-2xl bg-accent-50 px-3 py-2">
          <Text className="text-xs font-sans-semibold text-accent-700">
            Sample meal. Your voice isn&apos;t processed yet: connect Supabase to log what you actually said.
          </Text>
          <RecordingPlayback audioUri={draft.audioUri ?? null} />
        </View>
      ) : null}
      <Text className="text-xs font-sans-semibold uppercase tracking-wide text-muted">
        {draft.isSample ? 'Sample transcript' : 'We heard'}
      </Text>
      <Text className="font-sans mt-1 text-base italic text-ink">“{draft.transcript}”</Text>
      {draft.isSample ? null : (
        <Text className="font-sans mt-1 text-xs text-muted">Heard something wrong? Discard and say it again.</Text>
      )}

      <Text className="mt-5 text-xs font-sans-semibold uppercase tracking-wide text-muted">Meal</Text>
      <TextInput
        accessibilityLabel="Meal name"
        className="mt-1 rounded-2xl bg-canvas px-3 py-3 text-base font-sans-semibold text-ink"
        value={draft.name}
        onChangeText={(name) => onChange({ ...draft, name })}
      />

      <View className="mt-4 gap-3">
        <View className="flex-row gap-3">
          <MacroField label="Protein" unit="g" value={draft.macros.protein} accentClassName="bg-protein" onChange={setMacro('protein')} />
          <MacroField label="Calories" unit="kcal" value={draft.macros.calories} accentClassName="bg-calories" onChange={setMacro('calories')} />
        </View>
        <View className="flex-row gap-3">
          <MacroField label="Carbs" unit="g" value={draft.macros.carbs} accentClassName="bg-carbs" onChange={setMacro('carbs')} />
          <MacroField label="Fat" unit="g" value={draft.macros.fat} accentClassName="bg-fat" onChange={setMacro('fat')} />
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={!canSave}
        onPress={onSave}
        className={`mt-6 items-center rounded-2xl py-4 ${canSave ? 'bg-brand-600 active:opacity-80' : 'bg-line'}`}
      >
        <Text className="text-base font-sans-bold text-surface">Save to today</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onDiscard} className="mt-2 items-center py-3 active:opacity-60">
        <Text className="text-sm font-sans-medium text-muted">Discard</Text>
      </Pressable>
    </View>
  );
}
