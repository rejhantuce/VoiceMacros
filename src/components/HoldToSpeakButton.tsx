import { useEffect } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import type { HoldToSpeakStatus } from '@/features/voice/useHoldToSpeak';

interface HoldToSpeakButtonProps {
  status: HoldToSpeakStatus;
  elapsedMs: number;
  message: string | null;
  onPressIn: () => void;
  onPressOut: () => void;
}

function hintFor(status: HoldToSpeakStatus, elapsedMs: number): string {
  switch (status) {
    case 'recording':
      return `Listening… ${(elapsedMs / 1000).toFixed(1)}s`;
    case 'processing':
      return 'Working out your macros…';
    case 'idle':
      return 'Hold to log a meal';
  }
}

export function HoldToSpeakButton({ status, elapsedMs, message, onPressIn, onPressOut }: HoldToSpeakButtonProps) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (status === 'recording') {
      pulse.value = withRepeat(withTiming(1.35, { duration: 700 }), -1, true);
    } else {
      cancelAnimation(pulse);
      pulse.value = withTiming(1, { duration: 150 });
    }
  }, [pulse, status]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: status === 'recording' ? 0.25 : 0,
  }));

  const isRecording = status === 'recording';

  return (
    <View className="items-center">
      <View className="h-28 w-28 items-center justify-center">
        <Animated.View style={haloStyle} className="absolute h-24 w-24 rounded-full bg-accent-500" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hold to log a meal by voice"
          disabled={status === 'processing'}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          className={`h-20 w-20 items-center justify-center rounded-full ${isRecording ? 'bg-accent-500' : 'bg-brand-600'}`}
        >
          {status === 'processing' ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <MicGlyph />
          )}
        </Pressable>
      </View>
      <Text className="mt-1 text-sm font-sans-medium text-ink">{hintFor(status, elapsedMs)}</Text>
      {message ? <Text className="font-sans mt-1 text-xs text-muted">{message}</Text> : null}
    </View>
  );
}

/** Simple mic shape built from views, so we need no icon dependency yet. */
function MicGlyph() {
  return (
    <View className="items-center">
      <View className="h-7 w-4 rounded-full bg-white" />
      <View className="mt-0.5 h-1.5 w-7 rounded-b-full border-x-2 border-b-2 border-white" />
      <View className="h-1.5 w-0.5 bg-white" />
    </View>
  );
}
