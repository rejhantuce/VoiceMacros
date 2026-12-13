import { Text, View } from 'react-native';

interface EmptyStateProps {
  title: string;
  body: string;
}

export function EmptyState({ title, body }: EmptyStateProps) {
  return (
    <View className="items-center rounded-2xl bg-surface px-5 py-8">
      <Text className="text-base font-sans-semibold text-ink">{title}</Text>
      <Text className="font-sans mt-1 text-center text-sm text-muted">{body}</Text>
    </View>
  );
}
