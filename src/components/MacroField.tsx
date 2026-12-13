import { Text, TextInput, View } from 'react-native';

import { toMacroValue } from '@/lib/macros';

interface MacroFieldProps {
  label: string;
  unit: string;
  value: number;
  accentClassName: string;
  onChange: (value: number) => void;
}

export function MacroField({ label, unit, value, accentClassName, onChange }: MacroFieldProps) {
  return (
    <View className="flex-1 rounded-2xl bg-canvas p-3">
      <View className="flex-row items-center">
        <View className={`mr-1.5 h-2 w-2 rounded-full ${accentClassName}`} />
        <Text className="text-xs font-sans-medium text-muted">{label}</Text>
      </View>
      <View className="mt-1 flex-row items-baseline">
        <TextInput
          accessibilityLabel={`${label} in ${unit}`}
          className="min-w-[48px] text-2xl font-sans-bold text-ink"
          keyboardType="number-pad"
          selectTextOnFocus
          value={String(value)}
          onChangeText={(text) => onChange(toMacroValue(text))}
          maxLength={5}
        />
        <Text className="font-sans ml-1 text-sm text-muted">{unit}</Text>
      </View>
    </View>
  );
}
