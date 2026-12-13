import { Pressable, Text, View } from 'react-native';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
}

export function ScreenHeader({ title, subtitle, onBack }: ScreenHeaderProps) {
  return (
    <View className="mb-5 flex-row items-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={8}
        onPress={onBack}
        className="mr-3 h-11 w-11 items-center justify-center rounded-2xl bg-surface active:opacity-70"
      >
        <Text className="text-xl font-sans-bold text-ink">‹</Text>
      </Pressable>
      <View className="flex-1">
        <Text className="text-2xl font-sans-bold text-ink">{title}</Text>
        {subtitle ? <Text className="font-sans text-sm text-muted">{subtitle}</Text> : null}
      </View>
    </View>
  );
}
