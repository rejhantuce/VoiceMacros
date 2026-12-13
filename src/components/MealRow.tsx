import { Pressable, Text, View } from 'react-native';

import { formatTime } from '@/lib/macros';
import type { MealEntry } from '@/types/macros';

interface MealRowProps {
  meal: MealEntry;
  onLongPress?: (meal: MealEntry) => void;
}

export function MealRow({ meal, onLongPress }: MealRowProps) {
  return (
    <Pressable
      onLongPress={onLongPress ? () => onLongPress(meal) : undefined}
      className="flex-row items-center justify-between rounded-2xl bg-surface px-4 py-3 active:opacity-70"
    >
      <View className="mr-3 flex-1">
        <Text className="text-base font-semibold text-ink" numberOfLines={1}>
          {meal.name}
        </Text>
        <Text className="mt-0.5 text-xs text-muted">
          {formatTime(meal.loggedAt)} · C {meal.macros.carbs}g · F {meal.macros.fat}g
        </Text>
      </View>
      <View className="items-end">
        <Text className="text-base font-bold text-protein">{meal.macros.protein}g</Text>
        <Text className="text-xs text-muted">{meal.macros.calories} kcal</Text>
      </View>
    </Pressable>
  );
}
