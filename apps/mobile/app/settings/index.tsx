// Ayarlar & Güvenlik Merkezi
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { registerExpoPushToken } from '../../src/lib/pushNotifications';
import { useAuthStore } from '../../src/store/authStore';
import { useCampusTheme, type ThemePreference } from '../../src/store/themeStore';

const THEME_OPTIONS: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'Sistem' },
  { id: 'light', label: 'Gündüz Kampüsü' },
  { id: 'dark', label: 'Gece Kampüsü' },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, preference, setPreference } = useCampusTheme();
  const logout = useAuthStore((s) => s.logout);
  const [pushStatus, setPushStatus] = useState<string | null>(null);

  const handleEnablePush = async () => {
    const token = await registerExpoPushToken();
    setPushStatus(
      token
        ? 'Anlık bildirimler aktif edildi!'
        : 'Bildirim izni alınamadı veya cihaz simülatörde/webde çalışıyor.',
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Ayarlar & Güvenlik</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>GÖRÜNÜM TEMASI</Text>
        <View style={styles.themeRow}>
          {THEME_OPTIONS.map((opt) => {
            const active = preference === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setPreference(opt.id)}
                style={[
                  styles.themePill,
                  {
                    backgroundColor: active ? colors.coral : colors.surface,
                    borderColor: active ? colors.coral : colors.border,
                  },
                ]}
              >
                <Text style={[styles.themeText, { color: active ? colors.onAccent : colors.textPrimary }]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>BİLDİRİM & GİZLİLİK</Text>
        <View style={[styles.groupCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable onPress={handleEnablePush} style={styles.row}>
            <Ionicons name="notifications-outline" size={20} color={colors.coral} />
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>Anlık Bildirimleri Aktifleştir</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <Pressable onPress={() => router.push('/settings/blocked')} style={styles.row}>
            <Ionicons name="ban-outline" size={20} color={colors.danger} />
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>Engellenen Kullanıcılar</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        </View>

        {pushStatus && (
          <View style={[styles.statusBox, { backgroundColor: colors.indigoSoft }]}>
            <Text style={[styles.statusText, { color: colors.indigo }]}>{pushStatus}</Text>
          </View>
        )}

        <CampusButton
          title="Oturumu Kapat"
          variant="secondary"
          style={{ marginTop: 14 }}
          onPress={async () => {
            await logout();
            router.replace('/(auth)/welcome');
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontFamily: FONTS.extrabold, fontSize: 18 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 12, paddingBottom: 32 },
  sectionLabel: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 0.9, marginTop: 6 },
  themeRow: { flexDirection: 'row', gap: 8 },
  themePill: { flex: 1, paddingVertical: 11, borderRadius: RADII.pill, borderWidth: 1, alignItems: 'center' },
  themeText: { fontFamily: FONTS.bold, fontSize: 12 },
  groupCard: { borderRadius: RADII.lg, borderWidth: 1, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15 },
  rowText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 14.5 },
  sep: { height: 1 },
  statusBox: { padding: 12, borderRadius: RADII.md },
  statusText: { fontFamily: FONTS.semibold, fontSize: 13 },
});
