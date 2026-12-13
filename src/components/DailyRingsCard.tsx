import { View } from 'react-native';

import { MacroChip } from '@/components/MacroChip';
import { MacroRing } from '@/components/MacroRing';
import type { DailyTargets, Macros } from '@/types/macros';

const PROTEIN_COLOR = '#6D5EF5';
const CALORIES_COLOR = '#F97316';

interface DailyRingsCardProps {
  totals: Macros;
  targets: DailyTargets;
}

export function DailyRingsCard({ totals, targets }: DailyRingsCardProps) {
  return (
    <View className="rounded-3xl bg-surface p-5 shadow-sm">
      <View className="flex-row justify-around">
        <MacroRing label="Protein" value={totals.protein} target={targets.protein} unit="g" color={PROTEIN_COLOR} />
        <MacroRing label="Calories" value={totals.calories} target={targets.calories} unit="kcal" color={CALORIES_COLOR} />
      </View>
      <View className="mt-5 flex-row justify-center gap-2">
        <MacroChip label="Carbs" grams={totals.carbs} dotClassName="bg-carbs" />
        <MacroChip label="Fat" grams={totals.fat} dotClassName="bg-fat" />
      </View>
    </View>
  );
}
