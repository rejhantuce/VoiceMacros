import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AuthButton } from '@/components/AuthButton';
import { TextField } from '@/components/TextField';

export type EmailAuthMode = 'sign-up' | 'sign-in';

interface EmailAuthFormProps {
  loading: boolean;
  disabled: boolean;
  onSubmit: (mode: EmailAuthMode, email: string, password: string) => void;
}

const MIN_PASSWORD_LENGTH = 8;

export function EmailAuthForm({ loading, disabled, onSubmit }: EmailAuthFormProps) {
  const [mode, setMode] = useState<EmailAuthMode>('sign-up');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isSignUp = mode === 'sign-up';
  const canSubmit = /\S+@\S+\.\S+/.test(email.trim()) && password.length >= (isSignUp ? MIN_PASSWORD_LENGTH : 1);
  const submit = () => {
    if (canSubmit) {
      onSubmit(mode, email, password);
    }
  };

  return (
    <View className="gap-3">
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <TextField
        label={isSignUp ? `Password (${MIN_PASSWORD_LENGTH}+ characters)` : 'Password'}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        textContentType={isSignUp ? 'newPassword' : 'password'}
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <AuthButton
        label={isSignUp ? 'Create account' : 'Sign in'}
        onPress={submit}
        loading={loading}
        disabled={disabled || !canSubmit}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => setMode(isSignUp ? 'sign-in' : 'sign-up')}
        className="items-center py-2"
      >
        <Text className="font-sans text-sm text-muted">
          {isSignUp ? 'Already have an account? ' : 'New here? '}
          <Text className="font-sans-semibold text-ink">{isSignUp ? 'Sign in' : 'Create one'}</Text>
        </Text>
      </Pressable>
    </View>
  );
}
