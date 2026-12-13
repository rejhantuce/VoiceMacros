import { Pressable, Text } from 'react-native';

interface TextButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function TextButton({ label, onPress, disabled = false }: TextButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      className="items-center py-3 active:opacity-60"
    >
      <Text className="text-sm font-sans-semibold text-muted">{label}</Text>
    </Pressable>
  );
}
