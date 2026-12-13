import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors } from '@/theme/palette';

interface TextFieldProps extends Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'placeholder' | 'secureTextEntry' | 'keyboardType' | 'autoComplete' | 'textContentType' | 'onSubmitEditing' | 'returnKeyType'
> {
  label: string;
}

export function TextField({ label, ...inputProps }: TextFieldProps) {
  return (
    <View>
      <Text className="mb-1.5 text-sm font-sans-medium text-muted">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor={colors.muted}
        className="font-sans h-14 rounded-2xl border border-line bg-surface px-4 text-base text-ink"
        {...inputProps}
      />
    </View>
  );
}
