import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AccountBadge } from '@/components/AccountBadge';
import { DailyRingsCard } from '@/components/DailyRingsCard';
import { HoldToSpeakButton } from '@/components/HoldToSpeakButton';
import { MealHistoryList } from '@/components/MealHistoryList';
import { MenuButton } from '@/components/MenuButton';
import { SideMenu } from '@/components/SideMenu';
import { useAccount } from '@/features/account/AccountProvider';
import { useMealLog } from '@/features/meals/MealLogProvider';
import { MENU_SECTIONS, type MenuItem } from '@/features/menu/menuItems';
import { useStaples } from '@/features/staples/StaplesProvider';
import { useHoldToSpeak } from '@/features/voice/useHoldToSpeak';
import { env } from '@/lib/env';
import type { MealDraft, MealEntry } from '@/types/macros';

function haptic(style: Haptics.ImpactFeedbackStyle) {
  if (Platform.OS !== 'web') {
    void Haptics.impactAsync(style);
  }
}

export default function TodayScreen() {
  const { targets, todayMeals, todayTotals, setPendingDraft, removeMeal } = useMealLog();
  const { user } = useAccount();
  const { saveStaple, isSaved } = useStaples();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleMenuSelect = useCallback((item: MenuItem) => {
    setMenuOpen(false);
    if (item.key !== 'today') {
      router.push(item.href);
    }
  }, []);

  const handleDraft = useCallback(
    (draft: MealDraft) => {
      setPendingDraft(draft);
      router.push('/confirm-meal');
    },
    [setPendingDraft],
  );

  const voice = useHoldToSpeak({ onDraft: handleDraft });

  const handleLongPressMeal = useCallback(
    (meal: MealEntry) => {
      const saved = isSaved(meal.name);
      Alert.alert(meal.name, saved ? 'Already in your saved meals.' : undefined, [
        ...(saved
          ? []
          : [{ text: 'Save as staple', onPress: () => void saveStaple(meal.name, meal.macros) }]),
        { text: 'Remove from today', style: 'destructive', onPress: () => removeMeal(meal.id) },
        { text: 'Cancel', style: 'cancel' },
      ]);
    },
    [removeMeal, saveStaple, isSaved],
  );

  const today = new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScrollView className="flex-1" contentContainerClassName="px-5 pb-8 pt-4">
        <View className="mb-5 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <MenuButton onPress={() => setMenuOpen(true)} />
            <View>
              <Text className="text-sm font-sans-medium text-muted">{today}</Text>
              <Text className="text-3xl font-sans-extrabold text-ink">Today</Text>
            </View>
          </View>
          <View className="flex-row items-center gap-2">
            {env.isMockMode ? (
              <View className="rounded-full bg-accent-50 px-3 py-1">
                <Text className="text-xs font-sans-semibold text-accent-700">Mock data</Text>
              </View>
            ) : null}
            <AccountBadge user={user} onPress={() => router.push('/account')} />
          </View>
        </View>

        <DailyRingsCard totals={todayTotals} targets={targets} />

        <View className="mt-6">
          <MealHistoryList meals={todayMeals} onLongPressMeal={handleLongPressMeal} />
        </View>
      </ScrollView>

      <View className="border-t border-line bg-canvas pb-2 pt-3">
        <HoldToSpeakButton
          status={voice.status}
          elapsedMs={voice.elapsedMs}
          message={voice.message}
          onPressIn={() => {
            haptic(Haptics.ImpactFeedbackStyle.Medium);
            void voice.start();
          }}
          onPressOut={() => {
            haptic(Haptics.ImpactFeedbackStyle.Light);
            void voice.stop();
          }}
        />
      </View>

      <SideMenu
        visible={menuOpen}
        sections={MENU_SECTIONS}
        activeKey="today"
        onSelect={handleMenuSelect}
        onClose={() => setMenuOpen(false)}
      />
    </SafeAreaView>
  );
}
