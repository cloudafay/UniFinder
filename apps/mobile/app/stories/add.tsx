import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { pickAndCompressImage, uploadCampusImage } from '../../src/lib/mediaUpload';
import { useCampusStore } from '../../src/store/campusStore';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function AddStoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const profile = useProfileStore((s) => s.profile);
  const addMyStory = useCampusStore((s) => s.addMyStory);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [publishing, setPublishing] = useState(false);

  const pick = async (fromCamera: boolean) => {
    try {
      const uri = await pickAndCompressImage(fromCamera);
      if (uri) setImageUri(uri);
    } catch {
      // izin reddedildi
    }
  };

  const handlePublish = async () => {
    if (!imageUri) return;
    setPublishing(true);
    try {
      const uploaded = await uploadCampusImage(imageUri, 'story');
      addMyStory(
        profile.userId,
        profile.fullName,
        profile.universityShortName,
        profile.photos[0] ?? uploaded,
        uploaded,
        caption.trim() || undefined,
      );
      await apiClient
        .post('/v1/stories', { imageUrl: uploaded, caption: caption.trim() || undefined })
        .catch(() => undefined);
      router.back();
    } finally {
      setPublishing(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headTitle, { color: colors.textPrimary }]}>24s Kampüs Hikayesi</Text>
        <View style={styles.iconBtn} />
      </View>

      <View style={styles.body}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} contentFit="cover" />
        ) : (
          <View style={[styles.placeholder, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="camera-outline" size={40} color={colors.coral} />
            <Text style={[styles.placeTitle, { color: colors.textPrimary }]}>Kampüsten bir an paylaş</Text>
            <Text style={[styles.placeSub, { color: colors.textSecondary }]}>
              Hikayen 24 saat boyunca kampüsteki öğrencilerle paylaşılır, ardından otomatik kapanır.
            </Text>
            <View style={styles.pickRow}>
              <Pressable onPress={() => pick(true)} style={[styles.pickBtn, { backgroundColor: colors.coral }]}>
                <Ionicons name="camera" size={18} color="#FFF" />
                <Text style={styles.pickText}>Kamera</Text>
              </Pressable>
              <Pressable onPress={() => pick(false)} style={[styles.pickBtn, { backgroundColor: colors.indigo }]}>
                <Ionicons name="images" size={18} color="#FFF" />
                <Text style={styles.pickText}>Galeri</Text>
              </Pressable>
            </View>
          </View>
        )}

        <TextInput
          value={caption}
          onChangeText={setCaption}
          placeholder="Hikayene kısa bir not ekle..."
          placeholderTextColor={colors.textMuted}
          maxLength={160}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />
      </View>

      <View style={styles.footer}>
        <CampusButton title="Hikayeyi Paylaş (24 Saat)" loading={publishing} disabled={!imageUri} onPress={handlePublish} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  iconBtn: { width: 38, height: 38, justifyContent: 'center' },
  headTitle: { fontFamily: FONTS.extrabold, fontSize: 17 },
  body: { flex: 1, paddingHorizontal: SPACING.lg, gap: 12 },
  preview: { flex: 1, borderRadius: RADII.xl },
  placeholder: { flex: 1, borderRadius: RADII.xl, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  placeTitle: { fontFamily: FONTS.extrabold, fontSize: 18 },
  placeSub: { fontFamily: FONTS.regular, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  pickRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  pickBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 18, paddingVertical: 12, borderRadius: RADII.pill },
  pickText: { color: '#FFF', fontFamily: FONTS.bold, fontSize: 14 },
  input: { height: 50, borderRadius: RADII.md, borderWidth: 1, paddingHorizontal: 14, fontFamily: FONTS.medium, fontSize: 14.5 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
