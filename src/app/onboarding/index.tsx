import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { StepDots } from '@/components/StepDots';
import { TextButton } from '@/components/TextButton';
import { ValueSlideArt } from '@/components/ValueSlideArt';
import { VALUE_SLIDES } from '@/features/onboarding/valueSlides';

export default function OnboardingValueScreen() {
  const [index, setIndex] = useState(0);
  const slide = VALUE_SLIDES[index] ?? VALUE_SLIDES[0];
  const isLast = index >= VALUE_SLIDES.length - 1;

  if (!slide) {
    return null;
  }

  const next = () => {
    if (isLast) {
      router.push('/onboarding/rate');
    } else {
      setIndex(index + 1);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="flex-row items-center justify-between px-6 pt-2">
        <StepDots count={VALUE_SLIDES.length} activeIndex={index} />
        {!isLast ? <TextButton label="Skip" onPress={() => router.push('/onboarding/rate')} /> : <View className="h-11" />}
      </View>

      <View className="flex-1 items-center justify-center px-6">
        <ValueSlideArt slideKey={slide.key} />
      </View>

      <View className="px-6 pb-4">
        <Text className="text-sm font-sans-semibold uppercase tracking-wide text-protein">{slide.eyebrow}</Text>
        <Text className="mt-2 text-3xl font-sans-bold leading-tight text-ink">{slide.title}</Text>
        <Text className="font-sans mt-3 text-base leading-6 text-muted">{slide.body}</Text>
        <View className="mt-8">
          <PrimaryButton label={isLast ? 'Get started' : 'Continue'} onPress={next} />
        </View>
      </View>
    </SafeAreaView>
  );
}
