import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { RatingStars } from '@/components/RatingStars';
import { TextButton } from '@/components/TextButton';
import { requestAppRating } from '@/services/storeReview';

export default function OnboardingRateScreen() {
  const [busy, setBusy] = useState(false);

  const goToPaywall = () => router.push('/onboarding/paywall');

  const rate = async () => {
    setBusy(true);
    await requestAppRating();
    setBusy(false);
    goToPaywall();
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="flex-1 items-center justify-center px-8">
        <RatingStars />
        <Text className="mt-6 text-center text-3xl font-sans-bold leading-tight text-ink">Help VoiceMacros grow</Text>
        <Text className="font-sans mt-3 text-center text-base leading-6 text-muted">
          If voice logging sounds useful, a quick rating helps other people find VoiceMacros.
        </Text>
      </View>
      <View className="px-6 pb-4">
        <PrimaryButton label="Rate VoiceMacros" onPress={() => void rate()} loading={busy} />
        <TextButton label="Not now" onPress={goToPaywall} disabled={busy} />
      </View>
    </SafeAreaView>
  );
}
