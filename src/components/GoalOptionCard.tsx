import { Pressable, Text, View } from 'react-native';

interface GoalOptionCardProps {
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}

export function GoalOptionCard({ title, description, selected, onPress }: GoalOptionCardProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={`flex-row items-center rounded-2xl border-2 px-4 py-3 active:opacity-80 ${
        selected ? 'border-protein bg-surface' : 'border-transparent bg-surface'
      }`}
    >
      <View className="flex-1">
        <Text className="text-base font-sans-semibold text-ink">{title}</Text>
        <Text className="font-sans text-xs text-muted">{description}</Text>
      </View>
      <View
        className={`h-5 w-5 items-center justify-center rounded-full border-2 ${
          selected ? 'border-protein' : 'border-line'
        }`}
      >
        {selected ? <View className="h-2.5 w-2.5 rounded-full bg-protein" /> : null}
      </View>
    </Pressable>
  );
}
