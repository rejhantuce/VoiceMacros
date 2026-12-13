import { Text, View } from 'react-native';

import { MacroRing } from '@/components/MacroRing';
import { colors } from '@/theme/palette';

// Ring stroke colors (SVG needs raw values). Keep in sync with `protein` / `calories` in tailwind.config.js.
const PROTEIN_COLOR = colors.protein;
const CALORIES_COLOR = colors.calories;

interface ValueSlideArtProps {
  slideKey: string;
}

/** Small, data-free previews of the app for each onboarding value slide. */
export function ValueSlideArt({ slideKey }: ValueSlideArtProps) {
  if (slideKey === 'speak') {
    return (
      <View className="items-center">
        <View className="mb-6 max-w-[260px] rounded-3xl rounded-bl-md bg-surface px-5 py-4">
          <Text className="font-sans text-base italic text-ink">“Two eggs, a slice of toast and a flat white”</Text>
        </View>
        <View className="h-24 w-24 items-center justify-center rounded-full bg-protein/20">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-protein">
            <View className="h-6 w-3.5 rounded-full bg-surface" />
          </View>
        </View>
      </View>
    );
  }

  if (slideKey === 'confirm') {
    const rows = [
      { label: 'Calories', value: '410 kcal', accent: 'bg-calories' },
      { label: 'Protein', value: '24 g', accent: 'bg-protein' },
      { label: 'Carbs', value: '31 g', accent: 'bg-carbs' },
      { label: 'Fat', value: '20 g', accent: 'bg-fat' },
    ];
    return (
      <View className="w-full max-w-[300px] rounded-3xl bg-surface p-5">
        <Text className="text-xs font-sans-semibold uppercase tracking-wide text-muted">Meal</Text>
        <Text className="mt-1 text-lg font-sans-semibold text-ink">Eggs on toast + flat white</Text>
        <View className="mt-4 gap-2">
          {rows.map((row) => (
            <View key={row.label} className="flex-row items-center justify-between rounded-2xl bg-canvas px-3 py-2.5">
              <View className="flex-row items-center gap-2">
                <View className={`h-2.5 w-2.5 rounded-full ${row.accent}`} />
                <Text className="font-sans text-sm text-muted">{row.label}</Text>
              </View>
              <Text className="text-sm font-sans-semibold text-ink">{row.value}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View className="w-full max-w-[320px] flex-row justify-around rounded-3xl bg-surface px-3 py-6">
      <MacroRing label="Protein" value={118} target={160} unit="g" color={PROTEIN_COLOR} size={120} strokeWidth={11} />
      <MacroRing label="Calories" value={1540} target={2200} unit="kcal" color={CALORIES_COLOR} size={120} strokeWidth={11} />
    </View>
  );
}
