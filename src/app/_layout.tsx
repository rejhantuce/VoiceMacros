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
      <AccountProvider>
        <GoalSettingsProvider>
          <MealLogProvider>
            <StaplesProvider>
              <StatusBar style="dark" />
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="confirm-meal" options={{ presentation: 'modal' }} />
                <Stack.Screen name="account" options={{ presentation: 'modal' }} />
                <Stack.Screen name="auth/callback" />
                <Stack.Screen name="saved-meals" />
                <Stack.Screen name="favourites" />
                <Stack.Screen name="efficient-meals" />
                <Stack.Screen name="goals" />
              </Stack>
            </StaplesProvider>
          </MealLogProvider>
        </GoalSettingsProvider>
      </AccountProvider>
    </SafeAreaProvider>
  );
}
