import '../../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { GoalSettingsProvider } from '@/features/goals/GoalSettingsProvider';
import { MealLogProvider } from '@/features/meals/MealLogProvider';
import { StaplesProvider } from '@/features/staples/StaplesProvider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GoalSettingsProvider>
        <MealLogProvider>
          <StaplesProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F5F6F8' } }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="confirm-meal" options={{ presentation: 'modal' }} />
              <Stack.Screen name="saved-meals" />
              <Stack.Screen name="favourites" />
              <Stack.Screen name="efficient-meals" />
              <Stack.Screen name="goals" />
            </Stack>
          </StaplesProvider>
        </MealLogProvider>
      </GoalSettingsProvider>
    </SafeAreaProvider>
  );
}
