import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CampusButton, FONTS, SPACING } from '../../src/design-system';
import { MusicStudioView } from '../../src/features/music/MusicStudioView';
import { apiClient } from '../../src/lib/apiClient';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function MusicStudioScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { profile, setMusicProfile } = useProfileStore();
  const [draft, setDraft] = useState(profile.musicProfile);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      setMusicProfile(draft);
      await apiClient.patch('/v1/profiles/me', { musicProfile: draft }).catch(() => undefined);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Müzik Stüdyosu</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <MusicStudioView value={draft} onChange={setDraft} />
      </ScrollView>

      <View style={styles.footer}>
        <CampusButton title="Müzik Kimliğini Kaydet" loading={saving} onPress={handleSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { fontFamily: FONTS.extrabold, fontSize: 18 },
  scroll: { paddingHorizontal: SPACING.lg, paddingBottom: 32 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
