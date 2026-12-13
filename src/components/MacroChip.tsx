import { Text, View } from 'react-native';

interface MacroChipProps {
  label: string;
  grams: number;
  dotClassName: string;
}

export function MacroChip({ label, grams, dotClassName }: MacroChipProps) {
  return (
    <View className="flex-row items-center rounded-full bg-canvas px-3 py-1.5">
      <View className={`mr-2 h-2 w-2 rounded-full ${dotClassName}`} />
      <Text className="text-xs font-sans-medium text-ink">
        {label} {grams}g
      </Text>
    </View>
  );
}
