import { ActivityIndicator, Pressable, Text } from 'react-native';

import { colors } from '@/theme/palette';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
}

export function PrimaryButton({ label, onPress, loading = false, disabled = false, accessibilityHint }: PrimaryButtonProps) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      className={`h-14 items-center justify-center rounded-2xl bg-ink active:opacity-80 ${inactive ? 'opacity-60' : ''}`}
    >
      {loading ? <ActivityIndicator color={colors.surface} /> : <Text className="text-base font-sans-semibold text-surface">{label}</Text>}
    </Pressable>
  );
}
