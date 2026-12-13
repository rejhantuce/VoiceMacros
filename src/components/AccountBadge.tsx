import { Pressable, Text } from 'react-native';

import type { AccountUser } from '@/types/account';

interface AccountBadgeProps {
  user: AccountUser | null;
  onPress: () => void;
}

/** Header shortcut to the account screen: the user's initial when signed in, "Sign in" otherwise. */
export function AccountBadge({ user, onPress }: AccountBadgeProps) {
  if (!user) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign in or create an account"
        onPress={onPress}
        className="rounded-full bg-ink px-4 py-2 active:opacity-80"
      >
        <Text className="text-sm font-sans-semibold text-surface">Sign in</Text>
      </Pressable>
    );
  }
  const initial = (user.email?.[0] ?? '?').toUpperCase();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Your account"
      onPress={onPress}
      className="h-10 w-10 items-center justify-center rounded-full bg-ink active:opacity-80"
    >
      <Text className="text-base font-sans-bold text-surface">{initial}</Text>
    </Pressable>
  );
}
