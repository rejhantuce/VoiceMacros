import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors } from '@/theme/palette';

interface MacroRingProps {
  label: string;
  value: number;
  target: number;
  unit: string;
  color: string;
  size?: number;
  strokeWidth?: number;
}

export function MacroRing({ label, value, target, unit, color, size = 140, strokeWidth = 12 }: MacroRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = target > 0 ? Math.min(value / target, 1) : 0;
  const remaining = Math.max(target - value, 0);

  return (
    <View className="items-center">
      <View style={{ width: size, height: size }} className="items-center justify-center">
        <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.track} strokeWidth={strokeWidth} fill="none" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - progress)}
          />
        </Svg>
        <Text className="text-3xl font-sans-bold text-ink">{value}</Text>
        <Text className="font-sans text-xs text-muted">
          / {target} {unit}
        </Text>
      </View>
      <Text className="mt-2 text-sm font-sans-semibold text-ink">{label}</Text>
      <Text className="font-sans text-xs text-muted">
        {remaining} {unit} left
      </Text>
    </View>
  );
}
