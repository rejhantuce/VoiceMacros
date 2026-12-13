import { router } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/AuthButton';
import { EmailAuthForm } from '@/components/EmailAuthForm';
import { useAccount } from '@/features/account/AccountProvider';
import { useAuthAction } from '@/features/account/useAuthAction';
import { env } from '@/lib/env';

const METHOD_LABEL = { google: 'Google', apple: 'Apple', email: 'email', mock: 'demo' } as const;

export default function AccountScreen() {
  const account = useAccount();
  const { busy, error, notice, run } = useAuthAction();
  const anyBusy = busy !== null;

  const confirmDelete = () => {
    Alert.alert(
      'Delete account?',
      'This permanently deletes your account and every meal, staple and setting saved to it.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void run('delete', account.deleteAccount) },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerClassName="px-5 pb-10 pt-4" keyboardShouldPersistTaps="handled">
          <View className="mb-6 flex-row items-center justify-between">
            <Text className="text-2xl font-sans-bold text-ink">Account</Text>
            <Pressable accessibilityRole="button" onPress={() => router.back()} className="px-2 py-1">
              <Text className="text-base font-sans-semibold text-muted">Done</Text>
            </Pressable>
          </View>

          {account.status === 'signed-in' && account.user ? (
            <View className="gap-3">
              <View className="mb-2 rounded-3xl bg-surface p-5">
                <Text className="font-sans text-sm text-muted">Signed in with {METHOD_LABEL[account.user.method]}</Text>
                <Text className="mt-1 text-lg font-sans-semibold text-ink" numberOfLines={1}>
                  {account.user.email ?? 'Your account'}
                </Text>
                <Text className="font-sans mt-3 text-sm text-muted">
                  Your meals, staples and goals are saved to your account. Reinstall the app or switch phones and
                  sign in again to get everything back.
                </Text>
              </View>
              <AuthButton
                label="Sign out"
                variant="outline"
                loading={busy === 'sign-out'}
                disabled={anyBusy}
                onPress={() => void run('sign-out', account.signOut)}
              />
              <AuthButton
                label="Delete account"
                variant="danger"
                loading={busy === 'delete'}
                disabled={anyBusy}
                onPress={confirmDelete}
              />
            </View>
          ) : (
            <View className="gap-3">
              <Text className="font-sans mb-3 text-base text-muted">
                Create a free account to back up your log. If you delete the app, just sign in again and everything
                comes back.
              </Text>
              {Platform.OS === 'ios' ? (
                <AuthButton
                  label="Continue with Apple"
                  variant="dark"
                  loading={busy === 'apple'}
                  disabled={anyBusy}
                  onPress={() => void run('apple', async () => void (await account.signInWithProvider('apple')))}
                />
              ) : null}
              <AuthButton
                label="Continue with Google"
                variant="outline"
                loading={busy === 'google'}
                disabled={anyBusy}
                onPress={() => void run('google', async () => void (await account.signInWithProvider('google')))}
              />

              <View className="my-3 flex-row items-center">
                <View className="h-px flex-1 bg-line" />
                <Text className="mx-3 text-xs font-sans-medium text-muted">OR WITH EMAIL</Text>
                <View className="h-px flex-1 bg-line" />
              </View>

              <EmailAuthForm
                loading={busy === 'email'}
                disabled={anyBusy}
                onSubmit={(mode, email, password) =>
                  void run('email', async () => {
                    if (mode === 'sign-in') {
                      await account.signInWithEmail(email, password);
                      return;
                    }
                    const result = await account.signUpWithEmail(email, password);
                    if (result.kind === 'confirm-email') {
                      return 'Check your inbox to confirm your email, then sign in here.';
                    }
                  })
                }
              />
            </View>
          )}

          {account.status === 'loading' ? (
            <Text className="font-sans mt-4 text-center text-sm text-muted">Syncing your data…</Text>
          ) : null}
          {error ? <Text className="mt-4 text-center text-sm font-sans-medium text-accent-700">{error}</Text> : null}
          {notice ? <Text className="mt-4 text-center text-sm font-sans-medium text-ink">{notice}</Text> : null}
          {env.isMockMode ? (
            <Text className="font-sans mt-6 text-center text-xs text-muted">
              Demo mode: sign-in is simulated and data stays on this device until Supabase is connected.
            </Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
