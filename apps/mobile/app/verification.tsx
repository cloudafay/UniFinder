// Private Selfie Poz Doğrulaması (Selfie herkese açık bucket'a ASLA gitmez)
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, RADII, SPACING } from '../src/design-system';
import { apiClient } from '../src/lib/apiClient';
import { pickAndCompressImage, uploadCampusImage } from '../src/lib/mediaUpload';
import { useCampusStore } from '../src/store/campusStore';
import { useCampusTheme } from '../src/store/themeStore';

const POSES = [
  { id: 'peace_sign' as const, emoji: '✌️', title: 'Zafer İşareti', desc: 'Yüzün net görünecek şekilde kameraya ✌️ işareti yap.' },
  { id: 'thumbs_up' as const, emoji: '👍', title: 'Başparmak Yukarı', desc: 'Doğal bir ışıkta yüzünün yanında 👍 işareti yap.' },
  { id: 'wave' as const, emoji: '👋', title: 'El Salla', desc: 'Kameraya bakarak tek elinle 👋 selam ver.' },
];

export default function PhotoVerificationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { verificationStatus, setVerificationPending } = useCampusStore();

  const pose = useMemo(() => POSES[Math.floor(Math.random() * POSES.length)] ?? POSES[0]!, []);
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCapture = async () => {
    try {
      const uri = await pickAndCompressImage(true);
      if (uri) setSelfieUri(uri);
    } catch {
      // kamera izni reddedildi
    }
  };

  const handleSubmit = async () => {
    if (!selfieUri) return;
    setSubmitting(true);
    try {
      const key = await uploadCampusImage(selfieUri, 'verification');
      await apiClient
        .post('/v1/verification/submit', { poseType: pose.id, privateStorageKey: key })
        .catch(() => undefined);
      setVerificationPending();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Fotoğraf Doğrulama</Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.body}>
        <View style={[styles.privacyBanner, { backgroundColor: colors.resonanceSoft }]}>
          <Ionicons name="lock-closed" size={16} color={colors.resonance} />
          <Text style={[styles.privacyText, { color: colors.resonance }]}>
            Doğrulama selfien profilinde yayınlanmaz; özel (private) alanda yalnızca moderasyon için saklanır.
          </Text>
        </View>

        {verificationStatus === 'pending' ? (
          <View style={[styles.statusCard, { backgroundColor: colors.surface, borderColor: colors.resonance }]}>
            <Ionicons name="hourglass-outline" size={38} color={colors.resonance} />
            <Text style={[styles.statusTitle, { color: colors.textPrimary }]}>Doğrulama Talebin İnceleniyor</Text>
            <Text style={[styles.statusDesc, { color: colors.textSecondary }]}>
              Onaylandığında profilinde Gerçek Profil rozeti ve doğrulanmış işareti otomatik görünür.
            </Text>
          </View>
        ) : (
          <>
            <View style={[styles.poseCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={styles.poseEmoji}>{pose.emoji}</Text>
              <Text style={[styles.poseTitle, { color: colors.textPrimary }]}>Poz Görevi: {pose.title}</Text>
              <Text style={[styles.poseDesc, { color: colors.textSecondary }]}>{pose.desc}</Text>
            </View>

            {selfieUri ? (
              <Image source={{ uri: selfieUri }} style={styles.preview} contentFit="cover" />
            ) : (
              <Pressable
                onPress={handleCapture}
                style={[styles.captureBox, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <Ionicons name="camera-outline" size={36} color={colors.coral} />
                <Text style={[styles.captureText, { color: colors.textPrimary }]}>Kamerayı Aç & Poz Ver</Text>
              </Pressable>
            )}
          </>
        )}
      </View>

      {verificationStatus !== 'pending' && (
        <View style={styles.footer}>
          <CampusButton
            title={selfieUri ? 'Doğrulama İçin Gönder' : 'Kamerayı Aç'}
            loading={submitting}
            onPress={selfieUri ? handleSubmit : handleCapture}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  backBtn: { width: 38, height: 38, justifyContent: 'center' },
  title: { fontFamily: FONTS.extrabold, fontSize: 17 },
  body: { flex: 1, paddingHorizontal: SPACING.lg, gap: 14 },
  privacyBanner: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: RADII.md, alignItems: 'center' },
  privacyText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 12, lineHeight: 17 },
  poseCard: { padding: 18, borderRadius: RADII.lg, borderWidth: 1, alignItems: 'center', gap: 6 },
  poseEmoji: { fontSize: 40 },
  poseTitle: { fontFamily: FONTS.extrabold, fontSize: 17 },
  poseDesc: { fontFamily: FONTS.regular, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  captureBox: { flex: 1, borderRadius: RADII.xl, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 10 },
  captureText: { fontFamily: FONTS.bold, fontSize: 15 },
  preview: { flex: 1, borderRadius: RADII.xl },
  statusCard: { padding: 26, borderRadius: RADII.xl, borderWidth: 1.5, alignItems: 'center', gap: 10, marginTop: 20 },
  statusTitle: { fontFamily: FONTS.extrabold, fontSize: 19, textAlign: 'center' },
  statusDesc: { fontFamily: FONTS.regular, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
