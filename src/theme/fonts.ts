import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { fonts } from './palette';

/** Map passed to expo-font's useFonts: family name -> bundled font file. */
export const appFontAssets = {
  [fonts.regular]: PlusJakartaSans_400Regular,
  [fonts.medium]: PlusJakartaSans_500Medium,
  [fonts.semibold]: PlusJakartaSans_600SemiBold,
  [fonts.bold]: PlusJakartaSans_700Bold,
  [fonts.extrabold]: PlusJakartaSans_800ExtraBold,
};
