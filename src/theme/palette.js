/**
 * VoiceMacros design tokens: the single source of truth for colours and fonts.
 * Plain CommonJS so tailwind.config.js can require it; typed in palette.d.ts for app code.
 *
 * Palette: fresh greens for the brand (food, health, growth) plus ONE contrast accent
 * (warm tomato coral) used sparingly for calories, live recording and highlights.
 */

const brand = {
  50: '#EEF8F1',
  100: '#D5EEDD',
  200: '#ACDCBD',
  300: '#7CC596',
  400: '#4BAA70',
  500: '#2A9157',
  600: '#1F7746',
  700: '#1A5F39',
  800: '#164B2F',
  900: '#103722',
};

const accent = {
  50: '#FFF1EC',
  100: '#FFDCCF',
  200: '#FFB9A0',
  500: '#FF6B3D',
  600: '#E5552A',
  700: '#B8411F',
};

const colors = {
  brand,
  accent,
  ink: '#10291B',
  muted: '#5E7266',
  line: '#DDE8E0',
  track: '#E4EDE6',
  canvas: '#F3F7F2',
  surface: '#FFFFFF',
  protein: brand[500],
  calories: accent[500],
  carbs: '#A3C94A',
  fat: '#D9B44A',
};

/**
 * Font family names as registered with expo-font in src/app/_layout.tsx.
 * One family name per weight, so weights render the same on iOS, Android and web.
 */
const fonts = {
  regular: 'PlusJakartaSans-Regular',
  medium: 'PlusJakartaSans-Medium',
  semibold: 'PlusJakartaSans-SemiBold',
  bold: 'PlusJakartaSans-Bold',
  extrabold: 'PlusJakartaSans-ExtraBold',
};

module.exports = { colors, fonts };
