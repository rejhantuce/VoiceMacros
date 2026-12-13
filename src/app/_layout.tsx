import '../../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MealLogProvider } from '@/features/meals/MealLogProvider';
import { OnboardingProvider, useOnboarding } from '@/features/onboarding/OnboardingProvider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <OnboardingProvider>
        <MealLogProvider>
          <StatusBar style="dark" />
          <RootStack />
        </MealLogProvider>
      </OnboardingProvider>
    </SafeAreaProvider>
  );
}

function RootStack() {
  const { isLoaded, isComplete } = useOnboarding();

  // Wait for the saved onboarding flag so returning users never see a flash of onboarding.
  if (!isLoaded) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F5F6F8' } }}>
      <Stack.Protected guard={isComplete}>
        <Stack.Screen name="index" />
        <Stack.Screen name="confirm-meal" options={{ presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={!isComplete}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}
