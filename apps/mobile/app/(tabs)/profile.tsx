import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  BADGE_CATALOG,
  CAMPUS_INTENTS,
  CAMPUS_PROMPTS,
  SOCIAL_ENERGIES,
  STUDY_STYLES,
} from '@unifinder/shared';
import { FONTS, MusicAnthemBar, RADII, SPACING } from '../../src/design-system';
import { useAudioPreview } from '../../src/lib/useAudioPreview';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function ProfileTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark, setPreference } = useCampusTheme();
  const profile = useProfileStore((s) => s.profile);
  const audio = useAudioPreview();

  const studyLabel = STUDY_STYLES.find((s) => s.id === profile.vibeDna.studyStyle);
  const energyLabel = SOCIAL_ENERGIES.find((s) => s.id === profile.vibeDna.socialEnergy);

  const quickActions = [
    { icon: 'create-outline' as const, label: 'Düzenle', route: '/profile/edit' as const },
    { icon: 'musical-notes-outline' as const, label: 'Müzik', route: '/profile/music' as const },
    { icon: 'chatbox-ellipses-outline' as const, label: 'Sorular', route: '/profile/prompts' as const },
    { icon: 'eye-outline' as const, label: 'Önizleme', route: '/profile/preview' as const },
  ];

  const campusTools = [
    { icon: 'trophy-outline' as const, label: 'Görevler & Rozet', route: '/gamification' as const },
    { icon: 'shield-checkmark-outline' as const, label: 'Fotoğraf Doğrula', route: '/verification' as const },
    { icon: 'flash-outline' as const, label: 'Kampüs Boost', route: '/boost' as const },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.coral }]}>KAMPÜS KİMLİĞİM</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Profil</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setPreference(isDark ? 'light' : 'dark')}
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            accessibilityLabel="Tema değiştir"
          >
            <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={18} color={colors.textPrimary} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/settings')}
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            accessibilityLabel="Ayarlar"
          >
            <Ionicons name="settings-outline" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profil Kartı */}
        <View style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.heroTop}>
            {profile.photos[0] ? (
              <Image source={{ uri: profile.photos[0] }} style={styles.avatar} contentFit="cover" />
            ) : (
              <View style={[styles.avatar, { backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' }]}>
                <Text style={[styles.avatarInitial, { color: colors.coral }]}>{profile.fullName.charAt(0)}</Text>
              </View>
            )}
            <View style={styles.heroMeta}>
              <Text style={[styles.name, { color: colors.textPrimary }]}>
                {profile.fullName}, {profile.age}
              </Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>
                {profile.classYear} • {profile.department}
              </Text>
              <View style={[styles.eduPill, { backgroundColor: colors.resonanceSoft }]}>
                <Ionicons name="school" size={13} color={colors.resonance} />
                <Text style={[styles.eduText, { color: colors.resonance }]}>
                  {profile.universityShortName} • .edu.tr Doğrulanmış
                </Text>
              </View>
            </View>
          </View>

          {profile.bio ? (
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{profile.bio}</Text>
          ) : null}

          {/* XP & Seri */}
          <View style={[styles.statsBar, { backgroundColor: colors.surfaceElevated }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: colors.textPrimary }]}>Lv.{profile.level}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>{profile.xpPoints} XP</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: colors.coral }]}>{profile.streakDays} gün</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Kampüs Serisi</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: colors.indigo }]}>{profile.badges.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Rozet</Text>
            </View>
          </View>
        </View>

        {/* Hızlı İşlemler */}
        <View style={styles.quickGrid}>
          {quickActions.map((act) => (
            <Pressable
              key={act.label}
              onPress={() => router.push(act.route)}
              style={[styles.quickBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Ionicons name={act.icon} size={20} color={colors.coral} />
              <Text style={[styles.quickLabel, { color: colors.textPrimary }]}>{act.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.quickGrid}>
          {campusTools.map((tool) => (
            <Pressable
              key={tool.label}
              onPress={() => router.push(tool.route)}
              style={[styles.quickBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Ionicons name={tool.icon} size={19} color={colors.indigo} />
              <Text style={[styles.quickLabel, { color: colors.textPrimary }]}>{tool.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Müzik Bölümü */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Müzik Kimliğim</Text>
            <Pressable onPress={() => router.push('/profile/music')}>
              <Text style={[styles.link, { color: colors.coral }]}>Stüdyoyu Aç</Text>
            </Pressable>
          </View>

          {profile.musicProfile.anthem ? (
            <MusicAnthemBar
              title={profile.musicProfile.anthem.title}
              artistName={profile.musicProfile.anthem.artistName}
              isPlaying={
                audio.activeTrackId === profile.musicProfile.anthem.trackId && audio.isPlaying
              }
              isLoading={audio.loadingTrackId === profile.musicProfile.anthem.trackId}
              onTogglePlay={() =>
                audio.toggleTrack(
                  profile.musicProfile.anthem!.trackId,
                  profile.musicProfile.anthem!.previewUrl,
                  `${profile.musicProfile.anthem!.title} ${profile.musicProfile.anthem!.artistName}`,
                )
              }
            />
          ) : (
            <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
              Henüz Kampüs Marşı seçmedin. Stüdyodan 30 sn çalınabilir şarkı ekle!
            </Text>
          )}

          {profile.musicProfile.topArtists.length > 0 && (
            <View style={styles.chipWrap}>
              {profile.musicProfile.topArtists.map((a) => (
                <View key={a.id} style={[styles.chip, { backgroundColor: colors.surfaceElevated }]}>
                  <Text style={[styles.chipText, { color: colors.textPrimary }]}>🎵 {a.name}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Kampüs Ritmi (Vibe DNA) */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Kampüs Ritmi (Vibe DNA)</Text>
          <View style={styles.chipWrap}>
            {studyLabel && (
              <View style={[styles.chip, { backgroundColor: colors.coralSoft }]}>
                <Text style={[styles.chipText, { color: colors.coral }]}>
                  {studyLabel.emoji} {studyLabel.label}
                </Text>
              </View>
            )}
            {energyLabel && (
              <View style={[styles.chip, { backgroundColor: colors.indigoSoft }]}>
                <Text style={[styles.chipText, { color: colors.indigo }]}>
                  {energyLabel.emoji} {energyLabel.label}
                </Text>
              </View>
            )}
            {profile.vibeDna.campusIntents.map((intentId) => {
              const found = CAMPUS_INTENTS.find((c) => c.id === intentId);
              if (!found) return null;
              return (
                <View key={intentId} style={[styles.chip, { backgroundColor: colors.resonanceSoft }]}>
                  <Text style={[styles.chipText, { color: colors.resonance }]}>
                    {found.emoji} {found.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Promptlar */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Kampüs Sorularım</Text>
            <Pressable onPress={() => router.push('/profile/prompts')}>
              <Text style={[styles.link, { color: colors.coral }]}>Düzenle</Text>
            </Pressable>
          </View>
          {profile.prompts.map((entry) => {
            const q = CAMPUS_PROMPTS.find((p) => p.id === entry.promptId)?.question ?? '';
            return (
              <View key={entry.promptId} style={[styles.promptBox, { backgroundColor: colors.surfaceElevated }]}>
                <Text style={[styles.promptQ, { color: colors.textMuted }]}>{q}</Text>
                <Text style={[styles.promptA, { color: colors.textPrimary }]}>{entry.answer}</Text>
              </View>
            );
          })}
        </View>

        {/* Kazanılan Rozetler */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Rozetlerim</Text>
          <View style={styles.chipWrap}>
            {profile.badges.map((key) => {
              const badge = BADGE_CATALOG.find((b) => b.key === key);
              if (!badge) return null;
              return (
                <View key={key} style={[styles.chip, { backgroundColor: colors.surfaceElevated }]}>
                  <Text style={[styles.chipText, { color: colors.textPrimary }]}>🏅 {badge.name}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 12,
  },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 14, paddingBottom: 36 },
  heroCard: { borderRadius: RADII.xl, borderWidth: 1, padding: 16, gap: 14 },
  heroTop: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  avatar: { width: 74, height: 74, borderRadius: 24 },
  avatarInitial: { fontFamily: FONTS.extrabold, fontSize: 28 },
  heroMeta: { flex: 1, gap: 4 },
  name: { fontFamily: FONTS.extrabold, fontSize: 20, letterSpacing: -0.4 },
  sub: { fontFamily: FONTS.medium, fontSize: 13 },
  eduPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  eduText: { fontFamily: FONTS.bold, fontSize: 11.5 },
  bio: { fontFamily: FONTS.regular, fontSize: 13.5, lineHeight: 20 },
  statsBar: { flexDirection: 'row', borderRadius: RADII.md, paddingVertical: 12 },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statVal: { fontFamily: FONTS.extrabold, fontSize: 16, fontVariant: ['tabular-nums'] },
  statLabel: { fontFamily: FONTS.medium, fontSize: 11 },
  divider: { width: 1, marginVertical: 4 },
  quickGrid: { flexDirection: 'row', gap: 8 },
  quickBtn: { flex: 1, paddingVertical: 12, borderRadius: RADII.md, borderWidth: 1, alignItems: 'center', gap: 5 },
  quickLabel: { fontFamily: FONTS.bold, fontSize: 11.5 },
  sectionCard: { borderRadius: RADII.lg, borderWidth: 1, padding: 16, gap: 12 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 15.5 },
  link: { fontFamily: FONTS.bold, fontSize: 13 },
  emptyHint: { fontFamily: FONTS.regular, fontSize: 13 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: RADII.pill },
  chipText: { fontFamily: FONTS.semibold, fontSize: 12 },
  promptBox: { padding: 12, borderRadius: RADII.md, gap: 4 },
  promptQ: { fontFamily: FONTS.semibold, fontSize: 11.5 },
  promptA: { fontFamily: FONTS.bold, fontSize: 14, lineHeight: 20 },
});
