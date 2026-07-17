import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';
import { useResumeStore } from '@/store/resumeStore';

export function useTheme() {
  const systemScheme = useColorScheme();
  const themeSetting = useResumeStore((state) => state.settings.theme);

  const resolvedTheme =
    themeSetting === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : themeSetting;

  return Colors[resolvedTheme];
}

