import '../../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MealLogProvider } from '@/features/meals/MealLogProvider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <MealLogProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F5F6F8' } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="confirm-meal" options={{ presentation: 'modal' }} />
        </Stack>
      </MealLogProvider>
    </SafeAreaProvider>
  );
}
