import { Text, View } from 'react-native';

import { MacroField } from '@/components/MacroField';
import { caloriesFromMacros } from '@/lib/targets';
import type { DailyTargets, MacroKey } from '@/types/macros';

interface TargetsEditorProps {
  targets: DailyTargets;
  onChange: (targets: DailyTargets) => void;
}

/** Share of calories the macros may drift from the calorie target before we flag it. */
const MISMATCH_TOLERANCE = 0.05;

export function TargetsEditor({ targets, onChange }: TargetsEditorProps) {
  const setTarget = (key: MacroKey) => (value: number) => onChange({ ...targets, [key]: value });
  const macroCalories = caloriesFromMacros(targets);
  const mismatch =
    targets.calories > 0 && Math.abs(macroCalories - targets.calories) / targets.calories > MISMATCH_TOLERANCE;

  return (
    <View className="gap-3">
      <View className="flex-row gap-3">
        <MacroField label="Protein" unit="g" value={targets.protein} accentClassName="bg-protein" onChange={setTarget('protein')} />
        <MacroField label="Calories" unit="kcal" value={targets.calories} accentClassName="bg-calories" onChange={setTarget('calories')} />
      </View>
      <View className="flex-row gap-3">
        <MacroField label="Carbs" unit="g" value={targets.carbs} accentClassName="bg-carbs" onChange={setTarget('carbs')} />
        <MacroField label="Fat" unit="g" value={targets.fat} accentClassName="bg-fat" onChange={setTarget('fat')} />
      </View>
      {mismatch ? (
        <Text className="font-sans text-xs text-muted">
          Heads up: your protein, carbs and fat add up to {macroCalories} kcal, not {targets.calories} kcal.
        </Text>
      ) : null}
    </View>
  );
}
