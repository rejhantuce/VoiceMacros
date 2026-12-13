import { View } from 'react-native';

import { MacroChip } from '@/components/MacroChip';
import { MacroRing } from '@/components/MacroRing';
import { colors } from '@/theme/palette';
import type { DailyTargets, Macros } from '@/types/macros';

interface DailyRingsCardProps {
  totals: Macros;
  targets: DailyTargets;
}

export function DailyRingsCard({ totals, targets }: DailyRingsCardProps) {
  return (
    <View className="rounded-3xl border border-line bg-surface p-5">
      <View className="flex-row justify-around">
        <MacroRing label="Protein" value={totals.protein} target={targets.protein} unit="g" color={colors.protein} />
        <MacroRing label="Calories" value={totals.calories} target={targets.calories} unit="kcal" color={colors.calories} />
      </View>
      <View className="mt-5 flex-row justify-center gap-2">
        <MacroChip label="Carbs" grams={totals.carbs} dotClassName="bg-carbs" />
        <MacroChip label="Fat" grams={totals.fat} dotClassName="bg-fat" />
      </View>
    </View>
  );
}
