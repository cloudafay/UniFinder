import React from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EVENT_CATEGORIES } from '@unifinder/shared';
import { CampusMap } from '../../src/components/CampusMap';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { useCampusStore } from '../../src/store/campusStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function EventDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useCampusTheme();
  const { events, toggleEventRsvp } = useCampusStore();

  const ev = events.find((e) => e.id === id);

  if (!ev) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Etkinlik bulunamadı.</Text>
      </View>
    );
  }

  const cat = EVENT_CATEGORIES.find((c) => c.id === ev.category);

  const handleRsvp = () => {
    toggleEventRsvp(ev.id);
    if (ev.isJoined) {
      apiClient.delete(`/v1/events/${ev.id}/leave`).catch(() => undefined);
    } else {
      apiClient.post(`/v1/events/${ev.id}/join`).catch(() => undefined);
    }
  };

  const handleShare = () => {
    Share.share({
      message: `🎓 UniFinder Kampüs Etkinliği: ${ev.title} — ${ev.locationName}\nunifinder://events/${ev.id}`,
    }).catch(() => undefined);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headTitle, { color: colors.textPrimary }]}>Etkinlik Detayı</Text>
        <Pressable onPress={handleShare} style={styles.iconBtn} accessibilityLabel="Paylaş">
          <Ionicons name="share-outline" size={21} color={colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.tag, { backgroundColor: colors.indigoSoft }]}>
          <Text style={[styles.tagText, { color: colors.indigo }]}>
            {cat?.emoji} {cat?.label} • {ev.universityShortName}
          </Text>
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{ev.title}</Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>{ev.description}</Text>

        <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color={colors.coral} />
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
              {new Date(ev.startsAt).toLocaleString('tr-TR', { dateStyle: 'full', timeStyle: 'short' })}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={colors.indigo} />
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>{ev.locationName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="people-outline" size={18} color={colors.resonance} />
            <Text style={[styles.infoText, { color: colors.textPrimary }]}>
              {ev.participantCount} / {ev.maxParticipants} katılımcı • Düzenleyen: {ev.creatorName}
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>KAMPÜS HARİTASI</Text>
        <CampusMap lat={ev.lat} lng={ev.lng} markerTitle={ev.locationName} interactive={false} />
      </ScrollView>

      <View style={styles.footer}>
        <CampusButton
          title={ev.isJoined ? 'Katılımdan Ayrıl' : 'Etkinliğe Katıl (RSVP)'}
          variant={ev.isJoined ? 'outline' : 'primary'}
          onPress={handleRsvp}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  iconBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  headTitle: { fontFamily: FONTS.extrabold, fontSize: 17 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 12, paddingBottom: 32 },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADII.pill },
  tagText: { fontFamily: FONTS.bold, fontSize: 12 },
  title: { fontFamily: FONTS.extrabold, fontSize: 25, letterSpacing: -0.5 },
  desc: { fontFamily: FONTS.regular, fontSize: 14.5, lineHeight: 22 },
  infoCard: { borderRadius: RADII.lg, borderWidth: 1, padding: 14, gap: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 13.5 },
  sectionLabel: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 0.8, marginTop: 4 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
