import { Pressable, Text, View } from 'react-native';

interface SideMenuItemProps {
  label: string;
  description: string;
  glyph: string;
  active: boolean;
  onPress: () => void;
}

export function SideMenuItem({ label, description, glyph, active, onPress }: SideMenuItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className={`flex-row items-center rounded-2xl px-3 py-3 active:opacity-70 ${active ? 'bg-canvas' : ''}`}
    >
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-canvas">
        <Text className="text-lg text-protein">{glyph}</Text>
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-ink">{label}</Text>
        <Text className="text-xs text-muted">{description}</Text>
      </View>
    </Pressable>
  );
}
