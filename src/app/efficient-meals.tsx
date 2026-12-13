import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { SavedMealRow } from '@/components/SavedMealRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useGoBack } from '@/features/menu/useGoBack';
import { useEfficientMeals } from '@/features/staples/useEfficientMeals';
import { useRelog } from '@/features/staples/useRelog';
import { formatProteinDensity } from '@/lib/efficiency';

export default function EfficientMealsScreen() {
  const goBack = useGoBack();
  const meals = useEfficientMeals();
  const { relog, lastLoggedKey } = useRelog();

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScrollView contentContainerClassName="px-5 pb-8 pt-4">
        <ScreenHeader title="Most efficient meals" subtitle="Most protein for the fewest calories" onBack={goBack} />
        {meals.length === 0 ? (
          <EmptyState title="Nothing to rank yet" body="Log or save a few meals and they’ll be ranked here." />
        ) : (
          <View className="gap-2">
            {meals.map((meal, index) => (
              <SavedMealRow
                key={meal.key}
                rank={index + 1}
                name={meal.name}
                macros={meal.macros}
                detail={formatProteinDensity(meal.macros)}
                justLogged={lastLoggedKey === meal.key}
                onLog={() => relog(meal)}
              />
            ))}
            <Text className="font-sans mt-2 text-center text-xs text-muted">
              Ranked from your saved and logged meals, using the macros you confirmed.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
