import { router } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlanOptionCard } from '@/components/PlanOptionCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TextButton } from '@/components/TextButton';
import { TrialTimeline } from '@/components/TrialTimeline';
import { useOnboarding } from '@/features/onboarding/OnboardingProvider';
import { usePaywall } from '@/features/onboarding/usePaywall';

export default function OnboardingPaywallScreen() {
  const { markComplete } = useOnboarding();

  const handleUnlocked = useCallback(() => {
    // Land on Today with the goals page on top, so new users set their targets first.
    void markComplete().then(() => {
      router.replace('/');
      router.push('/goals');
    });
  }, [markComplete]);

  const paywall = usePaywall({ onUnlocked: handleUnlocked });
  const trialDays = paywall.selectedPlan?.freeTrialDays ?? 7;
  const busy = paywall.status === 'purchasing' || paywall.status === 'restoring';

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScrollView contentContainerClassName="px-6 pb-4 pt-6">
        <Text className="text-sm font-sans-semibold uppercase tracking-wide text-protein">VoiceMacros Pro</Text>
        <Text className="mt-2 text-3xl font-sans-bold leading-tight text-ink">Try {trialDays} days free</Text>
        <Text className="font-sans mt-2 text-base leading-6 text-muted">Log every meal by voice and hit your protein goal without the busywork.</Text>

        {paywall.isMock ? (
          <View className="mt-4 self-start rounded-full bg-accent-50 px-3 py-1">
            <Text className="text-xs font-sans-semibold text-accent-700">Test mode: no real charge</Text>
          </View>
        ) : null}

        <View className="mt-6">
          <TrialTimeline trialDays={trialDays} />
        </View>

        <View className="mt-6 gap-3">
          {paywall.status === 'loading' ? (
            <ActivityIndicator className="py-8" />
          ) : (
            paywall.plans.map((plan) => (
              <PlanOptionCard
                key={plan.id}
                plan={plan}
                selected={plan.id === paywall.selectedId}
                onSelect={() => paywall.setSelectedId(plan.id)}
              />
            ))
          )}
        </View>

        {paywall.message ? <Text className="font-sans mt-4 text-center text-sm text-calories">{paywall.message}</Text> : null}
      </ScrollView>

      <View className="px-6 pb-2 pt-3">
        <PrimaryButton
          label="Start my free trial"
          onPress={() => void paywall.startTrial()}
          loading={paywall.status === 'purchasing'}
          disabled={!paywall.selectedPlan || busy}
        />
        {paywall.selectedPlan ? (
          <Text className="font-sans mt-2 text-center text-xs text-muted">
            {trialDays} days free, then {paywall.selectedPlan.priceLabel} {paywall.selectedPlan.periodLabel}. Cancel anytime.
          </Text>
        ) : null}
        <TextButton label="Restore purchases" onPress={() => void paywall.restore()} disabled={busy} />
      </View>
    </SafeAreaView>
  );
}
