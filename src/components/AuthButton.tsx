import { ActivityIndicator, Pressable, Text } from 'react-native';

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
  outline: 'border border-slate-300 bg-surface',
  dark: 'bg-black',
  danger: 'border border-red-200 bg-surface',
};

const labelClass: Record<AuthButtonVariant, string> = {
  primary: 'text-white',
  outline: 'text-ink',
  dark: 'text-white',
  danger: 'text-red-600',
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
        <ActivityIndicator color={variant === 'outline' || variant === 'danger' ? '#0F172A' : '#FFFFFF'} />
      ) : (
        <Text className={`text-base font-semibold ${labelClass[variant]}`}>{label}</Text>
      )}
    </Pressable>
  );
}
