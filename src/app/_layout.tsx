import '../../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AccountProvider } from '@/features/account/AccountProvider';
import { MealLogProvider } from '@/features/meals/MealLogProvider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AccountProvider>
        <MealLogProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F5F6F8' } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="confirm-meal" options={{ presentation: 'modal' }} />
            <Stack.Screen name="account" options={{ presentation: 'modal' }} />
            <Stack.Screen name="auth/callback" />
          </Stack>
        </MealLogProvider>
      </AccountProvider>
    </SafeAreaProvider>
  );
}
