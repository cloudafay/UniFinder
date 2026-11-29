import { useColorScheme } from 'react-native';
import { create } from 'zustand';
import { DARK_COLORS, LIGHT_COLORS, type CampusColors } from '../design-system/tokens';

export type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeState {
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  setPreference: (preference) => set({ preference }),
}));

export function useCampusTheme(): { isDark: boolean; colors: CampusColors; preference: ThemePreference; setPreference: (p: ThemePreference) => void } {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);
  const isDark = preference === 'system' ? systemScheme === 'dark' : preference === 'dark';
  return {
    isDark,
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
    preference,
    setPreference,
  };
}
