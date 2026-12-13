import { Text, View } from 'react-native';

import { MealRow } from '@/components/MealRow';
import type { MealEntry } from '@/types/macros';

interface MealHistoryListProps {
  meals: readonly MealEntry[];
  onLongPressMeal?: (meal: MealEntry) => void;
}

export function MealHistoryList({ meals, onLongPressMeal }: MealHistoryListProps) {
  return (
    <View>
      <Text className="mb-3 text-lg font-sans-bold text-ink">Today’s meals</Text>
      {meals.length === 0 ? (
        <View className="items-center rounded-2xl border border-dashed border-line bg-surface px-4 py-8">
          <Text className="font-sans text-center text-sm text-muted">Nothing logged yet. Hold the mic and say what you ate.</Text>
        </View>
      ) : (
        <View className="gap-2">
          {meals.map((meal) => (
            <MealRow key={meal.id} meal={meal} onLongPress={onLongPressMeal} />
          ))}
        </View>
      )}
    </View>
  );
}
