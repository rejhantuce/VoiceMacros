import '../../global.css';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AccountProvider } from '@/features/account/AccountProvider';
import { GoalSettingsProvider } from '@/features/goals/GoalSettingsProvider';
import { MealLogProvider } from '@/features/meals/MealLogProvider';
import { OnboardingProvider, useOnboarding } from '@/features/onboarding/OnboardingProvider';
import { StaplesProvider } from '@/features/staples/StaplesProvider';
import { appFontAssets } from '@/theme/fonts';
import { colors } from '@/theme/palette';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(appFontAssets);
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <OnboardingProvider>
        <AccountProvider>
          <GoalSettingsProvider>
            <MealLogProvider>
              <StaplesProvider>
                <StatusBar style="dark" />
                <RootStack />
              </StaplesProvider>
            </MealLogProvider>
          </GoalSettingsProvider>
        </AccountProvider>
      </OnboardingProvider>
    </SafeAreaProvider>
  );
}

function RootStack() {
  // Read synchronously from device storage, so returning users never see a flash of onboarding.
  const { isComplete } = useOnboarding();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
      <Stack.Protected guard={isComplete}>
        <Stack.Screen name="index" />
        <Stack.Screen name="confirm-meal" options={{ presentation: 'modal' }} />
        <Stack.Screen name="saved-meals" />
        <Stack.Screen name="favourites" />
        <Stack.Screen name="efficient-meals" />
        <Stack.Screen name="goals" />
      </Stack.Protected>
      <Stack.Protected guard={!isComplete}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      {/* Reachable before and after onboarding: sign in to restore an existing account. */}
      <Stack.Screen name="account" options={{ presentation: 'modal' }} />
      <Stack.Screen name="auth/callback" />
    </Stack>
  );
}
