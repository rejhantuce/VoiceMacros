import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MacroConfirmCard } from '@/components/MacroConfirmCard';
import { useMealLog } from '@/features/meals/MealLogProvider';
import type { MealDraft } from '@/types/macros';

export default function ConfirmMealScreen() {
  const { pendingDraft, setPendingDraft, addMeal } = useMealLog();
  const [draft, setDraft] = useState<MealDraft | null>(pendingDraft);

  const close = () => {
    setPendingDraft(null);
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerClassName="px-5 pb-8 pt-4" keyboardShouldPersistTaps="handled">
          <Text className="mb-1 text-2xl font-sans-bold text-ink">Check your macros</Text>
          <Text className="font-sans mb-5 text-sm text-muted">Tap any number to fix it before saving.</Text>
          {draft ? (
            <MacroConfirmCard
              draft={draft}
              onChange={setDraft}
              onSave={() => {
                addMeal({ ...draft, name: draft.name.trim() }, 'voice');
                close();
              }}
              onDiscard={close}
            />
          ) : (
            <View className="rounded-3xl bg-surface p-5">
              <Text className="font-sans text-sm text-muted">No meal to confirm. Go back and hold the mic to log one.</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
