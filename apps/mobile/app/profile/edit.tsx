import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ALL_INTERESTS,
  CAMPUS_INTENTS,
  CLASS_YEARS,
  SOCIAL_ENERGIES,
  STUDY_STYLES,
  type ClassYear,
} from '@unifinder/shared';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { pickAndCompressImage, uploadCampusImage } from '../../src/lib/mediaUpload';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { profile, setProfile } = useProfileStore();

  const [fullName, setFullName] = useState(profile.fullName);
  const [bio, setBio] = useState(profile.bio);
  const [classYear, setClassYear] = useState<ClassYear>(profile.classYear);
  const [photos, setPhotos] = useState<string[]>(profile.photos);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [vibeDna, setVibeDna] = useState(profile.vibeDna);
  const [saving, setSaving] = useState(false);

  const handleAddPhoto = async () => {
    if (photos.length >= 6) return;
    try {
      const uri = await pickAndCompressImage(false);
      if (uri) setPhotos((p) => [...p, uri]);
    } catch {
      // izin reddedildi
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const uploaded = await Promise.all(
        photos.map((uri) => (uri.startsWith('http') ? Promise.resolve(uri) : uploadCampusImage(uri, 'photo'))),
      );
      setProfile({ fullName: fullName.trim() || profile.fullName, bio: bio.trim(), classYear, photos: uploaded, interests, vibeDna });
      await apiClient
        .patch('/v1/profiles/me', { fullName: fullName.trim(), bio: bio.trim(), classYear, photos: uploaded, interests, vibeDna })
        .catch(() => undefined);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Profili Düzenle</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Fotoğraflar ({photos.length}/6)</Text>
        <View style={styles.photoGrid}>
          {photos.map((uri, i) => (
            <View key={uri + i} style={styles.photoItem}>
              <Image source={{ uri }} style={styles.photoImg} contentFit="cover" />
              <Pressable
                onPress={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                style={[styles.removePhoto, { backgroundColor: colors.textPrimary }]}
              >
                <Ionicons name="close" size={14} color={colors.background} />
              </Pressable>
            </View>
          ))}
          {photos.length < 6 && (
            <Pressable onPress={handleAddPhoto} style={[styles.addPhoto, { borderColor: colors.border, backgroundColor: colors.surface }]}>
              <Ionicons name="add" size={26} color={colors.coral} />
            </Pressable>
          )}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Ad Soyad</Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Biyografi</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          multiline
          maxLength={320}
          style={[styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Sınıf</Text>
        <View style={styles.chipWrap}>
          {CLASS_YEARS.map((yr) => (
            <Pressable
              key={yr}
              onPress={() => setClassYear(yr)}
              style={[styles.chip, { backgroundColor: classYear === yr ? colors.coral : colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.chipText, { color: classYear === yr ? colors.onAccent : colors.textPrimary }]}>{yr}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Çalışma Tarzı</Text>
        <View style={styles.chipWrap}>
          {STUDY_STYLES.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => setVibeDna({ ...vibeDna, studyStyle: s.id })}
              style={[styles.chip, { backgroundColor: vibeDna.studyStyle === s.id ? colors.coral : colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.chipText, { color: vibeDna.studyStyle === s.id ? colors.onAccent : colors.textPrimary }]}>
                {s.emoji} {s.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Sosyal Enerji</Text>
        <View style={styles.chipWrap}>
          {SOCIAL_ENERGIES.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => setVibeDna({ ...vibeDna, socialEnergy: s.id })}
              style={[styles.chip, { backgroundColor: vibeDna.socialEnergy === s.id ? colors.indigo : colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.chipText, { color: vibeDna.socialEnergy === s.id ? colors.onAccent : colors.textPrimary }]}>
                {s.emoji} {s.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Aradığın Bağ (1-3)</Text>
        <View style={styles.chipWrap}>
          {CAMPUS_INTENTS.map((s) => {
            const active = vibeDna.campusIntents.includes(s.id);
            return (
              <Pressable
                key={s.id}
                onPress={() => {
                  if (active && vibeDna.campusIntents.length > 1) {
                    setVibeDna({ ...vibeDna, campusIntents: vibeDna.campusIntents.filter((x) => x !== s.id) });
                  } else if (!active && vibeDna.campusIntents.length < 3) {
                    setVibeDna({ ...vibeDna, campusIntents: [...vibeDna.campusIntents, s.id] });
                  }
                }}
                style={[styles.chip, { backgroundColor: active ? colors.resonance : colors.surface, borderColor: colors.border }]}
              >
                <Text style={[styles.chipText, { color: active ? colors.onAccent : colors.textPrimary }]}>
                  {s.emoji} {s.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>İlgi Alanları ({interests.length}/10)</Text>
        <View style={styles.chipWrap}>
          {ALL_INTERESTS.slice(0, 24).map((item) => {
            const active = interests.includes(item);
            return (
              <Pressable
                key={item}
                onPress={() =>
                  setInterests(active ? interests.filter((x) => x !== item) : interests.length < 10 ? [...interests, item] : interests)
                }
                style={[styles.chip, { backgroundColor: active ? colors.coralSoft : colors.surface, borderColor: active ? colors.coral : colors.border }]}
              >
                <Text style={[styles.chipText, { color: active ? colors.coral : colors.textPrimary }]}>{item}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <CampusButton title="Değişiklikleri Kaydet" loading={saving} onPress={handleSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { fontFamily: FONTS.extrabold, fontSize: 18 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 10, paddingBottom: 32 },
  label: { fontFamily: FONTS.bold, fontSize: 13, marginTop: 8 },
  input: { height: 50, borderRadius: RADII.md, borderWidth: 1, paddingHorizontal: 14, fontFamily: FONTS.medium, fontSize: 14.5 },
  textArea: { minHeight: 96, borderRadius: RADII.md, borderWidth: 1, padding: 14, fontFamily: FONTS.medium, fontSize: 14.5, textAlignVertical: 'top' },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoItem: { width: '30.5%', aspectRatio: 0.8, borderRadius: RADII.md, overflow: 'hidden' },
  photoImg: { width: '100%', height: '100%' },
  removePhoto: { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  addPhoto: { width: '30.5%', aspectRatio: 0.8, borderRadius: RADII.md, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.pill, borderWidth: 1 },
  chipText: { fontFamily: FONTS.semibold, fontSize: 12.5 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
