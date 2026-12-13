import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { SavedMealRow } from '@/components/SavedMealRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useGoBack } from '@/features/menu/useGoBack';
import { useStaples } from '@/features/staples/StaplesProvider';
import { useRelog } from '@/features/staples/useRelog';
import type { SavedMeal } from '@/types/staples';

export default function SavedMealsScreen() {
  const goBack = useGoBack();
  const { staples, toggleFavourite, removeStaple } = useStaples();
  const { relog, lastLoggedKey } = useRelog();

  const confirmRemove = (staple: SavedMeal) => {
    Alert.alert('Remove saved meal?', staple.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeStaple(staple.id) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScrollView contentContainerClassName="px-5 pb-8 pt-4">
        <ScreenHeader title="Saved meals" subtitle="Tap + Log to add one to today" onBack={goBack} />
        {staples.length === 0 ? (
          <EmptyState
            title="No saved meals yet"
            body="On the Today screen, long-press a meal and choose Save as staple."
          />
        ) : (
          <View className="gap-2">
            {staples.map((staple) => (
              <SavedMealRow
                key={staple.id}
                name={staple.name}
                macros={staple.macros}
                justLogged={lastLoggedKey === staple.id}
                onLog={() => relog({ key: staple.id, name: staple.name, macros: staple.macros })}
                isFavourite={staple.isFavourite}
                onToggleFavourite={() => toggleFavourite(staple.id)}
                onLongPress={() => confirmRemove(staple)}
              />
            ))}
            <Text className="font-sans mt-2 text-center text-xs text-muted">Long-press a meal to remove it.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
