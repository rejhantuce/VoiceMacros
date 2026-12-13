import { ActivityIndicator, Pressable, Text } from 'react-native';

import { colors } from '@/theme/palette';

type AuthButtonVariant = 'primary' | 'outline' | 'dark' | 'danger';

interface AuthButtonProps {
  label: string;
  onPress: () => void;
  variant?: AuthButtonVariant;
  loading?: boolean;
  disabled?: boolean;
}

const containerClass: Record<AuthButtonVariant, string> = {
  primary: 'bg-ink',
  outline: 'border border-line bg-surface',
  dark: 'bg-black',
  danger: 'border border-accent-200 bg-surface',
};

const labelClass: Record<AuthButtonVariant, string> = {
  primary: 'text-surface',
  outline: 'text-ink',
  dark: 'text-surface',
  danger: 'text-accent-700',
};

export function AuthButton({ label, onPress, variant = 'primary', loading = false, disabled = false }: AuthButtonProps) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      className={`h-14 flex-row items-center justify-center rounded-2xl px-4 active:opacity-80 ${containerClass[variant]} ${inactive ? 'opacity-60' : ''}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'danger' ? colors.ink : colors.surface} />
      ) : (
        <Text className={`text-base font-sans-semibold ${labelClass[variant]}`}>{label}</Text>
      )}
    </Pressable>
  );
}
