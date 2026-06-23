/** @type {import('tailwindcss').Config} */
// FoodSafe Tailwind / NativeWind config.
// Tokens mirror src/constants/theme.ts and design-system/foodsafe/MASTER.md.
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2D9B6F',
          dark: '#1A6B4A',
        },
        secondary: '#F4A261',
        background: '#F8F9FA',
        surface: '#FFFFFF',
        error: '#E53E3E',
        success: '#38A169',
        text: {
          primary: '#1A202C',
          secondary: '#718096',
        },
        border: '#E2E8F0',
        // Dietary category colors (pair with label/icon, never color-only)
        dietary: {
          gluten: '#D97706',
          lactose: '#2563EB',
          dairy: '#7C3AED',
          vegan: '#2D9B6F',
        },
      },
      fontFamily: {
        // Loaded via @expo-google-fonts in app/_layout.tsx
        heading: ['Poppins_600SemiBold'],
        'heading-bold': ['Poppins_700Bold'],
        sans: ['Inter_400Regular'],
        'sans-medium': ['Inter_500Medium'],
        'sans-semibold': ['Inter_600SemiBold'],
      },
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '16px',
        full: '9999px',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
      },
    },
  },
  plugins: [],
};
