/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#0F172A',
        muted: '#64748B',
        surface: '#FFFFFF',
        canvas: '#F5F6F8',
        protein: '#6D5EF5',
        calories: '#F97316',
        carbs: '#0EA5E9',
        fat: '#EAB308',
      },
    },
  },
  plugins: [],
};
