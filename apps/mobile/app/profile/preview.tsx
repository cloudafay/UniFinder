import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CAMPUS_PROMPTS } from '@unifinder/shared';
import { FONTS, MusicAnthemBar, RADII, ResonanceBadge, SPACING } from '../../src/design-system';
import { useAudioPreview } from '../../src/lib/useAudioPreview';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function ProfilePreviewScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const profile = useProfileStore((s) => s.profile);
  const audio = useAudioPreview();

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Başkaları Seni Böyle Görür</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {profile.photos[0] && (
            <Image source={{ uri: profile.photos[0] }} style={styles.heroPhoto} contentFit="cover" />
          )}
          <View style={styles.body}>
            <ResonanceBadge score={94} tier="Efsane Rezonans" />
            <Text style={[styles.name, { color: colors.textPrimary }]}>
              {profile.fullName}, {profile.age}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {profile.classYear} • {profile.department} • {profile.universityShortName}
            </Text>
            {profile.bio ? <Text style={[styles.bio, { color: colors.textPrimary }]}>{profile.bio}</Text> : null}

            {profile.musicProfile.anthem && (
              <MusicAnthemBar
                title={profile.musicProfile.anthem.title}
                artistName={profile.musicProfile.anthem.artistName}
                isPlaying={audio.activeTrackId === profile.musicProfile.anthem.trackId && audio.isPlaying}
                isLoading={audio.loadingTrackId === profile.musicProfile.anthem.trackId}
                onTogglePlay={() =>
                  audio.toggleTrack(
                    profile.musicProfile.anthem!.trackId,
                    profile.musicProfile.anthem!.previewUrl,
                    `${profile.musicProfile.anthem!.title} ${profile.musicProfile.anthem!.artistName}`,
                  )
                }
              />
            )}

            {profile.prompts.map((entry) => {
              const q = CAMPUS_PROMPTS.find((p) => p.id === entry.promptId)?.question ?? '';
              return (
                <View key={entry.promptId} style={[styles.prompt, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Text style={[styles.promptQ, { color: colors.textMuted }]}>{q}</Text>
                  <Text style={[styles.promptA, { color: colors.textPrimary }]}>{entry.answer}</Text>
                </View>
              );
            })}

            <View style={styles.chipWrap}>
              {profile.interests.map((tag) => (
                <View key={tag} style={[styles.chip, { backgroundColor: colors.surfaceElevated }]}>
                  <Text style={[styles.chipText, { color: colors.textPrimary }]}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { fontFamily: FONTS.extrabold, fontSize: 16 },
  scroll: { paddingHorizontal: SPACING.lg, paddingBottom: 40 },
  card: { borderRadius: RADII.xl, borderWidth: 1, overflow: 'hidden' },
  heroPhoto: { width: '100%', height: 320 },
  body: { padding: 18, gap: 12 },
  name: { fontFamily: FONTS.extrabold, fontSize: 24 },
  meta: { fontFamily: FONTS.medium, fontSize: 13.5 },
  bio: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
  prompt: { padding: 14, borderRadius: RADII.md, borderWidth: 1, gap: 4 },
  promptQ: { fontFamily: FONTS.semibold, fontSize: 11.5 },
  promptA: { fontFamily: FONTS.bold, fontSize: 14.5, lineHeight: 21 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADII.pill },
  chipText: { fontFamily: FONTS.semibold, fontSize: 12 },
});
