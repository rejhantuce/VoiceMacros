import { Text, View } from 'react-native';

interface TrialTimelineProps {
  trialDays: number;
}

interface TimelineStep {
  title: string;
  body: string;
}

/** Explains exactly when the trial reminder and first charge happen. */
export function TrialTimeline({ trialDays }: TrialTimelineProps) {
  const steps: TimelineStep[] = [
    { title: 'Today', body: 'Full access to voice logging, rings and Saved Staples.' },
    { title: 'During your trial', body: 'Cancel anytime in your store settings and you pay nothing.' },
    { title: `After ${trialDays} days`, body: 'Your subscription starts and renews automatically.' },
  ];

  return (
    <View className="rounded-3xl bg-surface p-5">
      {steps.map((step, index) => (
        <View key={step.title} className="flex-row">
          <View className="mr-3 items-center">
            <View className={`h-3 w-3 rounded-full ${index === 0 ? 'bg-protein' : 'bg-track'}`} />
            {index < steps.length - 1 ? <View className="w-0.5 flex-1 bg-line" /> : null}
          </View>
          <View className={`flex-1 ${index < steps.length - 1 ? 'pb-4' : ''}`}>
            <Text className="-mt-1 text-sm font-sans-semibold text-ink">{step.title}</Text>
            <Text className="font-sans text-sm text-muted">{step.body}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
