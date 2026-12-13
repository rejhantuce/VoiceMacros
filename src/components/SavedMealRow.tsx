import { Pressable, Text, View } from 'react-native';

import type { Macros } from '@/types/macros';

interface SavedMealRowProps {
  name: string;
  macros: Macros;
  /** Extra line under the macros, e.g. protein density. */
  detail?: string;
  /** Rank badge for ordered lists. */
  rank?: number;
  justLogged: boolean;
  onLog: () => void;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
  onLongPress?: () => void;
}

export function SavedMealRow({
  name,
  macros,
  detail,
  rank,
  justLogged,
  onLog,
  isFavourite,
  onToggleFavourite,
  onLongPress,
}: SavedMealRowProps) {
  return (
    <View className="flex-row items-center rounded-2xl bg-surface px-4 py-3">
      {rank !== undefined ? (
        <View className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-canvas">
          <Text className="text-sm font-sans-bold text-ink">{rank}</Text>
        </View>
      ) : null}
      <Pressable onLongPress={onLongPress} className="mr-3 flex-1 active:opacity-70">
        <Text className="text-base font-sans-semibold text-ink" numberOfLines={1}>
          {name}
        </Text>
        <Text className="font-sans mt-0.5 text-xs text-muted">
          <Text className="font-sans-semibold text-protein">P {macros.protein}g</Text> · {macros.calories} kcal · C{' '}
          {macros.carbs}g · F {macros.fat}g
        </Text>
        {detail ? <Text className="mt-0.5 text-xs font-sans-medium text-ink">{detail}</Text> : null}
      </Pressable>
      {onToggleFavourite ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFavourite ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
          hitSlop={8}
          onPress={onToggleFavourite}
          className="mr-2 h-9 w-9 items-center justify-center active:opacity-60"
        >
          <Text className={`font-sans text-xl ${isFavourite ? 'text-calories' : 'text-muted'}`}>{isFavourite ? '★' : '☆'}</Text>
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Log ${name} to today`}
        onPress={onLog}
        disabled={justLogged}
        className={`min-w-[72px] items-center rounded-xl px-3 py-2 active:opacity-80 ${justLogged ? 'bg-canvas' : 'bg-protein'}`}
      >
        <Text className={`text-sm font-sans-bold ${justLogged ? 'text-protein' : 'text-surface'}`}>
          {justLogged ? 'Logged ✓' : '+ Log'}
        </Text>
      </Pressable>
    </View>
  );
}
