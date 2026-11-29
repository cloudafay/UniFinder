import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { useAuthStore } from '../../src/store/authStore';
import { useCampusTheme } from '../../src/store/themeStore';

const PILLARS = [
  { icon: 'school-outline' as const, title: 'Sadece .edu.tr Kampüsler', desc: '200+ Türk üniversitesinden doğrulanmış öğrenciler.' },
  { icon: 'musical-notes-outline' as const, title: 'Kampüs Rezonansı', desc: 'Müzik, çalışma ritmi, etkinlik ve bölüm uyumu tek skorda.' },
  { icon: 'checkmark-circle-outline' as const, title: 'Onaylı Eşleşme', desc: 'Rastgele kaydırma değil; buz kırıcı not ve onayla gerçek tanışma.' },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark, setPreference } = useCampusTheme();
  const enterDemoPreview = useAuthStore((s) => s.enterDemoPreview);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 20,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.brandPill, { backgroundColor: colors.coralSoft }]}>
          <Text style={[styles.brandPillText, { color: colors.coral }]}>UNIFINDER v2 • KAMPÜS</Text>
        </View>
        <Pressable
          onPress={() => setPreference(isDark ? 'light' : 'dark')}
          style={[styles.themeToggle, { backgroundColor: colors.surface, borderColor: colors.border }]}
          accessibilityLabel="Temayı değiştir"
        >
          <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={18} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Text style={[styles.headline, { color: colors.textPrimary }]}>
          Kampüsünün{'\n'}
          <Text style={{ color: colors.coral }}>gerçek frekansını</Text>
          {'\n'}yakala.
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Yüzeysel swipe’ları unut. Müzik zevkin, kampüs ritmin ve katıldığın etkinliklerle seni anlayan öğrencilerle tanış.
        </Text>
      </View>

      <View style={styles.pillarList}>
        {PILLARS.map((item) => (
          <View
            key={item.title}
            style={[styles.pillarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={[styles.pillarIcon, { backgroundColor: colors.surfaceElevated }]}>
              <Ionicons name={item.icon} size={20} color={colors.coral} />
            </View>
            <View style={styles.pillarText}>
              <Text style={[styles.pillarTitle, { color: colors.textPrimary }]}>{item.title}</Text>
              <Text style={[styles.pillarDesc, { color: colors.textSecondary }]}>{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <CampusButton
          title=".edu.tr E-postanla Katıl"
          onPress={() => router.push('/(auth)/edu-verify')}
        />
        <CampusButton
          title="Zaten Hesabım Var — Giriş Yap"
          variant="secondary"
          onPress={() => router.push('/(auth)/login')}
        />
        <CampusButton
          title="Kampüs Önizlemesini Aç (Tasarım Turu)"
          variant="outline"
          onPress={() => {
            enterDemoPreview();
            router.replace('/(tabs)/discover');
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  brandPillText: {
    fontFamily: FONTS.extrabold,
    fontSize: 11,
    letterSpacing: 1,
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    gap: 12,
    marginTop: 12,
  },
  headline: {
    fontFamily: FONTS.extrabold,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1.1,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  pillarList: {
    gap: 10,
  },
  pillarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  pillarIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarText: {
    flex: 1,
    gap: 2,
  },
  pillarTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  pillarDesc: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  actions: {
    gap: 10,
  },
});
