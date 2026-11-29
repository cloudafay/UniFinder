// Ayarlar, Güvenlik, KVKK Veri Dışa Aktarma ve Hesap Yönetimi
import React, { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { registerExpoPushToken } from '../../src/lib/pushNotifications';
import { useAuthStore } from '../../src/store/authStore';
import { useProfileStore } from '../../src/store/profileStore';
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
  const profile = useProfileStore((s) => s.profile);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const safeBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/profile');
  };

  const handleEnablePush = async () => {
    const token = await registerExpoPushToken();
    setNotice(
      token
        ? 'Anlık bildirimler aktif edildi!'
        : 'Bildirim izni alınamadı veya cihaz simülatörde/webde çalışıyor.',
    );
  };

  const handleKvkkExport = async () => {
    let payload: unknown = {
      exportedAt: new Date().toISOString(),
      kvkkNotice: 'UniFinder KVKK Madde 11 kişisel veri arşivi',
      profile,
    };
    try {
      payload = await apiClient.get('/v1/account/export');
    } catch {
      // Yerel profil arşiviyle devam et
    }

    const serialized = JSON.stringify(payload, null, 2);

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      try {
        const blob = new Blob([serialized], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'unifinder-kvkk-verilerim.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setNotice('KVKK veri arşivin (unifinder-kvkk-verilerim.json) indirildi.');
        return;
      } catch {
        // fallback below
      }
    }

    await Share.share({
      title: 'UniFinder KVKK Veri Arşivim',
      message: serialized,
    }).catch(() => undefined);
    setNotice('KVKK veri arşivin paylaşım/indirme için hazırlandı.');
  };

  const confirmDeleteAccount = async () => {
    setDeleteModalOpen(false);
    await apiClient.delete('/v1/account').catch(() => undefined);
    await logout();
    router.replace('/(auth)/welcome');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={safeBack} style={styles.backBtn} accessibilityLabel="Geri">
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

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>BİLDİRİM, GİZLİLİK & KVKK</Text>
        <View style={[styles.groupCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable onPress={handleEnablePush} style={styles.row}>
            <Ionicons name="notifications-outline" size={20} color={colors.coral} />
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>Anlık Bildirimleri Aktifleştir</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <Pressable onPress={() => router.push('/verification')} style={styles.row}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.resonance} />
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>Private Selfie Doğrulama</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <Pressable onPress={() => router.push('/settings/blocked')} style={styles.row}>
            <Ionicons name="ban-outline" size={20} color={colors.danger} />
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>Engellenen Kullanıcılar</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <Pressable onPress={handleKvkkExport} style={styles.row}>
            <Ionicons name="download-outline" size={20} color={colors.indigo} />
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>KVKK Verilerimi Dışa Aktar (JSON)</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        </View>

        {notice && (
          <View style={[styles.statusBox, { backgroundColor: colors.indigoSoft }]}>
            <Text style={[styles.statusText, { color: colors.indigo }]}>{notice}</Text>
          </View>
        )}

        <CampusButton
          title="Oturumu Kapat"
          variant="secondary"
          style={{ marginTop: 12 }}
          onPress={async () => {
            await logout();
            router.replace('/(auth)/welcome');
          }}
        />

        <Pressable onPress={() => setDeleteModalOpen(true)} style={styles.deleteBtn}>
          <Text style={[styles.deleteText, { color: colors.danger }]}>Hesabımı Kalıcı Olarak Sil</Text>
        </Pressable>
      </ScrollView>

      {/* Çapraz Platform Kalıcı Hesap Silme Onayı */}
      <Modal
        visible={deleteModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.danger }]}>Hesabı Kalıcı Sil</Text>
            <Text style={[styles.modalDesc, { color: colors.textSecondary }]}>
              Hesabın, tüm mesajların ve kampüs verilerin geri döndürülemez biçimde silinecek. Emin misin?
            </Text>
            <View style={styles.modalBtns}>
              <Pressable
                onPress={() => setDeleteModalOpen(false)}
                style={[styles.modalBtn, { borderColor: colors.border, borderWidth: 1 }]}
              >
                <Text style={[styles.modalBtnText, { color: colors.textPrimary }]}>Vazgeç</Text>
              </Pressable>
              <Pressable
                onPress={confirmDeleteAccount}
                style={[styles.modalBtn, { backgroundColor: colors.danger }]}
              >
                <Text style={[styles.modalBtnText, { color: '#FFF' }]}>Kalıcı Sil</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  title: { fontFamily: FONTS.extrabold, fontSize: 18 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 12, paddingBottom: 36 },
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
  deleteBtn: { alignItems: 'center', paddingVertical: 12 },
  deleteText: { fontFamily: FONTS.bold, fontSize: 13.5 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(12,13,18,0.68)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalCard: { width: '100%', borderRadius: RADII.xl, borderWidth: 1, padding: 20, gap: 12 },
  modalTitle: { fontFamily: FONTS.extrabold, fontSize: 19 },
  modalDesc: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 6 },
  modalBtn: { flex: 1, height: 46, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  modalBtnText: { fontFamily: FONTS.bold, fontSize: 14 },
});
