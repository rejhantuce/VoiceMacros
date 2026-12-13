const { colors, fonts } = require('./src/theme/palette');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // app is light-only; 'class' stops NativeWind web throwing on colour-scheme changes
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      // Use these instead of font-medium / font-bold: each weight is its own family on native.
      fontFamily: {
        sans: [fonts.regular],
        'sans-medium': [fonts.medium],
        'sans-semibold': [fonts.semibold],
        'sans-bold': [fonts.bold],
        'sans-extrabold': [fonts.extrabold],
      },
    },
  },
  plugins: [],
};
