import { Pressable, View } from 'react-native';

interface MenuButtonProps {
  onPress: () => void;
}

/** Top-left hamburger button that opens the side menu. */
export function MenuButton({ onPress }: MenuButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      hitSlop={8}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-2xl bg-surface active:opacity-70"
    >
      <View className="w-5 gap-1">
        <View className="h-0.5 w-5 rounded-full bg-ink" />
        <View className="h-0.5 w-5 rounded-full bg-ink" />
        <View className="h-0.5 w-3.5 rounded-full bg-ink" />
      </View>
    </Pressable>
  );
}
