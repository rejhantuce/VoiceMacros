import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GoalOptionCard } from '@/components/GoalOptionCard';
import { MacroField } from '@/components/MacroField';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TargetsEditor } from '@/components/TargetsEditor';
import { useGoalSettings } from '@/features/goals/GoalSettingsProvider';
import { useGoBack } from '@/features/menu/useGoBack';
import { GOAL_OPTIONS, MAX_WEIGHT_KG, MIN_WEIGHT_KG, suggestTargets } from '@/lib/targets';
import type { GoalSettings, GoalType } from '@/types/goals';

export default function GoalsScreen() {
  const goBack = useGoBack();
  const { settings, updateSettings } = useGoalSettings();
  const [form, setForm] = useState<GoalSettings>(settings);

  const weightValid = form.weightKg >= MIN_WEIGHT_KG && form.weightKg <= MAX_WEIGHT_KG;
  const canSave = weightValid && form.targets.calories > 0 && form.targets.protein > 0;

  // Changing goal or weight refills the targets with a visible suggestion the user can still edit.
  const selectGoal = (goal: GoalType) =>
    setForm((current) => ({
      ...current,
      goal,
      targets: weightValid ? suggestTargets(goal, current.weightKg) : current.targets,
    }));

  const setWeight = (weightKg: number) =>
    setForm((current) => ({
      ...current,
      weightKg,
      targets:
        weightKg >= MIN_WEIGHT_KG && weightKg <= MAX_WEIGHT_KG ? suggestTargets(current.goal, weightKg) : current.targets,
    }));

  const save = () => {
    updateSettings(form);
    goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerClassName="px-5 pb-8 pt-4" keyboardShouldPersistTaps="handled">
          <ScreenHeader title="Goals & targets" subtitle="What are you training for?" onBack={goBack} />

          <Text className="mb-2 text-xs font-sans-semibold uppercase tracking-wide text-muted">Your goal</Text>
          <View accessibilityRole="radiogroup" className="gap-2">
            {GOAL_OPTIONS.map((option) => (
              <GoalOptionCard
                key={option.goal}
                title={option.title}
                description={option.description}
                selected={form.goal === option.goal}
                onPress={() => selectGoal(option.goal)}
              />
            ))}
          </View>

          <Text className="mb-2 mt-6 text-xs font-sans-semibold uppercase tracking-wide text-muted">Body weight</Text>
          <View className="flex-row rounded-3xl bg-surface p-3">
            <MacroField label="Weight" unit="kg" value={form.weightKg} accentClassName="bg-ink" onChange={setWeight} />
          </View>
          {!weightValid ? (
            <Text className="font-sans mt-1 text-xs text-calories">
              Enter a weight between {MIN_WEIGHT_KG} and {MAX_WEIGHT_KG} kg.
            </Text>
          ) : null}

          <View className="mb-2 mt-6 flex-row items-end justify-between">
            <Text className="text-xs font-sans-semibold uppercase tracking-wide text-muted">Daily targets</Text>
            <Pressable
              accessibilityRole="button"
              disabled={!weightValid}
              onPress={() => setForm((current) => ({ ...current, targets: suggestTargets(current.goal, current.weightKg) }))}
              className="active:opacity-60"
            >
              <Text className={`text-xs font-sans-semibold ${weightValid ? 'text-protein' : 'text-muted'}`}>
                Reset to suggested
              </Text>
            </Pressable>
          </View>
          <View className="rounded-3xl bg-surface p-3">
            <TargetsEditor targets={form.targets} onChange={(targets) => setForm((current) => ({ ...current, targets }))} />
          </View>
          <Text className="font-sans mt-2 text-xs text-muted">
            Suggested from your goal and weight. Tap any number to set your own.
          </Text>

          <Pressable
            accessibilityRole="button"
            disabled={!canSave}
            onPress={save}
            className={`mt-6 items-center rounded-2xl py-4 ${canSave ? 'bg-protein active:opacity-80' : 'bg-track'}`}
          >
            <Text className="text-base font-sans-bold text-surface">Save goals</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
