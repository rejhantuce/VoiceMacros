import { Pressable, Text, View } from 'react-native';

import type { PaywallPlan } from '@/types/purchases';

interface PlanOptionCardProps {
  plan: PaywallPlan;
  selected: boolean;
  onSelect: () => void;
}

export function PlanOptionCard({ plan, selected, onSelect }: PlanOptionCardProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${plan.title}, ${plan.priceLabel} ${plan.periodLabel}`}
      onPress={onSelect}
      className={`flex-row items-center rounded-2xl border-2 bg-surface px-4 py-4 ${selected ? 'border-ink' : 'border-transparent'}`}
    >
      <View
        className={`mr-3 h-5 w-5 items-center justify-center rounded-full border-2 ${selected ? 'border-ink' : 'border-line'}`}
      >
        {selected ? <View className="h-2.5 w-2.5 rounded-full bg-ink" /> : null}
      </View>
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-base font-sans-semibold text-ink">{plan.title}</Text>
          {plan.badge ? (
            <View className="rounded-full bg-protein px-2 py-0.5">
              <Text className="text-xs font-sans-semibold text-surface">{plan.badge}</Text>
            </View>
          ) : null}
        </View>
        {plan.monthlyEquivalentLabel ? (
          <Text className="font-sans mt-0.5 text-xs text-muted">{plan.monthlyEquivalentLabel}</Text>
        ) : null}
      </View>
      <View className="items-end">
        <Text className="text-base font-sans-bold text-ink">{plan.priceLabel}</Text>
        <Text className="font-sans text-xs text-muted">{plan.periodLabel}</Text>
      </View>
    </Pressable>
  );
}
