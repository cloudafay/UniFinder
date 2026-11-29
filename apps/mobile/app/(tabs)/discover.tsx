import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { calculateCampusResonance, type ResonanceProfileInput } from '@unifinder/shared';
import { FONTS, MusicAnthemBar, RADII, ResonanceBadge, SPACING } from '../../src/design-system';
import { useCampusTheme } from '../../src/store/themeStore';

const VIEWER_SAMPLE: ResonanceProfileInput = {
  id: 'me',
  universityDomain: 'itu.edu.tr',
  universityShortName: 'İTÜ',
  faculty: 'Bilgisayar ve Bilişim Fakültesi',
  department: 'Bilgisayar Mühendisliği',
  lat: 41.1055,
  lng: 29.0252,
  interests: ['Yazılım', 'Nitelikli Kahve', 'Canlı Konser', 'Fotoğrafçılık'],
  vibeDna: {
    studyStyle: 'cafe_ambient',
    socialEnergy: 'small_crew',
    campusIntents: ['coffee_chat', 'study_buddy'],
    rhythmSchedule: 'evening_chiller',
  },
  musicProfile: {
    anthem: { trackId: '1', title: 'Senden Daha Güzel', artistName: 'Duman', source: 'itunes' },
    topArtists: [
      { id: '1', name: 'Duman', genres: ['Türkçe Rock'] },
      { id: '2', name: 'Arctic Monkeys', genres: ['Indie / Alternatif'] },
      { id: '3', name: 'Madrigal', genres: ['Indie / Alternatif'] },
    ],
    favoriteGenres: ['Türkçe Rock', 'Indie / Alternatif'],
  },
  joinedEventIds: ['evt-coffee-1'],
};

const CANDIDATE_SAMPLE = {
  profile: {
    id: 'cand-1',
    fullName: 'Selin Kaya',
    age: 21,
    classYear: '3. Sınıf',
    universityDomain: 'itu.edu.tr',
    universityShortName: 'İTÜ',
    faculty: 'Mimarlık Fakültesi',
    department: 'Endüstriyel Tasarım',
    lat: 41.1062,
    lng: 29.0241,
    interests: ['Tasarım', 'Nitelikli Kahve', 'Fotoğrafçılık', 'Canlı Konser'],
    vibeDna: {
      studyStyle: 'cafe_ambient',
      socialEnergy: 'small_crew',
      campusIntents: ['coffee_chat', 'event_partner'],
      rhythmSchedule: 'evening_chiller',
    },
    musicProfile: {
      anthem: { trackId: '2', title: 'Seni Dert Etmeler', artistName: 'Madrigal', source: 'itunes' as const },
      topArtists: [
        { id: '1', name: 'Duman', genres: ['Türkçe Rock'] },
        { id: '3', name: 'Madrigal', genres: ['Indie / Alternatif'] },
        { id: '4', name: 'Mor ve Ötesi', genres: ['Türkçe Rock'] },
      ],
      favoriteGenres: ['Indie / Alternatif', 'Türkçe Rock'],
    },
    joinedEventIds: ['evt-coffee-1'],
  },
  prompt: {
    question: 'İki ders arası 90 dakikam varsa beni şurada bulursun:',
    answer: 'Taşkışla bahçesinde filtre kahve + kulaklıkta Madrigal eşliğinde eskiz çizerken.',
  },
};

export default function DiscoverTab() {
  const insets = useSafeAreaInsets();
  const { colors } = useCampusTheme();
  const [playing, setPlaying] = useState(false);
  const [sentNote, setSentNote] = useState<string | null>(null);

  const resonance = useMemo(
    () => calculateCampusResonance(VIEWER_SAMPLE, CANDIDATE_SAMPLE.profile),
    [],
  );

  const handleSendSignal = (label: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    setSentNote(label);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.coral }]}>KAMPÜS REZONANSI</Text>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Keşfet</Text>
        </View>
        <View style={[styles.campusChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="school" size={14} color={colors.resonance} />
          <Text style={[styles.campusChipText, { color: colors.textPrimary }]}>İTÜ • Doğrulanmış</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardTop}>
            <ResonanceBadge score={resonance.score} tier={resonance.tier} />
            <Text style={[styles.distanceText, { color: colors.textMuted }]}>
              {resonance.distanceKm !== null ? `${resonance.distanceKm} km` : 'Aynı Kampüs'}
            </Text>
          </View>

          <View style={styles.identity}>
            <Text style={[styles.name, { color: colors.textPrimary }]}>
              {CANDIDATE_SAMPLE.profile.fullName}, {CANDIDATE_SAMPLE.profile.age}
            </Text>
            <Text style={[styles.dept, { color: colors.textSecondary }]}>
              {CANDIDATE_SAMPLE.profile.classYear} • {CANDIDATE_SAMPLE.profile.department} • {CANDIDATE_SAMPLE.profile.universityShortName}
            </Text>
          </View>

          <View style={[styles.whyBox, { backgroundColor: colors.surfaceElevated }]}>
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>NEDEN UYUMLUSUNUZ?</Text>
            {resonance.highlights.map((h) => (
              <View key={h} style={styles.highlightRow}>
                <Ionicons name="sparkles" size={14} color={colors.coral} />
                <Text style={[styles.highlightText, { color: colors.textPrimary }]}>{h}</Text>
              </View>
            ))}
          </View>

          <MusicAnthemBar
            title={CANDIDATE_SAMPLE.profile.musicProfile.anthem.title}
            artistName={CANDIDATE_SAMPLE.profile.musicProfile.anthem.artistName}
            isPlaying={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            onReactToSong={() => handleSendSignal('🎵 Şarkısına tepki + Eşleşme İsteği gönderildi!')}
          />

          <View style={[styles.promptCard, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Text style={[styles.promptQ, { color: colors.textMuted }]}>{CANDIDATE_SAMPLE.prompt.question}</Text>
            <Text style={[styles.promptA, { color: colors.textPrimary }]}>{CANDIDATE_SAMPLE.prompt.answer}</Text>
            <Pressable
              onPress={() => handleSendSignal('💬 Prompt cevabına buz kırıcı notla istek gönderildi!')}
              style={[styles.promptReact, { backgroundColor: colors.coralSoft }]}
            >
              <Ionicons name="chatbubble-outline" size={14} color={colors.coral} />
              <Text style={[styles.promptReactText, { color: colors.coral }]}>Bu cevaba tepki ver & istek gönder</Text>
            </Pressable>
          </View>

          <View style={styles.breakdownRow}>
            {[
              { label: 'Müzik', val: resonance.breakdown.music },
              { label: 'Ritim', val: resonance.breakdown.vibeDna },
              { label: 'Kampüs', val: resonance.breakdown.campusAcademic },
              { label: 'Topluluk', val: resonance.breakdown.community },
            ].map((axis) => (
              <View key={axis.label} style={[styles.axisPill, { backgroundColor: colors.surfaceElevated }]}>
                <Text style={[styles.axisVal, { color: colors.textPrimary }]}>%{axis.val}</Text>
                <Text style={[styles.axisLabel, { color: colors.textMuted }]}>{axis.label}</Text>
              </View>
            ))}
          </View>

          {sentNote && (
            <View style={[styles.sentBanner, { backgroundColor: colors.resonanceSoft }]}>
              <Text style={[styles.sentText, { color: colors.resonance }]}>{sentNote}</Text>
            </View>
          )}

          <View style={styles.actionRow}>
            <Pressable
              onPress={() => handleSendSignal('Geçildi (5 sn içinde Geri Al aktif)')}
              style={[styles.actionCircle, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
              accessibilityLabel="Geç"
            >
              <Ionicons name="close" size={26} color={colors.textSecondary} />
            </Pressable>
            <Pressable
              onPress={() => handleSendSignal('⚡ Süper Kampüs Sinyali gönderildi! Karşı taraf onayı bekleniyor.')}
              style={[styles.actionCircle, { backgroundColor: colors.indigoSoft, borderColor: colors.indigo }]}
              accessibilityLabel="Süper Sinyal"
            >
              <Ionicons name="flash" size={24} color={colors.indigo} />
            </Pressable>
            <Pressable
              onPress={() => handleSendSignal('✨ Eşleşme isteği gönderildi! Selin onayladığında sohbet açılır.')}
              style={[styles.actionMain, { backgroundColor: colors.coral }]}
              accessibilityLabel="İstek Gönder"
            >
              <Ionicons name="paper-plane" size={18} color={colors.onAccent} />
              <Text style={[styles.actionMainText, { color: colors.onAccent }]}>İstek Gönder</Text>
            </Pressable>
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
  kicker: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 1 },
  headerTitle: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  campusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  campusChipText: { fontFamily: FONTS.semibold, fontSize: 12 },
  scroll: { paddingHorizontal: SPACING.lg, paddingBottom: 32 },
  card: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  distanceText: { fontFamily: FONTS.semibold, fontSize: 12.5 },
  identity: { gap: 4 },
  name: { fontFamily: FONTS.extrabold, fontSize: 25, letterSpacing: -0.5 },
  dept: { fontFamily: FONTS.medium, fontSize: 13.5 },
  whyBox: { borderRadius: RADII.md, padding: 13, gap: 7 },
  sectionLabel: { fontFamily: FONTS.extrabold, fontSize: 10, letterSpacing: 0.8 },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  highlightText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 13 },
  promptCard: { borderRadius: RADII.md, borderWidth: 1, padding: 14, gap: 8 },
  promptQ: { fontFamily: FONTS.semibold, fontSize: 12 },
  promptA: { fontFamily: FONTS.bold, fontSize: 15, lineHeight: 22 },
  promptReact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    marginTop: 4,
  },
  promptReactText: { fontFamily: FONTS.bold, fontSize: 12 },
  breakdownRow: { flexDirection: 'row', gap: 8 },
  axisPill: { flex: 1, borderRadius: RADII.sm, paddingVertical: 10, alignItems: 'center', gap: 2 },
  axisVal: { fontFamily: FONTS.extrabold, fontSize: 14, fontVariant: ['tabular-nums'] },
  axisLabel: { fontFamily: FONTS.medium, fontSize: 11 },
  sentBanner: { padding: 12, borderRadius: RADII.sm },
  sentText: { fontFamily: FONTS.bold, fontSize: 12.5 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  actionCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionMain: {
    flex: 1,
    height: 52,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionMainText: { fontFamily: FONTS.bold, fontSize: 15 },
});
