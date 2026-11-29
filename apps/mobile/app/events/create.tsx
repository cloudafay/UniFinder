import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EVENT_CATEGORIES, type EventCategoryId } from '@unifinder/shared';
import { CampusMap } from '../../src/components/CampusMap';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient } from '../../src/lib/apiClient';
import { useCampusStore } from '../../src/store/campusStore';
import { useProfileStore } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

export default function CreateEventScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const profile = useProfileStore((s) => s.profile);
  const addEvent = useCampusStore((s) => s.addEvent);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<EventCategoryId>('coffee');
  const [locationName, setLocationName] = useState('');
  const [coords, setCoords] = useState({ lat: 41.1055, lng: 29.0252 });
  const [maxParticipants, setMaxParticipants] = useState('25');
  const [campusOnly, setCampusOnly] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (title.trim().length < 3 || description.trim().length < 10 || locationName.trim().length < 2) return;
    setSaving(true);
    try {
      const startsAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const maxP = Math.max(2, Math.min(500, Number(maxParticipants) || 25));

      addEvent({
        id: `evt-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        category,
        locationName: locationName.trim(),
        universityShortName: profile.universityShortName,
        lat: coords.lat,
        lng: coords.lng,
        startsAt,
        maxParticipants: maxP,
        participantCount: 1,
        isJoined: true,
        campusOnly,
        creatorName: profile.fullName,
      });

      await apiClient
        .post('/v1/events', {
          title: title.trim(),
          description: description.trim(),
          category,
          locationName: locationName.trim(),
          lat: coords.lat,
          lng: coords.lng,
          startsAt,
          maxParticipants: maxP,
          campusOnly,
        })
        .catch(() => undefined);

      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headTitle, { color: colors.textPrimary }]}>Kampüs Etkinliği Oluştur</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Etkinlik başlığı (örn: Vize Öncesi Kahve & Çalışma)"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Detaylar, yanına alınacaklar, buluşma planı..."
          placeholderTextColor={colors.textMuted}
          multiline
          style={[styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Kategori</Text>
        <View style={styles.chipWrap}>
          {EVENT_CATEGORIES.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCategory(c.id)}
              style={[styles.chip, { backgroundColor: category === c.id ? colors.indigo : colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.chipText, { color: category === c.id ? colors.onAccent : colors.textPrimary }]}>
                {c.emoji} {c.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textSecondary }]}>Konum Adı & Haritadan Nokta Seç</Text>
        <TextInput
          value={locationName}
          onChangeText={setLocationName}
          placeholder="Örn: İTÜ Kütüphane Önü"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />
        <CampusMap
          lat={coords.lat}
          lng={coords.lng}
          markerTitle={locationName || 'Buluşma Noktası'}
          interactive
          onSelectLocation={setCoords}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>Maksimum Katılımcı</Text>
        <TextInput
          value={maxParticipants}
          onChangeText={setMaxParticipants}
          keyboardType="number-pad"
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
        />

        <View style={[styles.toggleRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toggleTitle, { color: colors.textPrimary }]}>Sadece Kendi Üniversitem</Text>
            <Text style={[styles.toggleSub, { color: colors.textSecondary }]}>
              Yalnızca {profile.universityShortName} öğrencileri katılabilsin
            </Text>
          </View>
          <Switch value={campusOnly} onValueChange={setCampusOnly} trackColor={{ false: colors.border, true: colors.coral }} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <CampusButton
          title="Etkinliği Yayınla"
          loading={saving}
          disabled={title.trim().length < 3 || description.trim().length < 10 || locationName.trim().length < 2}
          onPress={handleCreate}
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
  scroll: { paddingHorizontal: SPACING.lg, gap: 11, paddingBottom: 32 },
  label: { fontFamily: FONTS.bold, fontSize: 13, marginTop: 4 },
  input: { height: 50, borderRadius: RADII.md, borderWidth: 1, paddingHorizontal: 14, fontFamily: FONTS.medium, fontSize: 14.5 },
  textArea: { minHeight: 92, borderRadius: RADII.md, borderWidth: 1, padding: 14, fontFamily: FONTS.medium, fontSize: 14.5, textAlignVertical: 'top' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.pill, borderWidth: 1 },
  chipText: { fontFamily: FONTS.semibold, fontSize: 12 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: RADII.md, borderWidth: 1, gap: 12 },
  toggleTitle: { fontFamily: FONTS.bold, fontSize: 14 },
  toggleSub: { fontFamily: FONTS.regular, fontSize: 12 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
