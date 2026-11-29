import { Stack } from 'expo-router';
import { useCampusTheme } from '../../src/store/themeStore';

export default function AuthLayout() {
  const { colors } = useCampusTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    />
  );
}
