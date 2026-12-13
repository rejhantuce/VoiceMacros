import { View } from 'react-native';

interface StepDotsProps {
  count: number;
  activeIndex: number;
}

export function StepDots({ count, activeIndex }: StepDotsProps) {
  return (
    <View className="flex-row items-center gap-1.5" accessibilityLabel={`Step ${activeIndex + 1} of ${count}`}>
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          className={`h-2 rounded-full ${index === activeIndex ? 'w-6 bg-ink' : 'w-2 bg-slate-300'}`}
        />
      ))}
    </View>
  );
}
