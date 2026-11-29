import { Redirect } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';

export default function IndexGate() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return <Redirect href={isAuthenticated ? '/(tabs)/discover' : '/(auth)/welcome'} />;
}
