import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { useAuthStore } from '../../src/store/authStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function ProfileTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark, setPreference } = useCampusTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: colors.coral }]}>KAMPÜS KİMLİĞİM</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Profil</Text>
      </View>

      <View style={styles.body}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.name, { color: colors.textPrimary }]}>{user?.email ?? 'ogrenci@itu.edu.tr'}</Text>
          <Text style={[styles.sub, { color: colors.resonance }]}>
            🎓 {user?.universityShortName ?? 'İTÜ'} • Doğrulanmış .edu.tr Öğrencisi
          </Text>
        </View>

        <CampusButton
          title={isDark ? '☀️ Gündüz Kampüsü Temasına Geç' : '🌙 Gece Kampüsü Temasına Geç'}
          variant="outline"
          onPress={() => setPreference(isDark ? 'light' : 'dark')}
        />

        <CampusButton
          title="Karşılama Ekranına Dön"
          variant="secondary"
          onPress={async () => {
            await logout();
            router.replace('/(auth)/welcome');
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  body: { paddingHorizontal: SPACING.lg, gap: 12 },
  card: { padding: 18, borderRadius: RADII.lg, borderWidth: 1, gap: 6 },
  name: { fontFamily: FONTS.bold, fontSize: 16 },
  sub: { fontFamily: FONTS.semibold, fontSize: 13 },
});
