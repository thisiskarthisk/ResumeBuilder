import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useTheme } from '@/hooks/use-theme';
import { useResumeStore } from '@/store/resumeStore';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const systemScheme = useColorScheme();
  const themeSetting = useResumeStore((state) => state.settings.theme);
  const themeColors = useTheme();

  const resolvedTheme =
    themeSetting === 'system'
      ? systemScheme === 'dark'
        ? DarkTheme
        : DefaultTheme
      : themeSetting === 'dark'
      ? DarkTheme
      : DefaultTheme;

  // Custom navigation colors matching our palette
  const navigationTheme = {
    ...resolvedTheme,
    colors: {
      ...resolvedTheme.colors,
      background: themeColors.background,
      card: themeColors.card,
      text: themeColors.text,
      border: themeColors.cardBorder,
    },
  };

  useEffect(() => {
    // Hide splash screen once loading is done
    SplashScreen.hideAsync();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={navigationTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="builder/[id]" options={{ presentation: 'card' }} />
          <Stack.Screen name="preview/[id]" options={{ presentation: 'card' }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
