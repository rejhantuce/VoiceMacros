import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { SavedMealRow } from '@/components/SavedMealRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useGoBack } from '@/features/menu/useGoBack';
import { useStaples } from '@/features/staples/StaplesProvider';
import { useRelog } from '@/features/staples/useRelog';

export default function FavouritesScreen() {
  const goBack = useGoBack();
  const { favourites, toggleFavourite } = useStaples();
  const { relog, lastLoggedKey } = useRelog();

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScrollView contentContainerClassName="px-5 pb-8 pt-4">
        <ScreenHeader title="Favourite meals" subtitle="Your starred meals, one tap away" onBack={goBack} />
        {favourites.length === 0 ? (
          <EmptyState title="No favourites yet" body="Tap the star next to a saved meal to add it here." />
        ) : (
          <View className="gap-2">
            {favourites.map((staple) => (
              <SavedMealRow
                key={staple.id}
                name={staple.name}
                macros={staple.macros}
                justLogged={lastLoggedKey === staple.id}
                onLog={() => relog({ key: staple.id, name: staple.name, macros: staple.macros })}
                isFavourite
                onToggleFavourite={() => toggleFavourite(staple.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
