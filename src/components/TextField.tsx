import { Text, TextInput, View, type TextInputProps } from 'react-native';

interface TextFieldProps extends Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'placeholder' | 'secureTextEntry' | 'keyboardType' | 'autoComplete' | 'textContentType' | 'onSubmitEditing' | 'returnKeyType'
> {
  label: string;
}

export function TextField({ label, ...inputProps }: TextFieldProps) {
  return (
    <View>
      <Text className="mb-1.5 text-sm font-medium text-muted">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor="#94A3B8"
        className="h-14 rounded-2xl border border-slate-200 bg-surface px-4 text-base text-ink"
        {...inputProps}
      />
    </View>
  );
}
