import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0f172a', // Slate 900
    textSecondary: '#475569', // Slate 600
    textMuted: '#94a3b8', // Slate 400
    background: '#f8fafc', // Slate 50
    card: '#ffffff',
    cardBorder: 'rgba(226, 232, 240, 0.8)', // Slate 200 soft
    primary: '#6366f1', // Indigo 500
    primaryLight: '#e0e7ff', // Indigo 100
    secondary: '#a855f7', // Purple 500
    secondaryLight: '#f3e8ff', // Purple 100
    accent: '#06b6d4', // Cyan 500
    accentLight: '#ecfeff',
    success: '#10b981', // Emerald 500
    successLight: '#d1fae5',
    warning: '#f59e0b', // Amber 500
    warningLight: '#fef3c7',
    error: '#ef4444', // Red 500
    errorLight: '#fee2e2',
    backgroundElement: '#f1f5f9', // Slate 100
    backgroundSelected: '#e2e8f0', // Slate 200
    glassBorder: 'rgba(255, 255, 255, 0.4)',
    glassBg: 'rgba(255, 255, 255, 0.75)',
  },
  dark: {
    text: '#f8fafc', // Slate 50
    textSecondary: '#94a3b8', // Slate 400
    textMuted: '#64748b', // Slate 500
    background: '#090d16', // Dark Slate/Navy
    card: '#131926', // Premium deep navy card
    cardBorder: 'rgba(30, 41, 59, 0.6)', // Slate 800 soft
    primary: '#818cf8', // Indigo 400
    primaryLight: '#1e1b4b', // Deep indigo
    secondary: '#c084fc', // Purple 400
    secondaryLight: '#3b0764', // Deep purple
    accent: '#22d3ee', // Cyan 400
    accentLight: '#083344',
    success: '#34d399', // Emerald 400
    successLight: '#064e3b',
    warning: '#fbbf24', // Amber 400
    warningLight: '#78350f',
    error: '#f87171', // Red 400
    errorLight: '#7f1d1d',
    backgroundElement: '#1e293b', // Slate 800
    backgroundSelected: '#334155', // Slate 700
    glassBorder: 'rgba(255, 255, 255, 0.08)',
    glassBg: 'rgba(15, 23, 42, 0.65)',
  },
} as const;

export type ColorTheme = typeof Colors.light;
export type ThemeColor = keyof ColorTheme;

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    rounded: 'System',
    mono: 'Courier New',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: 'Inter, system-ui, -apple-system, sans-serif',
    serif: 'Georgia, Cambria, serif',
    rounded: 'system-ui, sans-serif',
    mono: 'ui-monospace, monospace',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
  seven: 48,
  eight: 64,
} as const;

export const Shadows = {
  light: {
    sm: {
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 3,
    },
    lg: {
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.12,
      shadowRadius: 15,
      elevation: 6,
    },
  },
  dark: {
    sm: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.35,
      shadowRadius: 15,
      elevation: 6,
    },
  },
} as const;

export const BottomTabInset = Platform.select({ ios: 64, android: 80 }) ?? 64;
export const MaxContentWidth = 1000;
