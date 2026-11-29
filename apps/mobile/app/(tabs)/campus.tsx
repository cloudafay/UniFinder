// Kampüs Sosyal Merkezi — 24s Hikayeler + Etkinlikler + Gruplar
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EVENT_CATEGORIES, GROUP_CATEGORIES } from '@unifinder/shared';
import { FONTS, RADII, SPACING } from '../../src/design-system';
import { useCampusStore } from '../../src/store/campusStore';
import { useCampusTheme } from '../../src/store/themeStore';

function formatEventDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function CampusTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const { events, groups, storyGroups, toggleEventRsvp, joinGroup } = useCampusStore();

  const [section, setSection] = useState<'events' | 'groups'>('events');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const visibleEvents = selectedCategory
    ? events.filter((e) => e.category === selectedCategory)
    : events;

  const visibleGroups = selectedCategory
    ? groups.filter((g) => g.category === selectedCategory)
    : groups;

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.indigo }]}>SOSYAL KAMPÜS MERKEZİ</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Kampüs</Text>
        </View>
        <Pressable
          onPress={() => router.push(section === 'events' ? '/events/create' : '/groups/create')}
          style={[styles.createBtn, { backgroundColor: colors.coral }]}
        >
          <Ionicons name="add" size={18} color={colors.onAccent} />
          <Text style={[styles.createText, { color: colors.onAccent }]}>
            {section === 'events' ? 'Etkinlik' : 'Grup'}
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 24 Saatlik Kampüs Hikayeleri Şeridi */}
        <View style={styles.storySection}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>24 SAATLİK KAMPÜS HİKAYELERİ</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.storyStrip}>
            <Pressable onPress={() => router.push('/stories/add')} style={styles.storyItem}>
              <View style={[styles.addStoryRing, { borderColor: colors.coral, backgroundColor: colors.coralSoft }]}>
                <Ionicons name="add" size={26} color={colors.coral} />
              </View>
              <Text style={[styles.storyName, { color: colors.textPrimary }]}>Hikaye Ekle</Text>
            </Pressable>

            {storyGroups.map((sg) => {
              const hasUnviewed = sg.slides.some((sl) => !sl.viewed);
              return (
                <Pressable
                  key={sg.userId}
                  onPress={() => router.push(`/stories/${sg.userId}`)}
                  style={styles.storyItem}
                >
                  <View
                    style={[
                      styles.storyRing,
                      { borderColor: hasUnviewed ? colors.coral : colors.border },
                    ]}
                  >
                    <Image source={{ uri: sg.avatarUrl }} style={styles.storyAvatar} contentFit="cover" />
                  </View>
                  <Text numberOfLines={1} style={[styles.storyName, { color: colors.textPrimary }]}>
                    {sg.userName.split(' ')[0]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Etkinlikler / Gruplar Geçişi */}
        <View style={[styles.segmented, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {(['events', 'groups'] as const).map((tab) => {
            const active = section === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => {
                  setSection(tab);
                  setSelectedCategory(null);
                }}
                style={[styles.segBtn, active && { backgroundColor: colors.textPrimary }]}
              >
                <Text style={[styles.segText, { color: active ? colors.background : colors.textSecondary }]}>
                  {tab === 'events' ? `Etkinlikler (${events.length})` : `Gruplar (${groups.length})`}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Kategori Filtreleri */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catStrip}>
          <Pressable
            onPress={() => setSelectedCategory(null)}
            style={[
              styles.catPill,
              { backgroundColor: !selectedCategory ? colors.indigo : colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.catText, { color: !selectedCategory ? colors.onAccent : colors.textPrimary }]}>Tümü</Text>
          </Pressable>
          {(section === 'events' ? EVENT_CATEGORIES : GROUP_CATEGORIES).map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategory(active ? null : cat.id)}
                style={[
                  styles.catPill,
                  { backgroundColor: active ? colors.indigo : colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.catText, { color: active ? colors.onAccent : colors.textPrimary }]}>
                  {cat.emoji} {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* İçerik Listesi */}
        {section === 'events'
          ? visibleEvents.map((ev) => {
              const cat = EVENT_CATEGORIES.find((c) => c.id === ev.category);
              return (
                <Pressable
                  key={ev.id}
                  onPress={() => router.push(`/events/${ev.id}`)}
                  style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <View style={styles.cardTop}>
                    <View style={[styles.tag, { backgroundColor: colors.indigoSoft }]}>
                      <Text style={[styles.tagText, { color: colors.indigo }]}>
                        {cat?.emoji} {cat?.label}
                      </Text>
                    </View>
                    <Text style={[styles.uniTag, { color: colors.textMuted }]}>{ev.universityShortName}</Text>
                  </View>
                  <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{ev.title}</Text>
                  <Text numberOfLines={2} style={[styles.cardDesc, { color: colors.textSecondary }]}>
                    {ev.description}
                  </Text>
                  <View style={styles.metaRow}>
                    <Ionicons name="time-outline" size={14} color={colors.coral} />
                    <Text style={[styles.metaText, { color: colors.textPrimary }]}>{formatEventDate(ev.startsAt)}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons name="location-outline" size={14} color={colors.indigo} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>{ev.locationName}</Text>
                  </View>
                  <View style={styles.cardFoot}>
                    <Text style={[styles.countText, { color: colors.textMuted }]}>
                      👥 {ev.participantCount}/{ev.maxParticipants} katılımcı
                    </Text>
                    <Pressable
                      onPress={() => toggleEventRsvp(ev.id)}
                      style={[
                        styles.rsvpBtn,
                        { backgroundColor: ev.isJoined ? colors.resonanceSoft : colors.coral },
                      ]}
                    >
                      <Text style={[styles.rsvpText, { color: ev.isJoined ? colors.resonance : colors.onAccent }]}>
                        {ev.isJoined ? '✓ Katılıyorsun' : 'Katıl'}
                      </Text>
                    </Pressable>
                  </View>
                </Pressable>
              );
            })
          : visibleGroups.map((grp) => {
              const cat = GROUP_CATEGORIES.find((c) => c.id === grp.category);
              return (
                <Pressable
                  key={grp.id}
                  onPress={() => router.push(`/groups/${grp.id}`)}
                  style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <View style={styles.cardTop}>
                    <View style={[styles.tag, { backgroundColor: colors.coralSoft }]}>
                      <Text style={[styles.tagText, { color: colors.coral }]}>
                        {cat?.emoji} {cat?.label}
                      </Text>
                    </View>
                    <Text style={[styles.uniTag, { color: grp.isPublic ? colors.resonance : colors.warning }]}>
                      {grp.isPublic ? 'Herkese Açık' : '🔒 Davet Kodlu'}
                    </Text>
                  </View>
                  <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{grp.name}</Text>
                  <Text numberOfLines={2} style={[styles.cardDesc, { color: colors.textSecondary }]}>
                    {grp.description}
                  </Text>
                  <View style={styles.cardFoot}>
                    <Text style={[styles.countText, { color: colors.textMuted }]}>
                      🎓 {grp.universityShortName} • {grp.memberCount}/{grp.maxMembers} üye
                    </Text>
                    {grp.isMember ? (
                      <View style={[styles.rsvpBtn, { backgroundColor: colors.resonanceSoft }]}>
                        <Text style={[styles.rsvpText, { color: colors.resonance }]}>Sohbete Gir →</Text>
                      </View>
                    ) : (
                      <Pressable
                        onPress={() => joinGroup(grp.id)}
                        style={[styles.rsvpBtn, { backgroundColor: colors.indigo }]}
                      >
                        <Text style={[styles.rsvpText, { color: colors.onAccent }]}>Katıl</Text>
                      </Pressable>
                    )}
                  </View>
                </Pressable>
              );
            })}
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
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  createBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, height: 38, borderRadius: RADII.pill },
  createText: { fontFamily: FONTS.bold, fontSize: 13 },
  scroll: { paddingHorizontal: SPACING.lg, gap: 14, paddingBottom: 36 },
  storySection: { gap: 8 },
  sectionLabel: { fontFamily: FONTS.extrabold, fontSize: 10.5, letterSpacing: 0.8 },
  storyStrip: { gap: 14, paddingVertical: 4 },
  storyItem: { alignItems: 'center', width: 68, gap: 5 },
  addStoryRing: { width: 60, height: 60, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  storyRing: { padding: 2.5, borderRadius: 24, borderWidth: 2 },
  storyAvatar: { width: 54, height: 54, borderRadius: 20 },
  storyName: { fontFamily: FONTS.semibold, fontSize: 11.5 },
  segmented: { flexDirection: 'row', padding: 4, borderRadius: RADII.pill, borderWidth: 1 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: RADII.pill, alignItems: 'center' },
  segText: { fontFamily: FONTS.bold, fontSize: 13 },
  catStrip: { gap: 8 },
  catPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADII.pill, borderWidth: 1 },
  catText: { fontFamily: FONTS.semibold, fontSize: 12 },
  card: { borderRadius: RADII.lg, borderWidth: 1, padding: 16, gap: 8 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADII.pill },
  tagText: { fontFamily: FONTS.bold, fontSize: 11.5 },
  uniTag: { fontFamily: FONTS.bold, fontSize: 11.5 },
  cardTitle: { fontFamily: FONTS.extrabold, fontSize: 17 },
  cardDesc: { fontFamily: FONTS.regular, fontSize: 13.5, lineHeight: 19 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontFamily: FONTS.semibold, fontSize: 12.5 },
  cardFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  countText: { fontFamily: FONTS.semibold, fontSize: 12 },
  rsvpBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADII.pill },
  rsvpText: { fontFamily: FONTS.bold, fontSize: 12.5 },
});
