// UniFinder v2 — "Kampüs Editoryal × Gece Işığı" Tasarım Tokenları

export interface CampusColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  coral: string;
  coralSoft: string;
  resonance: string;
  resonanceSoft: string;
  indigo: string;
  indigoSoft: string;
  danger: string;
  warning: string;
  onAccent: string;
}

export const LIGHT_COLORS: CampusColors = {
  background: '#F7F5F0',
  surface: '#FFFFFF',
  surfaceElevated: '#F1EDE4',
  border: '#E6E1D6',
  textPrimary: '#14151A',
  textSecondary: '#4B4E59',
  textMuted: '#7E818E',
  coral: '#FF5A36',
  coralSoft: 'rgba(255, 90, 54, 0.12)',
  resonance: '#16A34A',
  resonanceSoft: 'rgba(22, 163, 74, 0.12)',
  indigo: '#4F46E5',
  indigoSoft: 'rgba(79, 70, 229, 0.12)',
  danger: '#DC2626',
  warning: '#D97706',
  onAccent: '#FFFFFF',
};

export const DARK_COLORS: CampusColors = {
  background: '#0C0D12',
  surface: '#151720',
  surfaceElevated: '#1E212E',
  border: '#272B3B',
  textPrimary: '#F7F5F0',
  textSecondary: '#B6B9C6',
  textMuted: '#7F8496',
  coral: '#FF6B4A',
  coralSoft: 'rgba(255, 107, 74, 0.16)',
  resonance: '#22C55E',
  resonanceSoft: 'rgba(34, 197, 94, 0.16)',
  indigo: '#818CF8',
  indigoSoft: 'rgba(129, 140, 248, 0.16)',
  danger: '#F87171',
  warning: '#FBBF24',
  onAccent: '#FFFFFF',
};

export const FONTS = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 40,
} as const;

export const RADII = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;
