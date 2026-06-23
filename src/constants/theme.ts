/**
 * Tokens de design do FoodSafe.
 *
 * Fonte da verdade compartilhada com `tailwind.config.js` e
 * `design-system/foodsafe/MASTER.md`. Use estes valores para estilos
 * imperativos (ex.: react-native-maps, StatusBar) onde NativeWind não alcança.
 */
export const Theme = {
  colors: {
    primary: '#2D9B6F', // verde orgânico — identidade do app
    primaryDark: '#1A6B4A',
    secondary: '#F4A261', // laranja caloroso
    background: '#F8F9FA',
    surface: '#FFFFFF',
    error: '#E53E3E',
    success: '#38A169',
    textPrimary: '#1A202C',
    textSecondary: '#718096',
    border: '#E2E8F0',
    white: '#FFFFFF',
  },
  typography: {
    // iOS: SF Pro / Android: Roboto via fallback; fontes carregadas em _layout.
    h1: { fontSize: 28, fontWeight: '700', lineHeight: 36 },
    h2: { fontSize: 22, fontWeight: '600', lineHeight: 30 },
    h3: { fontSize: 18, fontWeight: '600', lineHeight: 26 },
    body: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
    caption: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 6,
    md: 12,
    lg: 16,
    full: 9999,
  },
} as const;

export type ThemeColors = keyof typeof Theme.colors;
