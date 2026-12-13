import { Text, View } from 'react-native';

interface RatingStarsProps {
  size?: 'md' | 'lg';
}

/** Decorative row of five stars for the rating prompt. */
export function RatingStars({ size = 'lg' }: RatingStarsProps) {
  const textClass = size === 'lg' ? 'text-4xl' : 'text-2xl';
  return (
    <View className="flex-row gap-1" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: 5 }, (_, index) => (
        <Text key={index} className={`font-sans ${textClass} text-fat`}>
          ★
        </Text>
      ))}
    </View>
  );
}
