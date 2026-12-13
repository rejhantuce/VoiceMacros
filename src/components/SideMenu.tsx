import { cssInterop } from 'nativewind';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { SlideInLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SideMenuItem } from '@/components/SideMenuItem';
import type { MenuItem } from '@/features/menu/menuItems';

interface SideMenuProps {
  visible: boolean;
  sections: readonly { title: string; items: readonly MenuItem[] }[];
  activeKey: string;
  onSelect: (item: MenuItem) => void;
  onClose: () => void;
}

// Let NativeWind style the Reanimated panel through className.
cssInterop(Animated.View, { className: 'style' });

/** Slide-in menu from the left. Plain Modal, so it runs in Expo Go with no extra native modules. */
export function SideMenu({ visible, sections, activeKey, onSelect, onClose }: SideMenuProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 flex-row">
        <Animated.View entering={SlideInLeft.duration(220)} className="w-4/5 max-w-[340px] bg-surface shadow-lg">
          <SafeAreaView className="flex-1" edges={['top', 'bottom', 'left']}>
            <View className="px-5 pb-4 pt-4">
              <Text className="text-2xl font-sans-bold text-ink">VoiceMacros</Text>
              <Text className="font-sans mt-0.5 text-sm text-muted">Log fast. Hit your protein.</Text>
            </View>
            <ScrollView contentContainerClassName="px-3 pb-6">
              {sections.map((section) => (
                <View key={section.title} className="mb-4">
                  <Text className="mb-1 px-3 text-xs font-sans-semibold uppercase tracking-wide text-muted">
                    {section.title}
                  </Text>
                  {section.items.map((item) => (
                    <SideMenuItem
                      key={item.key}
                      label={item.label}
                      description={item.description}
                      glyph={item.glyph}
                      active={item.key === activeKey}
                      onPress={() => onSelect(item)}
                    />
                  ))}
                </View>
              ))}
            </ScrollView>
          </SafeAreaView>
        </Animated.View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close menu" onPress={onClose} className="flex-1 bg-ink/40" />
      </View>
    </Modal>
  );
}
